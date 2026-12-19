const $ = (id) => document.getElementById(id);
let mode = "login";
let currentUser = null;
let editingTaskId = null;
let toastTimer;

function toast(message) {
  const el = $("toast");
  el.textContent = message;
  el.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove("show"), 2600);
}
async function api(url, options = {}) {
  const response = await fetch(url, {
    credentials: "same-origin",
    headers: { "Content-Type": "application/json", ...(options.headers || {}) },
    ...options
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.message || "Something went wrong.");
  return data;
}
function setMode(next) {
  mode = next;
  $("authTitle").textContent = mode === "login" ? "Welcome back" : "Create your account";
  $("authSubtitle").textContent = mode === "login" ? "Sign in to manage your tasks." : "Get organized and make progress every day.";
  $("nameGroup").classList.toggle("hidden", mode === "login");
  $("name").required = mode === "register";
  $("password").autocomplete = mode === "login" ? "current-password" : "new-password";
  $("authSubmit").textContent = mode === "login" ? "Sign in" : "Create account";
  $("switchText").textContent = mode === "login" ? "Don't have an account?" : "Already have an account?";
  $("switchMode").textContent = mode === "login" ? "Create account" : "Sign in";
  $("authMessage").textContent = "";
}
$("switchMode").addEventListener("click", () => setMode(mode === "login" ? "register" : "login"));
$("authForm").addEventListener("submit", async (event) => {
  event.preventDefault();
  $("authMessage").textContent = "";
  const body = {
    name: $("name").value,
    email: $("email").value,
    password: $("password").value
  };
  try {
    await api(`/api/auth/${mode}`, { method: "POST", body: JSON.stringify(body) });
    $("authForm").reset();
    await showApp();
  } catch (error) {
    $("authMessage").textContent = error.message;
  }
});

async function showApp() {
  try {
    const data = await api("/api/auth/me");
    currentUser = data.user;
    $("authView").classList.add("hidden");
    $("appView").classList.remove("hidden");
    $("profileName").textContent = currentUser.name;
    $("profileEmail").textContent = currentUser.email;
    $("avatar").textContent = currentUser.name.charAt(0).toUpperCase();
    $("welcomeTitle").textContent = `Hello, ${currentUser.name.split(" ")[0]}!`;
    $("todayLabel").textContent = new Date().toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric", year: "numeric" });
    await loadTasks();
  } catch {
    $("appView").classList.add("hidden");
    $("authView").classList.remove("hidden");
  }
}
$("logoutBtn").addEventListener("click", async () => {
  try { await api("/api/auth/logout", { method: "POST" }); } catch {}
  currentUser = null;
  $("appView").classList.add("hidden");
  $("authView").classList.remove("hidden");
  setMode("login");
  toast("You have signed out.");
});

let searchTimer;
$("searchInput").addEventListener("input", () => {
  clearTimeout(searchTimer);
  searchTimer = setTimeout(loadTasks, 250);
});
$("statusFilter").addEventListener("change", loadTasks);

async function loadTasks() {
  try {
    const params = new URLSearchParams({
      search: $("searchInput").value,
      status: $("statusFilter").value
    });
    const { tasks } = await api(`/api/tasks?${params}`);
    renderTasks(tasks);
    const all = await api("/api/tasks");
    $("totalCount").textContent = all.tasks.length;
    $("pendingCount").textContent = all.tasks.filter(t => t.status === "Pending").length;
    $("progressCount").textContent = all.tasks.filter(t => t.status === "In Progress").length;
    $("completedCount").textContent = all.tasks.filter(t => t.status === "Completed").length;
  } catch (error) {
    toast(error.message);
  }
}
function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, char => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[char]);
}
function renderTasks(tasks) {
  $("taskList").innerHTML = tasks.map(task => {
    const statusClass = task.status === "In Progress" ? "progress" : task.status.toLowerCase();
    const due = task.dueDate ? new Date(task.dueDate).toLocaleDateString() : "No due date";
    return `<article class="task-item">
      <div class="task-main">
        <h3>${escapeHtml(task.title)}</h3>
        <p>${escapeHtml(task.description || "No description added.")}</p>
        <div class="task-meta">
          <span class="pill ${statusClass}">${escapeHtml(task.status)}</span>
          <span class="pill ${task.priority.toLowerCase()}">${escapeHtml(task.priority)} priority</span>
          <span class="pill">Due: ${escapeHtml(due)}</span>
        </div>
      </div>
      <div class="task-actions">
        <button class="small-btn" data-edit="${task._id}" type="button">Edit</button>
        <button class="small-btn delete" data-delete="${task._id}" type="button">Delete</button>
      </div>
    </article>`;
  }).join("");
  $("emptyState").classList.toggle("hidden", tasks.length !== 0);
  $("taskList").classList.toggle("hidden", tasks.length === 0);
}
function openTaskDialog(task = null) {
  editingTaskId = task?._id || null;
  $("dialogTitle").textContent = task ? "Edit task" : "Create a task";
  $("saveTaskBtn").textContent = task ? "Save changes" : "Save task";
  $("taskTitle").value = task?.title || "";
  $("taskDescription").value = task?.description || "";
  $("taskStatus").value = task?.status || "Pending";
  $("taskPriority").value = task?.priority || "Medium";
  $("taskDueDate").value = task?.dueDate ? new Date(task.dueDate).toISOString().slice(0, 10) : "";
  $("taskMessage").textContent = "";
  $("taskDialog").showModal();
  $("taskTitle").focus();
}
$("addTaskBtn").addEventListener("click", () => openTaskDialog());
$("emptyAddBtn").addEventListener("click", () => openTaskDialog());
$("closeDialog").addEventListener("click", () => $("taskDialog").close());
$("cancelDialog").addEventListener("click", () => $("taskDialog").close());
$("taskList").addEventListener("click", async (event) => {
  const editId = event.target.dataset.edit;
  const deleteId = event.target.dataset.delete;
  if (editId) {
    try {
      const { tasks } = await api("/api/tasks");
      const task = tasks.find(item => item._id === editId);
      if (task) openTaskDialog(task);
    } catch (error) { toast(error.message); }
  }
  if (deleteId) {
    if (!confirm("Delete this task? This cannot be undone.")) return;
    try {
      await api(`/api/tasks/${deleteId}`, { method: "DELETE" });
      toast("Task deleted.");
      await loadTasks();
    } catch (error) { toast(error.message); }
  }
});
$("taskForm").addEventListener("submit", async (event) => {
  event.preventDefault();
  const body = {
    title: $("taskTitle").value,
    description: $("taskDescription").value,
    status: $("taskStatus").value,
    priority: $("taskPriority").value,
    dueDate: $("taskDueDate").value || null
  };
  try {
    await api(editingTaskId ? `/api/tasks/${editingTaskId}` : "/api/tasks", {
      method: editingTaskId ? "PUT" : "POST",
      body: JSON.stringify(body)
    });
    $("taskDialog").close();
    toast(editingTaskId ? "Task updated." : "Task created.");
    await loadTasks();
  } catch (error) {
    $("taskMessage").textContent = error.message;
  }
});

showApp();

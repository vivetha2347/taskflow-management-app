const $ = (id) => document.getElementById(id);
let user = null, tasks = [], activeFilter = "all", editingId = null, isRegister = false, searchTimer;
const authScreen = $("authScreen"), appShell = $("appShell"), dialog = $("taskDialog");

async function api(url, options = {}) {
  const response = await fetch(url, { credentials: "same-origin", headers: { "Content-Type": "application/json", ...(options.headers || {}) }, ...options });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.message || "Request failed.");
  return data;
}
function showMessage(el, message) { el.textContent = message || ""; }
function setAuthMode(register) {
  isRegister = register;
  $("authTitle").textContent = register ? "Create your account" : "Welcome back";
  $("authSubtitle").textContent = register ? "A calmer way to manage your tasks." : "Sign in to keep your work moving.";
  $("nameWrap").classList.toggle("hidden", !register);
  $("name").required = register;
  $("authButton").textContent = register ? "Create account" : "Sign in";
  $("authSwitch").innerHTML = register ? 'Already have an account? <button type="button" class="link-button" id="switchAuth">Sign in</button>' : 'New here? <button type="button" class="link-button" id="switchAuth">Create an account</button>';
  $("switchAuth").onclick = () => setAuthMode(!isRegister);
  $("password").autocomplete = register ? "new-password" : "current-password";
  showMessage($("authMessage"), "");
}
$("switchAuth").onclick = () => setAuthMode(true);
$("authForm").addEventListener("submit", async e => {
  e.preventDefault(); showMessage($("authMessage"), "");
  const body = { email: $("email").value, password: $("password").value };
  if (isRegister) body.name = $("name").value;
  $("authButton").disabled = true;
  try {
    const data = await api(`/api/auth/${isRegister ? "register" : "login"}`, { method: "POST", body: JSON.stringify(body) });
    user = data.user; await enterApp();
  } catch (err) { showMessage($("authMessage"), err.message); }
  finally { $("authButton").disabled = false; }
});
async function enterApp() {
  authScreen.classList.add("hidden"); appShell.classList.remove("hidden");
  $("userName").textContent = user.name; $("userEmail").textContent = user.email; $("avatar").textContent = user.name[0].toUpperCase();
  await loadTasks();
}
async function loadTasks() {
  try { const data = await api("/api/tasks"); tasks = data.tasks; render(); }
  catch (err) { toast(err.message); if (err.message.toLowerCase().includes("log in")) signOut(false); }
}
function render() {
  const counts = { all: tasks.length, todo: tasks.filter(t=>t.status==="todo").length, "in-progress":tasks.filter(t=>t.status==="in-progress").length, completed:tasks.filter(t=>t.status==="completed").length };
  $("allCount").textContent=counts.all; $("todoCount").textContent=counts.todo; $("progressCount").textContent=counts["in-progress"]; $("doneCount").textContent=counts.completed;
  $("statTotal").textContent=counts.all; $("statProgress").textContent=counts["in-progress"]; $("statDone").textContent=counts.completed;
  const titles={all:"All tasks",todo:"To do","in-progress":"In progress",completed:"Completed"}; $("listTitle").textContent=titles[activeFilter];
  document.querySelectorAll(".nav-item").forEach(b=>b.classList.toggle("active",b.dataset.filter===activeFilter));
  const query=$("search").value.trim().toLowerCase();
  let visible=tasks.filter(t=>(activeFilter==="all"||t.status===activeFilter)&&(!query||t.title.toLowerCase().includes(query)||(t.description||"").toLowerCase().includes(query)));
  if($("sort").value==="oldest") visible.reverse();
  if($("sort").value==="due") visible.sort((a,b)=>(a.dueDate||"9999").localeCompare(b.dueDate||"9999"));
  $("taskList").innerHTML=visible.map(t=>`
    <article class="task-card">
      <div class="task-main"><div class="task-title-line"><h3>${escapeHtml(t.title)}</h3></div>
      ${t.description?`<p>${escapeHtml(t.description)}</p>`:""}
      <div class="task-meta"><span class="pill ${t.status}">${labelStatus(t.status)}</span><span class="pill ${t.priority}">${t.priority[0].toUpperCase()+t.priority.slice(1)} priority</span>${t.dueDate?`<span class="pill">Due ${new Date(t.dueDate).toLocaleDateString()}</span>`:""}</div></div>
      <div class="task-actions"><select aria-label="Change status" data-status="${t._id}"><option value="todo" ${t.status==="todo"?"selected":""}>To do</option><option value="in-progress" ${t.status==="in-progress"?"selected":""}>In progress</option><option value="completed" ${t.status==="completed"?"selected":""}>Completed</option></select><button class="icon-btn" data-edit="${t._id}">Edit</button><button class="icon-btn" data-delete="${t._id}">Delete</button></div>
    </article>`).join("");
  $("emptyState").classList.toggle("hidden",visible.length>0); $("taskList").classList.toggle("hidden",visible.length===0);
  document.querySelectorAll("[data-status]").forEach(el=>el.onchange=()=>updateTask(el.dataset.status,{status:el.value}));
  document.querySelectorAll("[data-edit]").forEach(el=>el.onclick=()=>openEdit(el.dataset.edit));
  document.querySelectorAll("[data-delete]").forEach(el=>el.onclick=()=>deleteTask(el.dataset.delete));
}
function labelStatus(s){return s==="todo"?"To do":s==="in-progress"?"In progress":"Completed"}
function escapeHtml(value){return String(value).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function openCreate(){editingId=null;$("dialogTitle").textContent="Create a task";$("taskTitle").value="";$("taskDescription").value="";$("taskPriority").value="medium";$("taskDue").value="";showMessage($("taskMessage"),"");$("saveTask").textContent="Save task";dialog.showModal();}
function openEdit(id){const t=tasks.find(x=>x._id===id);if(!t)return;editingId=id;$("dialogTitle").textContent="Edit task";$("taskTitle").value=t.title;$("taskDescription").value=t.description||"";$("taskPriority").value=t.priority;$("taskDue").value=t.dueDate?t.dueDate.slice(0,10):"";showMessage($("taskMessage"),"");$("saveTask").textContent="Save changes";dialog.showModal();}
$("taskForm").addEventListener("submit",async e=>{if(e.submitter?.value==="cancel")return;e.preventDefault();const body={title:$("taskTitle").value,description:$("taskDescription").value,priority:$("taskPriority").value,dueDate:$("taskDue").value||null};try{await api(editingId?`/api/tasks/${editingId}`:"/api/tasks",{method:editingId?"PATCH":"POST",body:JSON.stringify(body)});dialog.close();toast(editingId?"Task updated":"Task created");await loadTasks();}catch(err){showMessage($("taskMessage"),err.message);}});
async function updateTask(id,body){try{await api(`/api/tasks/${id}`,{method:"PATCH",body:JSON.stringify(body)});toast("Task status updated");await loadTasks();}catch(e){toast(e.message);}}
async function deleteTask(id){if(!confirm("Delete this task? This cannot be undone."))return;try{await api(`/api/tasks/${id}`,{method:"DELETE"});toast("Task deleted");await loadTasks();}catch(e){toast(e.message);}}
function toast(message){const el=$("toast");el.textContent=message;el.classList.add("show");clearTimeout(window.toastTimer);window.toastTimer=setTimeout(()=>el.classList.remove("show"),2400);}
document.querySelectorAll(".nav-item").forEach(b=>b.onclick=()=>{activeFilter=b.dataset.filter;render();});
$("addTaskTop").onclick=openCreate;$("emptyAdd").onclick=openCreate;
$("search").oninput=()=>{clearTimeout(searchTimer);searchTimer=setTimeout(render,120);};$("sort").onchange=render;
async function signOut(callApi=true){if(callApi)try{await api("/api/auth/logout",{method:"POST"});}catch{}user=null;tasks=[];appShell.classList.add("hidden");authScreen.classList.remove("hidden");$("authForm").reset();setAuthMode(false);}
$("logout").onclick=()=>signOut(); 
(async()=>{try{const data=await api("/api/auth/me");user=data.user;await enterApp();}catch{setAuthMode(false);}})();

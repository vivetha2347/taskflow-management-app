const express = require("express");
const Task = require("../models/Task");
const auth = require("../middleware/auth");
const router = express.Router();
router.use(auth);

router.get("/", async (req, res) => {
  const filter = { user: req.userId };
  if (["todo", "in-progress", "completed"].includes(req.query.status)) filter.status = req.query.status;
  if (req.query.search) filter.title = { $regex: String(req.query.search).slice(0, 80).replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), $options: "i" };
  const tasks = await Task.find(filter).sort({ createdAt: -1 }).lean();
  res.json({ tasks });
});

router.post("/", async (req, res) => {
  const { title, description, priority, dueDate } = req.body || {};
  if (!title || !String(title).trim()) return res.status(400).json({ message: "Task title is required." });
  const task = await Task.create({
    user: req.userId, title: String(title).trim(), description: description || "",
    priority: ["low", "medium", "high"].includes(priority) ? priority : "medium",
    dueDate: dueDate || null
  });
  res.status(201).json({ task });
});

router.patch("/:id", async (req, res) => {
  const allowed = ["title", "description", "status", "priority", "dueDate"];
  const update = {};
  for (const key of allowed) if (req.body && key in req.body) update[key] = req.body[key];
  if (update.status && !["todo", "in-progress", "completed"].includes(update.status)) return res.status(400).json({ message: "Invalid task status." });
  if (update.priority && !["low", "medium", "high"].includes(update.priority)) return res.status(400).json({ message: "Invalid priority." });
  const task = await Task.findOneAndUpdate({ _id: req.params.id, user: req.userId }, update, { new: true, runValidators: true });
  if (!task) return res.status(404).json({ message: "Task not found." });
  res.json({ task });
});

router.delete("/:id", async (req, res) => {
  const task = await Task.findOneAndDelete({ _id: req.params.id, user: req.userId });
  if (!task) return res.status(404).json({ message: "Task not found." });
  res.json({ message: "Task deleted." });
});

module.exports = router;

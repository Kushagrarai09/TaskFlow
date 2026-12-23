import Task from "../models/Task.js";
import Project from "../models/Project.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const statuses = ["todo", "in-progress", "completed"];
const priorities = ["low", "medium", "high"];

export const listTasks = asyncHandler(async (req, res) => {
  const tasks = await Task.find({ project: req.params.projectId })
    .sort({ createdAt: -1 }).populate("assignee", "name email")
    .populate("createdBy", "name email");
  res.json({ tasks });
});

export const createTask = asyncHandler(async (req, res) => {
  const { title, description = "", priority = "medium", dueDate, assignee } = req.body;
  if (!title?.trim()) return res.status(400).json({ message: "Task title is required" });
  if (!priorities.includes(priority)) return res.status(400).json({ message: "Invalid priority" });

  if (assignee) {
    const project = await Project.findById(req.params.projectId);
    const isMember = project.owner.equals(assignee) ||
      project.members.some((member) => member.equals(assignee));
    if (!isMember) return res.status(400).json({ message: "Assignee must be a project member" });
  }

  const task = await Task.create({
    title: title.trim(), description, priority, dueDate: dueDate || null,
    assignee: assignee || null, project: req.params.projectId, createdBy: req.user._id
  });
  res.status(201).json({ task });
});

export const updateTask = asyncHandler(async (req, res) => {
  const task = await Task.findById(req.params.id);
  if (!task) return res.status(404).json({ message: "Task not found" });

  const project = await Project.findById(task.project);
  const allowed = project.owner.equals(req.user._id) ||
    project.members.some((m) => m.equals(req.user._id));
  if (!allowed) return res.status(403).json({ message: "Access denied" });

  const { title, description, status, priority, dueDate, assignee } = req.body;
  if (status !== undefined && !statuses.includes(status)) {
    return res.status(400).json({ message: "Invalid task status" });
  }
  if (priority !== undefined && !priorities.includes(priority)) {
    return res.status(400).json({ message: "Invalid task priority" });
  }
  for (const key of ["title", "description", "status", "priority", "dueDate", "assignee"]) {
    if (req.body[key] !== undefined) task[key] = req.body[key];
  }
  await task.save();
  res.json({ task });
});

export const deleteTask = asyncHandler(async (req, res) => {
  const task = await Task.findById(req.params.id);
  if (!task) return res.status(404).json({ message: "Task not found" });
  const project = await Project.findById(task.project);
  const allowed = project.owner.equals(req.user._id);
  if (!allowed) return res.status(403).json({ message: "Only the project owner can delete tasks" });
  await task.deleteOne();
  res.json({ message: "Task deleted" });
});

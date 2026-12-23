import Project from "../models/Project.js";
import Task from "../models/Task.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const listProjects = asyncHandler(async (req, res) => {
  const projects = await Project.find({
    $or: [{ owner: req.user._id }, { members: req.user._id }]
  }).sort({ updatedAt: -1 }).populate("owner", "name email");
  res.json({ projects });
});

export const createProject = asyncHandler(async (req, res) => {
  const { name, description = "" } = req.body;
  if (!name?.trim()) return res.status(400).json({ message: "Project name is required" });
  const project = await Project.create({
    name: name.trim(), description, owner: req.user._id, members: [req.user._id]
  });
  res.status(201).json({ project });
});

export const getProject = asyncHandler(async (req, res) => {
  const project = await Project.findById(req.params.id).populate("owner", "name email")
    .populate("members", "name email");
  if (!project) return res.status(404).json({ message: "Project not found" });
  const allowed = project.owner._id.equals(req.user._id) ||
    project.members.some((m) => m._id.equals(req.user._id));
  if (!allowed) return res.status(403).json({ message: "Access denied" });
  res.json({ project });
});

export const updateProject = asyncHandler(async (req, res) => {
  const project = await Project.findOne({ _id: req.params.id, owner: req.user._id });
  if (!project) return res.status(404).json({ message: "Project not found or not owned by you" });
  if (req.body.name !== undefined) project.name = req.body.name;
  if (req.body.description !== undefined) project.description = req.body.description;
  await project.save();
  res.json({ project });
});

export const deleteProject = asyncHandler(async (req, res) => {
  const project = await Project.findOneAndDelete({ _id: req.params.id, owner: req.user._id });
  if (!project) return res.status(404).json({ message: "Project not found or not owned by you" });
  await Task.deleteMany({ project: project._id });
  res.json({ message: "Project and its tasks deleted" });
});

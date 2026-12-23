import Project from "../models/Project.js";
import Task from "../models/Task.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const summary = asyncHandler(async (req, res) => {
  const projects = await Project.find({
    $or: [{ owner: req.user._id }, { members: req.user._id }]
  }).select("_id");
  const projectIds = projects.map((p) => p._id);
  const [total, completed, inProgress, todo] = await Promise.all([
    Task.countDocuments({ project: { $in: projectIds } }),
    Task.countDocuments({ project: { $in: projectIds }, status: "completed" }),
    Task.countDocuments({ project: { $in: projectIds }, status: "in-progress" }),
    Task.countDocuments({ project: { $in: projectIds }, status: "todo" })
  ]);
  res.json({ summary: { projects: projects.length, totalTasks: total, completed, inProgress, todo } });
});

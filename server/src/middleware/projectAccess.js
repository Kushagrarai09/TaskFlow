import Project from "../models/Project.js";

export async function requireProjectMember(req, res, next) {
  const project = await Project.findById(req.params.projectId || req.params.id);
  if (!project) return res.status(404).json({ message: "Project not found" });

  const isMember = project.owner.equals(req.user._id) ||
    project.members.some((member) => member.equals(req.user._id));

  if (!isMember) return res.status(403).json({ message: "You do not have access to this project" });
  req.project = project;
  next();
}

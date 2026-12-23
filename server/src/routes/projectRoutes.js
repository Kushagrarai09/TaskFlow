import { Router } from "express";
import { createProject, deleteProject, getProject, listProjects, updateProject } from "../controllers/projectController.js";
import { createTask, listTasks } from "../controllers/taskController.js";
import { protect } from "../middleware/auth.js";
import { requireProjectMember } from "../middleware/projectAccess.js";

const router = Router();
router.use(protect);
router.get("/", listProjects);
router.post("/", createProject);
router.get("/:id", getProject);
router.patch("/:id", updateProject);
router.delete("/:id", deleteProject);
router.get("/:projectId/tasks", requireProjectMember, listTasks);
router.post("/:projectId/tasks", requireProjectMember, createTask);
export default router;

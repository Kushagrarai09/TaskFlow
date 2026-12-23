import { Router } from "express";
import { deleteTask, updateTask } from "../controllers/taskController.js";
import { protect } from "../middleware/auth.js";

const router = Router();
router.use(protect);
router.patch("/:id", updateTask);
router.delete("/:id", deleteTask);
export default router;

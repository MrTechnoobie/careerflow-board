import { Router } from "express";
import * as controller from "../controllers/jobs.controller";
import { authMiddleware } from "../middleware/auth";

const router = Router();

router.use(authMiddleware);

router.post("/", controller.createJob);
router.get("/", controller.getJobs);
router.patch("/:id/move", controller.moveJob);
router.get("/:id", controller.getJobById);
router.patch("/:id", controller.updateJob);
router.delete("/:id", controller.deleteJob);

export default router;

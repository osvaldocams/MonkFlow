import { Router } from "express";
import { getHealth } from "../controllers/health.controller.js";
import usersRouter from "./users.routes.js";

const router = Router();

router.get("/health", getHealth);
router.use("/users", usersRouter);

export default router;

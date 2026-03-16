import express from "express";
import {
  getAllTimers,
  getTimerById,
  createTimer,
  updateTimer,
  deleteTimer,
  toggleTimer,
  duplicateTimer
} from "../../controllers/timer/timerController.js";
import { validateTimer, validateTimerUpdate } from "../../middleware/timerValidation.js";

const router = express.Router();

router.get("/", getAllTimers);

router.get("/:id", getTimerById);

router.post("/", validateTimer, createTimer);

router.put("/:id", validateTimerUpdate, updateTimer);

router.delete("/:id", deleteTimer);

router.patch("/:id/toggle", toggleTimer);

router.post("/:id/duplicate", duplicateTimer);

export default router;

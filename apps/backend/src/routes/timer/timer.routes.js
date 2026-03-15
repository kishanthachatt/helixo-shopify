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

// Get all timers for the authenticated shop
router.get("/", getAllTimers);

// Get a single timer by ID
router.get("/:id", getTimerById);

// Create a new timer
router.post("/", validateTimer, createTimer);

// Update a timer
router.put("/:id", validateTimerUpdate, updateTimer);

// Delete a timer
router.delete("/:id", deleteTimer);

// Toggle timer status (pause/resume)
router.patch("/:id/toggle", toggleTimer);

// Duplicate a timer
router.post("/:id/duplicate", duplicateTimer);

export default router;
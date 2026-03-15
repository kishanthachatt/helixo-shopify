import express from "express";
import {
  getOverview,
  getTimerAnalytics,
  getTopPerformers,
  resetAnalytics
} from "../../controllers/analytics/analyticsController.js";

const router = express.Router();

// Get analytics overview for all timers
router.get("/overview", getOverview);

// Get detailed analytics for a specific timer
router.get("/timer/:id", getTimerAnalytics);

// Get top performing timers
router.get("/top-performers", getTopPerformers);

// Reset analytics for a timer
router.post("/timer/:id/reset", resetAnalytics);

export default router;
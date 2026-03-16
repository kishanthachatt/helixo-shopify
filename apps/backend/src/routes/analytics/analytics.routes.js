import express from "express";
import {
  getOverview,
  getTimerAnalytics,
  getTopPerformers,
  resetAnalytics
} from "../../controllers/analytics/analyticsController.js";

const router = express.Router();

router.get("/overview", getOverview);

router.get("/timer/:id", getTimerAnalytics);

router.get("/top-performers", getTopPerformers);

router.post("/timer/:id/reset", resetAnalytics);

export default router;

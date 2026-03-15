import express from "express";
import Timer from "../../models/timer/timer.model.js";

const router = express.Router();

/**
 * Get analytics overview for all timers
 */
router.get("/overview", async (req, res) => {
  try {
    const shopDomain = res.locals.shopify.session.shop;

    const timers = await Timer.find({ shopDomain });

    const analytics = {
      totalTimers: timers.length,
      activeTimers: timers.filter(t => t.status === "active").length,
      totalImpressions: timers.reduce((sum, t) => sum + (t.analytics?.impressions || 0), 0),
      timersByType: {
        fixed: timers.filter(t => t.type === "fixed").length,
        evergreen: timers.filter(t => t.type === "evergreen").length
      },
      timersByStatus: {
        active: timers.filter(t => t.status === "active").length,
        scheduled: timers.filter(t => t.status === "scheduled").length,
        expired: timers.filter(t => t.status === "expired").length,
        paused: timers.filter(t => t.status === "paused").length
      }
    };

    res.json({
      success: true,
      data: analytics
    });
  } catch (error) {
    console.error("Error fetching analytics overview:", error);
    res.status(500).json({
      success: false,
      error: "Failed to fetch analytics"
    });
  }
});

/**
 * Get detailed analytics for a specific timer
 */
router.get("/timer/:id", async (req, res) => {
  try {
    const shopDomain = res.locals.shopify.session.shop;
    const { id } = req.params;

    const timer = await Timer.findOne({ _id: id, shopDomain });

    if (!timer) {
      return res.status(404).json({
        success: false,
        error: "Timer not found"
      });
    }

    // Calculate additional metrics
    const now = new Date();
    let runtime = 0;

    if (timer.type === "fixed" && timer.settings.startDate) {
      const start = new Date(timer.settings.startDate);
      const end = timer.settings.endDate ? new Date(timer.settings.endDate) : now;

      if (start < now) {
        runtime = Math.min(now - start, end - start);
      }
    } else if (timer.type === "evergreen") {
      // For evergreen, we can't track individual session runtime
      // Just use time since creation as an approximation
      runtime = now - timer.createdAt;
    }

    const analytics = {
      impressions: timer.analytics?.impressions || 0,
      lastUpdated: timer.analytics?.lastUpdated || timer.updatedAt,
      runtime: Math.floor(runtime / 1000), // Convert to seconds
      averageImpressionsPerDay: 0
    };

    // Calculate average impressions per day
    if (runtime > 0) {
      const days = runtime / (1000 * 60 * 60 * 24);
      analytics.averageImpressionsPerDay = Math.round((analytics.impressions / days) * 100) / 100;
    }

    res.json({
      success: true,
      data: analytics
    });
  } catch (error) {
    console.error("Error fetching timer analytics:", error);
    res.status(500).json({
      success: false,
      error: "Failed to fetch timer analytics"
    });
  }
});

/**
 * Get top performing timers
 */
router.get("/top-performers", async (req, res) => {
  try {
    const shopDomain = res.locals.shopify.session.shop;
    const limit = parseInt(req.query.limit) || 5;

    const topTimers = await Timer.find({ shopDomain })
      .sort({ "analytics.impressions": -1 })
      .limit(limit)
      .select("name type status analytics targeting");

    res.json({
      success: true,
      data: topTimers
    });
  } catch (error) {
    console.error("Error fetching top performers:", error);
    res.status(500).json({
      success: false,
      error: "Failed to fetch top performers"
    });
  }
});

/**
 * Reset analytics for a timer
 */
router.post("/timer/:id/reset", async (req, res) => {
  try {
    const shopDomain = res.locals.shopify.session.shop;
    const { id } = req.params;

    const timer = await Timer.findOneAndUpdate(
      { _id: id, shopDomain },
      {
        "analytics.impressions": 0,
        "analytics.lastUpdated": new Date()
      },
      { new: true }
    );

    if (!timer) {
      return res.status(404).json({
        success: false,
        error: "Timer not found"
      });
    }

    res.json({
      success: true,
      message: "Analytics reset successfully",
      data: timer.analytics
    });
  } catch (error) {
    console.error("Error resetting analytics:", error);
    res.status(500).json({
      success: false,
      error: "Failed to reset analytics"
    });
  }
});

export default router;
import Timer from "../../models/timer/timer.model.js";

export const getOverview = async (req, res) => {
  try {
    
    const shopDomain = "helixo-timer-2.myshopify.com";
    const timers = await Timer.find({ shopDomain });

    const analytics = {
      totalTimers: timers.length,
      activeTimers: timers.filter(t => t.status === "active").length,
      totalImpressions: timers.reduce((sum, t) => sum + (t.impressions || 0), 0),
      timersByStatus: {
        active: timers.filter(t => t.status === "active").length,
        expired: timers.filter(t => t.status === "expired").length,
        paused: timers.filter(t => t.status === "paused").length
      }
    };

    res.json({ success: true, data: analytics });
  } catch (error) {
    console.error("Error fetching analytics overview:", error);
    res.status(500).json({ success: false, error: "Failed to fetch analytics" });
  }
};

export const getTimerAnalytics = async (req, res) => {
  try {
    const shopDomain = "helixo-timer-2.myshopify.com";
    const { id } = req.params;

    const timer = await Timer.findOne({ _id: id, shopDomain });
    if (!timer) {
      return res.status(404).json({ success: false, error: "Timer not found" });
    }

    const now = new Date();
    const start = new Date(timer.settings.startDate);
    const end = new Date(timer.settings.endDate);

    let runtime = 0;
    if (start < now) {
      runtime = Math.min(now - start, end - start);
    }

    const analytics = {
      impressions: timer.impressions || 0,
      lastUpdated: timer.updatedAt,
      runtime: Math.floor(runtime / 1000),
      averageImpressionsPerDay: 0
    };

    if (runtime > 0) {
      const days = runtime / (1000 * 60 * 60 * 24);
      analytics.averageImpressionsPerDay = Math.round((analytics.impressions / days) * 100) / 100;
    }

    res.json({ success: true, data: analytics });
  } catch (error) {
    console.error("Error fetching timer analytics:", error);
    res.status(500).json({ success: false, error: "Failed to fetch timer analytics" });
  }
};

export const getTopPerformers = async (req, res) => {
  try {
    const shopDomain = "helixo-timer-2.myshopify.com";
    const limit = parseInt(req.query.limit) || 5;

    const topTimers = await Timer.find({ shopDomain })
      .sort({ impressions: -1 })
      .limit(limit)
      .select("name status impressions promotionDescription");

    res.json({ success: true, data: topTimers });
  } catch (error) {
    console.error("Error fetching top performers:", error);
    res.status(500).json({ success: false, error: "Failed to fetch top performers" });
  }
};

export const resetAnalytics = async (req, res) => {
  try {
    const shopDomain = "helixo-timer-2.myshopify.com";
    const { id } = req.params;

    const timer = await Timer.findOneAndUpdate(
      { _id: id, shopDomain },
      {
        impressions: 0,
        updatedAt: new Date()
      },
      { new: true }
    );

    if (!timer) {
      return res.status(404).json({ success: false, error: "Timer not found" });
    }

    res.json({
      success: true,
      message: "Analytics reset successfully",
      data: { impressions: timer.impressions }
    });
  } catch (error) {
    console.error("Error resetting analytics:", error);
    res.status(500).json({ success: false, error: "Failed to reset analytics" });
  }
};

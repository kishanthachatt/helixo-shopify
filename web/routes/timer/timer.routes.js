import express from "express";
import Timer from "../../models/timer/timer.model.js";
import { validateTimerInput } from "../../utils/validation.js";

const router = express.Router();

/**
 * Get all timers for the authenticated shop
 */
router.get("/", async (req, res) => {
  try {
    const shopDomain = res.locals.shopify.session.shop;

    const timers = await Timer.find({ shopDomain }).sort({ createdAt: -1 });

    // Update status for fixed timers based on current time
    timers.forEach(timer => timer.updateStatus());

    res.json({
      success: true,
      data: timers
    });
  } catch (error) {
    console.error("Error fetching timers:", error);
    res.status(500).json({
      success: false,
      error: "Failed to fetch timers"
    });
  }
});

/**
 * Get a single timer by ID
 */
router.get("/:id", async (req, res) => {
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

    timer.updateStatus();

    res.json({
      success: true,
      data: timer
    });
  } catch (error) {
    console.error("Error fetching timer:", error);
    res.status(500).json({
      success: false,
      error: "Failed to fetch timer"
    });
  }
});

/**
 * Create a new timer
 */
router.post("/", async (req, res) => {
  try {
    const shopDomain = res.locals.shopify.session.shop;
    const timerData = req.body;

    // Validate input
    const validation = validateTimerInput(timerData);
    if (!validation.valid) {
      return res.status(400).json({
        success: false,
        error: validation.error
      });
    }

    // Check for existing active timers if needed
    if (timerData.targeting.scope === "all") {
      const existingActive = await Timer.findOne({
        shopDomain,
        "targeting.scope": "all",
        status: "active"
      });

      if (existingActive) {
        return res.status(400).json({
          success: false,
          error: "An active timer already exists for all products. Please deactivate it first."
        });
      }
    }

    // Create new timer
    const timer = new Timer({
      ...timerData,
      shopDomain,
      analytics: {
        impressions: 0,
        lastUpdated: new Date()
      }
    });

    // Set initial status
    timer.updateStatus();

    await timer.save();

    res.status(201).json({
      success: true,
      data: timer
    });
  } catch (error) {
    console.error("Error creating timer:", error);
    res.status(500).json({
      success: false,
      error: "Failed to create timer"
    });
  }
});

/**
 * Update a timer
 */
router.put("/:id", async (req, res) => {
  try {
    const shopDomain = res.locals.shopify.session.shop;
    const { id } = req.params;
    const updates = req.body;

    // Validate input if provided
    if (updates.settings || updates.type || updates.targeting) {
      const validation = validateTimerInput(updates);
      if (!validation.valid) {
        return res.status(400).json({
          success: false,
          error: validation.error
        });
      }
    }

    const timer = await Timer.findOneAndUpdate(
      { _id: id, shopDomain },
      { ...updates, updatedAt: new Date() },
      { new: true, runValidators: true }
    );

    if (!timer) {
      return res.status(404).json({
        success: false,
        error: "Timer not found"
      });
    }

    timer.updateStatus();
    await timer.save();

    res.json({
      success: true,
      data: timer
    });
  } catch (error) {
    console.error("Error updating timer:", error);
    res.status(500).json({
      success: false,
      error: "Failed to update timer"
    });
  }
});

/**
 * Delete a timer
 */
router.delete("/:id", async (req, res) => {
  try {
    const shopDomain = res.locals.shopify.session.shop;
    const { id } = req.params;

    const timer = await Timer.findOneAndDelete({ _id: id, shopDomain });

    if (!timer) {
      return res.status(404).json({
        success: false,
        error: "Timer not found"
      });
    }

    res.json({
      success: true,
      message: "Timer deleted successfully"
    });
  } catch (error) {
    console.error("Error deleting timer:", error);
    res.status(500).json({
      success: false,
      error: "Failed to delete timer"
    });
  }
});

/**
 * Toggle timer status (pause/resume)
 */
router.patch("/:id/toggle", async (req, res) => {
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

    // Toggle between active and paused
    if (timer.status === "active") {
      timer.status = "paused";
    } else if (timer.status === "paused") {
      timer.status = "active";
    } else {
      return res.status(400).json({
        success: false,
        error: "Timer cannot be toggled in its current state"
      });
    }

    await timer.save();

    res.json({
      success: true,
      data: timer
    });
  } catch (error) {
    console.error("Error toggling timer:", error);
    res.status(500).json({
      success: false,
      error: "Failed to toggle timer"
    });
  }
});

/**
 * Duplicate a timer
 */
router.post("/:id/duplicate", async (req, res) => {
  try {
    const shopDomain = res.locals.shopify.session.shop;
    const { id } = req.params;

    const originalTimer = await Timer.findOne({ _id: id, shopDomain });

    if (!originalTimer) {
      return res.status(404).json({
        success: false,
        error: "Timer not found"
      });
    }

    // Create a copy with modified name
    const timerData = originalTimer.toObject();
    delete timerData._id;
    delete timerData.analytics;
    delete timerData.createdAt;
    delete timerData.updatedAt;

    timerData.name = `${timerData.name} (Copy)`;
    timerData.status = "paused"; // Start duplicates as paused

    const newTimer = new Timer({
      ...timerData,
      shopDomain,
      analytics: {
        impressions: 0,
        lastUpdated: new Date()
      }
    });

    await newTimer.save();

    res.status(201).json({
      success: true,
      data: newTimer
    });
  } catch (error) {
    console.error("Error duplicating timer:", error);
    res.status(500).json({
      success: false,
      error: "Failed to duplicate timer"
    });
  }
});

export default router;
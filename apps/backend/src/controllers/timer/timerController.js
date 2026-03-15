import Timer from "../../models/timer/timer.model.js";

export const getAllTimers = async (req, res) => {
  try {
    const shopDomain = res.locals.shopify.session.shop;
    const timers = await Timer.find({ shopDomain }).sort({ createdAt: -1 });
    timers.forEach(timer => timer.updateStatus());

    res.json({ success: true, data: timers });
  } catch (error) {
    console.error("Error fetching timers:", error);
    res.status(500).json({ success: false, error: "Failed to fetch timers" });
  }
};

export const getTimerById = async (req, res) => {
  try {
    const shopDomain = res.locals.shopify.session.shop;
    const { id } = req.params;

    const timer = await Timer.findOne({ _id: id, shopDomain });
    if (!timer) {
      return res.status(404).json({ success: false, error: "Timer not found" });
    }

    timer.updateStatus();
    res.json({ success: true, data: timer });
  } catch (error) {
    console.error("Error fetching timer:", error);
    res.status(500).json({ success: false, error: "Failed to fetch timer" });
  }
};

export const createTimer = async (req, res) => {
  try {
    const shopDomain = res.locals.shopify.session.shop;
    const timerData = req.body;

    // Check for existing active timer if needed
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

    const timer = new Timer({ ...timerData, shopDomain });
    timer.updateStatus();
    await timer.save();

    res.status(201).json({ success: true, data: timer });
  } catch (error) {
    console.error("Error creating timer:", error);
    res.status(500).json({ success: false, error: "Failed to create timer" });
  }
};

export const updateTimer = async (req, res) => {
  try {
    const shopDomain = res.locals.shopify.session.shop;
    const { id } = req.params;

    const timer = await Timer.findOneAndUpdate(
      { _id: id, shopDomain },
      { ...req.body, updatedAt: new Date() },
      { new: true, runValidators: true }
    );

    if (!timer) {
      return res.status(404).json({ success: false, error: "Timer not found" });
    }

    timer.updateStatus();
    await timer.save();

    res.json({ success: true, data: timer });
  } catch (error) {
    console.error("Error updating timer:", error);
    res.status(500).json({ success: false, error: "Failed to update timer" });
  }
};

export const deleteTimer = async (req, res) => {
  try {
    const shopDomain = res.locals.shopify.session.shop;
    const { id } = req.params;

    const timer = await Timer.findOneAndDelete({ _id: id, shopDomain });
    if (!timer) {
      return res.status(404).json({ success: false, error: "Timer not found" });
    }

    res.json({ success: true, message: "Timer deleted successfully" });
  } catch (error) {
    console.error("Error deleting timer:", error);
    res.status(500).json({ success: false, error: "Failed to delete timer" });
  }
};

export const toggleTimer = async (req, res) => {
  try {
    const shopDomain = res.locals.shopify.session.shop;
    const { id } = req.params;

    const timer = await Timer.findOne({ _id: id, shopDomain });
    if (!timer) {
      return res.status(404).json({ success: false, error: "Timer not found" });
    }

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
    res.json({ success: true, data: timer });
  } catch (error) {
    console.error("Error toggling timer:", error);
    res.status(500).json({ success: false, error: "Failed to toggle timer" });
  }
};

export const duplicateTimer = async (req, res) => {
  try {
    const shopDomain = res.locals.shopify.session.shop;
    const { id } = req.params;

    const originalTimer = await Timer.findOne({ _id: id, shopDomain });
    if (!originalTimer) {
      return res.status(404).json({ success: false, error: "Timer not found" });
    }

    const timerData = originalTimer.toObject();
    delete timerData._id;
    delete timerData.analytics;
    delete timerData.createdAt;
    delete timerData.updatedAt;

    timerData.name = `${timerData.name} (Copy)`;
    timerData.status = "paused";

    const newTimer = new Timer({ ...timerData, shopDomain });
    await newTimer.save();

    res.status(201).json({ success: true, data: newTimer });
  } catch (error) {
    console.error("Error duplicating timer:", error);
    res.status(500).json({ success: false, error: "Failed to duplicate timer" });
  }
};
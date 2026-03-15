import { validateTimerInput } from "../utils/validation.js";

export const validateTimer = (req, res, next) => {
  const validation = validateTimerInput(req.body);
  if (!validation.valid) {
    return res.status(400).json({
      success: false,
      error: validation.error
    });
  }
  next();
};

export const validateTimerUpdate = (req, res, next) => {
  const updates = req.body;

  // Only validate if specific fields are being updated
  if (updates.settings || updates.type || updates.targeting) {
    const validation = validateTimerInput(updates);
    if (!validation.valid) {
      return res.status(400).json({
        success: false,
        error: validation.error
      });
    }
  }
  next();
};
import mongoose from "mongoose";
import timerSchema from "./timerSchema.js";
import { timerMethods, timerStatics } from "./timerMethods.js";

// Update the updatedAt timestamp on save
timerSchema.pre("save", function(next) {
  this.updatedAt = new Date();
  next();
});

// Add instance methods
timerSchema.methods.isActive = timerMethods.isActive;
timerSchema.methods.updateStatus = timerMethods.updateStatus;

// Add static methods
timerSchema.statics.findActiveForShop = timerStatics.findActiveForShop;

const Timer = mongoose.model("Timer", timerSchema);

export default Timer;
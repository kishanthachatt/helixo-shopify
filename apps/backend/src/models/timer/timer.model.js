import mongoose from "mongoose";
import timerSchema from "./timerSchema.js";
import { timerMethods, timerStatics } from "./timerMethods.js";

timerSchema.pre("save", function(next) {
  this.updatedAt = new Date();
  next();
});

timerSchema.methods.isActive = timerMethods.isActive;
timerSchema.methods.updateStatus = timerMethods.updateStatus;

timerSchema.statics.findActiveForShop = timerStatics.findActiveForShop;

const Timer = mongoose.model("Timer", timerSchema);

export default Timer;

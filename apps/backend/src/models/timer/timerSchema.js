import mongoose from "mongoose";

const timerSchema = new mongoose.Schema({
  
  shopDomain: {
    type: String,
    required: true,
    index: true,
    default: "helixo-timer-2.myshopify.com"
  },

  name: {
    type: String,
    required: true,
    trim: true
  },

  promotionDescription: {
    type: String,
    trim: true,
    default: ""
  },

  settings: {
    startDate: {
      type: Date,
      required: true
    },
    endDate: {
      type: Date,
      required: true
    }
  },

  appearance: {
    backgroundColor: {
      type: String,
      default: "#00ff00"
    },
    fontSize: {
      type: String,
      enum: ["small", "medium", "large"],
      default: "medium"
    },
    position: {
      type: String,
      enum: ["top", "bottom"],
      default: "top"
    }
  },

  urgencyNotification: {
    type: String,
    enum: ["pulse", "flash", "shake", "none"],
    default: "pulse"
  },

  targeting: {
    scope: {
      type: String,
      enum: ["all", "products"],
      default: "all"
    },
    productIds: [{
      type: String
    }]
  },

  status: {
    type: String,
    enum: ["active", "expired", "paused"],
    default: "active",
    index: true
  },

  impressions: {
    type: Number,
    default: 0
  },

  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

timerSchema.pre("save", function(next) {
  this.updatedAt = new Date();
  next();
});

timerSchema.index({ shopDomain: 1, status: 1 });

export default timerSchema;

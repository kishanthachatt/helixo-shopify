import mongoose from "mongoose";

const timerSchema = new mongoose.Schema({
  // Shop identification
  shopDomain: {
    type: String,
    required: true,
    index: true
  },

  // Timer name for merchant reference
  name: {
    type: String,
    required: true,
    trim: true
  },

  // Timer status
  status: {
    type: String,
    enum: ["active", "scheduled", "expired", "paused"],
    default: "scheduled",
    index: true
  },

  // Timer type
  type: {
    type: String,
    enum: ["fixed", "evergreen"],
    required: true
  },

  // Targeting configuration
  targeting: {
    scope: {
      type: String,
      enum: ["all", "products", "collections"],
      default: "all"
    },
    resourceIds: [{
      type: String // Store Shopify product/collection IDs
    }]
  },

  // Timer settings
  settings: {
    // For fixed timers
    startDate: {
      type: Date,
      required: function() {
        return this.type === "fixed";
      }
    },
    endDate: {
      type: Date,
      required: function() {
        return this.type === "fixed";
      }
    },

    // For evergreen timers (duration in seconds)
    duration: {
      type: Number,
      required: function() {
        return this.type === "evergreen";
      },
      min: 60, // Minimum 1 minute
      max: 604800 // Maximum 7 days
    },

    // Reset behavior for evergreen timers
    resetOnExpiry: {
      type: Boolean,
      default: true
    }
  },

  // Appearance customization
  appearance: {
    position: {
      type: String,
      enum: ["top", "bottom", "inline"],
      default: "top"
    },
    backgroundColor: {
      type: String,
      default: "#ff6b6b"
    },
    textColor: {
      type: String,
      default: "#ffffff"
    },
    fontSize: {
      type: String,
      enum: ["small", "medium", "large"],
      default: "medium"
    },
    text: {
      prefix: {
        type: String,
        default: "Hurry! Offer ends in"
      },
      suffix: {
        type: String,
        default: ""
      },
      expiredMessage: {
        type: String,
        default: "Offer has expired"
      }
    },
    urgencyThreshold: {
      type: Number,
      default: 3600 // Show urgency when less than 1 hour remains
    },
    urgencyColor: {
      type: String,
      default: "#ff0000"
    },
    showDays: {
      type: Boolean,
      default: true
    },
    showHours: {
      type: Boolean,
      default: true
    },
    showMinutes: {
      type: Boolean,
      default: true
    },
    showSeconds: {
      type: Boolean,
      default: true
    }
  },

  // Analytics data
  analytics: {
    impressions: {
      type: Number,
      default: 0
    },
    lastUpdated: {
      type: Date,
      default: Date.now
    }
  },

  // Metadata
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

// Indexes for performance
timerSchema.index({ shopDomain: 1, status: 1 });
timerSchema.index({ shopDomain: 1, "targeting.scope": 1 });
timerSchema.index({ "settings.startDate": 1, "settings.endDate": 1 });

export default timerSchema;
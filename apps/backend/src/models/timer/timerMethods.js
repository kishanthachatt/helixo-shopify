// Timer instance methods
export const timerMethods = {
  // Method to check if timer is currently active
  isActive: function() {
    const now = new Date();

    if (this.type === "fixed") {
      return this.settings.startDate <= now && this.settings.endDate > now;
    }

    // Evergreen timers are always active unless explicitly paused
    return this.status === "active";
  },

  // Method to update timer status based on dates
  updateStatus: function() {
    if (this.type === "fixed") {
      const now = new Date();

      if (now < this.settings.startDate) {
        this.status = "scheduled";
      } else if (now >= this.settings.startDate && now < this.settings.endDate) {
        this.status = "active";
      } else {
        this.status = "expired";
      }
    }
    // Evergreen timers don't auto-update status
  }
};

// Timer static methods
export const timerStatics = {
  // Find active timers for a shop
  findActiveForShop: async function(shopDomain, productId = null, collectionId = null) {
    const now = new Date();

    const query = {
      shopDomain,
      $or: [
        // Fixed timers that are currently active
        {
          type: "fixed",
          status: "active",
          "settings.startDate": { $lte: now },
          "settings.endDate": { $gt: now }
        },
        // Evergreen timers that are active
        {
          type: "evergreen",
          status: "active"
        }
      ]
    };

    // Add targeting conditions if provided
    if (productId || collectionId) {
      query.$and = [
        {
          $or: [
            { "targeting.scope": "all" },
            productId ? {
              "targeting.scope": "products",
              "targeting.resourceIds": productId
            } : {},
            collectionId ? {
              "targeting.scope": "collections",
              "targeting.resourceIds": collectionId
            } : {}
          ].filter(obj => Object.keys(obj).length > 0)
        }
      ];
    }

    return this.find(query);
  }
};
export const timerMethods = {
  
  isActive: function() {
    const now = new Date();
    return this.status === "active" &&
           this.settings.startDate <= now &&
           this.settings.endDate > now;
  },

  updateStatus: function() {
    const now = new Date();

    if (this.settings.endDate < now) {
      this.status = "expired";
    } else if (this.settings.startDate <= now && this.settings.endDate > now) {
      if (this.status !== "paused") {
        this.status = "active";
      }
    }

    return this.status;
  }
};

export const timerStatics = {
  
  findActiveForShop: async function(shopDomain) {
    const now = new Date();
    return this.find({
      shopDomain,
      status: "active",
      "settings.startDate": { $lte: now },
      "settings.endDate": { $gt: now }
    });
  }
};

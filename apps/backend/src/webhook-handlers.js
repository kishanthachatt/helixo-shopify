const webhookHandlers = {
  
  APP_UNINSTALLED: {
    deliveryMethod: "http",
    callbackUrl: "/api/webhooks",
    callback: async (topic, shop, body, webhookId) => {
      console.log(`App uninstalled from shop: ${shop}`);

      try {
        const Timer = (await import("./models/timer/timer.model.js")).default;

        await Timer.deleteMany({ shopDomain: shop });

        console.log(`Cleaned up data for shop: ${shop}`);
      } catch (error) {
        console.error(`Failed to clean up data for shop ${shop}:`, error);
      }
    },
  },

  CUSTOMERS_DATA_REQUEST: {
    deliveryMethod: "http",
    callbackUrl: "/api/webhooks",
    callback: async (topic, shop, body, webhookId) => {
      console.log(`Customer data request from shop: ${shop}`);
      
    },
  },

  CUSTOMERS_REDACT: {
    deliveryMethod: "http",
    callbackUrl: "/api/webhooks",
    callback: async (topic, shop, body, webhookId) => {
      console.log(`Customer redact request from shop: ${shop}`);
      
    },
  },

  SHOP_REDACT: {
    deliveryMethod: "http",
    callbackUrl: "/api/webhooks",
    callback: async (topic, shop, body, webhookId) => {
      console.log(`Shop redact request from shop: ${shop}`);

      try {
        const Timer = (await import("./models/timer/timer.model.js")).default;

        await Timer.deleteMany({ shopDomain: shop });

        console.log(`Redacted all data for shop: ${shop}`);
      } catch (error) {
        console.error(`Failed to redact data for shop ${shop}:`, error);
      }
    },
  },
};

export default webhookHandlers;

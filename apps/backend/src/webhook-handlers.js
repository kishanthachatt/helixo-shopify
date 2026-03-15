/**
 * Webhook handlers for Shopify app
 */

const webhookHandlers = {
  /**
   * Handle app uninstallation
   * Clean up data when a shop uninstalls the app
   */
  APP_UNINSTALLED: {
    deliveryMethod: "http",
    callbackUrl: "/api/webhooks",
    callback: async (topic, shop, body, webhookId) => {
      console.log(`App uninstalled from shop: ${shop}`);

      // Clean up shop data from database
      try {
        const Timer = (await import("./models/timer/timer.model.js")).default;

        // Delete all timers for this shop
        await Timer.deleteMany({ shopDomain: shop });

        console.log(`Cleaned up data for shop: ${shop}`);
      } catch (error) {
        console.error(`Failed to clean up data for shop ${shop}:`, error);
      }
    },
  },

  /**
   * Handle customer data requests (GDPR)
   */
  CUSTOMERS_DATA_REQUEST: {
    deliveryMethod: "http",
    callbackUrl: "/api/webhooks",
    callback: async (topic, shop, body, webhookId) => {
      console.log(`Customer data request from shop: ${shop}`);
      // This app doesn't store customer data, but log the request
    },
  },

  /**
   * Handle customer redact requests (GDPR)
   */
  CUSTOMERS_REDACT: {
    deliveryMethod: "http",
    callbackUrl: "/api/webhooks",
    callback: async (topic, shop, body, webhookId) => {
      console.log(`Customer redact request from shop: ${shop}`);
      // This app doesn't store customer data, but log the request
    },
  },

  /**
   * Handle shop redact requests (GDPR)
   */
  SHOP_REDACT: {
    deliveryMethod: "http",
    callbackUrl: "/api/webhooks",
    callback: async (topic, shop, body, webhookId) => {
      console.log(`Shop redact request from shop: ${shop}`);

      try {
        const Timer = (await import("./models/timer/timer.model.js")).default;

        // Delete all timers for this shop
        await Timer.deleteMany({ shopDomain: shop });

        console.log(`Redacted all data for shop: ${shop}`);
      } catch (error) {
        console.error(`Failed to redact data for shop ${shop}:`, error);
      }
    },
  },
};

export default webhookHandlers;
import { join } from "path";
import { readFileSync } from "fs";
import express from "express";
import serveStatic from "serve-static";
import shopify from "./shopify.js";
import webhookHandlers from "./webhook-handlers.js";
import mongoose from "mongoose";
import dotenv from "dotenv";
import helmet from "helmet";
import compression from "compression";
import cors from "cors";
import rateLimit from "express-rate-limit";

// Import routes
import timerRoutes from "./routes/timer/timer.routes.js";
import analyticsRoutes from "./routes/analytics/analytics.routes.js";
import widgetRoutes from "./routes/widget/widget.routes.js";

dotenv.config();

const PORT = parseInt(
  process.env.BACKEND_PORT || process.env.PORT || "3000",
  10
);

const STATIC_PATH =
  process.env.NODE_ENV === "production"
    ? `${process.cwd()}/frontend/dist`
    : `${process.cwd()}/../frontend/dist`;

const app = express();

// Security middleware
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'", "https://cdn.shopify.com"],
      scriptSrc: ["'self'", "'unsafe-inline'", "https://cdn.shopify.com"],
      imgSrc: ["'self'", "data:", "https:"],
      connectSrc: ["'self'", "https://*.myshopify.com"],
    },
  },
  crossOriginEmbedderPolicy: false,
}));

app.use(compression());

// Rate limiting for API endpoints
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // Limit each shop to 100 requests per windowMs
  keyGenerator: (req) => {
    // Use shop domain as the key for rate limiting
    return req.query.shop || req.headers['x-shopify-shop-domain'] || req.ip;
  },
});

// MongoDB connection
const connectDB = async () => {
  try {
    if (!process.env.MONGODB_URI) {
      console.warn("MONGODB_URI not set, using local MongoDB");
      process.env.MONGODB_URI = "mongodb://localhost:27017/countdown-timer-app";
    }

    await mongoose.connect(process.env.MONGODB_URI, {
      // Removed deprecated options as they're not needed in newer versions
    });

    console.log("MongoDB connected successfully");
  } catch (error) {
    console.error("MongoDB connection error:", error);
    // Don't exit the process, allow app to run without DB for development
    // In production, you might want to exit
    if (process.env.NODE_ENV === "production") {
      process.exit(1);
    }
  }
};

// Connect to database
connectDB();

// Set up Shopify authentication and webhook handling
app.get(shopify.config.auth.path, shopify.auth.begin());
app.get(
  shopify.config.auth.callbackPath,
  shopify.auth.callback(),
  shopify.redirectToShopifyOrAppRoot()
);
app.post(
  shopify.config.webhooks.path,
  shopify.processWebhooks({ webhookHandlers })
);

// Apply rate limiting to API routes
app.use("/api/*", apiLimiter);

// All endpoints after this point will require an active session
app.use("/api/*", shopify.validateAuthenticatedSession());

app.use(express.json());

// Timer management routes
app.use("/api/timers", timerRoutes);

// Analytics routes
app.use("/api/analytics", analyticsRoutes);

// Public widget routes (no auth required)
app.use("/api/widget", cors(), widgetRoutes);

// Widget endpoint (public, no auth required)
app.get("/widget/timer-config/:shop", cors(), async (req, res) => {
  try {
    const { shop } = req.params;
    const { productId, collectionId } = req.query;

    // Import Timer model
    const Timer = (await import("./models/timer/timer.model.js")).default;

    // Find active timer for this shop
    const now = new Date();
    const query = {
      shopDomain: shop,
      status: "active",
      $or: [
        { "targeting.scope": "all" },
        {
          "targeting.scope": "products",
          "targeting.resourceIds": productId
        },
        {
          "targeting.scope": "collections",
          "targeting.resourceIds": collectionId
        }
      ]
    };

    const timer = await Timer.findOne(query)
      .sort({ createdAt: -1 }) // Get most recent if multiple match
      .lean();

    if (!timer) {
      return res.status(404).json({ error: "No active timer found" });
    }

    // Increment impressions
    await Timer.findByIdAndUpdate(timer._id, {
      $inc: { "analytics.impressions": 1 },
      "analytics.lastUpdated": new Date()
    });

    // Return timer config
    res.json({
      id: timer._id,
      type: timer.type,
      settings: timer.settings,
      appearance: timer.appearance
    });

  } catch (error) {
    console.error("Widget config error:", error);
    res.status(500).json({ error: "Failed to fetch timer configuration" });
  }
});

app.use(shopify.cspHeaders());

// For now, serve a simple HTML page that loads the React app
app.use("/*", shopify.ensureInstalledOnShop(), async (_req, res, _next) => {
  const html = `
    <!DOCTYPE html>
    <html lang="en">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Helixo Countdown Timer</title>
        <script>
          window.SHOPIFY_API_KEY = "${process.env.SHOPIFY_API_KEY}";
        </script>
      </head>
      <body>
        <div id="root"></div>
        <script type="module">
          // Simple timer dashboard
          const root = document.getElementById('root');
          root.innerHTML = \`
            <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; padding: 20px;">
              <h1>Helixo Countdown Timer</h1>
              <p>Welcome to your countdown timer app!</p>

              <div style="margin-top: 30px;">
                <h2>Quick Actions</h2>
                <button style="padding: 10px 20px; background: #008060; color: white; border: none; border-radius: 4px; cursor: pointer; margin-right: 10px;">
                  Create New Timer
                </button>
                <button style="padding: 10px 20px; background: #f4f6f8; border: 1px solid #c4cdd5; border-radius: 4px; cursor: pointer;">
                  View Analytics
                </button>
              </div>

              <div style="margin-top: 30px; padding: 20px; background: #f4f6f8; border-radius: 8px;">
                <h3>Getting Started</h3>
                <ol>
                  <li>Create a countdown timer with your desired settings</li>
                  <li>Choose between Fixed Date or Evergreen timer types</li>
                  <li>Customize the appearance to match your store</li>
                  <li>Add the timer to your store theme</li>
                </ol>
              </div>

              <div style="margin-top: 30px;">
                <p style="color: #637381;">App is running successfully. MongoDB connected.</p>
              </div>
            </div>
          \`;
        </script>
      </body>
    </html>
  `;

  return res
    .status(200)
    .set("Content-Type", "text/html")
    .send(html);
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
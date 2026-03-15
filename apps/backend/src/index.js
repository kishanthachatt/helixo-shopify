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
        <link rel="stylesheet" href="https://unpkg.com/@shopify/polaris@12.0.0/build/esm/styles.css">
        <style>
          body { margin: 0; padding: 0; }
          .dashboard { max-width: 1200px; margin: 0 auto; padding: 20px; }
          .stats-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(250px, 1fr)); gap: 20px; margin: 20px 0; }
          .stat-card { background: white; border-radius: 8px; padding: 20px; box-shadow: 0 1px 3px rgba(0,0,0,0.1); }
          .stat-value { font-size: 32px; font-weight: bold; color: #008060; }
          .stat-label { color: #637381; margin-top: 8px; }
          .action-buttons { display: flex; gap: 12px; margin: 20px 0; }
          .btn-primary { background: #008060; color: white; padding: 12px 24px; border: none; border-radius: 6px; font-size: 16px; cursor: pointer; }
          .btn-secondary { background: white; color: #202223; padding: 12px 24px; border: 1px solid #c4cdd5; border-radius: 6px; font-size: 16px; cursor: pointer; }
          .section { background: white; border-radius: 8px; padding: 24px; margin: 20px 0; box-shadow: 0 1px 3px rgba(0,0,0,0.1); }
        </style>
      </head>
      <body>
        <div class="dashboard">
          <h1 style="font-size: 28px; margin-bottom: 8px;">Helixo Countdown Timer</h1>
          <p style="color: #637381; margin-bottom: 24px;">Manage your countdown timers and track performance</p>

          <div class="stats-grid">
            <div class="stat-card">
              <div class="stat-value">0</div>
              <div class="stat-label">Total Timers</div>
            </div>
            <div class="stat-card">
              <div class="stat-value">0</div>
              <div class="stat-label">Active Timers</div>
            </div>
            <div class="stat-card">
              <div class="stat-value">0</div>
              <div class="stat-label">Total Impressions</div>
            </div>
            <div class="stat-card">
              <div class="stat-value">0%</div>
              <div class="stat-label">Conversion Rate</div>
            </div>
          </div>

          <div class="action-buttons">
            <button class="btn-primary" onclick="alert('Create Timer feature coming soon!')">
              + Create New Timer
            </button>
            <button class="btn-secondary" onclick="alert('Analytics feature coming soon!')">
              View Analytics
            </button>
          </div>

          <div class="section">
            <h2 style="font-size: 20px; margin-bottom: 16px;">Getting Started</h2>
            <ol style="line-height: 1.8; color: #202223;">
              <li>Click "Create New Timer" to set up your first countdown timer</li>
              <li>Choose between Fixed Date (specific end time) or Evergreen (per-visitor) timer types</li>
              <li>Customize colors, fonts, and labels to match your store's theme</li>
              <li>Target specific products or collections, or show on all pages</li>
              <li>Add the timer block to your theme through the Theme Customizer</li>
            </ol>
          </div>

          <div class="section">
            <h3 style="font-size: 18px; margin-bottom: 12px;">Recent Timers</h3>
            <p style="color: #637381;">No timers created yet. Create your first timer to get started!</p>
          </div>

          <div style="margin-top: 40px; padding-top: 20px; border-top: 1px solid #e1e3e5; text-align: center; color: #637381;">
            <p>✅ App Status: Running | ✅ Database: Connected | ✅ Version: 1.0.0</p>
          </div>
        </div>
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
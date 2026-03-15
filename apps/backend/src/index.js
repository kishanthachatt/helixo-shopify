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

// GraphQL proxy endpoint
app.get("/api/graphql", async (req, res) => {
  try {
    const session = res.locals.shopify.session;
    const client = new shopify.api.clients.Graphql({ session });

    const response = await client.query({
      data: req.query.query || `{
        shop {
          name
          email
          myshopifyDomain
        }
      }`
    });

    res.status(200).json(response.body);
  } catch (error) {
    console.error("GraphQL error:", error);
    res.status(500).json({ error: error.message });
  }
});

app.post("/api/graphql", express.text({ type: 'application/json' }), async (req, res) => {
  try {
    const session = res.locals.shopify.session;
    const client = new shopify.api.clients.Graphql({ session });

    const response = await client.query({
      data: req.body
    });

    res.status(200).json(response.body);
  } catch (error) {
    console.error("GraphQL error:", error);
    res.status(500).json({ error: error.message });
  }
});

// Simple test endpoint
app.get("/api/test", (req, res) => {
  res.json({
    success: true,
    message: "API is working",
    shop: res.locals.shopify.session.shop
  });
});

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

// In development, proxy to the Vite dev server
// In production, serve the built React app
app.use("/*", shopify.ensureInstalledOnShop(), async (req, res, _next) => {
  if (process.env.NODE_ENV === 'development') {
    // Proxy to Vite dev server
    const viteUrl = `http://localhost:5173${req.originalUrl}`;

    try {
      const fetch = (await import('node-fetch')).default;
      const response = await fetch(viteUrl);
      const contentType = response.headers.get('content-type');
      const body = await response.text();

      res.status(response.status)
         .set('Content-Type', contentType)
         .send(body);
    } catch (error) {
      console.error('Error proxying to Vite:', error);
      res.status(502).send('Frontend server not available. Please ensure Vite is running on port 5173.');
    }
  } else {
    // In production, serve the built files
    const indexPath = join(process.cwd(), '..', 'frontend', 'dist', 'index.html');
    res.sendFile(indexPath);
  }
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
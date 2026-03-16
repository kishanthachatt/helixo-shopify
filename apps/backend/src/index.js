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

const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, 
  max: 100, 
  keyGenerator: (req) => {
    
    return req.query.shop || req.headers['x-shopify-shop-domain'] || req.ip;
  },
});

const connectDB = async () => {
  try {
    if (!process.env.MONGODB_URI) {
      console.warn("MONGODB_URI not set, using local MongoDB");
      process.env.MONGODB_URI = "mongodb://localhost:27017/countdown-timer-app";
    }

    await mongoose.connect(process.env.MONGODB_URI, {
      
    });

    console.log("MongoDB connected successfully");
  } catch (error) {
    console.error("MongoDB connection error:", error);

    if (process.env.NODE_ENV === "production") {
      process.exit(1);
    }
  }
};

connectDB();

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

app.use("/api/*", apiLimiter);

app.use(express.json());

app.use("/api/analytics", shopify.validateAuthenticatedSession(), analyticsRoutes);

app.get("/api/graphql", async (req, res) => {
  
  res.status(200).json({
    data: {
      shop: {
        name: "Helixo Timer Demo Store",
        email: "demo@helixo-timer.com",
        myshopifyDomain: "helixo-timer-2.myshopify.com"
      }
    }
  });
});

app.post("/api/graphql", async (req, res) => {
  
  res.status(200).json({
    data: {
      shop: {
        name: "Helixo Timer Demo Store",
        email: "demo@helixo-timer.com",
        myshopifyDomain: "helixo-timer-2.myshopify.com"
      }
    }
  });
});

app.get("/api/test", (req, res) => {
  res.json({
    success: true,
    message: "API is working",
    shop: "helixo-timer-2.myshopify.com"
  });
});

app.use("/api/timers", shopify.validateAuthenticatedSession(), timerRoutes);

app.use("/api/widget", cors(), widgetRoutes);

app.get("/widget/timer-config/:shop", cors(), async (req, res) => {
  try {
    const { shop } = req.params;
    const { productId } = req.query; 

    const Timer = (await import("./models/timer/timer.model.js")).default;

    const now = new Date();
    const query = {
      shopDomain: shop,
      status: "active",
      "settings.startDate": { $lte: now },
      "settings.endDate": { $gt: now }
    };

    if (productId) {
      query.$or = [
        { "targeting.scope": "all" },
        {
          "targeting.scope": "products",
          "targeting.productIds": productId
        }
      ];
    } else {
      
      query["targeting.scope"] = "all";
    }

    const timer = await Timer.findOne(query)
      .sort({ createdAt: -1 }) 
      .lean();

    if (!timer) {
      return res.status(404).json({ error: "No active timer found for this product" });
    }

    await Timer.findByIdAndUpdate(timer._id, {
      $inc: { impressions: 1 },
      updatedAt: new Date()
    });

    res.json({
      id: timer._id,
      name: timer.name,
      promotionDescription: timer.promotionDescription,
      settings: timer.settings,
      appearance: timer.appearance,
      urgencyNotification: timer.urgencyNotification
    });

  } catch (error) {
    console.error("Widget config error:", error);
    res.status(500).json({ error: "Failed to fetch timer configuration" });
  }
});

app.use("/apps/helixo/widget", express.static(join(process.cwd(), "../widget/dist")));

app.use(shopify.cspHeaders());

app.use("/*", shopify.ensureInstalledOnShop(), async (req, res, _next) => {
  if (process.env.NODE_ENV === 'development') {
    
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
    
    const indexPath = join(process.cwd(), '..', 'frontend', 'dist', 'index.html');
    res.sendFile(indexPath);
  }
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

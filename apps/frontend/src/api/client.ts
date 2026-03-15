import axios from "axios";
import { getSessionToken } from "@shopify/app-bridge-utils";
import { createApp } from "@shopify/app-bridge";

// Initialize App Bridge
const initAppBridge = () => {
  const host =
    new URLSearchParams(window.location.search).get("host") ||
    window.__SHOPIFY_DEV_HOST;

  return createApp({
    apiKey: import.meta.env.VITE_SHOPIFY_API_KEY || window.SHOPIFY_API_KEY || "2e266ab1f1c1c07296d027e0c85e477e",
    host: host,
  });
};

// Create axios instance
const apiClient = axios.create({
  baseURL: "/api",
  headers: {
    "Content-Type": "application/json",
  },
});

// Add auth token to requests
apiClient.interceptors.request.use(async (config) => {
  const app = initAppBridge();
  const token = await getSessionToken(app);
  config.headers["Authorization"] = `Bearer ${token}`;
  return config;
});

// Handle errors
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Redirect to auth if unauthorized
      window.location.href = "/api/auth?shop=" + window.location.hostname;
    }
    return Promise.reject(error);
  }
);

export default apiClient;
import axios from "axios";
import { getSessionToken } from "@shopify/app-bridge-utils";
import { createApp } from "@shopify/app-bridge";

const app = createApp({
  apiKey: import.meta.env.VITE_SHOPIFY_API_KEY || "2e266ab1f1c1c07296d027e0c85e477e",
});

const apiClient = axios.create({
  baseURL: "/api",
  headers: {
    "Content-Type": "application/json",
  },
});

apiClient.interceptors.request.use(async (config) => {
  try {
    const token = await getSessionToken(app);
    if (token) {
      config.headers["Authorization"] = `Bearer ${token}`;
    }
  } catch (error) {
    console.log("No session token available, proceeding without auth");
  }
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      console.error("Authentication error - please ensure you're accessing the app through Shopify Admin");
      
      const shop = new URLSearchParams(window.location.search).get("shop");
      if (shop) {
        window.location.href = `/api/auth?shop=${shop}`;
      }
    } else {
      console.error("API Error:", error.response?.data || error.message);
    }
    return Promise.reject(error);
  }
);

export default apiClient;

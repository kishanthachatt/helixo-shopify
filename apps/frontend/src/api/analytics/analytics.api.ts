import apiClient from "../client";

export const analyticsApi = {
  // Get overview
  getOverview: async () => {
    const response = await apiClient.get("/analytics/overview");
    return response.data;
  },

  // Get timer analytics
  getTimerAnalytics: async (id) => {
    const response = await apiClient.get(`/analytics/timer/${id}`);
    return response.data;
  },

  // Get top performers
  getTopPerformers: async (limit = 5) => {
    const response = await apiClient.get(`/analytics/top-performers?limit=${limit}`);
    return response.data;
  },

  // Reset timer analytics
  resetAnalytics: async (id) => {
    const response = await apiClient.post(`/analytics/timer/${id}/reset`);
    return response.data;
  },
};
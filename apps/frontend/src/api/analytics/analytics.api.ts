import apiClient from "../client";

export const analyticsApi = {
  
  getOverview: async () => {
    const response = await apiClient.get("/analytics/overview");
    return response.data;
  },

  getTimerAnalytics: async (id) => {
    const response = await apiClient.get(`/analytics/timer/${id}`);
    return response.data;
  },

  getTopPerformers: async (limit = 5) => {
    const response = await apiClient.get(`/analytics/top-performers?limit=${limit}`);
    return response.data;
  },

  resetAnalytics: async (id) => {
    const response = await apiClient.post(`/analytics/timer/${id}/reset`);
    return response.data;
  },
};

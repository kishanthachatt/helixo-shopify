import apiClient from "./client";

export const timerApi = {
  // Get all timers
  getAll: async () => {
    const response = await apiClient.get("/timers");
    return response.data;
  },

  // Get single timer
  getById: async (id) => {
    const response = await apiClient.get(`/timers/${id}`);
    return response.data;
  },

  // Create timer
  create: async (data) => {
    const response = await apiClient.post("/timers", data);
    return response.data;
  },

  // Update timer
  update: async (id, data) => {
    const response = await apiClient.put(`/timers/${id}`, data);
    return response.data;
  },

  // Delete timer
  delete: async (id) => {
    const response = await apiClient.delete(`/timers/${id}`);
    return response.data;
  },

  // Toggle timer status
  toggle: async (id) => {
    const response = await apiClient.patch(`/timers/${id}/toggle`);
    return response.data;
  },

  // Duplicate timer
  duplicate: async (id) => {
    const response = await apiClient.post(`/timers/${id}/duplicate`);
    return response.data;
  },
};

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
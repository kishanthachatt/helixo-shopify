import apiClient from "../client";

export const timerApi = {
  
  getAll: async () => {
    const response = await apiClient.get("/timers");
    return response.data;
  },

  getById: async (id) => {
    const response = await apiClient.get(`/timers/${id}`);
    return response.data;
  },

  create: async (data) => {
    const response = await apiClient.post("/timers", data);
    return response.data;
  },

  update: async (id, data) => {
    const response = await apiClient.put(`/timers/${id}`, data);
    return response.data;
  },

  delete: async (id) => {
    const response = await apiClient.delete(`/timers/${id}`);
    return response.data;
  },

  toggle: async (id) => {
    const response = await apiClient.patch(`/timers/${id}/toggle`);
    return response.data;
  },

  duplicate: async (id) => {
    const response = await apiClient.post(`/timers/${id}/duplicate`);
    return response.data;
  },
};

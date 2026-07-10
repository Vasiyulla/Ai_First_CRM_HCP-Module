import axiosClient from './axiosClient';

export const interactionsApi = {
  getAll: async (params = {}) => {
    const { data } = await axiosClient.get('/interactions', { params });
    return data;
  },

  getById: async (id) => {
    const { data } = await axiosClient.get(`/interactions/${id}`);
    return data;
  },

  create: async (interactionData) => {
    const { data } = await axiosClient.post('/interactions', interactionData);
    return data;
  },

  update: async (id, updateData) => {
    const { data } = await axiosClient.put(`/interactions/${id}`, updateData);
    return data;
  },

  delete: async (id) => {
    await axiosClient.delete(`/interactions/${id}`);
  },
};

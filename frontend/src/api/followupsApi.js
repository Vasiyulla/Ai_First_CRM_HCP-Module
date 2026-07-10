import axiosClient from './axiosClient';

export const followupsApi = {
  getAll: async (params = {}) => {
    const response = await axiosClient.get('/followups/', { params });
    return response.data;
  },

  create: async (data) => {
    const response = await axiosClient.post('/followups/', data);
    return response.data;
  },

  complete: async (id) => {
    const response = await axiosClient.put(`/followups/${id}/complete`);
    return response.data;
  }
};

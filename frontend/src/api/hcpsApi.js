import axiosClient from './axiosClient';

export const hcpsApi = {
  getAll: async () => {
    const { data } = await axiosClient.get('/hcps');
    return data;
  },

  getById: async (id) => {
    const { data } = await axiosClient.get(`/hcps/${id}`);
    return data;
  },

  getProfile: async (id) => {
    const { data } = await axiosClient.get(`/hcps/${id}/profile`);
    return data;
  },
};

import axiosClient from './axiosClient';

export const agentApi = {
  chat: async ({ message, rep_id = 1, hcp_id = null, session_id = null }) => {
    const { data } = await axiosClient.post('/agent/chat', {
      message,
      rep_id,
      hcp_id,
      session_id,
    });
    return data;
  },

  getSession: async (sessionId) => {
    const { data } = await axiosClient.get(`/agent/sessions/${sessionId}`);
    return data;
  },

  deleteSession: async (sessionId) => {
    await axiosClient.delete(`/agent/sessions/${sessionId}`);
  },
};

import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { agentApi } from '../../api/agentApi';
import { fetchFollowups } from './followupsSlice';
import { fetchInteractions } from './interactionsSlice';

export const sendMessage = createAsyncThunk(
  'chatSession/sendMessage',
  async ({ message, repId, hcpId, sessionId }, { dispatch, rejectWithValue }) => {
    try {
      const response = await agentApi.chat({ message, rep_id: repId, hcp_id: hcpId, session_id: sessionId });
      
      // Re-fetch data if the agent used a tool (e.g. scheduling a follow-up or logging an interaction)
      if (response.tool_used) {
        dispatch(fetchFollowups());
        dispatch(fetchInteractions());
      }
      
      return response;
    } catch (err) {
      return rejectWithValue(err.response?.data?.detail || 'Failed to send message');
    }
  }
);

const chatSessionSlice = createSlice({
  name: 'chatSession',
  initialState: {
    sessionId: null,
    messages: [],
    sending: false,
    error: null,
    lastToolUsed: null,
    lastStructuredData: null,
  },
  reducers: {
    addUserMessage: (state, action) => {
      state.messages.push({
        role: 'user',
        content: action.payload,
        timestamp: new Date().toISOString(),
      });
    },
    clearChat: (state) => {
      state.sessionId = null;
      state.messages = [];
      state.lastToolUsed = null;
      state.lastStructuredData = null;
    },
    clearChatError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(sendMessage.pending, (state) => {
        state.sending = true;
        state.error = null;
      })
      .addCase(sendMessage.fulfilled, (state, action) => {
        state.sending = false;
        state.sessionId = action.payload.session_id;
        state.lastToolUsed = action.payload.tool_used;
        state.lastStructuredData = action.payload.structured_data;
        state.messages.push({
          role: 'assistant',
          content: action.payload.reply,
          toolUsed: action.payload.tool_used,
          structuredData: action.payload.structured_data,
          timestamp: new Date().toISOString(),
        });
      })
      .addCase(sendMessage.rejected, (state, action) => {
        state.sending = false;
        state.error = action.payload;
        state.messages.push({
          role: 'assistant',
          content: '❌ Sorry, something went wrong. Please try again.',
          timestamp: new Date().toISOString(),
        });
      });
  },
});

export const { addUserMessage, clearChat, clearChatError } = chatSessionSlice.actions;
export default chatSessionSlice.reducer;

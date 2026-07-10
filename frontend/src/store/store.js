import { configureStore } from '@reduxjs/toolkit';
import interactionsReducer from './slices/interactionsSlice';
import hcpsReducer from './slices/hcpsSlice';
import chatSessionReducer from './slices/chatSessionSlice';
import uiReducer from './slices/uiSlice';
import followupsReducer from './slices/followupsSlice';

const store = configureStore({
  reducer: {
    interactions: interactionsReducer,
    hcps: hcpsReducer,
    chatSession: chatSessionReducer,
    ui: uiReducer,
    followups: followupsReducer,
  },
});

export default store;

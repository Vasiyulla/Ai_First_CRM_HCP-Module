import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { interactionsApi } from '../../api/interactionsApi';

export const fetchInteractions = createAsyncThunk(
  'interactions/fetchAll',
  async (params = {}, { rejectWithValue }) => {
    try {
      return await interactionsApi.getAll(params);
    } catch (err) {
      return rejectWithValue(err.response?.data?.detail || 'Failed to fetch interactions');
    }
  }
);

export const createInteraction = createAsyncThunk(
  'interactions/create',
  async (data, { rejectWithValue }) => {
    try {
      return await interactionsApi.create(data);
    } catch (err) {
      return rejectWithValue(err.response?.data?.detail || 'Failed to create interaction');
    }
  }
);

export const updateInteraction = createAsyncThunk(
  'interactions/update',
  async ({ id, data }, { rejectWithValue }) => {
    try {
      return await interactionsApi.update(id, data);
    } catch (err) {
      return rejectWithValue(err.response?.data?.detail || 'Failed to update interaction');
    }
  }
);

const interactionsSlice = createSlice({
  name: 'interactions',
  initialState: {
    items: [],
    currentInteraction: null,
    loading: false,
    error: null,
    creating: false,
  },
  reducers: {
    setCurrentInteraction: (state, action) => {
      state.currentInteraction = action.payload;
    },
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch
      .addCase(fetchInteractions.pending, (state) => {
        if (state.items.length === 0) {
          state.loading = true;
        }
        state.error = null;
      })
      .addCase(fetchInteractions.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload;
      })
      .addCase(fetchInteractions.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Create
      .addCase(createInteraction.pending, (state) => {
        state.creating = true;
        state.error = null;
      })
      .addCase(createInteraction.fulfilled, (state, action) => {
        state.creating = false;
        state.items.unshift(action.payload);
        state.currentInteraction = action.payload;
      })
      .addCase(createInteraction.rejected, (state, action) => {
        state.creating = false;
        state.error = action.payload;
      })
      // Update
      .addCase(updateInteraction.fulfilled, (state, action) => {
        const idx = state.items.findIndex(i => i.id === action.payload.id);
        if (idx !== -1) state.items[idx] = action.payload;
        if (state.currentInteraction?.id === action.payload.id) {
          state.currentInteraction = action.payload;
        }
      });
  },
});

export const { setCurrentInteraction, clearError } = interactionsSlice.actions;
export default interactionsSlice.reducer;

import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { followupsApi } from '../../api/followupsApi';

export const fetchFollowups = createAsyncThunk(
  'followups/fetchAll',
  async (params = {}, { rejectWithValue }) => {
    try {
      return await followupsApi.getAll(params);
    } catch (err) {
      return rejectWithValue(err.response?.data?.detail || 'Failed to fetch followups');
    }
  }
);

export const completeFollowup = createAsyncThunk(
  'followups/complete',
  async (id, { rejectWithValue }) => {
    try {
      return await followupsApi.complete(id);
    } catch (err) {
      return rejectWithValue(err.response?.data?.detail || 'Failed to complete followup');
    }
  }
);

const followupsSlice = createSlice({
  name: 'followups',
  initialState: {
    items: [],
    loading: false,
    error: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchFollowups.pending, (state) => {
        if (state.items.length === 0) {
          state.loading = true;
        }
        state.error = null;
      })
      .addCase(fetchFollowups.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload;
      })
      .addCase(fetchFollowups.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(completeFollowup.fulfilled, (state, action) => {
        const index = state.items.findIndex((f) => f.id === action.payload.id);
        if (index !== -1) {
          state.items[index] = action.payload;
        }
      });
  },
});

export default followupsSlice.reducer;

import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { hcpsApi } from '../../api/hcpsApi';

export const fetchHcps = createAsyncThunk(
  'hcps/fetchAll',
  async (_, { rejectWithValue }) => {
    try {
      return await hcpsApi.getAll();
    } catch (err) {
      return rejectWithValue(err.response?.data?.detail || 'Failed to fetch HCPs');
    }
  }
);

export const fetchHcpProfile = createAsyncThunk(
  'hcps/fetchProfile',
  async (hcpId, { rejectWithValue }) => {
    try {
      return await hcpsApi.getProfile(hcpId);
    } catch (err) {
      return rejectWithValue(err.response?.data?.detail || 'Failed to fetch HCP profile');
    }
  }
);

const hcpsSlice = createSlice({
  name: 'hcps',
  initialState: {
    items: [],
    selectedHcp: null,
    selectedProfile: null,
    loading: false,
    error: null,
  },
  reducers: {
    setSelectedHcp: (state, action) => {
      state.selectedHcp = action.payload;
    },
    clearSelectedHcp: (state) => {
      state.selectedHcp = null;
      state.selectedProfile = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchHcps.pending, (state) => { state.loading = true; })
      .addCase(fetchHcps.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload;
      })
      .addCase(fetchHcps.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(fetchHcpProfile.fulfilled, (state, action) => {
        state.selectedProfile = action.payload;
      });
  },
});

export const { setSelectedHcp, clearSelectedHcp } = hcpsSlice.actions;
export default hcpsSlice.reducer;

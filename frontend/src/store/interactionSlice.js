import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axios from 'axios';

const API_URL = 'http://localhost:8000/api';

export const fetchInteractions = createAsyncThunk('interactions/fetchInteractions', async () => {
  const response = await axios.get(`${API_URL}/interactions`);
  return response.data;
});

export const addInteraction = createAsyncThunk('interactions/addInteraction', async (data) => {
  const response = await axios.post(`${API_URL}/interactions`, data);
  return response.data;
});

const interactionSlice = createSlice({
  name: 'interactions',
  initialState: {
    data: [],
    status: 'idle',
    error: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchInteractions.pending, (state) => {
        state.status = 'loading';
      })
      .addCase(fetchInteractions.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.data = action.payload;
      })
      .addCase(fetchInteractions.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.error.message;
      })
      .addCase(addInteraction.fulfilled, (state, action) => {
        state.data.unshift(action.payload);
      });
  },
});

export default interactionSlice.reducer;

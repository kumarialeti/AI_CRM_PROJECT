import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axios from 'axios';

const API_URL = 'http://localhost:8000/api';

export const sendMessage = createAsyncThunk('chat/sendMessage', async (message) => {
  const response = await axios.post(`${API_URL}/chat`, { message });
  return { 
    userMessage: message, 
    aiResponse: response.data.response,
    extractedData: response.data.extracted_data || null
  };
});

const chatSlice = createSlice({
  name: 'chat',
  initialState: {
    messages: [],
    status: 'idle',
    extractedData: null,
  },
  reducers: {
    clearExtractedData: (state) => {
      state.extractedData = null;
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(sendMessage.pending, (state, action) => {
        state.status = 'loading';
        // Add optimistic user message
        state.messages.push({ text: action.meta.arg, sender: 'user' });
      })
      .addCase(sendMessage.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.messages.push({ text: action.payload.aiResponse, sender: 'ai' });
        // Store extracted data for form auto-fill
        if (action.payload.extractedData) {
          state.extractedData = action.payload.extractedData;
        }
      })
      .addCase(sendMessage.rejected, (state, action) => {
        state.status = 'failed';
        state.messages.push({ text: "Error: Could not reach the AI agent.", sender: 'ai' });
      });
  },
});

export const { clearExtractedData } = chatSlice.actions;
export default chatSlice.reducer;

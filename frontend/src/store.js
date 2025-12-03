import { configureStore, createSlice } from "@reduxjs/toolkit";

const uploadSlice = createSlice({
  name: "upload",
  initialState: {
    status: "idle",
    lastPreview: null,
    parsedResume: null,   // 🌟 full parsed JSON stored here
    error: null,
  },
  reducers: {
    uploadStart(state) {
      state.status = "loading";
      state.error = null;
    },
    uploadSuccess(state, action) {
      state.status = "succeeded";
      state.lastPreview = action.payload; // only display name
    },
    uploadFailure(state, action) {
      state.status = "failed";
      state.error = action.payload;
    },
    setParsedResume(state, action) {
      state.parsedResume = action.payload; // 🌟 full resume JSON
    },
  },
});

export const {
  uploadStart,
  uploadSuccess,
  uploadFailure,
  setParsedResume,
} = uploadSlice.actions;

const store = configureStore({
  reducer: {
    upload: uploadSlice.reducer,
  },
});

export default store;

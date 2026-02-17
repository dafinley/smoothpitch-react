import { createAsyncThunk, createSlice, type PayloadAction } from "@reduxjs/toolkit";

import type {
  GenerateImagePayload,
  GenerateImageResponse,
} from "@/lib/pitch/types";

interface GenerationState {
  isGenerating: boolean;
  generatingForSlideId: string | null;
  error: string | null;
  /** Ephemeral results keyed by slideId — cleared on new generation or manually */
  slideResults: Record<string, GenerateImageResponse>;
}

const initialState: GenerationState = {
  isGenerating: false,
  generatingForSlideId: null,
  error: null,
  slideResults: {},
};

export const generateImageForSlide = createAsyncThunk(
  "generation/generateImageForSlide",
  async (payload: { slideId: string; request: GenerateImagePayload }) => {
    const res = await fetch("/api/image/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload.request),
    });
    const data = (await res.json()) as
      | GenerateImageResponse
      | { error: string };
    if (!res.ok || "error" in data) {
      throw new Error("error" in data ? data.error : "Generation failed.");
    }
    return { slideId: payload.slideId, result: data };
  },
);

/** Keep the old global thunk for backward compat (dashboard-level generation) */
export const generateImage = createAsyncThunk(
  "generation/generateImage",
  async (payload: GenerateImagePayload) => {
    const res = await fetch("/api/image/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = (await res.json()) as
      | GenerateImageResponse
      | { error: string };
    if (!res.ok || "error" in data) {
      throw new Error("error" in data ? data.error : "Generation failed.");
    }
    return data;
  },
);

const generationSlice = createSlice({
  name: "generation",
  initialState,
  reducers: {
    clearResult(state) {
      state.slideResults = {};
      state.error = null;
    },
    clearSlideResult(state, action: PayloadAction<string>) {
      delete state.slideResults[action.payload];
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    /* Per-slide generation */
    builder
      .addCase(generateImageForSlide.pending, (state, action) => {
        state.isGenerating = true;
        state.generatingForSlideId = action.meta.arg.slideId;
        state.error = null;
      })
      .addCase(generateImageForSlide.fulfilled, (state, action) => {
        state.isGenerating = false;
        state.generatingForSlideId = null;
        state.slideResults[action.payload.slideId] = action.payload.result;
      })
      .addCase(generateImageForSlide.rejected, (state, action) => {
        state.isGenerating = false;
        state.generatingForSlideId = null;
        state.error =
          action.error.message ?? "Generation failed. Please try again.";
      });

    /* Global generation (backward compat) — stores under key "__global" */
    builder
      .addCase(generateImage.pending, (state) => {
        state.isGenerating = true;
        state.generatingForSlideId = null;
        state.error = null;
      })
      .addCase(generateImage.fulfilled, (state, action) => {
        state.isGenerating = false;
        state.slideResults["__global"] = action.payload;
      })
      .addCase(generateImage.rejected, (state, action) => {
        state.isGenerating = false;
        state.error =
          action.error.message ?? "Generation failed. Please try again.";
      });
  },
});

export const { clearResult, clearSlideResult } = generationSlice.actions;
export default generationSlice.reducer;

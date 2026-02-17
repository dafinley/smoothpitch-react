import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";

import type { ImageProviderId, PromptTemplate } from "@/lib/pitch/types";

export interface ProviderOption {
  id: ImageProviderId;
  name: string;
  description: string;
  configured: boolean;
}

interface ConfigState {
  templates: PromptTemplate[];
  providers: ProviderOption[];
  selectedProvider: ImageProviderId;
  selectedTemplateId: string;
  isLoading: boolean;
  error: string | null;
}

const initialState: ConfigState = {
  templates: [],
  providers: [],
  selectedProvider: "mock",
  selectedTemplateId: "",
  isLoading: true,
  error: null,
};

export const fetchConfig = createAsyncThunk(
  "config/fetchConfig",
  async () => {
    const response = await fetch("/api/prompt-templates");
    const data = (await response.json()) as {
      templates: PromptTemplate[];
      providers: ProviderOption[];
    };
    return data;
  },
);

const configSlice = createSlice({
  name: "config",
  initialState,
  reducers: {
    setProvider(state, action: { payload: ImageProviderId }) {
      state.selectedProvider = action.payload;
    },
    setTemplateId(state, action: { payload: string }) {
      state.selectedTemplateId = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchConfig.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchConfig.fulfilled, (state, action) => {
        state.isLoading = false;
        state.templates = action.payload.templates;
        state.providers = action.payload.providers;

        const preferred =
          action.payload.providers.find(
            (p) => p.configured && p.id !== "mock",
          ) ||
          action.payload.providers.find((p) => p.id === "mock") ||
          action.payload.providers[0];

        state.selectedProvider = preferred?.id ?? "mock";
      })
      .addCase(fetchConfig.rejected, (state, action) => {
        state.isLoading = false;
        state.error =
          action.error.message ??
          "Could not load prompt templates. Refresh and try again.";
      });
  },
});

export const { setProvider, setTemplateId } = configSlice.actions;
export default configSlice.reducer;

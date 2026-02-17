import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";

import type { ParsedDeckResponse } from "@/lib/pitch/types";

interface DeckState {
  parsedDeck: ParsedDeckResponse | null;
  isParsing: boolean;
  error: string | null;
}

const initialState: DeckState = {
  parsedDeck: null,
  isParsing: false,
  error: null,
};

export const parseDeck = createAsyncThunk(
  "deck/parseDeck",
  async (file: File) => {
    const formData = new FormData();
    formData.append("deck", file);

    const res = await fetch("/api/deck/parse", {
      method: "POST",
      body: formData,
    });
    const data = (await res.json()) as
      | ParsedDeckResponse
      | { error: string };
    if (!res.ok || "error" in data) {
      throw new Error(
        "error" in data ? data.error : "Unable to parse deck.",
      );
    }
    return data;
  },
);

const deckSlice = createSlice({
  name: "deck",
  initialState,
  reducers: {
    clearDeck(state) {
      state.parsedDeck = null;
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(parseDeck.pending, (state) => {
        state.isParsing = true;
        state.error = null;
      })
      .addCase(parseDeck.fulfilled, (state, action) => {
        state.isParsing = false;
        state.parsedDeck = action.payload;
      })
      .addCase(parseDeck.rejected, (state, action) => {
        state.isParsing = false;
        state.error =
          action.error.message ?? "Unable to parse this deck file.";
        state.parsedDeck = null;
      });
  },
});

export const { clearDeck } = deckSlice.actions;
export default deckSlice.reducer;

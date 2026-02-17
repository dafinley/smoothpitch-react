import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

import type { SlideType, StartupStage } from "@/lib/pitch/types";

export interface FormState {
  startupName: string;
  industry: string;
  startupStage: StartupStage;
  targetAudience: string;
  brandTone: string;
  slideTitle: string;
  slideType: SlideType;
  keyMessage: string;
  proofPointsText: string;
  styleDirection: string;
  extraDirection: string;
}

const initialState: FormState = {
  startupName: "FlowBridge",
  industry: "B2B SaaS for operations automation",
  startupStage: "seed",
  targetAudience: "Institutional seed and Series A investors",
  brandTone: "Confident, pragmatic, systems-thinking",
  slideTitle: "Operational Friction Is Killing Scale",
  slideType: "problem",
  keyMessage:
    "Operations teams waste 18 hours per week reconciling disconnected workflows.",
  proofPointsText:
    "3 disconnected systems per team\n18 hours lost per week\n$42k annual productivity drain per team",
  styleDirection:
    "Photorealistic, editorial, high-trust enterprise visual style",
  extraDirection: "Preserve negative space in top-right for headline text",
};

export function proofPointsFromText(value: string): string[] {
  return value
    .split("\n")
    .map((point) => point.trim())
    .filter(Boolean)
    .slice(0, 8);
}

const formSlice = createSlice({
  name: "form",
  initialState,
  reducers: {
    updateField<K extends keyof FormState>(
      state: FormState,
      action: PayloadAction<{ field: K; value: FormState[K] }>,
    ) {
      (state as FormState)[action.payload.field] = action.payload.value;
    },
    applyParsedSlide(
      state,
      action: PayloadAction<{
        title: string;
        slideType: SlideType;
        proofPoints: string[];
        styleDirection: string;
      }>,
    ) {
      const { title, slideType, proofPoints, styleDirection } = action.payload;
      state.slideTitle = title;
      state.slideType = slideType;
      state.keyMessage = title;
      state.proofPointsText = proofPoints.join("\n");
      state.styleDirection = styleDirection;
    },
    applyProjectSlide(
      state,
      action: PayloadAction<{
        title: string;
        selectedSlideType: SlideType;
        keyMessage: string;
        proofPoints: string[];
        styleDirection: string;
        notes: string;
      }>,
    ) {
      const { title, selectedSlideType, keyMessage, proofPoints, styleDirection, notes } =
        action.payload;
      state.slideTitle = title;
      state.slideType = selectedSlideType;
      state.keyMessage = keyMessage;
      state.proofPointsText = proofPoints.join("\n");
      state.styleDirection = styleDirection;
      state.extraDirection = notes;
    },
    resetForm() {
      return initialState;
    },
  },
});

export const { updateField, applyParsedSlide, applyProjectSlide, resetForm } =
  formSlice.actions;
export default formSlice.reducer;

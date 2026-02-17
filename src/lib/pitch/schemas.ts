import { z } from "zod";

import { imageProviderIds, slideTypes, startupStages } from "@/lib/pitch/types";

const nonEmpty = (label: string) =>
  z
    .string()
    .trim()
    .min(1, `${label} is required`)
    .max(160, `${label} is too long`);

export const deckContextSchema = z.object({
  startupName: nonEmpty("Startup name"),
  industry: nonEmpty("Industry"),
  startupStage: z.enum(startupStages),
  targetAudience: nonEmpty("Target audience"),
  brandTone: nonEmpty("Brand tone"),
});

export const slideContextSchema = z.object({
  slideType: z.enum(slideTypes),
  keyMessage: nonEmpty("Key message"),
  proofPoints: z.array(z.string().trim().min(1)).max(5),
  styleDirection: nonEmpty("Style direction"),
});

export const referenceAssetSchema = z.object({
  name: z.string().trim().min(1).max(120),
  note: z.string().trim().max(240).default(""),
  imageDataUri: z.string().optional(),
});

export const generateImagePayloadSchema = z.object({
  provider: z.enum(imageProviderIds),
  templateId: z.string().trim().min(1),
  deckContext: deckContextSchema,
  slideContext: slideContextSchema,
  referenceAssets: z.array(referenceAssetSchema).max(4),
  extraDirection: z.string().trim().max(300).optional(),
});

export type GenerateImagePayloadInput = z.infer<
  typeof generateImagePayloadSchema
>;

export const parsedDeckSlideSchema = z.object({
  slideNumber: z.number().int().positive(),
  title: z.string().trim().min(1).max(220),
  bullets: z.array(z.string().trim().min(1).max(240)).max(8),
  rawText: z.string().trim().max(6000),
  suggestedSlideType: z.enum(slideTypes),
  confidence: z.number().min(0).max(1),
  previewImageBase64: z.string().optional(),
});

export const parsedDeckResponseSchema = z
  .object({
    fileName: z.string().trim().min(1).max(220),
    format: z.enum(["pptx", "pdf"]),
    slideCount: z.number().int().positive(),
    slides: z.array(parsedDeckSlideSchema).min(1).max(150),
  })
  .superRefine((value, context) => {
    if (value.slideCount !== value.slides.length) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        message: "slideCount must match slides.length",
      });
    }
  });

export const createProjectFromDeckSchema = z.object({
  name: z.string().trim().min(1).max(140),
  startupName: z.string().trim().min(1).max(140).optional(),
  parsedDeck: parsedDeckResponseSchema,
});

export const createProjectVersionSchema = z.object({
  sourceVersionId: z.string().trim().min(1).optional(),
  name: z.string().trim().min(1).max(140).optional(),
  summary: z.string().trim().min(1).max(280).optional(),
});

export const setActiveProjectVersionSchema = z.object({
  activeVersionId: z.string().trim().min(1),
  summary: z.string().trim().min(1).max(280).optional(),
});

const slideUpdateFieldsSchema = z
  .object({
    title: z.string().trim().min(1).max(220).optional(),
    selectedSlideType: z.enum(slideTypes).optional(),
    keyMessage: z.string().trim().min(1).max(260).optional(),
    proofPoints: z.array(z.string().trim().min(1).max(240)).max(8).optional(),
    styleDirection: z.string().trim().min(1).max(260).optional(),
    notes: z.string().trim().max(1200).optional(),
  })
  .superRefine((value, context) => {
    const noUpdates = Object.values(value).every(
      (entry) => typeof entry === "undefined",
    );
    if (noUpdates) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        message: "At least one slide update is required",
      });
    }
  });

export const updateProjectSlideSchema = z.object({
  versionId: z.string().trim().min(1),
  decisionSummary: z.string().trim().min(1).max(280),
  updates: slideUpdateFieldsSchema,
});

export const slideGenerationSchema = z.object({
  id: z.string().trim().min(1),
  timestamp: z.string().trim().min(1),
  imageDataUri: z.string().min(1),
  provider: z.enum(imageProviderIds),
  prompt: z.string().trim().min(1),
  iterationNote: z.string().trim().max(280).default(""),
});

export const addSlideGenerationSchema = z.object({
  versionId: z.string().trim().min(1),
  generation: slideGenerationSchema,
});

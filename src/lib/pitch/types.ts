export const startupStages = [
  "idea",
  "pre-seed",
  "seed",
  "series-a",
  "series-b-plus",
] as const;

export type StartupStage = (typeof startupStages)[number];

export const startupStageLabels: Record<StartupStage, string> = {
  idea: "Idea",
  "pre-seed": "Pre-seed",
  seed: "Seed",
  "series-a": "Series A",
  "series-b-plus": "Series B+",
};

export const slideTypes = [
  "title",
  "problem",
  "solution",
  "product",
  "market",
  "business-model",
  "traction",
  "go-to-market",
  "competition",
  "team",
  "financials",
  "ask",
] as const;

export type SlideType = (typeof slideTypes)[number];

export const slideTypeLabels: Record<SlideType, string> = {
  title: "Title",
  problem: "Problem",
  solution: "Solution",
  product: "Product",
  market: "Market",
  "business-model": "Business Model",
  traction: "Traction",
  "go-to-market": "Go-to-Market",
  competition: "Competition",
  team: "Team",
  financials: "Financials",
  ask: "Ask",
};

export const imageProviderIds = [
  "mock",
  "openai",
  "midjourney",
  "nano-banana",
  "black-forest-labs",
] as const;

export type ImageProviderId = (typeof imageProviderIds)[number];

export interface DeckContext {
  startupName: string;
  industry: string;
  startupStage: StartupStage;
  targetAudience: string;
  brandTone: string;
}

export interface SlideContext {
  slideType: SlideType;
  keyMessage: string;
  proofPoints: string[];
  styleDirection: string;
}

export interface ReferenceAsset {
  name: string;
  note: string;
  imageDataUri?: string;
}

export interface PromptTemplate {
  id: string;
  name: string;
  slideType: SlideType;
  intent: string;
  visualApproach: string[];
  composition: string[];
  lighting: string;
  palette: string;
  negativePrompt: string;
}

export interface PromptBuildInput {
  template: PromptTemplate;
  deckContext: DeckContext;
  slideContext: SlideContext;
  referenceAssets: ReferenceAsset[];
  extraDirection?: string;
}

export interface ImageGenerationResult {
  id: string;
  url: string;
  alt: string;
}

export interface ImageGenerationRequest {
  prompt: string;
  seed?: number;
  slideType: SlideType;
  templateId: string;
  references: ReferenceAsset[];
}

export interface ImageProvider {
  id: ImageProviderId;
  name: string;
  description: string;
  configured: boolean;
  generate: (
    request: ImageGenerationRequest,
  ) => Promise<ImageGenerationResult[]>;
}

export interface GenerateImagePayload {
  provider: ImageProviderId;
  templateId: string;
  deckContext: DeckContext;
  slideContext: SlideContext;
  referenceAssets: ReferenceAsset[];
  extraDirection?: string;
}

export interface GenerateImageResponse {
  provider: ImageProviderId;
  prompt: string;
  template: PromptTemplate;
  images: ImageGenerationResult[];
}

export type DeckFormat = "pptx" | "pdf";

export interface ParsedDeckSlide {
  slideNumber: number;
  title: string;
  bullets: string[];
  rawText: string;
  suggestedSlideType: SlideType;
  confidence: number;
  previewImageBase64?: string;
}

export interface ParsedDeckResponse {
  fileName: string;
  format: DeckFormat;
  slideCount: number;
  slides: ParsedDeckSlide[];
}

export type ProjectDecisionKind =
  | "project-created"
  | "version-created"
  | "active-version-set"
  | "slide-updated";

export interface SlideGeneration {
  id: string;
  timestamp: string;
  imageDataUri: string;
  provider: ImageProviderId;
  prompt: string;
  iterationNote: string;
}

export interface ProjectSlide {
  id: string;
  slideNumber: number;
  title: string;
  rawText: string;
  selectedSlideType: SlideType;
  keyMessage: string;
  proofPoints: string[];
  styleDirection: string;
  notes: string;
  previewImageBase64?: string;
  generationHistory: SlideGeneration[];
}

export interface ProjectVersion {
  id: string;
  versionNumber: number;
  name: string;
  createdAt: string;
  sourceVersionId?: string;
  slides: ProjectSlide[];
}

export interface ProjectDecision {
  id: string;
  timestamp: string;
  kind: ProjectDecisionKind;
  summary: string;
  versionId: string;
  slideId?: string;
  details?: string;
}

export interface PitchProject {
  id: string;
  name: string;
  startupName: string;
  createdAt: string;
  updatedAt: string;
  activeVersionId: string;
  versions: ProjectVersion[];
  decisions: ProjectDecision[];
}

export interface ProjectListItem {
  id: string;
  name: string;
  startupName: string;
  updatedAt: string;
  versionCount: number;
  activeVersionNumber: number;
}

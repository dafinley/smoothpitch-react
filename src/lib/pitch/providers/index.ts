import { blackForestLabsProvider } from "@/lib/pitch/providers/black-forest-labs-provider";
import { mockProvider } from "@/lib/pitch/providers/mock-provider";
import { createOpenAICompatibleProvider } from "@/lib/pitch/providers/openai-compatible-provider";
import type { ImageProvider, ImageProviderId } from "@/lib/pitch/types";

const openAiProvider = createOpenAICompatibleProvider({
  id: "openai",
  name: "OpenAI Images",
  description:
    "Production-grade image generation for investor-ready startup deck visuals.",
  apiKeyEnv: "OPENAI_API_KEY",
  modelEnv: "OPENAI_IMAGE_MODEL",
  baseUrlEnv: "OPENAI_BASE_URL",
  defaultModel: "gpt-image-1",
  defaultBaseUrl: "https://api.openai.com",
});

const midjourneyProvider = createOpenAICompatibleProvider({
  id: "midjourney",
  name: "Midjourney (OpenAI-Compatible)",
  description:
    "Use your Midjourney-compatible endpoint and model configuration for high-style visual directions.",
  apiKeyEnv: "MIDJOURNEY_API_KEY",
  modelEnv: "MIDJOURNEY_IMAGE_MODEL",
  baseUrlEnv: "MIDJOURNEY_BASE_URL",
  requireExplicitBaseUrl: true,
});

const nanoBananaProvider = createOpenAICompatibleProvider({
  id: "nano-banana",
  name: "Nano Banana (OpenAI-Compatible)",
  description:
    "Use your Nano Banana-compatible endpoint and model to generate startup slide visuals.",
  apiKeyEnv: "NANO_BANANA_API_KEY",
  modelEnv: "NANO_BANANA_IMAGE_MODEL",
  baseUrlEnv: "NANO_BANANA_BASE_URL",
  requireExplicitBaseUrl: true,
});

const providerMap: Record<ImageProviderId, ImageProvider> = {
  mock: mockProvider,
  openai: openAiProvider,
  midjourney: midjourneyProvider,
  "nano-banana": nanoBananaProvider,
  "black-forest-labs": blackForestLabsProvider,
};

export function getProvider(id: ImageProviderId): ImageProvider {
  return providerMap[id];
}

export function listProviders(): Pick<
  ImageProvider,
  "id" | "name" | "description" | "configured"
>[] {
  return Object.values(providerMap).map(
    ({ id, name, description, configured }) => ({
      id,
      name,
      description,
      configured,
    }),
  );
}

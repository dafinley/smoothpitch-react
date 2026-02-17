import type {
  ImageGenerationResult,
  ImageGenerationRequest,
  ImageProvider,
  ImageProviderId,
} from "@/lib/pitch/types";

interface OpenAICompatibleProviderOptions {
  id: ImageProviderId;
  name: string;
  description: string;
  apiKeyEnv: string;
  modelEnv: string;
  baseUrlEnv: string;
  defaultModel?: string;
  defaultBaseUrl?: string;
  requireExplicitBaseUrl?: boolean;
  imagePath?: string;
}

function getEnvValue(name: string): string | undefined {
  const value = process.env[name]?.trim();
  return value ? value : undefined;
}

function normalizeBaseUrl(baseUrl: string): string {
  return baseUrl.endsWith("/") ? baseUrl.slice(0, -1) : baseUrl;
}

function toDataUriFromBase64(base64: string): string {
  return `data:image/png;base64,${base64}`;
}

function imageSizeFromEnv(): string {
  return process.env.IMAGE_GENERATION_SIZE?.trim() || "1536x1024";
}

function imageQualityFromEnv(): string | undefined {
  const value = process.env.IMAGE_GENERATION_QUALITY?.trim();
  return value || undefined;
}

async function requestOpenAICompatibleImages(
  request: ImageGenerationRequest,
  options: OpenAICompatibleProviderOptions,
): Promise<ImageGenerationResult[]> {
  const apiKey = getEnvValue(options.apiKeyEnv);
  if (!apiKey) {
    throw new Error(`Missing ${options.apiKeyEnv} for ${options.name}.`);
  }

  const configuredBaseUrl = getEnvValue(options.baseUrlEnv);
  if (options.requireExplicitBaseUrl && !configuredBaseUrl) {
    throw new Error(
      `${options.name} requires ${options.baseUrlEnv} to be set to an OpenAI-compatible API base URL.`,
    );
  }

  const baseUrl = configuredBaseUrl ?? options.defaultBaseUrl;
  if (!baseUrl) {
    throw new Error(`No API base URL configured for ${options.name}.`);
  }

  const model = getEnvValue(options.modelEnv) ?? options.defaultModel;
  if (!model) {
    throw new Error(`Missing ${options.modelEnv} for ${options.name}.`);
  }

  const payload: Record<string, unknown> = {
    model,
    prompt: request.prompt,
    n: 1,
    size: imageSizeFromEnv(),
    response_format: "b64_json",
  };

  const quality = imageQualityFromEnv();
  if (quality) {
    payload.quality = quality;
  }

  const response = await fetch(
    `${normalizeBaseUrl(baseUrl)}${options.imagePath ?? "/v1/images/generations"}`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    },
  );

  const result = (await response.json()) as {
    error?: { message?: string };
    data?: Array<{ b64_json?: string; url?: string; revised_prompt?: string }>;
  };

  if (!response.ok) {
    throw new Error(
      result.error?.message ||
        `${options.name} image request failed with status ${response.status}.`,
    );
  }

  const images = result.data ?? [];
  if (!images.length) {
    throw new Error(`${options.name} returned no images.`);
  }

  return images.map((image) => {
    const url = image.b64_json
      ? toDataUriFromBase64(image.b64_json)
      : image.url;

    if (!url) {
      throw new Error(
        `${options.name} returned an image without url or b64 payload.`,
      );
    }

    return {
      id: crypto.randomUUID(),
      url,
      alt:
        image.revised_prompt ||
        `${options.name} generated startup slide visual`,
    };
  });
}

export function createOpenAICompatibleProvider(
  options: OpenAICompatibleProviderOptions,
): ImageProvider {
  return {
    id: options.id,
    name: options.name,
    description: options.description,
    configured:
      Boolean(getEnvValue(options.apiKeyEnv)) &&
      (options.requireExplicitBaseUrl
        ? Boolean(getEnvValue(options.baseUrlEnv))
        : true),
    generate: (request) => requestOpenAICompatibleImages(request, options),
  };
}

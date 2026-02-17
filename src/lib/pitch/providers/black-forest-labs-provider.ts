import type {
  ImageGenerationRequest,
  ImageGenerationResult,
  ImageProvider,
} from "@/lib/pitch/types";

const DEFAULT_MODEL_PATH = "/v1/flux-2-pro";
const DEFAULT_BASE_URL = "https://api.bfl.ai";
const MAX_POLL_ATTEMPTS = 60;
const POLL_INTERVAL_MS = 1300;

interface BflSubmitResponse {
  id?: string;
  polling_url?: string;
}

interface BflPollResponse {
  status?: string;
  result?: {
    sample?: string;
    samples?: string[];
  };
}

function getEnvValue(name: string): string | undefined {
  const value = process.env[name]?.trim();
  return value ? value : undefined;
}

function normalizeBaseUrl(baseUrl: string): string {
  return baseUrl.endsWith("/") ? baseUrl.slice(0, -1) : baseUrl;
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}

async function fetchImageAsDataUri(imageUrl: string): Promise<string> {
  const imageResponse = await fetch(imageUrl);
  if (!imageResponse.ok) {
    throw new Error(
      `Unable to fetch generated BFL image (${imageResponse.status}).`,
    );
  }

  const contentType = imageResponse.headers.get("content-type") || "image/jpeg";
  const bytes = Buffer.from(await imageResponse.arrayBuffer());
  return `data:${contentType};base64,${bytes.toString("base64")}`;
}

function getSubmitUrl(): string {
  const baseUrl = normalizeBaseUrl(
    getEnvValue("BFL_BASE_URL") || DEFAULT_BASE_URL,
  );
  const modelPath = getEnvValue("BFL_MODEL_PATH") || DEFAULT_MODEL_PATH;

  if (modelPath.startsWith("http://") || modelPath.startsWith("https://")) {
    return modelPath;
  }

  const normalizedPath = modelPath.startsWith("/")
    ? modelPath
    : `/${modelPath}`;
  return `${baseUrl}${normalizedPath}`;
}

function getPollAttempts(): number {
  const configured = Number(process.env.BFL_MAX_POLL_ATTEMPTS);
  if (!Number.isFinite(configured) || configured <= 0) {
    return MAX_POLL_ATTEMPTS;
  }
  return Math.floor(configured);
}

function getPollInterval(): number {
  const configured = Number(process.env.BFL_POLL_INTERVAL_MS);
  if (!Number.isFinite(configured) || configured <= 0) {
    return POLL_INTERVAL_MS;
  }
  return Math.floor(configured);
}

async function generate(
  request: ImageGenerationRequest,
): Promise<ImageGenerationResult[]> {
  const apiKey = getEnvValue("BFL_API_KEY");
  if (!apiKey) {
    throw new Error("Missing BFL_API_KEY for Black Forest Labs provider.");
  }

  const submitPayload = {
    prompt: request.prompt,
    aspect_ratio: process.env.BFL_ASPECT_RATIO || "16:9",
    output_format: process.env.BFL_OUTPUT_FORMAT || "jpeg",
    safety_tolerance: Number(process.env.BFL_SAFETY_TOLERANCE || "2"),
  };

  const submitResponse = await fetch(getSubmitUrl(), {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
      "x-key": apiKey,
    },
    body: JSON.stringify(submitPayload),
  });

  const submitResult = (await submitResponse.json()) as BflSubmitResponse & {
    detail?: string;
    error?: string;
  };

  if (!submitResponse.ok) {
    throw new Error(
      submitResult.detail ||
        submitResult.error ||
        `Black Forest Labs submit failed with status ${submitResponse.status}.`,
    );
  }

  if (!submitResult.polling_url) {
    throw new Error("Black Forest Labs did not return polling_url.");
  }

  const attempts = getPollAttempts();
  const intervalMs = getPollInterval();

  for (let attempt = 0; attempt < attempts; attempt += 1) {
    const pollResponse = await fetch(submitResult.polling_url, {
      method: "GET",
      headers: {
        Accept: "application/json",
        "x-key": apiKey,
      },
    });

    const pollResult = (await pollResponse.json()) as BflPollResponse & {
      detail?: string;
      error?: string;
    };

    if (!pollResponse.ok) {
      throw new Error(
        pollResult.detail ||
          pollResult.error ||
          `Black Forest Labs polling failed with status ${pollResponse.status}.`,
      );
    }

    const status = (pollResult.status || "").toLowerCase();
    if (status === "ready") {
      const url = pollResult.result?.sample || pollResult.result?.samples?.[0];
      if (!url) {
        throw new Error(
          "Black Forest Labs ready response did not include an image URL.",
        );
      }

      const dataUri = await fetchImageAsDataUri(url);

      return [
        {
          id: submitResult.id || crypto.randomUUID(),
          url: dataUri,
          alt: "Black Forest Labs generated startup slide visual",
        },
      ];
    }

    if (status === "error" || status === "failed") {
      throw new Error(
        pollResult.detail ||
          pollResult.error ||
          "Black Forest Labs generation failed.",
      );
    }

    await sleep(intervalMs);
  }

  throw new Error(
    `Black Forest Labs generation timed out after ${attempts} polling attempts.`,
  );
}

export const blackForestLabsProvider: ImageProvider = {
  id: "black-forest-labs",
  name: "Black Forest Labs",
  description:
    "Flux-based generation with strong visual quality and controllable style for polished startup storytelling slides.",
  configured: Boolean(getEnvValue("BFL_API_KEY")),
  generate,
};

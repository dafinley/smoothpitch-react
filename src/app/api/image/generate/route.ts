import { NextResponse } from "next/server";

import { buildPitchDeckImagePrompt } from "@/lib/pitch/prompt-builder";
import { getProvider } from "@/lib/pitch/providers";
import { generateImagePayloadSchema } from "@/lib/pitch/schemas";
import { getPromptTemplateById } from "@/lib/pitch/templates";

export async function POST(request: Request) {
  try {
    const rawPayload = await request.json();
    const payload = generateImagePayloadSchema.parse(rawPayload);

    const template = getPromptTemplateById(payload.templateId);
    if (!template) {
      return NextResponse.json(
        { error: "Unknown templateId provided." },
        { status: 400 },
      );
    }

    if (payload.slideContext.slideType !== template.slideType) {
      return NextResponse.json(
        {
          error:
            "slideContext.slideType must match template.slideType to keep prompt structure coherent.",
        },
        { status: 400 },
      );
    }

    const provider = getProvider(payload.provider);
    if (!provider.configured && provider.id !== "mock") {
      return NextResponse.json(
        {
          error: `${provider.name} is not configured. Add credentials and provider adapter first.`,
        },
        { status: 400 },
      );
    }

    const prompt = buildPitchDeckImagePrompt({
      template,
      deckContext: payload.deckContext,
      slideContext: payload.slideContext,
      referenceAssets: payload.referenceAssets,
      extraDirection: payload.extraDirection,
    });

    const images = await provider.generate({
      prompt,
      slideType: payload.slideContext.slideType,
      templateId: template.id,
      references: payload.referenceAssets,
    });

    return NextResponse.json({
      provider: provider.id,
      prompt,
      template,
      images,
    });
  } catch (error) {
    if (error instanceof Error) {
      return NextResponse.json(
        {
          error: error.message,
        },
        { status: 400 },
      );
    }

    return NextResponse.json(
      {
        error: "Unable to process image generation request.",
      },
      { status: 500 },
    );
  }
}

import { NextResponse } from "next/server";

import { addSlideGenerationSchema } from "@/lib/pitch/schemas";
import { addSlideGeneration } from "@/lib/pitch/projects/store";

export const runtime = "nodejs";

interface RouteParams {
  params: Promise<{
    projectId: string;
    slideId: string;
  }>;
}

export async function POST(request: Request, { params }: RouteParams) {
  try {
    const { projectId, slideId } = await params;
    const body = await request.json();
    const parsed = addSlideGenerationSchema.parse(body);

    const project = await addSlideGeneration(projectId, slideId, {
      versionId: parsed.versionId,
      generation: parsed.generation,
    });

    return NextResponse.json({ project });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Unable to save generation.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

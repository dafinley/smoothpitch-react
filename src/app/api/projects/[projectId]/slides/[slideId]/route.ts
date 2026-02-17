import { NextResponse } from "next/server";

import { updateProjectSlideSchema } from "@/lib/pitch/schemas";
import { updateProjectSlide } from "@/lib/pitch/projects/store";

export const runtime = "nodejs";

interface Params {
  params: Promise<{ projectId: string; slideId: string }>;
}

export async function PATCH(request: Request, { params }: Params) {
  try {
    const { projectId, slideId } = await params;
    const rawPayload = await request.json();
    const payload = updateProjectSlideSchema.parse(rawPayload);

    const project = await updateProjectSlide(projectId, slideId, payload);
    return NextResponse.json({ project });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Unable to update slide.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

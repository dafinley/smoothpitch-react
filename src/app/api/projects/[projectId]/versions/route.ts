import { NextResponse } from "next/server";

import { createProjectVersionSchema } from "@/lib/pitch/schemas";
import { createProjectVersion } from "@/lib/pitch/projects/store";

export const runtime = "nodejs";

interface Params {
  params: Promise<{ projectId: string }>;
}

export async function POST(request: Request, { params }: Params) {
  try {
    const { projectId } = await params;
    const rawPayload = await request.json();
    const payload = createProjectVersionSchema.parse(rawPayload);

    const project = await createProjectVersion(projectId, payload);
    return NextResponse.json({ project }, { status: 201 });
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : "Unable to create project version.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

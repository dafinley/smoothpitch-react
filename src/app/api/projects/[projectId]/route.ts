import { NextResponse } from "next/server";

import { setActiveProjectVersionSchema } from "@/lib/pitch/schemas";
import {
  getProject,
  setActiveProjectVersion,
} from "@/lib/pitch/projects/store";

export const runtime = "nodejs";

interface Params {
  params: Promise<{ projectId: string }>;
}

export async function GET(_: Request, { params }: Params) {
  try {
    const { projectId } = await params;
    const project = await getProject(projectId);

    return NextResponse.json({ project });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Unable to load project.";
    return NextResponse.json({ error: message }, { status: 404 });
  }
}

export async function PATCH(request: Request, { params }: Params) {
  try {
    const { projectId } = await params;
    const rawPayload = await request.json();
    const payload = setActiveProjectVersionSchema.parse(rawPayload);

    const project = await setActiveProjectVersion(projectId, payload);
    return NextResponse.json({ project });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Unable to update project.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

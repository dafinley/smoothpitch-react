import { NextResponse } from "next/server";

import { createProjectFromDeckSchema } from "@/lib/pitch/schemas";
import {
  createProjectFromDeck,
  listProjects,
} from "@/lib/pitch/projects/store";

export const runtime = "nodejs";

export async function GET() {
  try {
    const projects = await listProjects();
    return NextResponse.json({ projects });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Unable to list projects.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const rawPayload = await request.json();
    const payload = createProjectFromDeckSchema.parse(rawPayload);

    const project = await createProjectFromDeck(payload);
    return NextResponse.json({ project }, { status: 201 });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Unable to create project.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

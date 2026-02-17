import { NextResponse } from "next/server";

import { listProviders } from "@/lib/pitch/providers";
import { promptTemplates } from "@/lib/pitch/templates";

export async function GET() {
  return NextResponse.json({
    templates: promptTemplates,
    providers: listProviders(),
  });
}

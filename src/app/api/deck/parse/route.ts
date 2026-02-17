import { NextResponse } from "next/server";

import { parseDeckFile } from "@/lib/pitch/deck/parser";

export const runtime = "nodejs";

const MAX_DECK_SIZE_BYTES = 20 * 1024 * 1024;

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const deckFile = formData.get("deck");

    if (!(deckFile instanceof File)) {
      return NextResponse.json(
        { error: "Missing deck file. Use form field name 'deck'." },
        { status: 400 },
      );
    }

    if (deckFile.size === 0) {
      return NextResponse.json(
        { error: "Uploaded deck is empty." },
        { status: 400 },
      );
    }

    if (deckFile.size > MAX_DECK_SIZE_BYTES) {
      return NextResponse.json(
        {
          error: `Deck is too large. Maximum supported size is ${Math.round(
            MAX_DECK_SIZE_BYTES / (1024 * 1024),
          )}MB.`,
        },
        { status: 400 },
      );
    }

    const fileBuffer = Buffer.from(await deckFile.arrayBuffer());
    const parsedDeck = await parseDeckFile(
      deckFile.name,
      deckFile.type,
      fileBuffer,
    );

    return NextResponse.json(parsedDeck);
  } catch (error) {
    if (error instanceof Error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    return NextResponse.json(
      { error: "Unable to parse uploaded deck." },
      { status: 500 },
    );
  }
}

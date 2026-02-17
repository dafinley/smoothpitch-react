import JSZip from "jszip";

import { inferSlideType } from "@/lib/pitch/deck/infer-slide-type";
import { renderSlidePreviews } from "@/lib/pitch/deck/slide-renderer";
import type { DeckFormat, ParsedDeckResponse, ParsedDeckSlide } from "@/lib/pitch/types";

function decodeXmlEntities(value: string): string {
  return value
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'");
}

function normalizeText(value: string): string {
  return decodeXmlEntities(value).replace(/\s+/g, " ").trim();
}

function removePlaceholderText(lines: string[]): string[] {
  return lines.filter((line) => {
    const lowered = line.toLowerCase();

    return (
      lowered &&
      !lowered.startsWith("click to add") &&
      !lowered.startsWith("double-click to") &&
      !lowered.includes("sample text")
    );
  });
}

function buildSlide(
  slideNumber: number,
  titleCandidate: string,
  bullets: string[],
  rawText: string,
): ParsedDeckSlide {
  const title = titleCandidate || `Slide ${slideNumber}`;
  const inferred = inferSlideType(title, rawText);

  return {
    slideNumber,
    title,
    bullets,
    rawText,
    suggestedSlideType: inferred.slideType,
    confidence: Number(inferred.confidence.toFixed(2)),
  };
}

function slideNumberFromPath(path: string): number {
  const match = path.match(/slide(\d+)\.xml$/i);
  return match ? Number(match[1]) : 0;
}

function titleFromRawText(rawText: string, fallback: string): string {
  const segments = rawText
    .split(/[\n\.;\?]/)
    .map((segment) => segment.trim())
    .filter(Boolean);

  const candidate = segments[0] || fallback;
  return candidate.length > 90
    ? `${candidate.slice(0, 87).trim()}...`
    : candidate;
}

function bulletsFromLines(lines: string[]): string[] {
  return lines
    .map((line) => line.replace(/^[-•\u2022\u25E6\s]+/g, "").trim())
    .filter((line) => line.length >= 3)
    .slice(0, 5);
}

/**
 * Attempts to render slide preview images. Non-fatal: returns empty array
 * on any error so text parsing always succeeds.
 */
async function tryRenderPreviews(
  fileBuffer: Buffer,
  format: DeckFormat,
): Promise<(string | null)[]> {
  try {
    return await renderSlidePreviews(fileBuffer, format);
  } catch (err) {
    console.warn("[slide-renderer] Preview generation failed, continuing without previews:", err);
    return [];
  }
}

async function parsePptxDeck(
  fileName: string,
  fileBuffer: Buffer,
): Promise<ParsedDeckResponse> {
  // Start preview rendering concurrently with text extraction
  const previewsPromise = tryRenderPreviews(fileBuffer, "pptx");

  const zip = await JSZip.loadAsync(fileBuffer);
  const slidePaths = Object.keys(zip.files)
    .filter((path) => /^ppt\/slides\/slide\d+\.xml$/i.test(path))
    .sort((a, b) => slideNumberFromPath(a) - slideNumberFromPath(b));

  if (!slidePaths.length) {
    throw new Error("No slides found in the uploaded .pptx file.");
  }

  const slides: ParsedDeckSlide[] = [];

  for (const [index, path] of slidePaths.entries()) {
    const xml = await zip.file(path)?.async("string");
    if (!xml) {
      continue;
    }

    const matches = Array.from(xml.matchAll(/<a:t>([\s\S]*?)<\/a:t>/g));
    const lines = removePlaceholderText(
      matches.map((match) => normalizeText(match[1] || "")).filter(Boolean),
    );

    const rawText = lines.join("\n").trim();
    const title = lines[0] || `Slide ${index + 1}`;
    const bullets = bulletsFromLines(lines.slice(1));

    slides.push(buildSlide(index + 1, title, bullets, rawText));
  }

  // Attach preview images
  const previews = await previewsPromise;
  for (let i = 0; i < slides.length; i++) {
    if (previews[i]) {
      slides[i].previewImageBase64 = previews[i]!;
    }
  }

  return {
    fileName,
    format: "pptx",
    slideCount: slides.length,
    slides,
  };
}

async function parsePdfDeck(
  fileName: string,
  fileBuffer: Buffer,
): Promise<ParsedDeckResponse> {
  // Start preview rendering concurrently with text extraction
  const previewsPromise = tryRenderPreviews(fileBuffer, "pdf");

  /* pdf-parse v2 wraps pdfjs-dist with a cleaner API and bundles its own
     worker.  By listing both packages in `serverExternalPackages` (see
     next.config.ts) the bundler leaves them as native Node requires so
     worker-file resolution works at runtime. */
  const { PDFParse } = await import("pdf-parse");

  const parser = new PDFParse({ data: new Uint8Array(fileBuffer) });
  const textResult = await parser.getText();
  const slides: ParsedDeckSlide[] = [];

  for (const page of textResult.pages) {
    const lines = page.text
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean);

    const rawText = lines.join(" ").trim();
    const title = titleFromRawText(rawText, `Slide ${page.num}`);
    const bullets = bulletsFromLines(lines.slice(1));

    slides.push(buildSlide(page.num, title, bullets, rawText));
  }

  await parser.destroy();

  // Attach preview images
  const previews = await previewsPromise;
  for (let i = 0; i < slides.length; i++) {
    if (previews[i]) {
      slides[i].previewImageBase64 = previews[i]!;
    }
  }

  return {
    fileName,
    format: "pdf",
    slideCount: slides.length,
    slides,
  };
}

export async function parseDeckFile(
  fileName: string,
  mimeType: string,
  fileBuffer: Buffer,
): Promise<ParsedDeckResponse> {
  const lowerFileName = fileName.toLowerCase();

  if (
    lowerFileName.endsWith(".pptx") ||
    mimeType ===
      "application/vnd.openxmlformats-officedocument.presentationml.presentation"
  ) {
    return parsePptxDeck(fileName, fileBuffer);
  }

  if (lowerFileName.endsWith(".pdf") || mimeType === "application/pdf") {
    return parsePdfDeck(fileName, fileBuffer);
  }

  throw new Error("Unsupported deck format. Upload a .pptx or .pdf file.");
}

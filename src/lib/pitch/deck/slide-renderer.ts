import { execFile } from "node:child_process";
import { randomUUID } from "node:crypto";
import {
  mkdir,
  readdir,
  readFile,
  rm,
  writeFile,
} from "node:fs/promises";
import path from "node:path";
import { promisify } from "node:util";

import type { DeckFormat } from "@/lib/pitch/types";

const execFileAsync = promisify(execFile);

const RENDER_DPI = 150;
const RENDER_TIMEOUT_MS = 30_000;

/**
 * Renders each page/slide of a deck file as a PNG image, returned as base64 data URIs.
 *
 * - PDF: uses `pdftoppm` (poppler-utils) directly
 * - PPTX: converts to PDF via `libreoffice --headless`, then uses `pdftoppm`
 *
 * Returns an array indexed by slide position (0-based). A null entry means
 * that particular page failed to render but the overall process succeeded.
 */
export async function renderSlidePreviews(
  fileBuffer: Buffer,
  format: DeckFormat,
): Promise<(string | null)[]> {
  const workDir = path.join("/tmp", `smoothpitch-render-${randomUUID()}`);
  await mkdir(workDir, { recursive: true });

  try {
    let pdfPath: string;

    if (format === "pdf") {
      pdfPath = path.join(workDir, "input.pdf");
      await writeFile(pdfPath, fileBuffer);
    } else {
      // PPTX → convert to PDF via LibreOffice headless
      const pptxPath = path.join(workDir, "input.pptx");
      await writeFile(pptxPath, fileBuffer);
      pdfPath = await convertPptxToPdf(pptxPath, workDir);
    }

    // Render PDF pages to PNGs
    const outputPrefix = path.join(workDir, "slide");
    await execFileAsync(
      "pdftoppm",
      ["-png", "-r", String(RENDER_DPI), pdfPath, outputPrefix],
      { timeout: RENDER_TIMEOUT_MS },
    );

    // Read all generated PNGs, sorted by filename
    const files = await readdir(workDir);
    const pngFiles = files
      .filter((f) => f.startsWith("slide-") && f.endsWith(".png"))
      .sort((a, b) => {
        const numA = parseInt(a.replace(/\D/g, ""), 10);
        const numB = parseInt(b.replace(/\D/g, ""), 10);
        return numA - numB;
      });

    const results: (string | null)[] = [];

    for (const pngFile of pngFiles) {
      try {
        const pngBuffer = await readFile(path.join(workDir, pngFile));
        const base64 = pngBuffer.toString("base64");
        results.push(`data:image/png;base64,${base64}`);
      } catch {
        results.push(null);
      }
    }

    return results;
  } finally {
    // Clean up temp directory
    await rm(workDir, { recursive: true, force: true }).catch(() => {
      /* swallow cleanup errors */
    });
  }
}

async function convertPptxToPdf(
  pptxPath: string,
  workDir: string,
): Promise<string> {
  await execFileAsync(
    "libreoffice",
    [
      "--headless",
      "--convert-to",
      "pdf",
      "--outdir",
      workDir,
      pptxPath,
    ],
    { timeout: RENDER_TIMEOUT_MS },
  );

  // LibreOffice outputs with same basename but .pdf extension
  const pdfPath = path.join(workDir, "input.pdf");

  // Verify the file was created (LibreOffice sometimes uses different naming)
  try {
    await readFile(pdfPath, { flag: "r" });
    return pdfPath;
  } catch {
    // Fallback: find any PDF in the directory
    const files = await readdir(workDir);
    const pdfFile = files.find((f) => f.endsWith(".pdf"));
    if (!pdfFile) {
      throw new Error("LibreOffice conversion produced no PDF output");
    }
    return path.join(workDir, pdfFile);
  }
}

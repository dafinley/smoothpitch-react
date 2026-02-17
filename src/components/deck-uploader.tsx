"use client";

import { type ChangeEvent, useCallback } from "react";

import { slideTypeLabels, type ParsedDeckSlide } from "@/lib/pitch/types";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { parseDeck } from "@/store/slices/deckSlice";
import { applyParsedSlide } from "@/store/slices/formSlice";
import { setProjectNameDraft } from "@/store/slices/projectsSlice";

function stripFileExtension(fileName: string): string {
  const lastDot = fileName.lastIndexOf(".");
  if (lastDot <= 0) return fileName;
  return fileName.slice(0, lastDot);
}

function deriveProofPoints(slide: ParsedDeckSlide): string[] {
  return (
    slide.bullets.length
      ? slide.bullets
      : slide.rawText
          .split(/(?<=[.;!?])\s+/)
          .map((chunk) => chunk.trim())
          .filter(Boolean)
          .slice(1, 6)
  ).slice(0, 8);
}

export function DeckUploader() {
  const dispatch = useAppDispatch();
  const { parsedDeck, isParsing, error } = useAppSelector((s) => s.deck);

  const dispatchApplySlide = useCallback(
    (slide: ParsedDeckSlide) => {
      dispatch(
        applyParsedSlide({
          title: slide.title,
          slideType: slide.suggestedSlideType,
          proofPoints: deriveProofPoints(slide),
          styleDirection: `Investor-grade ${slideTypeLabels[slide.suggestedSlideType]} visual`,
        }),
      );
    },
    [dispatch],
  );

  const handleFileSelect = useCallback(
    async (event: ChangeEvent<HTMLInputElement>) => {
      const file = event.target.files?.[0];
      if (!file) return;

      const result = await dispatch(parseDeck(file)).unwrap();
      dispatch(
        setProjectNameDraft(`${stripFileExtension(result.fileName)} Project`),
      );

      const firstSlide = result.slides[0];
      if (firstSlide) {
        dispatchApplySlide(firstSlide);
      }
      event.target.value = "";
    },
    [dispatch, dispatchApplySlide],
  );

  return (
    <section className="panel space-y-4 rounded-3xl p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-1">
          <h2 className="text-xl font-semibold text-[var(--text-primary)]">
            Deck Upload Parser
          </h2>
          <p className="text-sm text-[var(--text-muted)]">
            Upload <code>.pptx</code> or <code>.pdf</code> to extract slide
            text and infer startup slide types.
          </p>
        </div>
        <label className="button-secondary cursor-pointer rounded-full px-4 py-2 text-xs font-semibold tracking-[0.1em] uppercase">
          Upload Deck
          <input
            type="file"
            accept=".pptx,.pdf,application/pdf,application/vnd.openxmlformats-officedocument.presentationml.presentation"
            className="hidden"
            onChange={(e) => void handleFileSelect(e)}
          />
        </label>
      </div>

      {isParsing && (
        <p className="notice-info rounded-xl p-3 text-sm">
          Parsing deck and inferring slide structure...
        </p>
      )}

      {error && (
        <p className="notice-error rounded-xl p-3 text-sm">{error}</p>
      )}

      {parsedDeck ? (
        <div className="space-y-3">
          <p className="text-xs tracking-[0.12em] text-[var(--text-soft)] uppercase">
            {parsedDeck.fileName} &bull; {parsedDeck.slideCount} slides
          </p>
          <div className="max-h-72 space-y-2 overflow-auto pr-1">
            {parsedDeck.slides.map((slide) => (
              <article
                key={`${slide.slideNumber}-${slide.title}`}
                className="panel-soft rounded-xl p-3"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold text-[var(--text-primary)]">
                      Slide {slide.slideNumber}: {slide.title}
                    </p>
                    <p className="text-xs text-[var(--text-muted)]">
                      Suggested: {slideTypeLabels[slide.suggestedSlideType]} (
                      {Math.round(slide.confidence * 100)}%)
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => dispatchApplySlide(slide)}
                    className="button-secondary rounded-lg px-2.5 py-1.5 text-xs font-semibold"
                  >
                    Use Context
                  </button>
                </div>
                {slide.bullets.length > 0 && (
                  <ul className="mt-2 space-y-1 text-xs text-[var(--text-muted)]">
                    {slide.bullets.slice(0, 3).map((bullet) => (
                      <li key={bullet}>&bull; {bullet}</li>
                    ))}
                  </ul>
                )}
              </article>
            ))}
          </div>
        </div>
      ) : (
        <p className="rounded-xl border border-dashed border-[var(--panel-border)] p-3 text-sm text-[var(--text-muted)]">
          No deck uploaded yet.
        </p>
      )}
    </section>
  );
}

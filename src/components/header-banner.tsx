"use client";

import { useMemo } from "react";

import { useAppSelector } from "@/store/hooks";
import { ThemeToggle } from "./theme-toggle";

export function HeaderBanner() {
  const { templates, selectedTemplateId } = useAppSelector((s) => s.config);

  const selectedTemplate = useMemo(
    () => templates.find((t) => t.id === selectedTemplateId),
    [templates, selectedTemplateId],
  );

  return (
    <section className="panel grid gap-6 rounded-3xl p-6 lg:grid-cols-[1.4fr_1fr]">
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="badge inline-flex rounded-full px-3 py-1 text-xs font-semibold tracking-[0.16em] uppercase">
            SmoothPitch Studio
          </p>
          <ThemeToggle />
        </div>

        <h1 className="text-3xl font-semibold tracking-tight text-[var(--text-primary)] md:text-4xl">
          Edit every slide, track every decision, ship investor-grade visuals
        </h1>
        <p className="max-w-2xl text-[var(--text-muted)]">
          Parse existing decks, refine each slide with version history, and
          generate startup-focused visuals with consistent quality.
        </p>
      </div>

      <div className="panel-soft space-y-4 rounded-2xl p-5">
        <h2 className="text-lg font-semibold text-[var(--text-primary)]">
          Active Prompt Template
        </h2>
        {selectedTemplate ? (
          <div className="space-y-2 text-sm text-[var(--text-muted)]">
            <p className="font-medium text-[var(--text-primary)]">
              {selectedTemplate.name}
            </p>
            <p>{selectedTemplate.intent}</p>
            <p>
              <span className="font-medium text-[var(--text-primary)]">
                Palette:
              </span>{" "}
              {selectedTemplate.palette}
            </p>
            <p>
              <span className="font-medium text-[var(--text-primary)]">
                Lighting:
              </span>{" "}
              {selectedTemplate.lighting}
            </p>
          </div>
        ) : (
          <p className="text-sm text-[var(--text-muted)]">
            Pick a slide type to load template options.
          </p>
        )}
      </div>
    </section>
  );
}

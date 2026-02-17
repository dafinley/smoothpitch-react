"use client";

import { useCallback, useMemo } from "react";

import type { ImageGenerationResult, ImageProviderId } from "@/lib/pitch/types";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { setProvider } from "@/store/slices/configSlice";
import { proofPointsFromText } from "@/store/slices/formSlice";
import { generateImage } from "@/store/slices/generationSlice";

export function GenerationSidebar() {
  const dispatch = useAppDispatch();
  const form = useAppSelector((s) => s.form);
  const { providers, selectedProvider, templates, selectedTemplateId } =
    useAppSelector((s) => s.config);
  const { isGenerating, error, slideResults } = useAppSelector((s) => s.generation);
  const result = slideResults["__global"] ?? null;

  const selectedTemplate = useMemo(
    () => templates.find((t) => t.id === selectedTemplateId),
    [templates, selectedTemplateId],
  );

  const handleGenerate = useCallback(() => {
    if (!selectedTemplate) return;
    void dispatch(
      generateImage({
        provider: selectedProvider,
        templateId: selectedTemplate.id,
        deckContext: {
          startupName: form.startupName,
          industry: form.industry,
          startupStage: form.startupStage,
          targetAudience: form.targetAudience,
          brandTone: form.brandTone,
        },
        slideContext: {
          slideType: form.slideType,
          keyMessage: form.keyMessage,
          proofPoints: proofPointsFromText(form.proofPointsText).slice(0, 5),
          styleDirection: form.styleDirection,
        },
        referenceAssets: [],
        extraDirection: form.extraDirection,
      }),
    );
  }, [dispatch, selectedTemplate, selectedProvider, form]);

  return (
    <aside className="panel space-y-6 rounded-3xl p-6">
      <h2 className="text-xl font-semibold text-[var(--text-primary)]">
        Generation
      </h2>

      <label className="space-y-1 text-sm text-[var(--text-muted)]">
        AI Provider
        <select
          value={selectedProvider}
          onChange={(e) =>
            dispatch(setProvider(e.target.value as ImageProviderId))
          }
          className="field"
        >
          {providers.map((option) => (
            <option
              key={option.id}
              value={option.id}
              disabled={!option.configured && option.id !== "mock"}
            >
              {option.name}
              {option.configured ? "" : " (not configured)"}
            </option>
          ))}
        </select>
      </label>

      <p className="text-sm text-[var(--text-muted)]">
        {providers.find((o) => o.id === selectedProvider)?.description}
      </p>

      <button
        type="button"
        onClick={handleGenerate}
        disabled={isGenerating || !selectedTemplate}
        className="button-primary w-full rounded-xl px-4 py-2.5 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isGenerating ? "Generating..." : "Generate Deck Visual"}
      </button>

      {error && (
        <p className="notice-error rounded-xl p-3 text-sm">{error}</p>
      )}

      {result ? (
        <div className="space-y-4">
          <div className="panel-soft space-y-2 rounded-xl p-4">
            <p className="text-xs font-semibold tracking-[0.12em] text-[var(--text-soft)] uppercase">
              Generated Prompt
            </p>
            <pre className="max-h-72 overflow-auto text-xs leading-relaxed whitespace-pre-wrap text-[var(--text-muted)]">
              {result.prompt}
            </pre>
          </div>

          {result.images.map((image: ImageGenerationResult) => (
            <article
              key={image.id}
              className="panel-soft space-y-2 rounded-xl p-3"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={image.url}
                alt={image.alt}
                className="w-full rounded-lg object-cover"
              />
              <p className="text-xs text-[var(--text-soft)]">
                Provider: {result.provider}
              </p>
            </article>
          ))}
        </div>
      ) : (
        <p className="rounded-xl border border-dashed border-[var(--panel-border)] p-4 text-sm text-[var(--text-muted)]">
          Generate once to preview prompt quality and output structure.
        </p>
      )}
    </aside>
  );
}

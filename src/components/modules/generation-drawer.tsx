"use client";

import { useCallback, useMemo, useState } from "react";

import type {
  ImageProviderId,
  ReferenceAsset,
  SlideGeneration,
} from "@/lib/pitch/types";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { setProvider } from "@/store/slices/configSlice";
import { proofPointsFromText } from "@/store/slices/formSlice";
import {
  clearSlideResult,
  generateImageForSlide,
} from "@/store/slices/generationSlice";
import { closeGenerationDrawer } from "@/store/slices/navigationSlice";
import { saveGenerationToSlide } from "@/store/slices/projectsSlice";

export function GenerationDrawer() {
  const dispatch = useAppDispatch();
  const drawerOpen = useAppSelector((s) => s.navigation.generationDrawerOpen);
  const form = useAppSelector((s) => s.form);
  const { providers, selectedProvider, templates, selectedTemplateId } =
    useAppSelector((s) => s.config);
  const { isGenerating, generatingForSlideId, error, slideResults } =
    useAppSelector((s) => s.generation);
  const {
    projectDetail,
    activeVersionId,
    selectedSlideId,
    isSavingSlide,
  } = useAppSelector((s) => s.projects);

  const [referenceAssets, setReferenceAssets] = useState<ReferenceAsset[]>([]);

  const selectedTemplate = useMemo(
    () => templates.find((t) => t.id === selectedTemplateId),
    [templates, selectedTemplateId],
  );

  const activeVersion = useMemo(() => {
    if (!projectDetail) return null;
    return (
      projectDetail.versions.find((v) => v.id === activeVersionId) ||
      projectDetail.versions.find(
        (v) => v.id === projectDetail.activeVersionId,
      ) ||
      null
    );
  }, [projectDetail, activeVersionId]);

  const selectedSlide = useMemo(() => {
    if (!activeVersion) return null;
    return activeVersion.slides.find((s) => s.id === selectedSlideId) ?? null;
  }, [activeVersion, selectedSlideId]);

  const slideNumber = selectedSlide?.slideNumber ?? 0;
  const generationHistory = selectedSlide?.generationHistory ?? [];
  const slideResult = selectedSlideId
    ? slideResults[selectedSlideId] ?? null
    : null;
  const isGeneratingThis =
    isGenerating && generatingForSlideId === selectedSlideId;

  const handleGenerate = useCallback(() => {
    if (!selectedTemplate || !selectedSlideId) return;
    void dispatch(
      generateImageForSlide({
        slideId: selectedSlideId,
        request: {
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
          referenceAssets,
          extraDirection: form.extraDirection,
        },
      }),
    );
  }, [dispatch, selectedTemplate, selectedSlideId, selectedProvider, form, referenceAssets]);

  const handleSaveToSlide = useCallback(() => {
    if (
      !projectDetail ||
      !activeVersion ||
      !selectedSlideId ||
      !slideResult
    )
      return;

    const firstImage = slideResult.images[0];
    if (!firstImage) return;

    const generation: SlideGeneration = {
      id: `gen-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      timestamp: new Date().toISOString(),
      imageDataUri: firstImage.url,
      provider: slideResult.provider,
      prompt: slideResult.prompt,
      iterationNote: "",
    };

    void dispatch(
      saveGenerationToSlide({
        projectId: projectDetail.id,
        slideId: selectedSlideId,
        versionId: activeVersion.id,
        generation,
      }),
    );

    // Clear the ephemeral result after saving
    dispatch(clearSlideResult(selectedSlideId));
  }, [dispatch, projectDetail, activeVersion, selectedSlideId, slideResult]);

  const handleUseAsReference = useCallback(
    (gen: SlideGeneration) => {
      const exists = referenceAssets.some(
        (r) => r.imageDataUri === gen.imageDataUri,
      );
      if (exists || referenceAssets.length >= 4) return;
      setReferenceAssets((prev) => [
        ...prev,
        {
          name: `Slide ${slideNumber} – Gen ${gen.id.slice(0, 6)}`,
          note: gen.iterationNote || "Previous generation used as reference",
          imageDataUri: gen.imageDataUri,
        },
      ]);
    },
    [referenceAssets, slideNumber],
  );

  const removeReference = useCallback((index: number) => {
    setReferenceAssets((prev) => prev.filter((_, i) => i !== index));
  }, []);

  return (
    <aside className={`generation-drawer ${drawerOpen ? "open" : ""}`}>
      <div className="p-6 space-y-6 overflow-y-auto" style={{ maxHeight: "100vh" }}>
        {/* Header */}
        <div className="flex items-center justify-between">
          <h2
            className="text-lg font-semibold"
            style={{ color: "var(--text-primary)" }}
          >
            {selectedSlide
              ? `Generate for Slide ${slideNumber}`
              : "Visual Generation"}
          </h2>
          <button
            type="button"
            onClick={() => dispatch(closeGenerationDrawer())}
            className="button-secondary rounded-lg px-2 py-1 text-xs"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
              <path
                d="M18 6L6 18M6 6l12 12"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              />
            </svg>
          </button>
        </div>

        {/* Slide preview context */}
        {selectedSlide && (
          <div className="panel-soft rounded-xl p-3 space-y-2">
            {selectedSlide.previewImageBase64 && (
              <div
                className="rounded-lg overflow-hidden"
                style={{
                  height: "100px",
                  background: "var(--panel-bg)",
                  border: "1px solid var(--panel-border)",
                }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={selectedSlide.previewImageBase64}
                  alt={`Slide ${slideNumber} preview`}
                  className="w-full h-full object-contain"
                />
              </div>
            )}
            <p
              className="text-sm font-medium"
              style={{ color: "var(--text-primary)" }}
            >
              {selectedSlide.title}
            </p>
            <p className="text-xs" style={{ color: "var(--text-muted)" }}>
              {selectedSlide.keyMessage || "No key message set"}
            </p>
          </div>
        )}

        {/* Slide generation history */}
        {generationHistory.length > 0 && (
          <div className="space-y-2">
            <p
              className="text-[10px] font-semibold tracking-[0.14em] uppercase"
              style={{ color: "var(--text-soft)" }}
            >
              Previous Generations ({generationHistory.length})
            </p>
            <div className="flex gap-2 overflow-x-auto pb-1">
              {generationHistory.map((gen) => (
                <div
                  key={gen.id}
                  className="flex-shrink-0 rounded-lg overflow-hidden group relative"
                  style={{
                    width: "80px",
                    border: "1px solid var(--panel-border)",
                    background: "var(--panel-bg-alt)",
                  }}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={gen.imageDataUri}
                    alt={`Gen ${gen.id.slice(0, 6)}`}
                    className="w-full object-contain"
                    style={{ height: "50px" }}
                  />
                  <button
                    type="button"
                    onClick={() => handleUseAsReference(gen)}
                    className="w-full text-[8px] font-semibold py-1 text-center"
                    style={{
                      color: "var(--accent-solid)",
                      background: "var(--accent-soft)",
                    }}
                    title="Add as reference for next generation"
                  >
                    + Reference
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Reference assets */}
        {referenceAssets.length > 0 && (
          <div className="space-y-2">
            <p
              className="text-[10px] font-semibold tracking-[0.14em] uppercase"
              style={{ color: "var(--text-soft)" }}
            >
              References ({referenceAssets.length}/4)
            </p>
            <div className="flex gap-2 flex-wrap">
              {referenceAssets.map((ref, idx) => (
                <div
                  key={idx}
                  className="flex items-center gap-1.5 rounded-lg px-2 py-1"
                  style={{
                    background: "var(--accent-soft)",
                    border: "1px solid var(--accent-solid)",
                  }}
                >
                  {ref.imageDataUri && (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img
                      src={ref.imageDataUri}
                      alt={ref.name}
                      className="w-6 h-6 rounded object-cover"
                    />
                  )}
                  <span
                    className="text-[10px] font-medium max-w-[100px] truncate"
                    style={{ color: "var(--text-primary)" }}
                  >
                    {ref.name}
                  </span>
                  <button
                    type="button"
                    onClick={() => removeReference(idx)}
                    className="text-[10px] ml-1"
                    style={{ color: "var(--text-soft)" }}
                  >
                    ×
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Template info */}
        {selectedTemplate && (
          <div className="panel-soft rounded-xl p-4 space-y-2">
            <p
              className="text-[10px] font-semibold tracking-[0.14em] uppercase"
              style={{ color: "var(--text-soft)" }}
            >
              Active Template
            </p>
            <p
              className="text-sm font-medium"
              style={{ color: "var(--text-primary)" }}
            >
              {selectedTemplate.name}
            </p>
            <p className="text-xs" style={{ color: "var(--text-muted)" }}>
              {selectedTemplate.intent}
            </p>
            <div
              className="flex gap-4 text-xs"
              style={{ color: "var(--text-muted)" }}
            >
              <span>
                <strong style={{ color: "var(--text-primary)" }}>
                  Palette:
                </strong>{" "}
                {selectedTemplate.palette}
              </span>
            </div>
          </div>
        )}

        {/* Provider select */}
        <label
          className="space-y-1 text-sm"
          style={{ color: "var(--text-muted)" }}
        >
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

        {/* Generate button */}
        <button
          type="button"
          onClick={handleGenerate}
          disabled={isGeneratingThis || !selectedTemplate || !selectedSlideId}
          className="button-primary w-full rounded-xl px-4 py-2.5 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isGeneratingThis
            ? "Generating..."
            : selectedSlide
              ? `Generate for Slide ${slideNumber}`
              : "Generate Deck Visual"}
        </button>

        {error && (
          <p className="notice-error rounded-xl p-3 text-sm">{error}</p>
        )}

        {/* Results */}
        {slideResult ? (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <p
                className="text-[10px] font-semibold tracking-[0.14em] uppercase"
                style={{ color: "var(--text-soft)" }}
              >
                Generated Result
              </p>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={handleSaveToSlide}
                  disabled={isSavingSlide}
                  className="text-[11px] font-semibold px-2.5 py-1 rounded-lg disabled:opacity-60"
                  style={{
                    color: "#082f49",
                    background: "var(--accent-solid)",
                  }}
                >
                  {isSavingSlide ? "Saving..." : "Save to Slide"}
                </button>
                <button
                  type="button"
                  onClick={() =>
                    selectedSlideId &&
                    dispatch(clearSlideResult(selectedSlideId))
                  }
                  className="text-[11px] font-medium"
                  style={{ color: "var(--accent-solid)" }}
                >
                  Discard
                </button>
              </div>
            </div>

            <div className="panel-soft space-y-2 rounded-xl p-4">
              <p
                className="text-[10px] font-semibold tracking-[0.12em] uppercase"
                style={{ color: "var(--text-soft)" }}
              >
                Prompt
              </p>
              <pre
                className="max-h-48 overflow-auto text-xs leading-relaxed whitespace-pre-wrap"
                style={{ color: "var(--text-muted)" }}
              >
                {slideResult.prompt}
              </pre>
            </div>

            {slideResult.images.map((image) => (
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
                <p className="text-xs" style={{ color: "var(--text-soft)" }}>
                  Provider: {slideResult.provider}
                </p>
              </article>
            ))}
          </div>
        ) : (
          <p
            className="rounded-xl border border-dashed p-4 text-sm"
            style={{
              borderColor: "var(--panel-border)",
              color: "var(--text-muted)",
            }}
          >
            {selectedSlide
              ? `Select a template and generate to create a visual for Slide ${slideNumber}.`
              : "Select a slide and generate to preview prompt quality and output."}
          </p>
        )}
      </div>
    </aside>
  );
}

"use client";

import { useCallback, useEffect, useMemo } from "react";

import {
  slideTypeLabels,
  slideTypes,
  type SlideType,
} from "@/lib/pitch/types";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { openGenerationDrawer } from "@/store/slices/navigationSlice";
import {
  applyProjectSlide,
  proofPointsFromText,
  updateField,
  type FormState,
} from "@/store/slices/formSlice";
import {
  clearStatus,
  saveSlideDecision,
  setDecisionSummary,
  setSelectedSlideId,
} from "@/store/slices/projectsSlice";

export function SlideEditorView() {
  const dispatch = useAppDispatch();
  const form = useAppSelector((s) => s.form);
  const {
    projectDetail,
    activeVersionId,
    selectedSlideId,
    decisionSummary,
    status,
    error,
    isSavingSlide,
  } = useAppSelector((s) => s.projects);
  const slideResult = useAppSelector(
    (s) => selectedSlideId ? s.generation.slideResults[selectedSlideId] : null,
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

  const recentDecisions = useMemo(() => {
    if (!projectDetail) return [];
    return projectDetail.decisions
      .filter((d) => !selectedSlideId || d.slideId === selectedSlideId || d.kind !== "slide-updated")
      .slice(0, 15);
  }, [projectDetail, selectedSlideId]);

  const generationHistory = useMemo(() => {
    return selectedSlide?.generationHistory ?? [];
  }, [selectedSlide]);

  // The latest visual for this slide: either a generation or the original preview
  const latestVisualUri = useMemo(() => {
    if (slideResult?.images?.[0]?.url) return slideResult.images[0].url;
    if (generationHistory.length > 0) {
      return generationHistory[generationHistory.length - 1].imageDataUri;
    }
    return selectedSlide?.previewImageBase64 ?? null;
  }, [slideResult, generationHistory, selectedSlide]);

  useEffect(() => {
    if (selectedSlide) {
      dispatch(
        applyProjectSlide({
          title: selectedSlide.title,
          selectedSlideType: selectedSlide.selectedSlideType,
          keyMessage: selectedSlide.keyMessage,
          proofPoints: selectedSlide.proofPoints,
          styleDirection: selectedSlide.styleDirection,
          notes: selectedSlide.notes,
        }),
      );
    }
  }, [selectedSlide, dispatch]);

  useEffect(() => {
    if (!activeVersion) {
      dispatch(setSelectedSlideId(""));
      return;
    }
    const stillExists = activeVersion.slides.some(
      (s) => s.id === selectedSlideId,
    );
    if (!stillExists) {
      dispatch(setSelectedSlideId(activeVersion.slides[0]?.id ?? ""));
    }
  }, [activeVersion, selectedSlideId, dispatch]);

  const setField = useCallback(
    <K extends keyof FormState>(field: K, value: FormState[K]) => {
      dispatch(updateField({ field, value }));
    },
    [dispatch],
  );

  const handleSaveDecision = useCallback(() => {
    if (!projectDetail || !activeVersion || !selectedSlide) return;
    if (!decisionSummary.trim()) {
      dispatch(clearStatus());
      return;
    }
    void dispatch(
      saveSlideDecision({
        projectId: projectDetail.id,
        slideId: selectedSlide.id,
        versionId: activeVersion.id,
        decisionSummary: decisionSummary.trim(),
        updates: {
          title: form.slideTitle.trim(),
          selectedSlideType: form.slideType,
          keyMessage: form.keyMessage.trim(),
          proofPoints: proofPointsFromText(form.proofPointsText),
          styleDirection: form.styleDirection.trim(),
          notes: form.extraDirection.trim(),
        },
      }),
    );
  }, [dispatch, projectDetail, activeVersion, selectedSlide, decisionSummary, form]);

  const getSlideHealth = useCallback((slide: { keyMessage: string; proofPoints: string[]; styleDirection: string }) => {
    let score = 0;
    if (slide.keyMessage.trim()) score++;
    if (slide.proofPoints.length > 0) score++;
    if (slide.styleDirection.trim()) score++;
    if (score === 3) return "good";
    if (score >= 1) return "warning";
    return "needs-work";
  }, []);

  if (!projectDetail || !activeVersion) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <div className="text-center space-y-3">
          <h2 className="text-xl font-semibold" style={{ color: "var(--text-primary)" }}>
            No Project Selected
          </h2>
          <p className="text-sm max-w-md" style={{ color: "var(--text-muted)" }}>
            Select a project from the sidebar, or upload a deck from the Dashboard to start editing slides.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Page header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold" style={{ color: "var(--text-primary)" }}>
            Slide Editor
          </h1>
          <p className="text-sm mt-1" style={{ color: "var(--text-muted)" }}>
            {projectDetail.name} &middot; {activeVersion.name}
          </p>
        </div>
        <button
          type="button"
          onClick={() => dispatch(openGenerationDrawer())}
          className="button-primary rounded-xl px-4 py-2 text-sm font-semibold"
        >
          Generate Visual
        </button>
      </div>

      {/* Two-column: slide list + editor */}
      <div className="grid gap-6 lg:grid-cols-[280px_1fr]">
        {/* Left: slide navigator with preview thumbnails */}
        <div className="space-y-3">
          <p
            className="text-[10px] font-semibold tracking-[0.14em] uppercase"
            style={{ color: "var(--text-soft)" }}
          >
            Slides ({activeVersion.slides.length})
          </p>
          <div className="space-y-1.5 max-h-[calc(100vh-240px)] overflow-y-auto pr-1">
            {activeVersion.slides.map((slide) => {
              const isActive = selectedSlideId === slide.id;
              const health = getSlideHealth(slide);
              const hasPreview = Boolean(slide.previewImageBase64);
              const hasGenerations = (slide.generationHistory?.length ?? 0) > 0;
              return (
                <button
                  key={slide.id}
                  type="button"
                  onClick={() => dispatch(setSelectedSlideId(slide.id))}
                  className={`slide-thumb w-full text-left ${isActive ? "active" : ""}`}
                >
                  {/* Preview thumbnail */}
                  {hasPreview && (
                    <div
                      className="rounded-md overflow-hidden mb-2"
                      style={{
                        height: "64px",
                        background: "var(--panel-bg)",
                        border: "1px solid var(--panel-border)",
                      }}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={slide.previewImageBase64!}
                        alt={`Slide ${slide.slideNumber}`}
                        className="w-full h-full object-contain"
                      />
                    </div>
                  )}
                  <div className="flex items-center gap-2">
                    <span
                      className={`inline-flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-lg text-[11px] font-bold ${
                        isActive
                          ? "bg-[var(--accent-solid)] text-[#082f49]"
                          : "bg-[var(--panel-bg)] text-[var(--text-soft)]"
                      }`}
                    >
                      {slide.slideNumber}
                    </span>
                    <span className="truncate text-sm font-medium" style={{ color: "var(--text-primary)" }}>
                      {slide.title}
                    </span>
                    <span className={`health-dot ${health} ml-auto`} title={health} />
                  </div>
                  <div className="mt-1 pl-8 flex items-center gap-2">
                    <p className="text-[11px]" style={{ color: "var(--text-muted)" }}>
                      {slideTypeLabels[slide.selectedSlideType]}
                    </p>
                    {hasGenerations && (
                      <span className="text-[9px] px-1.5 py-0.5 rounded-full" style={{ background: "var(--accent-soft)", color: "var(--accent-solid)" }}>
                        {slide.generationHistory.length} gen
                      </span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right: editor + visual iterations + history */}
        <div className="space-y-5">
          {selectedSlide ? (
            <>
              {/* Current visual + editor side by side on wide screens */}
              <div className="grid gap-5 xl:grid-cols-[1fr_1fr]">
                {/* Left: current slide visual */}
                <div className="panel rounded-2xl p-5 space-y-3">
                  <div className="flex items-center justify-between">
                    <p className="text-[10px] font-semibold tracking-[0.14em] uppercase" style={{ color: "var(--text-soft)" }}>
                      Current Visual
                    </p>
                    <button
                      type="button"
                      onClick={() => dispatch(openGenerationDrawer())}
                      className="text-[11px] font-semibold px-2 py-1 rounded-lg"
                      style={{ color: "var(--accent-solid)", background: "var(--accent-soft)" }}
                    >
                      Iterate
                    </button>
                  </div>
                  <div
                    className="rounded-lg overflow-hidden flex items-center justify-center"
                    style={{
                      background: "var(--panel-bg-alt)",
                      minHeight: "200px",
                      border: "1px solid var(--panel-border)",
                    }}
                  >
                    {latestVisualUri ? (
                      /* eslint-disable-next-line @next/next/no-img-element */
                      <img
                        src={latestVisualUri}
                        alt={`Slide ${selectedSlide.slideNumber}: ${selectedSlide.title}`}
                        className="w-full h-auto object-contain"
                        style={{ maxHeight: "320px" }}
                      />
                    ) : (
                      <div className="text-center py-10">
                        <p className="text-sm" style={{ color: "var(--text-soft)" }}>
                          No visual yet
                        </p>
                        <button
                          type="button"
                          onClick={() => dispatch(openGenerationDrawer())}
                          className="button-primary rounded-lg px-4 py-2 text-xs font-semibold mt-3"
                        >
                          Generate First Visual
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                {/* Right: slide metadata editor */}
                <div className="panel rounded-2xl p-5 space-y-4">
                  <div className="flex items-center justify-between gap-3">
                    <h3 className="text-base font-semibold" style={{ color: "var(--text-primary)" }}>
                      Slide {selectedSlide.slideNumber}
                    </h3>
                    <span className="badge rounded-full px-2.5 py-0.5 text-xs">
                      {slideTypeLabels[form.slideType]}
                    </span>
                  </div>

                  <div className="grid gap-3 grid-cols-2">
                    <label className="space-y-1 text-xs" style={{ color: "var(--text-muted)" }}>
                      Title
                      <input className="field" value={form.slideTitle} onChange={(e) => setField("slideTitle", e.target.value)} />
                    </label>
                    <label className="space-y-1 text-xs" style={{ color: "var(--text-muted)" }}>
                      Type
                      <select className="field" value={form.slideType} onChange={(e) => setField("slideType", e.target.value as SlideType)}>
                        {slideTypes.map((t) => (
                          <option key={t} value={t}>{slideTypeLabels[t]}</option>
                        ))}
                      </select>
                    </label>
                  </div>

                  <label className="space-y-1 text-xs" style={{ color: "var(--text-muted)" }}>
                    Key Message
                    <input className="field" value={form.keyMessage} onChange={(e) => setField("keyMessage", e.target.value)} />
                  </label>

                  <label className="space-y-1 text-xs" style={{ color: "var(--text-muted)" }}>
                    Proof Points (one per line)
                    <textarea className="field" style={{ height: "72px" }} value={form.proofPointsText} onChange={(e) => setField("proofPointsText", e.target.value)} />
                  </label>

                  <div className="grid gap-3 grid-cols-2">
                    <label className="space-y-1 text-xs" style={{ color: "var(--text-muted)" }}>
                      Style Direction
                      <input className="field" value={form.styleDirection} onChange={(e) => setField("styleDirection", e.target.value)} />
                    </label>
                    <label className="space-y-1 text-xs" style={{ color: "var(--text-muted)" }}>
                      Notes
                      <input className="field" value={form.extraDirection} onChange={(e) => setField("extraDirection", e.target.value)} />
                    </label>
                  </div>
                </div>
              </div>

              {/* Save decision row */}
              <div className="panel rounded-2xl p-5">
                <div className="flex gap-3">
                  <input
                    className="field flex-1"
                    value={decisionSummary}
                    onChange={(e) => dispatch(setDecisionSummary(e.target.value))}
                    placeholder="What changed and why? e.g. Updated ARR to $3.5M"
                  />
                  <button
                    type="button"
                    onClick={handleSaveDecision}
                    disabled={isSavingSlide || !selectedSlide || !decisionSummary.trim()}
                    className="button-primary rounded-xl px-5 py-2.5 text-sm font-semibold whitespace-nowrap disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {isSavingSlide ? "Saving..." : "Save Changes"}
                  </button>
                </div>
              </div>

              {/* Visual Iterations section */}
              {generationHistory.length > 0 && (
                <div className="panel rounded-2xl p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-sm font-semibold" style={{ color: "var(--text-primary)" }}>
                      Visual Iterations ({generationHistory.length})
                    </h3>
                    <button
                      type="button"
                      onClick={() => dispatch(openGenerationDrawer())}
                      className="text-[11px] font-semibold"
                      style={{ color: "var(--accent-solid)" }}
                    >
                      + Generate New
                    </button>
                  </div>
                  <div className="flex gap-3 overflow-x-auto pb-2">
                    {generationHistory.map((gen) => (
                      <div
                        key={gen.id}
                        className="flex-shrink-0 rounded-xl overflow-hidden"
                        style={{
                          width: "160px",
                          border: "1px solid var(--panel-border)",
                          background: "var(--panel-bg-alt)",
                        }}
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={gen.imageDataUri}
                          alt={`Generation ${gen.id.slice(0, 6)}`}
                          className="w-full object-contain"
                          style={{ height: "90px" }}
                        />
                        <div className="p-2">
                          <p className="text-[10px] font-medium truncate" style={{ color: "var(--text-primary)" }}>
                            {gen.iterationNote || gen.provider}
                          </p>
                          <p className="text-[9px]" style={{ color: "var(--text-soft)" }}>
                            {new Date(gen.timestamp).toLocaleString()}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Change history timeline */}
              {recentDecisions.length > 0 && (
                <div className="panel rounded-2xl p-6">
                  <h3 className="text-sm font-semibold mb-4" style={{ color: "var(--text-primary)" }}>
                    Change History
                  </h3>
                  <div className="max-h-64 overflow-y-auto">
                    {recentDecisions.map((d) => (
                      <div key={d.id} className="timeline-item">
                        <p className="text-sm font-medium" style={{ color: "var(--text-primary)" }}>
                          {d.summary}
                        </p>
                        <p className="text-[11px] mt-0.5" style={{ color: "var(--text-soft)" }}>
                          {new Date(d.timestamp).toLocaleString()} &middot; {d.kind.replace(/-/g, " ")}
                        </p>
                        {d.details && (
                          <p className="text-xs mt-1" style={{ color: "var(--text-muted)" }}>
                            {d.details}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </>
          ) : (
            <div className="flex items-center justify-center rounded-2xl border border-dashed p-16" style={{ borderColor: "var(--panel-border)" }}>
              <p className="text-sm" style={{ color: "var(--text-muted)" }}>
                Select a slide from the list to start editing.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Status messages */}
      {error && <p className="notice-error rounded-xl p-3 text-sm">{error}</p>}
      {status && <p className="notice-success rounded-xl p-3 text-sm">{status}</p>}
    </div>
  );
}

"use client";

import { type ChangeEvent, useCallback, useEffect, useMemo } from "react";

import {
  slideTypeLabels,
  slideTypes,
  type SlideType,
} from "@/lib/pitch/types";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import {
  applyProjectSlide,
  proofPointsFromText,
  updateField,
  type FormState,
} from "@/store/slices/formSlice";
import {
  clearStatus,
  createProjectFromDeck,
  createVersion,
  loadProjects,
  saveSlideDecision,
  selectProject,
  setActiveVersion,
  setDecisionSummary,
  setNewVersionSummary,
  setProjectNameDraft,
  setSelectedSlideId,
} from "@/store/slices/projectsSlice";

export function ProjectWorkspace() {
  const dispatch = useAppDispatch();
  const form = useAppSelector((s) => s.form);
  const { parsedDeck } = useAppSelector((s) => s.deck);
  const {
    list: projects,
    selectedProjectId,
    projectDetail,
    activeVersionId,
    selectedSlideId,
    projectNameDraft,
    newVersionSummary,
    decisionSummary,
    status,
    error,
    isLoadingList,
    isCreatingProject,
    isCreatingVersion,
    isSavingSlide,
  } = useAppSelector((s) => s.projects);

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
    return projectDetail.decisions.slice(0, 10);
  }, [projectDetail]);

  // Sync slide selection → form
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

  // Reset slide selection when version changes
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

  const handleProjectChange = useCallback(
    (event: ChangeEvent<HTMLSelectElement>) => {
      void dispatch(selectProject(event.target.value));
    },
    [dispatch],
  );

  const handleVersionChange = useCallback(
    (event: ChangeEvent<HTMLSelectElement>) => {
      const versionId = event.target.value;
      if (!projectDetail || !versionId) return;
      const versionName =
        projectDetail.versions.find((v) => v.id === versionId)?.name ??
        "selected version";
      void dispatch(
        setActiveVersion({
          projectId: projectDetail.id,
          versionId,
          summary: `Set active workspace to ${versionName}`,
        }),
      );
    },
    [dispatch, projectDetail],
  );

  const handleCreateProject = useCallback(() => {
    if (!parsedDeck) return;
    void dispatch(
      createProjectFromDeck({
        name: projectNameDraft.trim() || `${form.startupName} Pitch Project`,
        startupName: form.startupName,
        parsedDeck,
      }),
    );
  }, [dispatch, parsedDeck, projectNameDraft, form.startupName]);

  const handleCreateVersion = useCallback(() => {
    if (!projectDetail || !activeVersion) return;
    void dispatch(
      createVersion({
        projectId: projectDetail.id,
        sourceVersionId: activeVersion.id,
        summary:
          newVersionSummary.trim() ||
          `Created new iteration from ${activeVersion.name}`,
      }),
    );
  }, [dispatch, projectDetail, activeVersion, newVersionSummary]);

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
  }, [
    dispatch,
    projectDetail,
    activeVersion,
    selectedSlide,
    decisionSummary,
    form,
  ]);

  return (
    <section className="panel space-y-5 rounded-3xl p-6">
      {/* ── Header ── */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xl font-semibold text-[var(--text-primary)]">
          Project Workspace
        </h2>
        <button
          type="button"
          onClick={() =>
            void dispatch(loadProjects(selectedProjectId || undefined))
          }
          className="button-secondary rounded-lg px-3 py-2 text-xs font-semibold tracking-[0.1em] uppercase"
        >
          Refresh
        </button>
      </div>

      {/* ── Project selection & creation ── */}
      <div className="grid gap-4 md:grid-cols-2">
        <label className="space-y-1 text-sm text-[var(--text-muted)]">
          Existing Projects
          <select
            className="field"
            value={selectedProjectId}
            onChange={handleProjectChange}
          >
            <option value="">Select a project</option>
            {projects.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name} (v{p.activeVersionNumber})
              </option>
            ))}
          </select>
        </label>

        <label className="space-y-1 text-sm text-[var(--text-muted)]">
          New Project Name
          <input
            className="field"
            value={projectNameDraft}
            onChange={(e) => dispatch(setProjectNameDraft(e.target.value))}
            placeholder="Acme Seed Deck"
          />
        </label>
      </div>

      <button
        type="button"
        onClick={handleCreateProject}
        disabled={isCreatingProject || !parsedDeck}
        className="button-primary rounded-xl px-4 py-2.5 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isCreatingProject
          ? "Creating project..."
          : "Create Project From Parsed Deck"}
      </button>

      {/* ── Project detail: version bar + slide list + editor ── */}
      {projectDetail ? (
        <div className="space-y-5">
          {/* Version bar */}
          <div className="panel-soft rounded-2xl p-4">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm font-semibold text-[var(--text-primary)]">
                {projectDetail.name}
              </p>
              <p className="text-xs text-[var(--text-soft)]">
                Updated {new Date(projectDetail.updatedAt).toLocaleString()}
              </p>
            </div>

            <div className="grid gap-4 md:grid-cols-[1fr_1fr_auto]">
              <label className="space-y-1 text-sm text-[var(--text-muted)]">
                Active Version
                <select
                  className="field"
                  value={activeVersion?.id ?? ""}
                  onChange={handleVersionChange}
                >
                  {projectDetail.versions.map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.name} (v{v.versionNumber})
                    </option>
                  ))}
                </select>
              </label>

              <label className="space-y-1 text-sm text-[var(--text-muted)]">
                Version Summary
                <input
                  className="field"
                  value={newVersionSummary}
                  onChange={(e) =>
                    dispatch(setNewVersionSummary(e.target.value))
                  }
                  placeholder="Split narrative into clearer milestones"
                />
              </label>

              <button
                type="button"
                onClick={handleCreateVersion}
                disabled={isCreatingVersion || !activeVersion}
                className="button-secondary self-end rounded-lg px-3 py-2.5 text-sm font-semibold whitespace-nowrap disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isCreatingVersion ? "Creating..." : "+ New Version"}
              </button>
            </div>
          </div>

          {/* Slide list + editor two-column layout */}
          {activeVersion && (
            <div className="grid gap-5 lg:grid-cols-[280px_1fr]">
              {/* Left: slide navigator */}
              <div className="space-y-2">
                <p className="text-xs font-semibold tracking-[0.12em] text-[var(--text-soft)] uppercase">
                  Slides ({activeVersion.slides.length})
                </p>
                <div className="max-h-[520px] space-y-1.5 overflow-auto pr-1">
                  {activeVersion.slides.map((slide) => {
                    const isActive = selectedSlideId === slide.id;
                    return (
                      <button
                        key={slide.id}
                        type="button"
                        onClick={() =>
                          dispatch(setSelectedSlideId(slide.id))
                        }
                        className={`w-full cursor-pointer rounded-xl p-3 text-left transition-all ${
                          isActive
                            ? "border border-[var(--accent-border)] bg-[var(--accent-soft)] shadow-sm"
                            : "border border-transparent hover:border-[var(--panel-border)] hover:bg-[var(--panel-bg-alt)]"
                        }`}
                      >
                        <div className="flex items-baseline gap-2">
                          <span
                            className={`inline-flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-md text-[10px] font-bold ${
                              isActive
                                ? "bg-[var(--accent-solid)] text-[#082f49]"
                                : "bg-[var(--panel-bg-alt)] text-[var(--text-soft)]"
                            }`}
                          >
                            {slide.slideNumber}
                          </span>
                          <span className="truncate text-sm font-medium text-[var(--text-primary)]">
                            {slide.title}
                          </span>
                        </div>
                        <p className="mt-1 pl-7 text-xs text-[var(--text-muted)]">
                          {slideTypeLabels[slide.selectedSlideType]}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Right: inline slide editor */}
              {selectedSlide ? (
                <div className="panel-soft space-y-4 rounded-2xl p-5">
                  <div className="flex items-center justify-between gap-3">
                    <h3 className="text-base font-semibold text-[var(--text-primary)]">
                      Slide {selectedSlide.slideNumber}:{" "}
                      {form.slideTitle || selectedSlide.title}
                    </h3>
                    <span className="badge rounded-full px-2.5 py-0.5 text-xs">
                      {slideTypeLabels[form.slideType]}
                    </span>
                  </div>

                  <div className="grid gap-4 md:grid-cols-2">
                    <label className="space-y-1 text-sm text-[var(--text-muted)]">
                      Slide Title
                      <input
                        className="field"
                        value={form.slideTitle}
                        onChange={(e) =>
                          setField("slideTitle", e.target.value)
                        }
                      />
                    </label>

                    <label className="space-y-1 text-sm text-[var(--text-muted)]">
                      Slide Type
                      <select
                        className="field"
                        value={form.slideType}
                        onChange={(e) =>
                          setField(
                            "slideType",
                            e.target.value as SlideType,
                          )
                        }
                      >
                        {slideTypes.map((t) => (
                          <option key={t} value={t}>
                            {slideTypeLabels[t]}
                          </option>
                        ))}
                      </select>
                    </label>
                  </div>

                  <label className="space-y-1 text-sm text-[var(--text-muted)]">
                    Key Message
                    <input
                      className="field"
                      value={form.keyMessage}
                      onChange={(e) =>
                        setField("keyMessage", e.target.value)
                      }
                    />
                  </label>

                  <label className="space-y-1 text-sm text-[var(--text-muted)]">
                    Proof Points (one per line)
                    <textarea
                      className="field h-24"
                      value={form.proofPointsText}
                      onChange={(e) =>
                        setField("proofPointsText", e.target.value)
                      }
                    />
                  </label>

                  <div className="grid gap-4 md:grid-cols-2">
                    <label className="space-y-1 text-sm text-[var(--text-muted)]">
                      Style Direction
                      <input
                        className="field"
                        value={form.styleDirection}
                        onChange={(e) =>
                          setField("styleDirection", e.target.value)
                        }
                      />
                    </label>

                    <label className="space-y-1 text-sm text-[var(--text-muted)]">
                      Additional Notes
                      <input
                        className="field"
                        value={form.extraDirection}
                        onChange={(e) =>
                          setField("extraDirection", e.target.value)
                        }
                      />
                    </label>
                  </div>

                  {/* Save decision row */}
                  <div className="border-t border-[var(--panel-border)] pt-4">
                    <div className="flex gap-3">
                      <input
                        className="field flex-1"
                        value={decisionSummary}
                        onChange={(e) =>
                          dispatch(setDecisionSummary(e.target.value))
                        }
                        placeholder="What changed and why? e.g. Updated ARR to $3.5M"
                      />
                      <button
                        type="button"
                        onClick={handleSaveDecision}
                        disabled={
                          isSavingSlide ||
                          !selectedSlide ||
                          !decisionSummary.trim()
                        }
                        className="button-primary rounded-xl px-5 py-2.5 text-sm font-semibold whitespace-nowrap disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        {isSavingSlide ? "Saving..." : "Save Changes"}
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="flex items-center justify-center rounded-2xl border border-dashed border-[var(--panel-border)] p-10">
                  <p className="text-sm text-[var(--text-muted)]">
                    Select a slide from the list to start editing.
                  </p>
                </div>
              )}
            </div>
          )}

          {/* Decision history */}
          {recentDecisions.length > 0 && (
            <details className="group">
              <summary className="cursor-pointer text-xs font-semibold tracking-[0.12em] text-[var(--text-soft)] uppercase">
                Decision History ({recentDecisions.length})
              </summary>
              <div className="mt-3 max-h-48 space-y-2 overflow-auto pr-1">
                {recentDecisions.map((d) => (
                  <article
                    key={d.id}
                    className="rounded-lg border border-[var(--panel-border)] p-3"
                  >
                    <p className="text-sm font-medium text-[var(--text-primary)]">
                      {d.summary}
                    </p>
                    <p className="mt-1 text-xs text-[var(--text-soft)]">
                      {new Date(d.timestamp).toLocaleString()} &bull; {d.kind}
                    </p>
                    {d.details && (
                      <p className="mt-1 text-xs text-[var(--text-muted)]">
                        {d.details}
                      </p>
                    )}
                  </article>
                ))}
              </div>
            </details>
          )}
        </div>
      ) : (
        <p className="panel-soft rounded-xl p-3 text-sm text-[var(--text-muted)]">
          No project selected yet. Parse a deck and create a project to enable
          slide-by-slide versioned editing.
        </p>
      )}

      {/* Status messages */}
      {isLoadingList && (
        <p className="notice-info rounded-xl p-3 text-sm">
          Loading project data...
        </p>
      )}
      {error && (
        <p className="notice-error rounded-xl p-3 text-sm">{error}</p>
      )}
      {status && (
        <p className="notice-success rounded-xl p-3 text-sm">{status}</p>
      )}
    </section>
  );
}

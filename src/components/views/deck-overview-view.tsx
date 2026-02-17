"use client";

import { type ChangeEvent, useCallback, useMemo } from "react";

import { slideTypeLabels } from "@/lib/pitch/types";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { setActiveView } from "@/store/slices/navigationSlice";
import {
  createVersion,
  setActiveVersion,
  setNewVersionSummary,
  setSelectedSlideId,
} from "@/store/slices/projectsSlice";

export function DeckOverviewView() {
  const dispatch = useAppDispatch();
  const {
    projectDetail,
    activeVersionId,
    newVersionSummary,
    isCreatingVersion,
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

  const handleSlideClick = useCallback(
    (slideId: string) => {
      dispatch(setSelectedSlideId(slideId));
      dispatch(setActiveView("slide-editor"));
    },
    [dispatch],
  );

  const getSlideHealth = useCallback(
    (slide: {
      keyMessage: string;
      proofPoints: string[];
      styleDirection: string;
    }) => {
      let score = 0;
      if (slide.keyMessage.trim()) score++;
      if (slide.proofPoints.length > 0) score++;
      if (slide.styleDirection.trim()) score++;
      if (score === 3) return "good";
      if (score >= 1) return "warning";
      return "needs-work";
    },
    [],
  );

  if (!projectDetail) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <div className="text-center space-y-3">
          <h2
            className="text-xl font-semibold"
            style={{ color: "var(--text-primary)" }}
          >
            No Project Selected
          </h2>
          <p
            className="text-sm max-w-md"
            style={{ color: "var(--text-muted)" }}
          >
            Select a project from the sidebar or create one from the Dashboard.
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
          <h1
            className="text-2xl font-bold"
            style={{ color: "var(--text-primary)" }}
          >
            {projectDetail.name}
          </h1>
          <p className="text-sm mt-1" style={{ color: "var(--text-muted)" }}>
            {projectDetail.startupName} &middot; Updated{" "}
            {new Date(projectDetail.updatedAt).toLocaleDateString()}
          </p>
        </div>
      </div>

      {/* Version bar */}
      <div className="panel rounded-2xl p-5">
        <div className="grid gap-4 md:grid-cols-[1fr_1fr_auto] items-end">
          <label
            className="space-y-1 text-sm"
            style={{ color: "var(--text-muted)" }}
          >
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

          <label
            className="space-y-1 text-sm"
            style={{ color: "var(--text-muted)" }}
          >
            Version Summary
            <input
              className="field"
              value={newVersionSummary}
              onChange={(e) => dispatch(setNewVersionSummary(e.target.value))}
              placeholder="e.g. Split narrative into clearer milestones"
            />
          </label>

          <button
            type="button"
            onClick={handleCreateVersion}
            disabled={isCreatingVersion || !activeVersion}
            className="button-secondary rounded-lg px-4 py-2.5 text-sm font-semibold whitespace-nowrap disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isCreatingVersion ? "Creating..." : "+ New Version"}
          </button>
        </div>
      </div>

      {/* Stats row */}
      {activeVersion && (
        <div className="grid gap-4 grid-cols-2 lg:grid-cols-4">
          <div className="stat-card">
            <p
              className="text-[10px] font-semibold tracking-[0.14em] uppercase"
              style={{ color: "var(--text-soft)" }}
            >
              Total Slides
            </p>
            <p
              className="text-2xl font-bold mt-1"
              style={{ color: "var(--text-primary)" }}
            >
              {activeVersion.slides.length}
            </p>
          </div>
          <div className="stat-card">
            <p
              className="text-[10px] font-semibold tracking-[0.14em] uppercase"
              style={{ color: "var(--text-soft)" }}
            >
              Versions
            </p>
            <p
              className="text-2xl font-bold mt-1"
              style={{ color: "var(--text-primary)" }}
            >
              {projectDetail.versions.length}
            </p>
          </div>
          <div className="stat-card">
            <p
              className="text-[10px] font-semibold tracking-[0.14em] uppercase"
              style={{ color: "var(--text-soft)" }}
            >
              Decisions
            </p>
            <p
              className="text-2xl font-bold mt-1"
              style={{ color: "var(--text-primary)" }}
            >
              {projectDetail.decisions.length}
            </p>
          </div>
          <div className="stat-card">
            <p
              className="text-[10px] font-semibold tracking-[0.14em] uppercase"
              style={{ color: "var(--text-soft)" }}
            >
              Health
            </p>
            <div className="flex items-center gap-1.5 mt-2">
              {activeVersion.slides.map((s) => (
                <span
                  key={s.id}
                  className={`health-dot ${getSlideHealth(s)}`}
                  title={`Slide ${s.slideNumber}: ${getSlideHealth(s)}`}
                />
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Slide thumbnail grid */}
      {activeVersion && (
        <div>
          <p
            className="text-[10px] font-semibold tracking-[0.14em] uppercase mb-4"
            style={{ color: "var(--text-soft)" }}
          >
            Slide Thumbnails
          </p>
          <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {activeVersion.slides.map((slide) => {
              const health = getSlideHealth(slide);
              return (
                <button
                  key={slide.id}
                  type="button"
                  onClick={() => handleSlideClick(slide.id)}
                  className="slide-thumb text-left group"
                >
                  {/* Slide preview */}
                  <div
                    className="rounded-lg mb-3 overflow-hidden flex items-center justify-center"
                    style={{
                      background: "var(--panel-bg)",
                      height: "140px",
                      border: "1px solid var(--panel-border)",
                    }}
                  >
                    {slide.previewImageBase64 ? (
                      /* eslint-disable-next-line @next/next/no-img-element */
                      <img
                        src={slide.previewImageBase64}
                        alt={`Slide ${slide.slideNumber}: ${slide.title}`}
                        className="w-full h-full object-contain"
                      />
                    ) : (
                      <span
                        className="text-3xl font-bold"
                        style={{ color: "var(--text-soft)", opacity: 0.3 }}
                      >
                        {slide.slideNumber}
                      </span>
                    )}
                  </div>

                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0 flex-1">
                      <p
                        className="text-sm font-semibold truncate"
                        style={{ color: "var(--text-primary)" }}
                      >
                        {slide.title}
                      </p>
                      <p
                        className="text-[11px] mt-0.5"
                        style={{ color: "var(--text-muted)" }}
                      >
                        {slideTypeLabels[slide.selectedSlideType]}
                      </p>
                    </div>
                    <span className={`health-dot ${health} mt-1.5`} />
                  </div>

                  {slide.keyMessage && (
                    <p
                      className="text-[11px] mt-2 line-clamp-2"
                      style={{ color: "var(--text-soft)" }}
                    >
                      {slide.keyMessage}
                    </p>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

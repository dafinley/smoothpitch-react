"use client";

import { type ChangeEvent, useCallback, useMemo, useState } from "react";

import { slideTypeLabels, type ParsedDeckSlide } from "@/lib/pitch/types";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { parseDeck } from "@/store/slices/deckSlice";
import { applyParsedSlide } from "@/store/slices/formSlice";
import { setActiveView } from "@/store/slices/navigationSlice";
import {
  createProjectFromDeck,
  selectProject,
  setProjectNameDraft,
} from "@/store/slices/projectsSlice";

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

export function DashboardView() {
  const dispatch = useAppDispatch();
  const user = useAppSelector((s) => s.user.currentUser);
  const {
    list: projects,
    selectedProjectId,
    projectNameDraft,
    isCreatingProject,
    isLoadingList,
  } = useAppSelector((s) => s.projects);
  const { parsedDeck, isParsing, error: deckError } = useAppSelector(
    (s) => s.deck,
  );
  const form = useAppSelector((s) => s.form);

  const [showUploadSection, setShowUploadSection] = useState(false);

  // Portfolio stats
  const totalSlides = useMemo(
    () => projects.reduce((acc, p) => acc + (p.versionCount > 0 ? 1 : 0), 0),
    [projects],
  );

  const handleProjectClick = useCallback(
    (projectId: string) => {
      void dispatch(selectProject(projectId));
      dispatch(setActiveView("deck-overview"));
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
        dispatch(
          applyParsedSlide({
            title: firstSlide.title,
            slideType: firstSlide.suggestedSlideType,
            proofPoints: deriveProofPoints(firstSlide),
            styleDirection: `Investor-grade ${slideTypeLabels[firstSlide.suggestedSlideType]} visual`,
          }),
        );
      }
      event.target.value = "";
    },
    [dispatch],
  );

  const handleCreateProject = useCallback(() => {
    if (!parsedDeck) return;
    void dispatch(
      createProjectFromDeck({
        name: projectNameDraft.trim() || `${form.startupName} Pitch Project`,
        startupName: form.startupName,
        parsedDeck,
      }),
    ).then(() => {
      dispatch(setActiveView("deck-overview"));
    });
  }, [dispatch, parsedDeck, projectNameDraft, form.startupName]);

  return (
    <div className="space-y-8">
      {/* Welcome header */}
      <div>
        <h1
          className="text-2xl font-bold"
          style={{ color: "var(--text-primary)" }}
        >
          Welcome back, {user.name.split(" ")[0]}
        </h1>
        <p className="text-sm mt-1" style={{ color: "var(--text-muted)" }}>
          {user.firmName} &middot; Portfolio overview and project management
        </p>
      </div>

      {/* Stats row */}
      <div className="grid gap-4 grid-cols-2 lg:grid-cols-4">
        <div className="stat-card">
          <p
            className="text-[10px] font-semibold tracking-[0.14em] uppercase"
            style={{ color: "var(--text-soft)" }}
          >
            Active Projects
          </p>
          <p
            className="text-3xl font-bold mt-1"
            style={{ color: "var(--text-primary)" }}
          >
            {projects.length}
          </p>
        </div>
        <div className="stat-card">
          <p
            className="text-[10px] font-semibold tracking-[0.14em] uppercase"
            style={{ color: "var(--text-soft)" }}
          >
            With Versions
          </p>
          <p
            className="text-3xl font-bold mt-1"
            style={{ color: "var(--text-primary)" }}
          >
            {totalSlides}
          </p>
        </div>
        <div className="stat-card">
          <p
            className="text-[10px] font-semibold tracking-[0.14em] uppercase"
            style={{ color: "var(--text-soft)" }}
          >
            Role
          </p>
          <p
            className="text-lg font-semibold mt-1 capitalize"
            style={{ color: "var(--accent-solid)" }}
          >
            {user.role}
          </p>
        </div>
        <div className="stat-card flex items-center justify-center">
          <button
            type="button"
            onClick={() => setShowUploadSection(true)}
            className="button-primary rounded-xl px-5 py-2.5 text-sm font-semibold"
          >
            + New Project
          </button>
        </div>
      </div>

      {/* Upload / Create section */}
      {showUploadSection && (
        <div className="panel rounded-2xl p-6 space-y-5">
          <div className="flex items-center justify-between">
            <h2
              className="text-lg font-semibold"
              style={{ color: "var(--text-primary)" }}
            >
              Create New Project
            </h2>
            <button
              type="button"
              onClick={() => setShowUploadSection(false)}
              className="button-secondary rounded-lg px-3 py-1 text-xs"
            >
              Cancel
            </button>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <label
              className="space-y-1 text-sm"
              style={{ color: "var(--text-muted)" }}
            >
              Project Name
              <input
                className="field"
                value={projectNameDraft}
                onChange={(e) => dispatch(setProjectNameDraft(e.target.value))}
                placeholder="Acme Seed Deck"
              />
            </label>

            <div className="space-y-1 text-sm" style={{ color: "var(--text-muted)" }}>
              Upload Deck
              <label className="button-secondary cursor-pointer rounded-xl px-4 py-2.5 text-xs font-semibold tracking-[0.1em] uppercase flex items-center justify-center gap-2 mt-1">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                  <path
                    d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M17 8l-5-5-5 5M12 3v12"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
                {isParsing ? "Parsing..." : "Choose .pptx or .pdf"}
                <input
                  type="file"
                  accept=".pptx,.pdf,application/pdf,application/vnd.openxmlformats-officedocument.presentationml.presentation"
                  className="hidden"
                  onChange={(e) => void handleFileSelect(e)}
                />
              </label>
            </div>
          </div>

          {deckError && (
            <p className="notice-error rounded-xl p-3 text-sm">{deckError}</p>
          )}

          {parsedDeck && (
            <div className="space-y-3">
              <p
                className="text-xs tracking-[0.12em] uppercase"
                style={{ color: "var(--text-soft)" }}
              >
                {parsedDeck.fileName} &middot; {parsedDeck.slideCount} slides
                parsed
              </p>
              <div className="grid gap-2 grid-cols-2 lg:grid-cols-4">
                {parsedDeck.slides.slice(0, 8).map((slide) => (
                  <div
                    key={`${slide.slideNumber}-${slide.title}`}
                    className="panel-soft rounded-lg p-3"
                  >
                    <p
                      className="text-xs font-semibold truncate"
                      style={{ color: "var(--text-primary)" }}
                    >
                      {slide.slideNumber}. {slide.title}
                    </p>
                    <p
                      className="text-[10px] mt-0.5"
                      style={{ color: "var(--text-muted)" }}
                    >
                      {slideTypeLabels[slide.suggestedSlideType]} (
                      {Math.round(slide.confidence * 100)}%)
                    </p>
                  </div>
                ))}
              </div>

              <button
                type="button"
                onClick={handleCreateProject}
                disabled={isCreatingProject}
                className="button-primary rounded-xl px-5 py-2.5 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isCreatingProject
                  ? "Creating project..."
                  : "Create Project From Deck"}
              </button>
            </div>
          )}
        </div>
      )}

      {/* Project list */}
      <div>
        <p
          className="text-[10px] font-semibold tracking-[0.14em] uppercase mb-4"
          style={{ color: "var(--text-soft)" }}
        >
          Portfolio Projects
        </p>

        {isLoadingList ? (
          <p className="notice-info rounded-xl p-3 text-sm">
            Loading projects...
          </p>
        ) : projects.length === 0 ? (
          <div
            className="rounded-2xl border border-dashed p-12 text-center"
            style={{ borderColor: "var(--panel-border)" }}
          >
            <p
              className="text-sm mb-3"
              style={{ color: "var(--text-muted)" }}
            >
              No projects yet. Upload a deck to get started.
            </p>
            <button
              type="button"
              onClick={() => setShowUploadSection(true)}
              className="button-primary rounded-xl px-5 py-2.5 text-sm font-semibold"
            >
              Upload Your First Deck
            </button>
          </div>
        ) : (
          <div className="grid gap-4 grid-cols-1 md:grid-cols-2 xl:grid-cols-3">
            {projects.map((project) => (
              <button
                key={project.id}
                type="button"
                onClick={() => handleProjectClick(project.id)}
                className={`panel rounded-2xl p-5 text-left transition-all hover:shadow-lg ${
                  selectedProjectId === project.id
                    ? "border-[var(--accent-border)]"
                    : ""
                }`}
                style={{
                  borderColor:
                    selectedProjectId === project.id
                      ? "var(--accent-border)"
                      : undefined,
                }}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <p
                      className="text-sm font-semibold truncate"
                      style={{ color: "var(--text-primary)" }}
                    >
                      {project.name}
                    </p>
                    <p
                      className="text-xs mt-0.5"
                      style={{ color: "var(--text-muted)" }}
                    >
                      {project.startupName}
                    </p>
                  </div>
                  <span className="badge rounded-full px-2 py-0.5 text-[10px] flex-shrink-0">
                    v{project.activeVersionNumber}
                  </span>
                </div>
                <div
                  className="flex items-center gap-4 mt-3 text-[11px]"
                  style={{ color: "var(--text-soft)" }}
                >
                  <span>{project.versionCount} versions</span>
                  <span>
                    Updated {new Date(project.updatedAt).toLocaleDateString()}
                  </span>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

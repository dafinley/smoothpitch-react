"use client";

import { useEffect, useState } from "react";

import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { fetchConfig, setTemplateId } from "@/store/slices/configSlice";
import { loadProjects } from "@/store/slices/projectsSlice";

import { ContextBuilder } from "./context-builder";
import { DeckUploader } from "./deck-uploader";
import { GenerationSidebar } from "./generation-sidebar";
import { HeaderBanner } from "./header-banner";
import { ProjectWorkspace } from "./project-workspace";

type WorkspaceTab = "project" | "deck" | "context";

const tabs: { id: WorkspaceTab; label: string }[] = [
  { id: "project", label: "Project" },
  { id: "deck", label: "Deck Upload" },
  { id: "context", label: "Context Builder" },
];

export function PitchVisualStudio() {
  const dispatch = useAppDispatch();
  const { isLoading: isLoadingConfig, templates } = useAppSelector(
    (s) => s.config,
  );
  const form = useAppSelector((s) => s.form);
  const [activeTab, setActiveTab] = useState<WorkspaceTab>("project");

  // Boot: load config + projects
  useEffect(() => {
    void dispatch(fetchConfig());
    void dispatch(loadProjects());
  }, [dispatch]);

  // Auto-select first template when slide type changes
  useEffect(() => {
    const first = templates.find((t) => t.slideType === form.slideType);
    if (first) {
      dispatch(setTemplateId(first.id));
    }
  }, [templates, form.slideType, dispatch]);

  if (isLoadingConfig) {
    return (
      <div className="panel rounded-2xl p-8 text-[var(--text-muted)]">
        Loading startup pitch template library...
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <HeaderBanner />

      <section className="grid gap-6 xl:grid-cols-[1.55fr_1fr]">
        {/* Left column: tabbed workspace */}
        <div className="space-y-0">
          {/* Tab bar */}
          <div className="flex gap-1 rounded-t-2xl border-b border-[var(--panel-border)] bg-[var(--panel-bg)] px-2 pt-2 backdrop-blur-lg">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`rounded-t-xl px-5 py-2.5 text-sm font-semibold transition-colors ${
                  activeTab === tab.id
                    ? "bg-[var(--accent-soft)] text-[var(--accent-solid)] border-b-2 border-[var(--accent-solid)]"
                    : "text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--panel-bg-alt)]"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Tab content */}
          <div className="min-h-[600px]">
            {activeTab === "project" && <ProjectWorkspace />}
            {activeTab === "deck" && <DeckUploader />}
            {activeTab === "context" && <ContextBuilder />}
          </div>
        </div>

        {/* Right column: generation sidebar */}
        <GenerationSidebar />
      </section>
    </div>
  );
}

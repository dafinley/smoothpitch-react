"use client";

import { useEffect } from "react";

import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { fetchConfig, setTemplateId } from "@/store/slices/configSlice";
import { loadProjects } from "@/store/slices/projectsSlice";

import { GenerationDrawer } from "../modules/generation-drawer";
import { DashboardView } from "../views/dashboard-view";
import { DeckOverviewView } from "../views/deck-overview-view";
import { SlideEditorView } from "../views/slide-editor-view";
import { LeftSidebar } from "./left-sidebar";
import { TopNavBar } from "./top-nav-bar";

export function AppShell() {
  const dispatch = useAppDispatch();
  const { isLoading: isLoadingConfig, templates } = useAppSelector(
    (s) => s.config,
  );
  const activeView = useAppSelector((s) => s.navigation.activeView);
  const slideType = useAppSelector((s) => s.form.slideType);

  // Boot: load config + projects
  useEffect(() => {
    void dispatch(fetchConfig());
    void dispatch(loadProjects());
  }, [dispatch]);

  // Auto-select first template when slide type changes
  useEffect(() => {
    const first = templates.find((t) => t.slideType === slideType);
    if (first) {
      dispatch(setTemplateId(first.id));
    }
  }, [templates, slideType, dispatch]);

  if (isLoadingConfig) {
    return (
      <div className="app-shell">
        <div className="app-topnav flex items-center px-5">
          <h1
            className="text-lg font-bold tracking-tight"
            style={{ fontFamily: "var(--font-display), sans-serif" }}
          >
            <span style={{ color: "var(--accent-solid)" }}>Smooth</span>
            <span>Pitch</span>
          </h1>
        </div>
        <div />
        <div className="app-main flex items-center justify-center">
          <div className="text-[var(--text-muted)] text-sm">
            Loading SmoothPitch Studio...
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="app-shell">
      <TopNavBar />
      <LeftSidebar />
      <main className="app-main">
        {activeView === "dashboard" && <DashboardView />}
        {activeView === "deck-overview" && <DeckOverviewView />}
        {activeView === "slide-editor" && <SlideEditorView />}
      </main>
      <GenerationDrawer />
    </div>
  );
}

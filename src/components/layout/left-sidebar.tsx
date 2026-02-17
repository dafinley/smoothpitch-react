"use client";

import { type ReactNode, useCallback, useMemo } from "react";

import { useAppDispatch, useAppSelector } from "@/store/hooks";
import {
  setActiveView,
  toggleSidebar,
  type AppView,
} from "@/store/slices/navigationSlice";
import { selectProject } from "@/store/slices/projectsSlice";

interface NavItem {
  id: AppView;
  label: string;
  icon: string;
}

const navItems: NavItem[] = [
  { id: "dashboard", label: "Portfolio", icon: "grid" },
  { id: "deck-overview", label: "Deck Overview", icon: "layers" },
  { id: "slide-editor", label: "Slide Editor", icon: "edit" },
];

const iconPaths: Record<string, ReactNode> = {
  grid: (
    <path
      d="M3 3h7v7H3V3zm11 0h7v7h-7V3zM3 14h7v7H3v-7zm11 0h7v7h-7v-7z"
      stroke="currentColor"
      strokeWidth="2"
      fill="none"
      strokeLinejoin="round"
    />
  ),
  layers: (
    <>
      <path
        d="M12 2L2 7l10 5 10-5-10-5z"
        stroke="currentColor"
        strokeWidth="2"
        fill="none"
        strokeLinejoin="round"
      />
      <path
        d="M2 17l10 5 10-5M2 12l10 5 10-5"
        stroke="currentColor"
        strokeWidth="2"
        fill="none"
        strokeLinejoin="round"
      />
    </>
  ),
  edit: (
    <path
      d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z"
      stroke="currentColor"
      strokeWidth="2"
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  ),
};

export function LeftSidebar() {
  const dispatch = useAppDispatch();
  const collapsed = useAppSelector((s) => s.navigation.sidebarCollapsed);
  const activeView = useAppSelector((s) => s.navigation.activeView);
  const projectList = useAppSelector((s) => s.projects.list);
  const selectedProjectId = useAppSelector((s) => s.projects.selectedProjectId);

  const handleNavClick = useCallback(
    (view: AppView) => {
      dispatch(setActiveView(view));
    },
    [dispatch],
  );

  const handleProjectSelect = useCallback(
    (projectId: string) => {
      void dispatch(selectProject(projectId));
      dispatch(setActiveView("deck-overview"));
    },
    [dispatch],
  );

  const recentProjects = useMemo(
    () => projectList.slice(0, 8),
    [projectList],
  );

  return (
    <aside className={`app-sidebar ${collapsed ? "collapsed" : ""} flex flex-col`}>
      {/* Collapse toggle */}
      <button
        type="button"
        onClick={() => dispatch(toggleSidebar())}
        className="flex items-center justify-center py-3 text-[var(--text-soft)] hover:text-[var(--text-primary)] transition-colors"
        title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
          {collapsed ? (
            <path
              d="M9 18l6-6-6-6"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          ) : (
            <path
              d="M15 18l-6-6 6-6"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          )}
        </svg>
      </button>

      {/* Navigation */}
      <nav className="flex flex-col gap-1 px-2">
        {navItems.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => handleNavClick(item.id)}
            className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
              activeView === item.id
                ? "bg-[var(--accent-soft)] text-[var(--accent-solid)]"
                : "text-[var(--text-muted)] hover:bg-[var(--panel-bg-alt)] hover:text-[var(--text-primary)]"
            }`}
            title={collapsed ? item.label : undefined}
          >
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              className="flex-shrink-0"
            >
              {iconPaths[item.icon]}
            </svg>
            {!collapsed && <span>{item.label}</span>}
          </button>
        ))}
      </nav>

      {/* Divider */}
      {!collapsed && (
        <>
          <div
            className="mx-4 my-4"
            style={{ height: "1px", background: "var(--panel-border)" }}
          />

          {/* Recent projects */}
          <div className="flex-1 px-2 overflow-y-auto">
            <p
              className="mb-2 px-3 text-[10px] font-semibold uppercase tracking-wider"
              style={{ color: "var(--text-soft)" }}
            >
              Projects
            </p>
            <div className="flex flex-col gap-0.5">
              {recentProjects.map((project) => (
                <button
                  key={project.id}
                  type="button"
                  onClick={() => handleProjectSelect(project.id)}
                  className={`flex items-center gap-2 rounded-lg px-3 py-2 text-left text-xs transition-colors ${
                    selectedProjectId === project.id
                      ? "bg-[var(--accent-soft)] text-[var(--accent-solid)]"
                      : "text-[var(--text-muted)] hover:bg-[var(--panel-bg-alt)] hover:text-[var(--text-primary)]"
                  }`}
                >
                  <span className="truncate flex-1">{project.name}</span>
                  <span
                    className="text-[10px] flex-shrink-0"
                    style={{ color: "var(--text-soft)" }}
                  >
                    v{project.activeVersionNumber}
                  </span>
                </button>
              ))}
              {recentProjects.length === 0 && (
                <p
                  className="px-3 py-2 text-xs"
                  style={{ color: "var(--text-soft)" }}
                >
                  No projects yet
                </p>
              )}
            </div>
          </div>
        </>
      )}
    </aside>
  );
}

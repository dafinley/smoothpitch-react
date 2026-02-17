"use client";

import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { toggleGenerationDrawer } from "@/store/slices/navigationSlice";

import { ThemeToggle } from "../theme-toggle";

export function TopNavBar() {
  const dispatch = useAppDispatch();
  const user = useAppSelector((s) => s.user.currentUser);
  const generationDrawerOpen = useAppSelector(
    (s) => s.navigation.generationDrawerOpen,
  );

  const initials = user.name
    .split(/[\s.]+/)
    .filter(Boolean)
    .map((w) => w[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  return (
    <nav className="app-topnav flex items-center justify-between px-5">
      {/* Left: brand */}
      <div className="flex items-center gap-3">
        <h1
          className="text-lg font-bold tracking-tight"
          style={{ fontFamily: "var(--font-display), sans-serif" }}
        >
          <span style={{ color: "var(--accent-solid)" }}>Smooth</span>
          <span>Pitch</span>
        </h1>
        <span className="badge rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide">
          Studio
        </span>
      </div>

      {/* Center: firm context */}
      <div className="hidden items-center gap-2 text-sm md:flex">
        <span style={{ color: "var(--text-soft)" }}>{user.firmName}</span>
        <span style={{ color: "var(--panel-border)" }}>/</span>
        <span style={{ color: "var(--text-muted)" }}>{user.name}</span>
        <span
          className="badge rounded-full px-2 py-0.5 text-[10px] uppercase"
          style={{ marginLeft: "4px" }}
        >
          {user.role}
        </span>
      </div>

      {/* Right: actions */}
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => dispatch(toggleGenerationDrawer())}
          className={`button-secondary rounded-lg px-3 py-1.5 text-xs font-semibold transition-all ${
            generationDrawerOpen
              ? "border-[var(--accent-border)] bg-[var(--accent-soft)] text-[var(--accent-solid)]"
              : ""
          }`}
        >
          Generate
        </button>
        <ThemeToggle />
        <div className="avatar" title={user.name}>
          {initials}
        </div>
      </div>
    </nav>
  );
}

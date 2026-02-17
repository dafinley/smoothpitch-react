import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

export type AppView = "dashboard" | "deck-overview" | "slide-editor";

interface NavigationState {
  activeView: AppView;
  sidebarCollapsed: boolean;
  generationDrawerOpen: boolean;
}

const initialState: NavigationState = {
  activeView: "dashboard",
  sidebarCollapsed: false,
  generationDrawerOpen: false,
};

const navigationSlice = createSlice({
  name: "navigation",
  initialState,
  reducers: {
    setActiveView(state, action: PayloadAction<AppView>) {
      state.activeView = action.payload;
    },
    toggleSidebar(state) {
      state.sidebarCollapsed = !state.sidebarCollapsed;
    },
    setSidebarCollapsed(state, action: PayloadAction<boolean>) {
      state.sidebarCollapsed = action.payload;
    },
    openGenerationDrawer(state) {
      state.generationDrawerOpen = true;
    },
    closeGenerationDrawer(state) {
      state.generationDrawerOpen = false;
    },
    toggleGenerationDrawer(state) {
      state.generationDrawerOpen = !state.generationDrawerOpen;
    },
  },
});

export const {
  setActiveView,
  toggleSidebar,
  setSidebarCollapsed,
  openGenerationDrawer,
  closeGenerationDrawer,
  toggleGenerationDrawer,
} = navigationSlice.actions;
export default navigationSlice.reducer;

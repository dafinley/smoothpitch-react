import { createAsyncThunk, createSlice, type PayloadAction } from "@reduxjs/toolkit";

import type {
  ParsedDeckResponse,
  PitchProject,
  ProjectListItem,
  SlideGeneration,
} from "@/lib/pitch/types";

interface ProjectsState {
  list: ProjectListItem[];
  selectedProjectId: string;
  projectDetail: PitchProject | null;
  activeVersionId: string;
  selectedSlideId: string;
  projectNameDraft: string;
  newVersionSummary: string;
  decisionSummary: string;
  status: string | null;
  error: string | null;
  isLoadingList: boolean;
  isCreatingProject: boolean;
  isCreatingVersion: boolean;
  isSavingSlide: boolean;
}

const initialState: ProjectsState = {
  list: [],
  selectedProjectId: "",
  projectDetail: null,
  activeVersionId: "",
  selectedSlideId: "",
  projectNameDraft: "",
  newVersionSummary: "",
  decisionSummary: "",
  status: null,
  error: null,
  isLoadingList: false,
  isCreatingProject: false,
  isCreatingVersion: false,
  isSavingSlide: false,
};

/* ---------- Async thunks ---------- */

async function fetchProjectById(
  projectId: string,
): Promise<PitchProject> {
  const res = await fetch(`/api/projects/${projectId}`);
  const data = (await res.json()) as
    | { project: PitchProject }
    | { error: string };
  if (!res.ok || "error" in data) {
    throw new Error("error" in data ? data.error : "Unable to load project.");
  }
  return data.project;
}

export const loadProjects = createAsyncThunk(
  "projects/loadProjects",
  async (preferredProjectId?: string) => {
    const res = await fetch("/api/projects");
    const data = (await res.json()) as
      | { projects: ProjectListItem[] }
      | { error: string };
    if (!res.ok || "error" in data) {
      throw new Error(
        "error" in data ? data.error : "Unable to load projects.",
      );
    }

    const targetId = preferredProjectId || data.projects[0]?.id || "";
    let detail: PitchProject | null = null;

    if (targetId) {
      detail = await fetchProjectById(targetId);
    }

    return { list: data.projects, detail };
  },
);

export const selectProject = createAsyncThunk(
  "projects/selectProject",
  async (projectId: string) => {
    if (!projectId) return null;
    return fetchProjectById(projectId);
  },
);

export const createProjectFromDeck = createAsyncThunk(
  "projects/createProjectFromDeck",
  async (payload: {
    name: string;
    startupName: string;
    parsedDeck: ParsedDeckResponse;
  }) => {
    const res = await fetch("/api/projects", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = (await res.json()) as
      | { project: PitchProject }
      | { error: string };
    if (!res.ok || "error" in data) {
      throw new Error(
        "error" in data ? data.error : "Unable to create project.",
      );
    }
    // Reload full list
    const listRes = await fetch("/api/projects");
    const listData = (await listRes.json()) as { projects: ProjectListItem[] };
    return { project: data.project, list: listData.projects };
  },
);

export const setActiveVersion = createAsyncThunk(
  "projects/setActiveVersion",
  async (payload: {
    projectId: string;
    versionId: string;
    summary: string;
  }) => {
    const res = await fetch(`/api/projects/${payload.projectId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        activeVersionId: payload.versionId,
        summary: payload.summary,
      }),
    });
    const data = (await res.json()) as
      | { project: PitchProject }
      | { error: string };
    if (!res.ok || "error" in data) {
      throw new Error(
        "error" in data ? data.error : "Unable to set active version.",
      );
    }
    return data.project;
  },
);

export const createVersion = createAsyncThunk(
  "projects/createVersion",
  async (payload: {
    projectId: string;
    sourceVersionId: string;
    summary: string;
  }) => {
    const res = await fetch(`/api/projects/${payload.projectId}/versions`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        sourceVersionId: payload.sourceVersionId,
        summary: payload.summary,
      }),
    });
    const data = (await res.json()) as
      | { project: PitchProject }
      | { error: string };
    if (!res.ok || "error" in data) {
      throw new Error(
        "error" in data ? data.error : "Unable to create new version.",
      );
    }
    const listRes = await fetch("/api/projects");
    const listData = (await listRes.json()) as { projects: ProjectListItem[] };
    return { project: data.project, list: listData.projects };
  },
);

export const saveSlideDecision = createAsyncThunk(
  "projects/saveSlideDecision",
  async (payload: {
    projectId: string;
    slideId: string;
    versionId: string;
    decisionSummary: string;
    updates: {
      title: string;
      selectedSlideType: string;
      keyMessage: string;
      proofPoints: string[];
      styleDirection: string;
      notes: string;
    };
  }) => {
    const res = await fetch(
      `/api/projects/${payload.projectId}/slides/${payload.slideId}`,
      {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          versionId: payload.versionId,
          decisionSummary: payload.decisionSummary,
          updates: payload.updates,
        }),
      },
    );
    const data = (await res.json()) as
      | { project: PitchProject }
      | { error: string };
    if (!res.ok || "error" in data) {
      throw new Error(
        "error" in data ? data.error : "Unable to save slide decision.",
      );
    }
    const listRes = await fetch("/api/projects");
    const listData = (await listRes.json()) as { projects: ProjectListItem[] };
    return { project: data.project, list: listData.projects };
  },
);

export const saveGenerationToSlide = createAsyncThunk(
  "projects/saveGenerationToSlide",
  async (payload: {
    projectId: string;
    slideId: string;
    versionId: string;
    generation: SlideGeneration;
  }) => {
    const res = await fetch(
      `/api/projects/${payload.projectId}/slides/${payload.slideId}/generations`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          versionId: payload.versionId,
          generation: payload.generation,
        }),
      },
    );
    const data = (await res.json()) as
      | { project: PitchProject }
      | { error: string };
    if (!res.ok || "error" in data) {
      throw new Error(
        "error" in data ? data.error : "Unable to save generation.",
      );
    }
    return data.project;
  },
);

/* ---------- Slice ---------- */

const projectsSlice = createSlice({
  name: "projects",
  initialState,
  reducers: {
    setSelectedSlideId(state, action: PayloadAction<string>) {
      state.selectedSlideId = action.payload;
    },
    setProjectNameDraft(state, action: PayloadAction<string>) {
      state.projectNameDraft = action.payload;
    },
    setNewVersionSummary(state, action: PayloadAction<string>) {
      state.newVersionSummary = action.payload;
    },
    setDecisionSummary(state, action: PayloadAction<string>) {
      state.decisionSummary = action.payload;
    },
    clearStatus(state) {
      state.status = null;
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    /* loadProjects */
    builder
      .addCase(loadProjects.pending, (state) => {
        state.isLoadingList = true;
        state.error = null;
      })
      .addCase(loadProjects.fulfilled, (state, action) => {
        state.isLoadingList = false;
        state.list = action.payload.list;
        const detail = action.payload.detail;
        if (detail) {
          state.projectDetail = detail;
          state.selectedProjectId = detail.id;
          state.activeVersionId = detail.activeVersionId;
          const defaultSlide =
            detail.versions.find((v) => v.id === detail.activeVersionId)
              ?.slides[0] ?? detail.versions[0]?.slides[0];
          state.selectedSlideId = defaultSlide?.id ?? "";
        } else {
          state.selectedProjectId = "";
          state.projectDetail = null;
          state.activeVersionId = "";
          state.selectedSlideId = "";
        }
      })
      .addCase(loadProjects.rejected, (state, action) => {
        state.isLoadingList = false;
        state.error =
          action.error.message ?? "Unable to load project workspace.";
      });

    /* selectProject */
    builder
      .addCase(selectProject.pending, (state) => {
        state.isLoadingList = true;
        state.error = null;
      })
      .addCase(selectProject.fulfilled, (state, action) => {
        state.isLoadingList = false;
        const project = action.payload;
        if (project) {
          state.projectDetail = project;
          state.selectedProjectId = project.id;
          state.activeVersionId = project.activeVersionId;
          state.selectedSlideId =
            project.versions.find((v) => v.id === project.activeVersionId)
              ?.slides[0]?.id ?? "";
        } else {
          state.projectDetail = null;
          state.selectedProjectId = "";
          state.activeVersionId = "";
          state.selectedSlideId = "";
        }
      })
      .addCase(selectProject.rejected, (state, action) => {
        state.isLoadingList = false;
        state.error =
          action.error.message ?? "Unable to load selected project.";
      });

    /* createProjectFromDeck */
    builder
      .addCase(createProjectFromDeck.pending, (state) => {
        state.isCreatingProject = true;
        state.error = null;
        state.status = null;
      })
      .addCase(createProjectFromDeck.fulfilled, (state, action) => {
        state.isCreatingProject = false;
        state.list = action.payload.list;
        const project = action.payload.project;
        state.projectDetail = project;
        state.selectedProjectId = project.id;
        state.activeVersionId = project.activeVersionId;
        state.selectedSlideId =
          project.versions.find((v) => v.id === project.activeVersionId)
            ?.slides[0]?.id ?? "";
        state.status = "Project created from uploaded deck.";
        state.decisionSummary = "Imported slide context from uploaded deck";
      })
      .addCase(createProjectFromDeck.rejected, (state, action) => {
        state.isCreatingProject = false;
        state.error =
          action.error.message ?? "Unable to create project.";
      });

    /* setActiveVersion */
    builder
      .addCase(setActiveVersion.fulfilled, (state, action) => {
        state.projectDetail = action.payload;
        state.activeVersionId = action.payload.activeVersionId;
      })
      .addCase(setActiveVersion.rejected, (state, action) => {
        state.error =
          action.error.message ?? "Unable to set active version.";
      });

    /* createVersion */
    builder
      .addCase(createVersion.pending, (state) => {
        state.isCreatingVersion = true;
        state.error = null;
        state.status = null;
      })
      .addCase(createVersion.fulfilled, (state, action) => {
        state.isCreatingVersion = false;
        state.list = action.payload.list;
        const project = action.payload.project;
        state.projectDetail = project;
        state.activeVersionId = project.activeVersionId;
        state.newVersionSummary = "";
        state.status = "New version created and set active.";
      })
      .addCase(createVersion.rejected, (state, action) => {
        state.isCreatingVersion = false;
        state.error =
          action.error.message ?? "Unable to create new version.";
      });

    /* saveSlideDecision */
    builder
      .addCase(saveSlideDecision.pending, (state) => {
        state.isSavingSlide = true;
        state.error = null;
        state.status = null;
      })
      .addCase(saveSlideDecision.fulfilled, (state, action) => {
        state.isSavingSlide = false;
        state.list = action.payload.list;
        state.projectDetail = action.payload.project;
        state.status = "Slide decision saved to project history.";
        state.decisionSummary = "";
      })
      .addCase(saveSlideDecision.rejected, (state, action) => {
        state.isSavingSlide = false;
        state.error =
          action.error.message ?? "Unable to save slide decision.";
      });

    /* saveGenerationToSlide */
    builder
      .addCase(saveGenerationToSlide.pending, (state) => {
        state.isSavingSlide = true;
        state.error = null;
      })
      .addCase(saveGenerationToSlide.fulfilled, (state, action) => {
        state.isSavingSlide = false;
        state.projectDetail = action.payload;
        state.status = "Generation saved to slide history.";
      })
      .addCase(saveGenerationToSlide.rejected, (state, action) => {
        state.isSavingSlide = false;
        state.error =
          action.error.message ?? "Unable to save generation to slide.";
      });
  },
});

export const {
  setSelectedSlideId,
  setProjectNameDraft,
  setNewVersionSummary,
  setDecisionSummary,
  clearStatus,
} = projectsSlice.actions;
export default projectsSlice.reducer;

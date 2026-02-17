import { promises as fs } from "node:fs";
import path from "node:path";

import {
  slideTypeLabels,
  type ParsedDeckResponse,
  type PitchProject,
  type ProjectDecision,
  type ProjectListItem,
  type ProjectSlide,
  type ProjectVersion,
  type SlideGeneration,
  type SlideType,
} from "@/lib/pitch/types";

const PROJECTS_DIR = path.join(process.cwd(), "data", "projects");

interface CreateProjectInput {
  name: string;
  startupName?: string;
  parsedDeck: ParsedDeckResponse;
}

interface CreateVersionInput {
  sourceVersionId?: string;
  name?: string;
  summary?: string;
}

interface SetActiveVersionInput {
  activeVersionId: string;
  summary?: string;
}

interface UpdateProjectSlideInput {
  versionId: string;
  decisionSummary: string;
  updates: {
    title?: string;
    selectedSlideType?: SlideType;
    keyMessage?: string;
    proofPoints?: string[];
    styleDirection?: string;
    notes?: string;
  };
}

function nowIso(): string {
  return new Date().toISOString();
}

function projectFilePath(projectId: string): string {
  return path.join(PROJECTS_DIR, `${projectId}.json`);
}

async function ensureProjectsDir(): Promise<void> {
  await fs.mkdir(PROJECTS_DIR, { recursive: true });
}

function parseProjectRecord(content: string, filePath: string): PitchProject {
  const parsed = JSON.parse(content) as PitchProject;

  if (!parsed || typeof parsed !== "object" || !parsed.id) {
    throw new Error(`Invalid project file: ${filePath}`);
  }

  return parsed;
}

function styleDirectionByType(slideType: SlideType): string {
  const label = slideTypeLabels[slideType].toLowerCase();
  return `Investor-grade ${label} visual treatment with startup storytelling clarity`;
}

function newDecision(
  kind: ProjectDecision["kind"],
  summary: string,
  versionId: string,
  options?: { slideId?: string; details?: string },
): ProjectDecision {
  return {
    id: crypto.randomUUID(),
    timestamp: nowIso(),
    kind,
    summary,
    versionId,
    slideId: options?.slideId,
    details: options?.details,
  };
}

async function writeProject(project: PitchProject): Promise<void> {
  await ensureProjectsDir();

  const targetPath = projectFilePath(project.id);
  const tmpPath = `${targetPath}.${crypto.randomUUID()}.tmp`;
  const payload = `${JSON.stringify(project, null, 2)}\n`;

  await fs.writeFile(tmpPath, payload, "utf8");
  await fs.rename(tmpPath, targetPath);
}

export async function getProject(projectId: string): Promise<PitchProject> {
  await ensureProjectsDir();

  const filePath = projectFilePath(projectId);
  const content = await fs.readFile(filePath, "utf8");
  return parseProjectRecord(content, filePath);
}

async function loadAllProjects(): Promise<PitchProject[]> {
  await ensureProjectsDir();

  const entries = await fs.readdir(PROJECTS_DIR, { withFileTypes: true });
  const files = entries
    .filter((entry) => entry.isFile() && entry.name.endsWith(".json"))
    .map((entry) => path.join(PROJECTS_DIR, entry.name));

  const projects: PitchProject[] = [];

  for (const filePath of files) {
    try {
      const content = await fs.readFile(filePath, "utf8");
      projects.push(parseProjectRecord(content, filePath));
    } catch {
      // Ignore invalid records so one broken file does not break the whole app.
    }
  }

  return projects;
}

export async function listProjects(): Promise<ProjectListItem[]> {
  const projects = await loadAllProjects();

  return projects
    .map((project) => {
      const activeVersion =
        project.versions.find(
          (version) => version.id === project.activeVersionId,
        ) || project.versions[project.versions.length - 1];

      return {
        id: project.id,
        name: project.name,
        startupName: project.startupName,
        updatedAt: project.updatedAt,
        versionCount: project.versions.length,
        activeVersionNumber: activeVersion?.versionNumber || 1,
      };
    })
    .sort(
      (left, right) =>
        new Date(right.updatedAt).getTime() -
        new Date(left.updatedAt).getTime(),
    );
}

function createInitialSlides(parsedDeck: ParsedDeckResponse): ProjectSlide[] {
  return parsedDeck.slides.map((slide) => {
    const proofPoints = slide.bullets.slice(0, 5);

    return {
      id: crypto.randomUUID(),
      slideNumber: slide.slideNumber,
      title: slide.title,
      rawText: slide.rawText,
      selectedSlideType: slide.suggestedSlideType,
      keyMessage: slide.title,
      proofPoints,
      styleDirection: styleDirectionByType(slide.suggestedSlideType),
      notes: "",
      previewImageBase64: slide.previewImageBase64,
      generationHistory: [],
    };
  });
}

export async function createProjectFromDeck(
  input: CreateProjectInput,
): Promise<PitchProject> {
  const createdAt = nowIso();
  const projectId = crypto.randomUUID();
  const initialVersionId = crypto.randomUUID();
  const slides = createInitialSlides(input.parsedDeck);

  const initialVersion: ProjectVersion = {
    id: initialVersionId,
    versionNumber: 1,
    name: "Version 1",
    createdAt,
    slides,
  };

  const project: PitchProject = {
    id: projectId,
    name: input.name.trim(),
    startupName: (input.startupName || input.name).trim(),
    createdAt,
    updatedAt: createdAt,
    activeVersionId: initialVersionId,
    versions: [initialVersion],
    decisions: [
      newDecision(
        "project-created",
        `Created project from ${input.parsedDeck.fileName}`,
        initialVersionId,
        {
          details: `Initialized ${slides.length} editable slides from uploaded deck.`,
        },
      ),
    ],
  };

  await writeProject(project);
  return project;
}

export async function createProjectVersion(
  projectId: string,
  input: CreateVersionInput,
): Promise<PitchProject> {
  const project = await getProject(projectId);

  const sourceVersion =
    project.versions.find((version) => version.id === input.sourceVersionId) ||
    project.versions.find(
      (version) => version.id === project.activeVersionId,
    ) ||
    project.versions[project.versions.length - 1];

  if (!sourceVersion) {
    throw new Error("No source version found for cloning.");
  }

  const maxVersionNumber = project.versions.reduce(
    (max, version) => Math.max(max, version.versionNumber),
    0,
  );
  const nextVersionNumber = maxVersionNumber + 1;
  const createdAt = nowIso();

  const nextVersion: ProjectVersion = {
    id: crypto.randomUUID(),
    versionNumber: nextVersionNumber,
    name: input.name?.trim() || `Version ${nextVersionNumber}`,
    createdAt,
    sourceVersionId: sourceVersion.id,
    slides: sourceVersion.slides.map((slide) => ({
      ...slide,
      generationHistory: [...(slide.generationHistory || [])],
    })),
  };

  const updatedProject: PitchProject = {
    ...project,
    updatedAt: createdAt,
    activeVersionId: nextVersion.id,
    versions: [...project.versions, nextVersion],
    decisions: [
      newDecision(
        "version-created",
        input.summary?.trim() ||
          `Created ${nextVersion.name} from ${sourceVersion.name}`,
        nextVersion.id,
        {
          details: `Cloned ${sourceVersion.slides.length} slides into version ${nextVersion.versionNumber}.`,
        },
      ),
      ...project.decisions,
    ],
  };

  await writeProject(updatedProject);
  return updatedProject;
}

export async function setActiveProjectVersion(
  projectId: string,
  input: SetActiveVersionInput,
): Promise<PitchProject> {
  const project = await getProject(projectId);

  const targetVersion = project.versions.find(
    (version) => version.id === input.activeVersionId,
  );

  if (!targetVersion) {
    throw new Error("Requested active version was not found for this project.");
  }

  const updatedAt = nowIso();

  const updatedProject: PitchProject = {
    ...project,
    activeVersionId: targetVersion.id,
    updatedAt,
    decisions: [
      newDecision(
        "active-version-set",
        input.summary?.trim() ||
          `Switched active version to ${targetVersion.name}`,
        targetVersion.id,
      ),
      ...project.decisions,
    ],
  };

  await writeProject(updatedProject);
  return updatedProject;
}

export async function updateProjectSlide(
  projectId: string,
  slideId: string,
  input: UpdateProjectSlideInput,
): Promise<PitchProject> {
  const project = await getProject(projectId);
  const version = project.versions.find(
    (candidate) => candidate.id === input.versionId,
  );

  if (!version) {
    throw new Error("Version not found for this project.");
  }

  const slide = version.slides.find((candidate) => candidate.id === slideId);
  if (!slide) {
    throw new Error("Slide not found in the selected project version.");
  }

  const updatedFields: string[] = [];

  if (typeof input.updates.title !== "undefined") {
    slide.title = input.updates.title.trim();
    updatedFields.push("title");
  }

  if (typeof input.updates.selectedSlideType !== "undefined") {
    slide.selectedSlideType = input.updates.selectedSlideType;
    updatedFields.push("slide type");
  }

  if (typeof input.updates.keyMessage !== "undefined") {
    slide.keyMessage = input.updates.keyMessage.trim();
    updatedFields.push("key message");
  }

  if (typeof input.updates.proofPoints !== "undefined") {
    slide.proofPoints = input.updates.proofPoints.map((point) => point.trim());
    updatedFields.push("proof points");
  }

  if (typeof input.updates.styleDirection !== "undefined") {
    slide.styleDirection = input.updates.styleDirection.trim();
    updatedFields.push("style direction");
  }

  if (typeof input.updates.notes !== "undefined") {
    slide.notes = input.updates.notes.trim();
    updatedFields.push("notes");
  }

  const updatedAt = nowIso();

  const updatedProject: PitchProject = {
    ...project,
    updatedAt,
    decisions: [
      newDecision("slide-updated", input.decisionSummary.trim(), version.id, {
        slideId,
        details: `Updated: ${updatedFields.join(", ") || "general slide metadata"}.`,
      }),
      ...project.decisions,
    ],
  };

  await writeProject(updatedProject);
  return updatedProject;
}

interface AddSlideGenerationInput {
  versionId: string;
  generation: SlideGeneration;
}

export async function addSlideGeneration(
  projectId: string,
  slideId: string,
  input: AddSlideGenerationInput,
): Promise<PitchProject> {
  const project = await getProject(projectId);
  const version = project.versions.find((v) => v.id === input.versionId);

  if (!version) {
    throw new Error("Version not found for this project.");
  }

  const slide = version.slides.find((s) => s.id === slideId);
  if (!slide) {
    throw new Error("Slide not found in the selected project version.");
  }

  if (!slide.generationHistory) {
    slide.generationHistory = [];
  }

  slide.generationHistory.push(input.generation);

  const updatedProject: PitchProject = {
    ...project,
    updatedAt: nowIso(),
    decisions: [
      newDecision(
        "slide-updated",
        `Generated new visual for slide ${slide.slideNumber}`,
        version.id,
        {
          slideId,
          details: `Provider: ${input.generation.provider}. ${input.generation.iterationNote || ""}`.trim(),
        },
      ),
      ...project.decisions,
    ],
  };

  await writeProject(updatedProject);
  return updatedProject;
}

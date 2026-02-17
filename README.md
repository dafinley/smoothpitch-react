# SmoothPitch Studio

A `Next.js` + `Tailwind` + `bun` + `TypeScript` app for startup pitch deck refinement.

This foundation now supports:

- startup-specific image prompt templates
- multi-provider image generation (OpenAI, Midjourney-compatible, Nano Banana-compatible, Black Forest Labs, mock)
- deck upload parsing (`.pptx` and `.pdf`)
- project workspace with versioned slide editing
- decision log history per project
- dark/light theme toggle with persisted preference

## Stack

- Next.js App Router (TypeScript)
- Tailwind CSS v4
- Bun runtime/package manager
- Zod for API validation
- JSZip + pdfjs-dist for deck parsing
- Prettier + prettier-plugin-tailwindcss

## Quick start

```bash
bun install
cp .env.example .env.local
bun run dev
```

Open `http://localhost:3000`.

## Scripts

```bash
bun run dev
bun run lint
bun run typecheck
bun run build
bun run format
bun run format:check
```

## Environment variables

See `.env.example` for all provider settings.

Integrated provider adapters:

- `mock` (always available)
- `openai` (official OpenAI images endpoint)
- `midjourney` (OpenAI-compatible endpoint)
- `nano-banana` (OpenAI-compatible endpoint)
- `black-forest-labs` (official BFL async submit/poll API)

## API routes

- `GET /api/prompt-templates`
  - startup-focused templates + provider catalog
- `POST /api/image/generate`
  - validates request, composes prompt, runs selected provider adapter
- `POST /api/deck/parse`
  - upload and parse `.pptx` or `.pdf` into slide context
- `GET /api/projects`
  - list project workspace records
- `POST /api/projects`
  - create project from parsed deck
- `GET /api/projects/[projectId]`
  - load full project (versions, slides, decisions)
- `PATCH /api/projects/[projectId]`
  - set active version
- `POST /api/projects/[projectId]/versions`
  - create a new version from an existing one
- `PATCH /api/projects/[projectId]/slides/[slideId]`
  - update a slide in a version and append a decision log entry

## Data storage

Project data is file-backed in:

- `data/projects/*.json`

The folder is auto-created. Generated project files are gitignored (except `.gitkeep`).

## Core folders

- `src/components/pitch-visual-studio.tsx` - main workflow UI
- `src/components/theme-toggle.tsx` - persisted dark/light mode control
- `src/components/reference-uploader.tsx` - reference image uploads + notes
- `src/lib/pitch/templates.ts` - startup-specific prompt templates
- `src/lib/pitch/prompt-builder.ts` - context-aware prompt composer
- `src/lib/pitch/deck/` - deck parsing + slide type inference
- `src/lib/pitch/projects/store.ts` - project/version/decision persistence
- `src/lib/pitch/providers/` - provider adapters

## Next steps

1. Add auth + multi-user ownership controls for project records.
2. Add persistent generated image history per slide version.
3. Add direct PPTX export for new deck versions.
4. Add richer slide diff views between versions.

"use client";

import { type ChangeEvent } from "react";

export interface LocalReferenceAsset {
  id: string;
  name: string;
  previewUrl: string;
  note: string;
}

interface ReferenceUploaderProps {
  references: LocalReferenceAsset[];
  onAdd: (assets: LocalReferenceAsset[]) => void;
  onRemove: (id: string) => void;
  onNoteChange: (id: string, note: string) => void;
  maxAssets?: number;
}

export function ReferenceUploader({
  references,
  onAdd,
  onRemove,
  onNoteChange,
  maxAssets = 4,
}: ReferenceUploaderProps) {
  function handleFileSelect(event: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.target.files ?? []);
    const slotsLeft = Math.max(maxAssets - references.length, 0);

    const nextAssets = files.slice(0, slotsLeft).map((file) => ({
      id: crypto.randomUUID(),
      name: file.name,
      previewUrl: URL.createObjectURL(file),
      note: "",
    }));

    if (nextAssets.length > 0) {
      onAdd(nextAssets);
    }

    event.target.value = "";
  }

  return (
    <section className="panel-soft space-y-4 rounded-2xl p-5">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h3 className="text-lg font-semibold text-[var(--text-primary)]">
            Reference Images
          </h3>
          <p className="text-sm text-[var(--text-muted)]">
            Upload up to {maxAssets}. Add a note for how each reference should
            influence generation.
          </p>
        </div>
        <label className="button-secondary cursor-pointer rounded-full px-4 py-2 text-sm font-medium">
          Add Images
          <input
            type="file"
            accept="image/*"
            multiple
            className="hidden"
            onChange={handleFileSelect}
          />
        </label>
      </div>

      {references.length === 0 ? (
        <p className="rounded-xl border border-dashed border-[var(--panel-border)] p-4 text-sm text-[var(--text-muted)]">
          No references uploaded yet.
        </p>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {references.map((reference) => (
            <article
              key={reference.id}
              className="panel-soft space-y-3 rounded-xl p-3"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={reference.previewUrl}
                alt={reference.name}
                className="h-32 w-full rounded-lg object-cover"
              />
              <div className="space-y-2">
                <p className="truncate text-sm font-medium text-[var(--text-primary)]">
                  {reference.name}
                </p>
                <textarea
                  className="field h-20 text-sm"
                  placeholder="Example: use this lighting style, but remove people"
                  value={reference.note}
                  onChange={(event) =>
                    onNoteChange(reference.id, event.target.value)
                  }
                />
              </div>
              <button
                type="button"
                onClick={() => onRemove(reference.id)}
                className="button-danger rounded-lg px-3 py-1.5 text-xs font-medium"
              >
                Remove
              </button>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}

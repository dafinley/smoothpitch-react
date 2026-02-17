"use client";

import { useCallback, useMemo, useState } from "react";

import {
  type LocalReferenceAsset,
  ReferenceUploader,
} from "@/components/reference-uploader";
import {
  slideTypeLabels,
  slideTypes,
  startupStageLabels,
  startupStages,
  type SlideType,
  type StartupStage,
} from "@/lib/pitch/types";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { setTemplateId } from "@/store/slices/configSlice";
import { updateField, type FormState } from "@/store/slices/formSlice";

export function ContextBuilder() {
  const dispatch = useAppDispatch();
  const form = useAppSelector((s) => s.form);
  const { templates, selectedTemplateId } = useAppSelector((s) => s.config);

  const [references, setReferences] = useState<LocalReferenceAsset[]>([]);

  const templatesForSlide = useMemo(
    () => templates.filter((t) => t.slideType === form.slideType),
    [templates, form.slideType],
  );

  const setField = useCallback(
    <K extends keyof FormState>(field: K, value: FormState[K]) => {
      dispatch(updateField({ field, value }));
    },
    [dispatch],
  );

  function handleAddReferences(nextAssets: LocalReferenceAsset[]) {
    setReferences((current) => [...current, ...nextAssets]);
  }

  function handleRemoveReference(id: string) {
    setReferences((current) => {
      const toRemove = current.find((r) => r.id === id);
      if (toRemove) URL.revokeObjectURL(toRemove.previewUrl);
      return current.filter((r) => r.id !== id);
    });
  }

  function handleUpdateReferenceNote(id: string, note: string) {
    setReferences((current) =>
      current.map((r) => (r.id === id ? { ...r, note } : r)),
    );
  }

  return (
    <section className="panel space-y-6 rounded-3xl p-6">
      <h2 className="text-xl font-semibold text-[var(--text-primary)]">
        Context Builder
      </h2>

      {/* Deck context */}
      <fieldset className="space-y-4">
        <legend className="text-xs font-semibold tracking-[0.14em] text-[var(--text-soft)] uppercase">
          Startup Context
        </legend>

        <div className="grid gap-4 md:grid-cols-2">
          <label className="space-y-1 text-sm text-[var(--text-muted)]">
            Startup Name
            <input
              className="field"
              value={form.startupName}
              onChange={(e) => setField("startupName", e.target.value)}
            />
          </label>

          <label className="space-y-1 text-sm text-[var(--text-muted)]">
            Industry
            <input
              className="field"
              value={form.industry}
              onChange={(e) => setField("industry", e.target.value)}
            />
          </label>

          <label className="space-y-1 text-sm text-[var(--text-muted)]">
            Stage
            <select
              className="field"
              value={form.startupStage}
              onChange={(e) =>
                setField("startupStage", e.target.value as StartupStage)
              }
            >
              {startupStages.map((stage) => (
                <option key={stage} value={stage}>
                  {startupStageLabels[stage]}
                </option>
              ))}
            </select>
          </label>

          <label className="space-y-1 text-sm text-[var(--text-muted)]">
            Target Audience
            <input
              className="field"
              value={form.targetAudience}
              onChange={(e) => setField("targetAudience", e.target.value)}
            />
          </label>
        </div>

        <label className="space-y-1 text-sm text-[var(--text-muted)]">
          Brand Tone
          <input
            className="field"
            value={form.brandTone}
            onChange={(e) => setField("brandTone", e.target.value)}
          />
        </label>
      </fieldset>

      {/* Slide context */}
      <fieldset className="space-y-4">
        <legend className="text-xs font-semibold tracking-[0.14em] text-[var(--text-soft)] uppercase">
          Slide Context
        </legend>

        <div className="grid gap-4 md:grid-cols-2">
          <label className="space-y-1 text-sm text-[var(--text-muted)]">
            Slide Type
            <select
              className="field"
              value={form.slideType}
              onChange={(e) =>
                setField("slideType", e.target.value as SlideType)
              }
            >
              {slideTypes.map((slideType) => (
                <option key={slideType} value={slideType}>
                  {slideTypeLabels[slideType]}
                </option>
              ))}
            </select>
          </label>

          <label className="space-y-1 text-sm text-[var(--text-muted)]">
            Template
            <select
              className="field"
              value={selectedTemplateId}
              onChange={(e) => dispatch(setTemplateId(e.target.value))}
            >
              {templatesForSlide.map((template) => (
                <option key={template.id} value={template.id}>
                  {template.name}
                </option>
              ))}
            </select>
          </label>
        </div>

        <label className="space-y-1 text-sm text-[var(--text-muted)]">
          Slide Title
          <input
            className="field"
            value={form.slideTitle}
            onChange={(e) => setField("slideTitle", e.target.value)}
          />
        </label>

        <label className="space-y-1 text-sm text-[var(--text-muted)]">
          Key Slide Message
          <input
            className="field"
            value={form.keyMessage}
            onChange={(e) => setField("keyMessage", e.target.value)}
          />
        </label>

        <label className="space-y-1 text-sm text-[var(--text-muted)]">
          Proof Points (one per line)
          <textarea
            className="field h-28"
            value={form.proofPointsText}
            onChange={(e) => setField("proofPointsText", e.target.value)}
          />
        </label>

        <label className="space-y-1 text-sm text-[var(--text-muted)]">
          Style Direction
          <input
            className="field"
            value={form.styleDirection}
            onChange={(e) => setField("styleDirection", e.target.value)}
          />
        </label>

        <label className="space-y-1 text-sm text-[var(--text-muted)]">
          Additional Direction / Notes
          <textarea
            className="field h-24"
            value={form.extraDirection}
            onChange={(e) => setField("extraDirection", e.target.value)}
          />
        </label>
      </fieldset>

      <ReferenceUploader
        references={references}
        onAdd={handleAddReferences}
        onRemove={handleRemoveReference}
        onNoteChange={handleUpdateReferenceNote}
      />
    </section>
  );
}

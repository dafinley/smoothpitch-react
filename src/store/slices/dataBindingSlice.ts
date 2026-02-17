import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

/**
 * Cross-slide data binding system.
 *
 * When a portfolio company updates a key metric (e.g., ARR = $3.5M),
 * the system tracks which slides reference that metric and flags them
 * for propagation.
 *
 * DataBindings are key-value pairs (e.g. { key: "arr", label: "ARR", value: "$3.5M" })
 * that can be referenced across slides. When a binding value changes,
 * any slide that uses that binding gets flagged as needing review.
 */

export interface DataBinding {
  id: string;
  key: string;          // machine key, e.g. "arr", "mau", "burn_rate"
  label: string;        // human label, e.g. "Annual Recurring Revenue"
  value: string;        // current value, e.g. "$3.5M"
  previousValue?: string;
  updatedAt: string;
  updatedBy?: string;   // user ID who last updated
}

export interface SlideBinding {
  slideId: string;
  bindingId: string;
  fieldPath: string;    // which field uses this, e.g. "proofPoints[0]" or "keyMessage"
}

export interface PropagationAlert {
  id: string;
  bindingId: string;
  slideId: string;
  oldValue: string;
  newValue: string;
  resolved: boolean;
  createdAt: string;
}

interface DataBindingState {
  bindings: DataBinding[];
  slideBindings: SlideBinding[];
  alerts: PropagationAlert[];
}

const initialState: DataBindingState = {
  bindings: [
    {
      id: "bind-1",
      key: "arr",
      label: "Annual Recurring Revenue",
      value: "$2.4M",
      updatedAt: new Date().toISOString(),
    },
    {
      id: "bind-2",
      key: "mau",
      label: "Monthly Active Users",
      value: "12,500",
      updatedAt: new Date().toISOString(),
    },
    {
      id: "bind-3",
      key: "burn_rate",
      label: "Monthly Burn Rate",
      value: "$180K",
      updatedAt: new Date().toISOString(),
    },
    {
      id: "bind-4",
      key: "runway",
      label: "Runway (months)",
      value: "18",
      updatedAt: new Date().toISOString(),
    },
  ],
  slideBindings: [],
  alerts: [],
};

function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

const dataBindingSlice = createSlice({
  name: "dataBinding",
  initialState,
  reducers: {
    addBinding(
      state,
      action: PayloadAction<{ key: string; label: string; value: string }>,
    ) {
      state.bindings.push({
        id: generateId(),
        key: action.payload.key,
        label: action.payload.label,
        value: action.payload.value,
        updatedAt: new Date().toISOString(),
      });
    },

    updateBindingValue(
      state,
      action: PayloadAction<{ bindingId: string; newValue: string; updatedBy?: string }>,
    ) {
      const binding = state.bindings.find(
        (b) => b.id === action.payload.bindingId,
      );
      if (!binding) return;

      const oldValue = binding.value;
      binding.previousValue = oldValue;
      binding.value = action.payload.newValue;
      binding.updatedAt = new Date().toISOString();
      binding.updatedBy = action.payload.updatedBy;

      // Create propagation alerts for affected slides
      const affectedSlides = state.slideBindings.filter(
        (sb) => sb.bindingId === action.payload.bindingId,
      );
      for (const sb of affectedSlides) {
        state.alerts.push({
          id: generateId(),
          bindingId: action.payload.bindingId,
          slideId: sb.slideId,
          oldValue,
          newValue: action.payload.newValue,
          resolved: false,
          createdAt: new Date().toISOString(),
        });
      }
    },

    removeBinding(state, action: PayloadAction<string>) {
      state.bindings = state.bindings.filter((b) => b.id !== action.payload);
      state.slideBindings = state.slideBindings.filter(
        (sb) => sb.bindingId !== action.payload,
      );
      state.alerts = state.alerts.filter(
        (a) => a.bindingId !== action.payload,
      );
    },

    linkSlideToBinding(
      state,
      action: PayloadAction<{
        slideId: string;
        bindingId: string;
        fieldPath: string;
      }>,
    ) {
      // Avoid duplicates
      const exists = state.slideBindings.some(
        (sb) =>
          sb.slideId === action.payload.slideId &&
          sb.bindingId === action.payload.bindingId &&
          sb.fieldPath === action.payload.fieldPath,
      );
      if (!exists) {
        state.slideBindings.push(action.payload);
      }
    },

    unlinkSlideFromBinding(
      state,
      action: PayloadAction<{
        slideId: string;
        bindingId: string;
        fieldPath: string;
      }>,
    ) {
      state.slideBindings = state.slideBindings.filter(
        (sb) =>
          !(
            sb.slideId === action.payload.slideId &&
            sb.bindingId === action.payload.bindingId &&
            sb.fieldPath === action.payload.fieldPath
          ),
      );
    },

    resolveAlert(state, action: PayloadAction<string>) {
      const alert = state.alerts.find((a) => a.id === action.payload);
      if (alert) {
        alert.resolved = true;
      }
    },

    clearResolvedAlerts(state) {
      state.alerts = state.alerts.filter((a) => !a.resolved);
    },
  },
});

export const {
  addBinding,
  updateBindingValue,
  removeBinding,
  linkSlideToBinding,
  unlinkSlideFromBinding,
  resolveAlert,
  clearResolvedAlerts,
} = dataBindingSlice.actions;
export default dataBindingSlice.reducer;

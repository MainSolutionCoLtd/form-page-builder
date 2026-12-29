import type { FormDocument, FormField } from "../types";
import { getMeta } from "../constants/fieldTypes";

/** Whether `value` has the shape this field stores in `defaultValue`; the right value for its type, else `undefined`. */
function fit(field: FormField, value: unknown): string | string[] | boolean | undefined {
  if (field.type === "checkboxGroup") return Array.isArray(value) && value.every((v) => typeof v === "string") ? value : undefined;
  if (field.type === "toggle" || field.type === "checkbox") return typeof value === "boolean" ? value : undefined;
  if (typeof value === "string") return value;
  return typeof value === "number" ? String(value) : undefined;
}

/**
 * The inverse of `collectDocumentValues`: returns a copy of `document` (a template, normally) with `values`
 * written into each matching field's `defaultValue`, so the builder or `FormViewer` shows a filled-in form.
 *
 * Only values change. Layout, theme, labels, options and sections all come from `document`, so store the
 * layout once (as the template) and keep only `{ fieldId: value }` per record.
 *
 * - Ids in `values` that match no fillable field are ignored (the field was removed from the template).
 * - Fields missing from `values` keep the template's own `defaultValue` (a field added to the template later).
 * - A value of the wrong shape for its field (for example a string for a checkbox group) is ignored.
 * - Option values are not checked against `options`; one the template no longer offers is kept as stored.
 * - Content blocks (paragraph, image, button) are never touched. `document` itself is not modified.
 */
export function applyDocumentValues(document: FormDocument, values: Record<string, unknown>): FormDocument {
  return {
    ...document,
    sections: document.sections.map((section) => ({
      ...section,
      fields: section.fields.map((field) => {
        if (getMeta(field.type).isContent || !Object.prototype.hasOwnProperty.call(values, field.id)) return field;
        const next = fit(field, values[field.id]);
        return next === undefined ? field : ({ ...field, defaultValue: next } as FormField);
      }),
    })),
  };
}

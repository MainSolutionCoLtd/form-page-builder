import type { FormDocument, FormField, ValueEntry } from "../types";
import { getMeta } from "../constants/fieldTypes";
import { DEFAULT_STRINGS } from "../i18n/strings";
import type { StringsShape } from "../i18n/strings";
import { tAny } from "./bilingual";

/** Raw (not display-formatted) `defaultValue` per non-content field, keyed by field id. */
export function collectFieldValues(fields: FormField[]): Record<string, unknown> {
  const values: Record<string, unknown> = {};
  fields.forEach((f) => {
    if (getMeta(f.type).isContent) return;
    values[f.id] = (f as any).defaultValue;
  });
  return values;
}

/** Flat fieldId -> raw value across every section of a document (`applyDocumentValues` is the inverse) — the same shape as `SubmitPayload.all`, without needing a submit button. */
export function collectDocumentValues(document: Pick<FormDocument, "sections">): Record<string, unknown> {
  return collectFieldValues(document.sections.flatMap((s) => s.fields));
}

/** Ordered `{ id, label, value }` per fillable field, ready for a table row or CSV column — no layout or theme. Labels and option text use `language`, falling back like the builder does. */
export function collectDocumentEntries(
  document: Pick<FormDocument, "sections">,
  language = "en",
  /** Yes/No wording for toggles and checkboxes; defaults to the built-in text for `language`. */
  strings?: Pick<StringsShape, "yes" | "no">,
): ValueEntry[] {
  const yesNo = strings ?? DEFAULT_STRINGS[language as keyof typeof DEFAULT_STRINGS] ?? DEFAULT_STRINGS.en;
  const optionText = (f: any, v: string) => tAny(f.options?.find((o: any) => o.value === v)?.label, language) || v;
  return document.sections.flatMap((s) => s.fields)
    .filter((f) => !getMeta(f.type).isContent)
    .map((f) => {
      const v = (f as any).defaultValue;
      const value = Array.isArray(v) ? v.map((x: string) => optionText(f, x)).join(", ")
        : typeof v === "boolean" ? (v ? yesNo.yes : yesNo.no)
        : v === undefined || v === null || v === "" ? ""
        : (f as any).options ? optionText(f, String(v)) : String(v);
      return { id: f.id, label: tAny(f.label, language) || f.id, value };
    });
}

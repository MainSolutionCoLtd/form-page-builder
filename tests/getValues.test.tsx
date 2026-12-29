import { describe, it, expect } from "vitest";
import { render } from "@testing-library/react";
import FormBuilder from "../src/FormBuilder";
import { collectDocumentEntries, collectDocumentValues } from "../src/lib/collectSubmission";
import { createMemoryStorage } from "./testUtils";
import type { FormBuilderHandle, FormDocument } from "../src/types";

const base = { hideLabel: false, width: "1/1", verticalAlign: "top", labelPosition: "top", showIcon: false, required: false };
const doc = {
  title: { en: "T" },
  themeOverrides: {},
  sections: [
    { id: "s1", title: { en: "" }, background: "", collapsed: false, fields: [
      { id: "name", type: "input", label: { en: "Name" }, ...base, displayIcon: "Type", inputType: "text", placeholder: { en: "" }, defaultValue: "Acme" },
      { id: "intro", type: "paragraph", label: { en: "Intro" }, ...base, text: { en: "hi" } },
    ] },
    { id: "s2", title: { en: "" }, background: "", collapsed: false, fields: [
      { id: "tags", type: "checkboxGroup", label: { en: "Tags" }, ...base, displayIcon: "ListChecks", defaultValue: ["a"], options: [{ label: { en: "A" }, value: "a" }] },
    ] },
  ],
} as unknown as FormDocument;

describe("getValues", () => {
  it("flattens values across sections and skips content blocks", () => {
    expect(collectDocumentValues(doc)).toEqual({ name: "Acme", tags: ["a"] });
  });

  it("is exposed on the ref handle", () => {
    const ref = { current: null as FormBuilderHandle | null };
    render(<FormBuilder ref={ref} initialDocument={doc} storage={createMemoryStorage()} />);
    expect(ref.current!.getValues()).toEqual({ name: "Acme", tags: ["a"] });
  });

  it("getEntries resolves labels and option text", () => {
    const withOptions = {
      ...doc,
      sections: [{ ...doc.sections[1], fields: [
        { id: "plan", type: "radio", label: { en: "Plan", ja: "種別" }, ...base, displayIcon: "Circle", defaultValue: "o2",
          options: [{ label: { en: "A", ja: "甲" }, value: "o1" }, { label: { en: "B", ja: "乙" }, value: "o2" }] },
        { id: "on", type: "toggle", label: { en: "On" }, ...base, displayIcon: "Star", defaultValue: true },
        { id: "note", type: "input", label: { en: "Note" }, ...base, displayIcon: "Type", inputType: "text", placeholder: { en: "" }, defaultValue: "" },
      ] }],
    } as unknown as FormDocument;
    expect(collectDocumentEntries(withOptions, "ja")).toEqual([
      { id: "plan", label: "種別", value: "乙" },
      { id: "on", label: "On", value: "はい" },
      { id: "note", label: "Note", value: "" },
    ]);
  });

  it("uses custom yes/no wording when given", () => {
    const toggle = { ...doc, sections: [{ ...doc.sections[1], fields: [
      { id: "on", type: "toggle", label: { en: "On" }, ...base, displayIcon: "Star", defaultValue: false },
    ] }] } as unknown as FormDocument;
    expect(collectDocumentEntries(toggle, "en", { yes: "Active", no: "Inactive" })[0].value).toBe("Inactive");
  });

  it("handles odd values without throwing", () => {
    const odd = { ...doc, sections: [{ ...doc.sections[1], fields: [
      { id: "stale", type: "radio", label: { en: "Stale" }, ...base, displayIcon: "Circle", defaultValue: "gone",
        options: [{ label: { en: "A" }, value: "a" }] },
      { id: "nolabel", type: "input", label: { en: "" }, ...base, displayIcon: "Type", inputType: "text", placeholder: { en: "" }, defaultValue: "x" },
      { id: "unset", type: "input", label: { en: "Unset" }, ...base, displayIcon: "Type", inputType: "number", placeholder: { en: "" } },
      { id: "many", type: "checkboxGroup", label: { en: "Many" }, ...base, displayIcon: "ListChecks", defaultValue: ["a", "gone"],
        options: [{ label: { en: "A" }, value: "a" }] },
    ] }] } as unknown as FormDocument;
    expect(collectDocumentEntries(odd, "fr")).toEqual([
      { id: "stale", label: "Stale", value: "gone" }, // option removed since: keep the stored value
      { id: "nolabel", label: "nolabel", value: "x" }, // no label anywhere: fall back to the id
      { id: "unset", label: "Unset", value: "" },
      { id: "many", label: "Many", value: "A, gone" },
    ]);
  });

  it("returns nothing for a document with no fillable fields", () => {
    expect(collectDocumentEntries({ sections: [] })).toEqual([]);
    expect(collectDocumentValues({ sections: [] })).toEqual({});
  });
});

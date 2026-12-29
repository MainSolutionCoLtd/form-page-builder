import { describe, it, expect } from "vitest";
import { applyDocumentValues, collectDocumentValues } from "../src";
import type { FormDocument } from "../src";

const base = { hideLabel: false, width: "1/1", verticalAlign: "top", labelPosition: "top", showIcon: false, required: false };
const template = {
  version: 5,
  title: { en: "T" },
  theme: { name: "custom" },
  themeOverrides: { primary: "#f00" },
  sections: [{ id: "s1", title: { en: "" }, background: "#eee", collapsed: false, fields: [
    { id: "name", type: "input", label: { en: "Name" }, ...base, displayIcon: "Type", inputType: "text", placeholder: { en: "" }, defaultValue: "" },
    { id: "plan", type: "radio", label: { en: "Plan" }, ...base, displayIcon: "Circle", defaultValue: "a", options: [{ label: { en: "A" }, value: "a" }, { label: { en: "B" }, value: "b" }] },
    { id: "tags", type: "checkboxGroup", label: { en: "Tags" }, ...base, displayIcon: "ListChecks", defaultValue: [], options: [{ label: { en: "X" }, value: "x" }] },
    { id: "on", type: "toggle", label: { en: "On" }, ...base, displayIcon: "Star", defaultValue: false },
    { id: "intro", type: "paragraph", label: { en: "Intro" }, ...base, text: { en: "hi" } },
  ] }],
} as unknown as FormDocument;

describe("applyDocumentValues", () => {
  it("writes values into defaultValue and keeps everything else from the template", () => {
    const out = applyDocumentValues(template, { name: "Acme", plan: "b", tags: ["x"], on: true });
    expect(collectDocumentValues(out)).toEqual({ name: "Acme", plan: "b", tags: ["x"], on: true });
    expect(out.theme).toBe(template.theme);
    expect(out.themeOverrides).toEqual({ primary: "#f00" });
    expect(out.sections[0].background).toBe("#eee");
    expect(out.sections[0].fields[1]).toMatchObject({ options: [{ value: "a" }, { value: "b" }], label: { en: "Plan" } });
  });

  it("does not modify the template", () => {
    applyDocumentValues(template, { name: "Acme" });
    expect(collectDocumentValues(template).name).toBe("");
  });

  it("ignores unknown ids and keeps template defaults for missing ones", () => {
    const out = applyDocumentValues(template, { removed: "x", name: "Acme" });
    expect(collectDocumentValues(out)).toEqual({ name: "Acme", plan: "a", tags: [], on: false });
  });

  it("ignores wrong-shaped values and never touches content blocks", () => {
    const out = applyDocumentValues(template, { tags: "x", on: "yes", name: { a: 1 }, intro: "overwritten" });
    expect(collectDocumentValues(out)).toEqual({ name: "", plan: "a", tags: [], on: false });
    expect(out.sections[0].fields[4]).toBe(template.sections[0].fields[4]);
  });

  it("converts numbers to strings and lets an empty string clear a default", () => {
    const out = applyDocumentValues(template, { name: 42, plan: "" });
    expect(collectDocumentValues(out)).toMatchObject({ name: "42", plan: "" });
  });

  it("keeps an option value the template no longer offers", () => {
    expect(collectDocumentValues(applyDocumentValues(template, { plan: "gone" })).plan).toBe("gone");
  });

  it("round-trips with collectDocumentValues", () => {
    const values = { name: "Acme", plan: "b", tags: ["x"], on: true };
    expect(collectDocumentValues(applyDocumentValues(template, values))).toEqual(values);
  });
});

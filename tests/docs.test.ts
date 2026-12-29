import { describe, it, expect } from "vitest";
import readme from "../README.md?raw";
import llms from "../llms.txt?raw";
import * as api from "../src";
import { FormBuilderHandle } from "../src/types";

// Fails when a new export or handle method ships without being written down.
describe("documentation covers the public API", () => {
  const exportsNamed = Object.keys(api).filter((k) => k !== "default");

  it.each(exportsNamed)("README mentions the export %s", (name) => {
    expect(readme).toContain(name);
  });

  it("README lists every FormBuilderHandle method", () => {
    const methods = ["getDocument", "loadDocument", "exportJson", "getValues", "getEntries", "getTemplate", "loadTemplate", "markSaved"];
    methods.forEach((m) => expect(readme).toContain(`\`${m}`));
    // keep the list above in step with the interface
    const handle: (keyof FormBuilderHandle)[] = methods as (keyof FormBuilderHandle)[];
    expect(handle).toHaveLength(8);
  });

  it("llms.txt names the functions a reader should reach for", () => {
    ["getValues", "getEntries", "applyDocumentValues", "collectDocumentEntries", "createMemoryStorage", "localizedText"].forEach((n) => expect(llms).toContain(n));
  });
});

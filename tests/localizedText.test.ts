import { describe, it, expect } from "vitest";
import { localizedText } from "../src";

describe("localizedText", () => {
  it("prefers the language, then en, then any text", () => {
    expect(localizedText({ en: "Hi", ja: "やあ" }, "ja")).toBe("やあ");
    expect(localizedText({ en: "Hi", ja: "" }, "ja")).toBe("Hi");
    expect(localizedText({ en: "", ja: "やあ" }, "fr")).toBe("やあ");
  });

  it("returns plain strings and empty for missing values", () => {
    expect(localizedText("plain", "en")).toBe("plain");
    expect(localizedText(undefined, "en")).toBe("");
  });
});

import { describe, it, expect } from "vitest";
import { createMemoryStorage } from "../src";

describe("createMemoryStorage", () => {
  it("stores, reads and deletes values", async () => {
    const s = createMemoryStorage();
    expect(await s.get("k")).toBeNull();
    await s.set("k", "v");
    expect(await s.get("k")).toBe("v");
    await s.delete("k");
    expect(await s.get("k")).toBeNull();
  });

  it("gives each call its own store", async () => {
    const a = createMemoryStorage();
    const b = createMemoryStorage();
    await a.set("k", "v");
    expect(await b.get("k")).toBeNull();
  });
});

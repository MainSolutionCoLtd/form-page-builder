import { afterEach } from "vitest";
import { cleanup } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";

// Without vitest's `globals: true`, @testing-library/react's automatic
// cleanup-after-each (which relies on a *global* `afterEach`) never
// registers, so unmounted components from earlier tests pile up in the DOM.
afterEach(cleanup);

// Node 25+ ships a global `localStorage` that shadows jsdom's and has no methods unless
// `--localstorage-file` is set, which broke every test touching it. Fall back to a Map-backed one.
if (typeof window.localStorage?.setItem !== "function") {
  const store = new Map<string, string>();
  const shim: Storage = {
    get length() { return store.size; },
    clear: () => store.clear(),
    getItem: (k) => (store.has(k) ? store.get(k)! : null),
    key: (i) => [...store.keys()][i] ?? null,
    removeItem: (k) => { store.delete(k); },
    setItem: (k, v) => { store.set(k, String(v)); },
  };
  Object.defineProperty(window, "localStorage", { value: shim, configurable: true });
  Object.defineProperty(globalThis, "localStorage", { value: shim, configurable: true });
}

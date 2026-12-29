import type { StorageAdapter } from "../../types";

/** A fresh in-memory StorageAdapter — for hosts whose server is the source of truth, so the builder keeps no draft of its own, and for tests. Each call returns an isolated store. */
export function createMemoryStorage(): StorageAdapter {
  const store = new Map<string, string>();
  return {
    async get(key) {
      return store.has(key) ? store.get(key)! : null;
    },
    async set(key, value) {
      store.set(key, value);
    },
    async delete(key) {
      store.delete(key);
    },
  };
}

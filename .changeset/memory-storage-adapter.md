---
"form-page-builder": minor
---

- **New `createMemoryStorage()` export.** A ready-made in-memory `StorageAdapter` for hosts that keep the draft on their own server and don't want the builder to write anything to localStorage. It replaces the hand-written no-op adapter each host had to carry. Every call returns an isolated store.

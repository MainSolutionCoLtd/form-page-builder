---
"form-page-builder": patch
---

- **`getEntries()` follows your `strings` override for Yes/No.** A toggle or checkbox now reads with the wording you set in `strings` (for the builder's own language), instead of always using the built-in はい/いいえ or Yes/No. `collectDocumentEntries` takes the same wording as an optional third argument.

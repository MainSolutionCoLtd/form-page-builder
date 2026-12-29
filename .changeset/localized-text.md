---
"form-page-builder": minor
---

- **New `localizedText(value, language)` export.** Reads a `LocalizedString` (a title, label or option text) the way the builder does: the language, then `en`, then any translation that has text. Hosts no longer need their own copy of this fallback to show a saved title or label.

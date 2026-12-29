---
"form-page-builder": minor
---

- **New `applyDocumentValues(document, values)` export**, the inverse of `collectDocumentValues`. Writes a `{ fieldId: value }` object into a template's fields and returns the filled copy, so a host can store the layout once and only values per record. Layout, theme, labels and options always come from the template; unknown ids and wrong-shaped values are ignored, and fields missing from `values` keep the template default.

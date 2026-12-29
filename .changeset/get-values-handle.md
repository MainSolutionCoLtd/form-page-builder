---
"form-page-builder": minor
---

- **New `getValues()` on the ref handle.** Returns a flat `fieldId -> raw value` object for every fillable field, in Build or Preview, without a submit button and without the layout, theme or labels. It matches `SubmitPayload.all`.
- **New `getEntries(language?)` on the ref handle** and **`collectDocumentEntries(document, language)` export.** An ordered `{ id, label, value }` list with display text (option labels instead of option codes, Yes/No, empty as ""), ready for a table or CSV column.
- **New `collectDocumentValues(document)` export** gives the same object from a document you already stored, so a host can build lists or exports from saved records without mounting the builder.

---
"form-page-builder": patch
---

- **Documentation pass.** The README now opens with a "Which API do I need?" table, and adds a `FormBuilderHandle` reference, a list of every export, seven recipes (landing page, values-only records, tables and CSV, template roles, unsaved-changes warning, moving old records, fill-only forms) and a list of common mistakes. Every prop on `FormBuilderProps` and `StorageAdapter` now has a doc comment in the types.
- **New live demo example:** "One template, many records" shows `getValues`, `applyDocumentValues` and a CSV export working together.
- **`llms.txt` ships in the package** as a short index for tools and AI assistants that read `node_modules`, and the package description and keywords now mention values, CSV and templates.

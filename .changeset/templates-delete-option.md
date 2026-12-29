---
"form-page-builder": minor
---

- **New `features.templates.delete`.** `{ delete: false }` keeps saving and overwriting templates but removes the delete button, for hosts where a role may edit templates yet not remove them. It defaults to following `manage`, so existing setups are unchanged. Hosts no longer need CSS to hide the button.

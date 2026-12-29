# form-page-builder

[![npm](https://img.shields.io/npm/v/form-page-builder.svg)](https://www.npmjs.com/package/form-page-builder)
[![CI](https://github.com/MainSolutionCoLtd/form-page-builder/actions/workflows/ci.yml/badge.svg)](https://github.com/MainSolutionCoLtd/form-page-builder/actions/workflows/ci.yml)
[![license](https://img.shields.io/npm/l/form-page-builder.svg)](./LICENSE)

**[Live demo](https://mainsolutioncoltd.github.io/form-page-builder/)**

Embeddable, bilingual (EN/JA by default, extensible), drag-and-drop form builder widget for React. Ships a single `<FormBuilder />` component with a Build mode (drag/drop canvas, field inspector) and a Preview mode (responsive, validating runtime form), plus a JSON export of the resulting document. A separate, server-safe `<FormViewer />` (`form-page-builder/viewer`) draws a saved document read-only, for the public page.

**How the pieces fit:** an author uses `<FormBuilder />` to build a page or form → you read it with `ref.current.getDocument()` and store it wherever you like → visitors see it through `<FormViewer />` (read-only, server-safe). Both draw blocks with the same styles, so the public page matches what the author previewed. Nothing is sent anywhere by the package itself.

## Which API do I need?

| I want to… | Use | Section |
|---|---|---|
| Let someone design a form or page | `<FormBuilder />` | [Usage](#usage-react--nextjs), [Props](#props) |
| Save what they designed, and load it back | `ref.getDocument()` + `initialDocument` / `ref.loadDocument()` | [Programmatic integration](#programmatic-integration) |
| Show a saved page to visitors (server-safe) | `<FormViewer />` from `form-page-builder/viewer` | [Showing a saved page](#showing-a-saved-page-formviewer) |
| Fill in a form and keep **only the values** (not the layout) | `ref.getValues()` to save, `applyDocumentValues(template, values)` to load | [Storing values only](#storing-values-only-applydocumentvalues), [Recipe 2](#recipe-2-one-template-many-records-values-only) |
| Show every record as a table row, or export CSV | `collectDocumentEntries(doc, language)` / `ref.getEntries(language)` | [Recipe 3](#recipe-3-a-table-and-csv-across-all-records) |
| Hand out company-wide starting points with roles | `features.templates` (`manage`, `delete`, `max`) | [Recipe 4](#recipe-4-company-templates-with-roles) |
| Keep drafts on my server, or nowhere | `storage` (`createMemoryStorage()` or your own `StorageAdapter`) | [Persistence](#persistence-storageadapter) |
| Warn about unsaved changes | `onChange({ dirty })` + `ref.markSaved()` | [Props](#props), [Recipe 5](#recipe-5-warn-before-unsaved-edits-are-lost) |
| Read a saved title, label or option text in a language | `localizedText(value, language)` | [Exports](#api-reference-everything-exported) |
| Move old stored full documents to values-only | `collectDocumentValues(doc)` | [Recipe 6](#recipe-6-moving-old-records-to-values-only) |

## Examples

The [live demo](https://mainsolutioncoltd.github.io/form-page-builder/) is a gallery of `<FormBuilder />` configurations and the read-only `<FormViewer />`, each showing a different realistic way to compose `features`/`theme`/`storage`/`initialDocument`/`language` — jump straight to one. Use the demo's header to switch its own text between English and Japanese, and every example except "Branded" (whose theme is locked) between light and dark.

| Example | What it shows |
|---|---|
| [Full-featured](https://mainsolutioncoltd.github.io/form-page-builder/#full-featured) | No props beyond `features={{ design: true }}` — the default, everything on. |
| [Minimal (forms-only embed)](https://mainsolutioncoltd.github.io/form-page-builder/#minimal) | Every optional surface off, a 3-type field allowlist — stripped down for embedding inside a larger app's own chrome. |
| [Branded, theme locked](https://mainsolutioncoltd.github.io/form-page-builder/#branded) | A fixed `theme` plus `features.design`/`blockStyling` off — colors are locked to the brand, no styling UI exposed. |
| [Survey builder](https://mainsolutioncoltd.github.io/form-page-builder/#survey) | `fieldTypes`/`contentBlocks` allowlists plus `onSubmit` — a single-shape survey embed that hands you the answers. |
| [Locked-structure form](https://mainsolutioncoltd.github.io/form-page-builder/#locked-structure) | `initialDocument` seeds a fixed field set; structural toggles are off so only styling/labels stay editable. |
| [Localized (French)](https://mainsolutioncoltd.github.io/form-page-builder/#localized) | `language`/`languages`/`strings`/`chrome` — a language beyond the built-in EN/JA, partially translated. |
| [Template roles](https://mainsolutioncoltd.github.io/form-page-builder/#template-roles) | Two instances sharing one template library — `templates: { manage: true, max: 3 }` (curate) next to `{ manage: false }` (apply-only), plus copy/paste between them. |
| [Page builder + viewer](https://mainsolutioncoltd.github.io/form-page-builder/#page-builder-viewer) | A landing-page setup: `fieldTypes: false`, `contentBlocks` limited to paragraph/image/button, `submitButtons: false`, `maxImages`, with a live `<FormViewer />` below fed from `getDocument()`. |
| [One template, many records](https://mainsolutioncoltd.github.io/form-page-builder/#values-per-record) | Values-only storage: `getValues()` on save, `applyDocumentValues` on load, and a table + CSV across customers from `collectDocumentEntries`. |
| [Read-only viewer](https://mainsolutioncoltd.github.io/form-page-builder/#viewer) | A saved document drawn by `<FormViewer />` alone — follows language and light/dark, columns collapse with the container width (drag the corner to resize). |

The source for all of them lives in [dev/main.tsx](./dev/main.tsx) — `npm run dev` runs the same gallery locally against `src/` directly, and is the fastest way to try a `features`/`theme` combination before wiring it into your app.

**This is a builder + viewer, not a data handler.** It builds and previews a JSON *schema* describing a form's fields, sections, and layout blocks (including plain content blocks like paragraphs and images, not just inputs). Preview mode's "Submit" validates and shows a mock "here's what would be sent to your backend" modal, and — if you pass `onSubmit` — hands you the entered values too; either way, this package never sends or stores them itself. The only thing it persists on its own is the *builder's own* draft/Templates state (via the pluggable `StorageAdapter` below); actually delivering submissions to a backend is up to the host app.

## Install

```bash
npm install form-page-builder
# or, from a private GitHub repo:
npm install git+ssh://git@github.com/yourorg/form-page-builder.git
```

`react` and `react-dom` (>=18) are peer dependencies — install them in the consuming app if not already present.

## Usage (React / Next.js)

```tsx
import { FormBuilder } from "form-page-builder";

export default function BuilderPage() {
  return <FormBuilder />;
}
```

In Next.js App Router, the package's entry already carries a `"use client"` directive, so it can be imported directly from a Server Component tree without you adding the directive yourself.

### Sizing

The widget caps itself at the viewport height (`100vh`, upgrading to `100dvh` on browsers that support it) and scrolls its own Palette/Canvas/Inspector panels internally past that — it never grows taller than the space available. Give its wrapping container an explicit height (e.g. `height: "100dvh"` for a full-height layout on mobile, or any fixed/`%` height) if you want it to fill that space; without one, it just sizes to its content and the page scrolls normally, either way with a single scrollbar.

If you *do* size a wrapper to exactly `100vh`/`100dvh` and still see the page itself scroll by a few extra pixels, that's almost always the browser's default `<body>` margin (commonly `8px`) adding to that full-viewport height — reset it yourself (`body { margin: 0; }`), same as you would for any other full-height layout; this package doesn't touch your page's global styles.

### Responsive layout

Above ~720px wide, Build mode is the usual three-column Palette/Canvas/Inspector layout. Below that, Canvas becomes the full-width primary view, and Palette/Inspector become full-bleed drawers that slide over it instead of permanently eating vertical space — a small "Blocks"/"Properties" bar (reusing the same chrome labels as the desktop tabs, no separate i18n) toggles between them. Tapping a block type in the drawer adds it and returns straight to Canvas; tapping a field in Canvas opens the Properties drawer on it automatically. Nothing gets clipped by the widget's own `overflow: hidden`, and there's no horizontal scrolling. This is CSS-only (a media query in the stylesheet the widget injects) with a small bit of state driving which drawer is open, so it responds to the container's width, not a JS-measured breakpoint — useful if you're embedding it in a narrow sidebar on an otherwise-wide page. Modals size themselves as `width: 100%` up to a `max-width` (with padding around the overlay) instead of a fixed pixel width, so they never overflow a narrow viewport either.

### Props

| Prop | Type | Description |
|---|---|---|
| `theme` | `ThemeOverrides` (a `Partial<Theme>` whose `layout` may also be partial) | Override default colors and layout spacing — see "Features vs. theming" below. |
| `features` | `FormBuilderFeatures` | Independently toggle UI surfaces on/off — full-featured by default. See "Features" below. |
| `language` | `string` | The language the builder shows (defaults to the first entry in `languages`). Pass it when your app already has its own language setting: the builder follows it whenever it changes, and hides its own switcher so users see one. Omit it to let the builder keep its own language and switcher. See "Language and your app's own toggle" below. |
| `onLanguageChange` | `(code: string) => void` | Fires when the user picks a language with the builder's own switcher (only visible if you omit `language` or set `features.languageSwitcher: true`). |
| `languages` | `{ code: string; label: string }[]` | Language switcher options (default: EN/JA). |
| `strings` | `Record<string, Partial<StringsShape>>` | Overrides for the text end users see in Preview (validation messages, the submitted summary, Yes/No, …), keyed by language code. Anything you leave out keeps the built-in text. |
| `chrome` | `Record<string, Partial<ChromeShape>>` | Overrides for the builder's own UI text (buttons, labels, inspector), keyed by language code. Anything you leave out keeps the built-in text. |
| `storage` | `StorageAdapter` | Pluggable persistence backend for the builder's own draft/Templates library — see below. |
| `onSubmit` | `(payload: SubmitPayload) => void` | Called when a Submit-action **Button block** in Preview is clicked and validation passes — see below. Preview has no Submit button of its own: you add one as a block. |
| `initialDocument` | `FormDocument` | Seeds the builder with this document on mount instead of the autosaved draft — see "Programmatic integration" below. |
| `initialMode` | `"build" \| "preview"` | Which mode the widget mounts into (default `"build"`). Pair with `features.previewMode: false` to lock a consumer to just one mode with no tabs — e.g. a fill-only embed that never shows the Build canvas. Or leave `previewMode` on and pick `initialMode` per document (e.g. `"preview"` once a document already has saved data) so the widget opens on the right mode while still letting the built-in tabs switch it. |
| `onModeChange` | `(mode: "build" \| "preview") => void` | Fires on mount and on every Build/Preview toggle. Lets a host mirror the current mode (e.g. to show its own Save button only in Build mode) without building a separate tab UI around the widget. |
| `onImageUpload` | `(file: File, ctx: { fieldId: string; shape: "square" \| "circle" \| "banner" \| "auto" }) => Promise<string>` | Adds an **Upload image** button beside an image block's URL box. Receives the picked file (open your own crop/compress dialog inside it if you like) and resolves to the hosted URL, which becomes the block's `src`. If it rejects, the block is left unchanged and a short error shows; reject with `new DOMException("cancelled", "AbortError")` to cancel silently (e.g. the user closed your crop dialog). Omit it to keep the URL-only input. The package never uploads or hosts anything itself. |
| `onChange` | `(info: { dirty: boolean }) => void` | Fires when the working document starts or stops differing from the loaded one: `dirty` is true after the first change, false again if the user edits back to it or you call `ref.markSaved()` after saving. Use it to warn about unsaved changes. Not fired for the initial load. |
| `onTemplateChange` | `(change: TemplateChange) => void` | Fires when a template is created (`source: "new"`), overwritten (`"saved"`), applied as the working document (`"applied"`), or deleted (`"deleted"`). `change` is `{ id: string \| null; title: string; source }`. Useful for syncing a host's own state or backend index. |
| `templateClipboardKey` | `string` | Overrides the localStorage key behind "Copy template" / "Paste template" (default `"form-page-builder:clipboard"`). Instances sharing a key can copy/paste between each other. |

A `ref` on `<FormBuilder />` gives you a `FormBuilderHandle` — see the [handle reference](#the-ref-handle-formbuilderhandle) for all eight methods (`getDocument`, `loadDocument`, `exportJson`, `getValues`, `getEntries`, `getTemplate`, `loadTemplate`, `markSaved`).

### Features: `features`

Every optional UI surface can be switched on or off independently through one `features` prop, kept deliberately separate from `theme`/`ThemeOverrides` (which control *how* things look, not *whether* they appear). Everything defaults to `true` (`design` defaults to `false`, matching the pre-`features` default), so the default `<FormBuilder />` is unchanged and fully featured; pass only the keys you want to restrict.

```tsx
// A forms-only embed: no title editing, no templates/JSON/preview chrome,
// no theming UI, and only two field types available to add.
<FormBuilder
  features={{
    naming: false,
    templates: false,
    newForm: false,
    autosave: false,
    jsonView: false,
    previewMode: false,
    languageSwitcher: false,
    design: false,
    blockStyling: false,
    contentBlocks: false,
    fieldTypes: ["input", "select"],
    sections: false,
    dragReorder: false,
  }}
/>
```

| Key | Type | Default | Controls |
|---|---|---|---|
| `naming` | `boolean` | `true` | The editable form-title input in the toolbar. |
| `formTitle` | `boolean` | `false` | Renders the form title as an `<h2>` heading above the fields in Preview. Off by default — the host app usually shows the form's name in its own chrome, so leave this off to avoid a duplicate. |
| `templates` | `boolean \| { manage?: boolean; delete?: boolean; max?: number }` | `true` | The Templates library and the "Save" button. `true` = full library (browse / apply / save / overwrite / delete). `false` = no template UI. `{ manage: false }` = pick-and-apply only: the library lists templates and the user can apply one as a starting point, but can't create, overwrite, or delete them and the "Save" button is hidden. `{ delete: false }` keeps Save and overwrite but removes the delete button (it follows `manage` when unset, so `manage: false` never deletes). `{ max: n }` caps how many templates can be stored (default 5). |
| `newForm` | `boolean` | `true` | The "New Form" reset button. |
| `autosave` | `boolean` | `true` | Autosaving the draft to `storage`. The initial draft *load* always happens regardless — this only gates the write path. |
| `jsonView` | `boolean` | `true` | The "View JSON" button and modal. |
| `templateClipboard` | `boolean` | `true` | The "Copy template" / "Paste template" icon buttons next to "View JSON". Paste is enabled only once another builder instance in the same browser has copied one. |
| `previewMode` | `boolean` | `true` | The Build/Preview tabs. When `false`, the tabs are hidden and the builder stays in whichever mode it started in (`initialMode`, Build by default). |
| `languageSwitcher` | `boolean` | `true`, or `false` when you pass `language` | The language-switcher pill in the toolbar. Hidden by default once you pass `language`, because your app then owns the language; set it to `true` to show it anyway. |
| `design` | `boolean` | `false` | The global "Design" tab (colors/spacing), i.e. the old `themeEditable` prop. |
| `blockStyling` | `boolean` | `true` | Per-field styling controls: paragraph heading/font/color, button color — independent of `design`. |
| `contentBlocks` | `boolean \| ("paragraph" \| "image" \| "button")[]` | `true` | Which content blocks can be *added* from the palette. `true` = all, `false` = none, or an allowlist. |
| `fieldTypes` | `boolean \| ("input" \| "textarea" \| "select" \| "radio" \| "checkboxGroup" \| "checkbox" \| "toggle")[]` | `true` | Which form field types can be *added* from the palette. `true` = all, `false` = none, or an allowlist. |
| `sections` | `boolean` | `true` | Add/duplicate/move/delete-section controls and the "Add section" button. |
| `sectionBackground` | `boolean` | inherits `sections` | Per-section background-color swatches + custom-color picker in the section header. Independent of `sections` — set it `false` to lock section backgrounds while keeping the structural controls, or leave it unset and it follows whatever `sections` is. |
| `dragReorder` | `boolean` | `true` | Drag-to-reorder fields within a section. |
| `deviceToggle` | `boolean` | `true` | The Laptop/Tablet/Mobile width switcher above the Preview canvas. When `false`, Preview always renders at the Laptop (full) width. |
| `submitButtons` | `boolean` | `true` | When `false`, buttons are link-only: new buttons default to the link action and the Link/Submit picker is hidden. Use it when the host stores no submissions. Any leftover submit button then behaves as a link in Preview, and editing its URL switches it to the link action. |
| `maxImages` | `number` | `undefined` (unlimited) | Caps the number of image blocks across the whole document. The palette shows "Images: n / max"; at the cap the Image button disables and Duplicate on an image (or a section containing images) is ignored until one is removed. |
| `maxFields` | `number` | `undefined` (unlimited) | Caps the total number of input-type fields (not content blocks) addable across the whole document. The palette shows a live "Fields: n / max" count; once reached, the Form Fields buttons disable and a limit message replaces the count until a field is removed. |

### Language and your app's own toggle

If your app already has a language toggle, pass its value as `language`. The builder then shows that language, follows it when it changes, and hides its own switcher, so users don't see two. With no `language` prop the builder keeps its own state and switcher, as before.

```tsx
const [lang, setLang] = useState<"en" | "ja">("ja");

<AppLanguageToggle value={lang} onChange={setLang} />
<FormBuilder language={lang} />
```

If you want the builder's switcher as well, set `features={{ languageSwitcher: true }}` and listen with `onLanguageChange` to keep your app in step.

### Languages and missing translations

Every piece of text a document holds (labels, placeholders, option names, paragraph text, section and form titles, alt text) is stored per language, e.g. `{ en: "Name", ja: "お名前" }`. A new block gets its default text only in the language the author was using when they added it. When a language has no text for something, the builder, Preview and `FormViewer` all show the same fallback: the current language, then `en`, then any other language that has text. So switching the language never turns written content into a blank or a placeholder; it shows the nearest translation until the author types one in. In the inspector each language's input shows only the text stored for that language; when it is empty, the text it would fall back to appears as a grey hint.

Most authors only ever fill in one language, and nothing here requires a second one. If you do use several, a built-in default (a new field's "Input", an option's "Option 1", "Untitled form") is cleared in the other languages as soon as the author types their own text in one, so a leftover default never sits next to the author's wording. Text the author wrote is never cleared. For example, a field added in English starts as `{ en: "Input", ja: "" }`; typing "名前" in Japanese makes it `{ en: "", ja: "名前" }`, and English then shows the Japanese text until someone writes English.

Disabling `contentBlocks`/`fieldTypes` for a given type only hides it from the palette going forward — if a document loaded via `initialDocument` (or a saved template) already contains fields of a now-disabled type, they still render and remain editable in Build mode; nothing is stripped or hidden.

### Images and column widths

An image block has a **Shape** and the field has a **Width** (1/3, 1/2, 2/3 or full). Pair 1/3 with 2/3 for the common "picture beside text" layout; on a tablet that pair becomes two halves, and on a phone every block stacks.

| Shape | What it does |
|---|---|
| Square, Circle | Crops to fill a 1:1 box. Never wider than `theme.layout.imageMaxWidth` (default 480px) and centred, so a full-width column on a big screen does not produce a page-tall picture. |
| Banner | Crops to a wide 16:5 strip at the full column width. |
| Original | Keeps the picture's own proportions, with no cropping and a height limit. Best for an image pasted from an arbitrary URL, whose shape you don't control. |

To change the cap for the whole site, set it in the theme, in the builder and in `FormViewer` alike:

```tsx
<FormBuilder theme={{ layout: { imageMaxWidth: 640 } }} />
<FormViewer document={doc} theme={{ layout: { imageMaxWidth: 640 } }} />
```

An author who wants a bigger picture can pick **Original**, which is not capped by width.

A URL that fails to load (typo, not an image, blocked) shows the empty placeholder instead of a broken-image icon in the builder. Images are requested without a referrer, which lets most hotlink-protected hosts serve them.

With `onImageUpload`, `ctx.shape` tells your crop dialog what to produce: crop to 1:1 for `square`/`circle`, 16:5 for `banner`, and skip cropping for `auto`.

### Styling hooks

The widget styles itself with inline styles and CSS custom properties (see theming below), but the rendered form also carries stable, rule-free class names so a host stylesheet can target it:

| Class | On |
|---|---|
| `.fb-form` | The Preview form container. |
| `.fb-section` | Each section wrapper (also `data-section-id`). |
| `.fb-field` | Every field wrapper, in Preview and on the Build canvas (also `data-field-id`). |
| `.fb-field--<type>` | Same wrapper, by field type — `fb-field--input`, `fb-field--select`, `fb-field--button`, … |
| `.fb-field--<id>` | Same wrapper, by field id (`fb-field--field_1`). Field ids are sequential (`field_1`, `field_2`, …) and stable across reloads. |

These are additive hooks only — the package ships no rules for them, so anything you write wins without `!important`.

### Features vs. theming

`features` and `theme` are separate, composable concerns: `features.design` decides whether the Design tab's color/spacing *controls* are shown at all, while `theme` (and the Design tab, when shown) decide what those colors/spacing values *are*. You can, for instance, pass a fixed `theme` with `features.design` and `features.blockStyling` both `false` to lock a form to your brand's colors with zero styling UI exposed to the builder's user.

### Dark theme

Every color in the widget — including modals, toggles, and badges, not just the canvas/toolbar — is driven by the `theme` prop via CSS custom properties, so dark mode is just a different set of color values, no separate "dark mode" flag needed:

```tsx
import { FormBuilder, DARK_THEME } from "form-page-builder";

<FormBuilder theme={DARK_THEME} />;
```

`DARK_THEME` (and `DEFAULT_THEME`, the light palette used when `theme` is omitted) are both exported as plain `Theme` objects, so you can spread and tweak either one (`{ ...DARK_THEME, primary: "#22c55e" }`) or swap between them at runtime for a user-facing light/dark toggle — the [live demo](https://mainsolutioncoltd.github.io/form-page-builder/) has a Light/Dark toggle that does exactly this.

### Persistence: `StorageAdapter`

By default the component autosaves a draft, plus a "Templates" library (up to 5 saved forms, shown via the toolbar's Templates button), to `window.localStorage`. Being local-storage-only means neither persists across devices or browsers. To persist the builder's state to your own backend (a Next.js API route, a PHP endpoint, etc.) instead — so drafts and templates are shared across devices, and your backend can populate/manage the template list itself — implement and pass a `StorageAdapter`. Its `get`/`set`/`delete` calls *are* the create/update/delete hooks: whatever your implementation does inside them (write to a database, call your API) runs on every template save/update/delete. `get`/`set` may be async — the Templates modal shows a spinner while a load is in flight and an inline error if the adapter throws or rejects — and `onTemplateChange` (see the props table) fires alongside so a host can keep its own index in sync.

```ts
interface StorageAdapter {
  get(key: string): Promise<string | null>;
  set(key: string, value: string): Promise<void>;
  delete(key: string): Promise<void>;
}
```

Two adapters ship with the package: `localStorageAdapter` (the default; browser only, values compressed) and `createMemoryStorage()` (a fresh in-memory store per call). Use the memory one when your server is the source of truth and the builder should not write anything to the browser, or in tests:

```tsx
import { FormBuilder, createMemoryStorage } from "form-page-builder";

<FormBuilder storage={createMemoryStorage()} initialDocument={docFromYourServer} features={{ autosave: false }} />;
```

The adapter is called with three kinds of key, exported so you can route them to your own REST endpoints without hardcoding the strings: `DRAFT_KEY` (the autosaved draft), `INDEX_KEY` (the template list — a JSON `SavedFormMeta[]`), and `formKey(id)` (one saved template). `savedFormId(key)` returns the id for a per-template key, else `null`.

```tsx
import {
  FormBuilder, type StorageAdapter,
  DRAFT_KEY, INDEX_KEY, savedFormId,
} from "form-page-builder";

const apiStorage: StorageAdapter = {
  async get(key) {
    if (key === DRAFT_KEY) return localStorage.getItem(key); // keep the draft local
    if (key === INDEX_KEY) {
      const res = await fetch("/api/form-templates");
      return res.ok ? JSON.stringify(await res.json()) : null;
    }
    const id = savedFormId(key);
    const res = await fetch(`/api/form-templates/${id}`);
    return res.ok ? JSON.stringify(await res.json()) : null;
  },
  async set(key, value) {
    if (key === DRAFT_KEY) return void localStorage.setItem(key, value);
    if (key === INDEX_KEY) return; // index is re-derived from the records on read
    await fetch(`/api/form-templates/${savedFormId(key)}`, { method: "PUT", body: value });
  },
  async delete(key) {
    const id = savedFormId(key);
    if (id) await fetch(`/api/form-templates/${id}`, { method: "DELETE" });
  },
};

<FormBuilder storage={apiStorage} />;
```

This is separate from — and unrelated to — however you choose to handle real end-user form submissions in your own app; this package doesn't send or receive those on its own (see `onSubmit` below if you want Preview mode's Submit button to hand you the entered values).

### Handling submissions: `onSubmit`

**The form has no Submit button until you add one.** A submit action lives on a **Button block**: add one from the palette (next to Paragraph/Image), then in its inspector set **When clicked** to **Submit** and **Submits** to either **This section** or **Whole form**. (A new button defaults to Submit unless `features.submitButtons` is `false`, in which case it defaults to **Open link**.) There's no document-level submit setting anymore; you can place as many buttons as you like (e.g. a per-section "Next" alongside a final "Submit", or a plain "Open link" CTA button that doesn't submit at all). If a form needs no submissions at all, set `features.submitButtons` to `false`.

Clicking a submit-action button validates the fields in its scope and, once they pass, calls `onSubmit` with the entered values — pass this if you want to do something with them (send to your backend, log them, etc.) instead of just seeing the built-in "here's what would be sent" confirmation:

```tsx
import { FormBuilder, type SubmitPayload } from "form-page-builder";

function handleSubmit(payload: SubmitPayload) {
  // payload.buttonId: id of the button field that triggered this — use it to
  //   branch when a form has more than one submit button (e.g. "save draft" vs "submit")
  // payload.scope: "form" | "section", matching that button's own scope setting
  // payload.all: every field's raw value across the whole form, keyed by field id
  // payload.sections: the same values, broken down section by section
  // payload.values: just whatever was submitted (the whole form, or one section if scope is "section")
  console.log(payload);
}

<FormBuilder onSubmit={handleSubmit} />;
```

### Programmatic integration

Copying and pasting the "View JSON" output is fine for development, but a production integration usually wants to load and save forms through its own backend in the background instead. Two props/APIs cover that:

- `initialDocument` seeds the builder with a document (e.g. one your backend just fetched) instead of the autosaved draft.
- A ref exposes `getDocument()`, `loadDocument(doc)`, and `exportJson()` so you can pull the current document out (to save it yourself, on whatever schedule/event you choose) or push a new one in, independent of the `storage` autosave path:

```tsx
import { useEffect, useRef, useState } from "react";
import { FormBuilder, type FormBuilderHandle, type FormDocument } from "form-page-builder";

function BuilderPage() {
  const ref = useRef<FormBuilderHandle>(null);
  const [initialDocument, setInitialDocument] = useState<FormDocument>();

  useEffect(() => {
    fetch("/api/forms/123").then((r) => r.json()).then(setInitialDocument);
  }, []);

  async function saveNow() {
    if (!ref.current) return;
    await fetch("/api/forms/123", { method: "PUT", body: ref.current.exportJson() });
  }

  if (!initialDocument) return null;
  return <FormBuilder ref={ref} initialDocument={initialDocument} />;
}
```

If you only need what the user typed — for a table, an export or a search index — `getValues()` returns a flat `fieldId -> value` object with no layout, theme or labels (the same shape as `SubmitPayload.all`, but it needs no submit button). For a document you already stored, `collectDocumentValues(document)` gives the same result:

```tsx
ref.current.getValues();                 // { name: "Acme", plan: "option_2", tags: ["option_1"] }
collectDocumentValues(storedDocument);   // same shape, from a saved document
```

For a table or CSV you usually want labels and readable values rather than ids and option codes. `getEntries(language?)` / `collectDocumentEntries(document, language)` return an ordered list with that already resolved:

```tsx
ref.current.getEntries("ja");
// [{ id: "plan", label: "保守種別", value: "ビジネス会員" }, { id: "paid", label: "支払時期", value: "月払い" }]
```

#### Storing values only: `applyDocumentValues`

You don't have to store the whole document per record. Keep the layout once (the template: fields, labels, options, theme) and store only `{ fieldId: value }` per record. `applyDocumentValues(template, values)` is the inverse of `collectDocumentValues`: it returns a copy of the template with each value written into the matching field's `defaultValue`, ready for `initialDocument`, `loadDocument()` or `FormViewer`.

```tsx
// save: values only
await save({ templateId, values: ref.current.getValues() });

// load: template layout + the record's values
const filled = applyDocumentValues(template, record.values);
<FormBuilder initialDocument={filled} />
```

What it does and doesn't do:

- **Only `defaultValue` changes.** Theme, labels, options, sections and widths come from the template you pass in. Values carry no styling, so a record always renders with the template's current look.
- **Unknown ids are ignored** (the field was removed from the template). **Fields missing from `values` keep the template's own default** (a field added to the template after the record was saved).
- **Wrong-shaped values are ignored**: a checkbox group needs `string[]`, a toggle or checkbox needs a boolean, anything else a string (numbers are converted).
- **Option values aren't validated against `options`.** A radio value the template no longer offers is kept as stored and shows nothing selected.
- **Content blocks** (paragraph, image, button) are never touched, and the template you pass in is not modified.
- Round trip: `collectDocumentValues(applyDocumentValues(template, v))` returns `v` for every field that exists in the template.

To show what you saved, hand the same stored document to [`FormViewer`](#showing-a-saved-page-formviewer) — the builder's editor and the public page then draw from one set of block styles:

```tsx
// Editor (client)                                  // Public page (server component)
await save(ref.current.getDocument());               <FormViewer document={await load(slug)} language="en" titleDisplay="auto" />
```

### Copy / paste templates

The toolbar's "Copy template" / "Paste template" icons (next to "View JSON", toggle with `features.templateClipboard`) let a user copy the current form from one builder and paste it into another — across pages, tabs, and reloads in the same browser. Copy writes a portable envelope to a localStorage key (`templateClipboardKey`, default `"form-page-builder:clipboard"`); every mounted builder watches that key, so Paste lights up everywhere as soon as something is copied. Paste asks for confirmation, then replaces the working document.

The same portable object is available programmatically — use it to hand a template to your own storage, or to move one between builders without the clipboard:

```tsx
import { FormBuilder, serializeTemplate, parseTemplate, type FormBuilderHandle } from "form-page-builder";

// via the ref handle
const tpl = ref.current.getTemplate();        // { __fpb: "template", v: 1, document }
ref.current.loadTemplate(tpl);                 // accepts the object or its JSON string; returns false if unparseable

// or the standalone helpers (e.g. to persist to your backend)
const json = serializeTemplate(ref.current.getDocument());
const doc = parseTemplate(json);               // also accepts bare "View JSON" output; null if not a document
```

### Smaller stored documents

Drafts and saved templates written through `storage` are compacted automatically: props equal to their default (`hideLabel`, `width`, `verticalAlign`, `labelPosition`, `showIcon`, `required`, the type's default icon, empty placeholders/default values, empty non-`en` translations) are omitted and the document is stamped `compact: 1`. Loading restores them, so older full documents still load unchanged.

`getDocument()` still returns the full document. If you store it yourself, compact it first:

```tsx
import { compactDocument } from "form-page-builder";

await save(JSON.stringify(compactDocument(ref.current.getDocument())));
```

Documents saved in the compact form need this package version (or newer) to be read back correctly, so upgrade every app that reads them together.

## Showing a saved page (`FormViewer`)

`FormViewer` is the read-only counterpart of Preview: no toolbars, no state, just the blocks. Use it for the public page that visitors see, so it can never look different from what the author previewed.

| Block | What the viewer draws |
|---|---|
| Paragraph | The text, with its heading level, size, weight, alignment and colour. Empty paragraphs are skipped. |
| Image | The image (and its link, if any). Skipped when it has no `src`, or the URL is rejected by `sanitizeUrl`. |
| Button, **Open link** with a URL | A link styled as a button (`<a>`). |
| Button, **Open link** with no URL | The button, shown but inert. |
| Button, **Submit** | The button, shown but inert. The viewer has nowhere to send a submission, so it does nothing when clicked. |
| Form inputs (text, select, checkbox, …) | Not drawn. |

A button with no label is never drawn, and neither is a link button whose URL `sanitizeUrl` rejects (e.g. `javascript:`).

```tsx
// app/p/[slug]/page.tsx — a Next.js server component, rendered into the initial HTML
import { FormViewer } from "form-page-builder/viewer";

export default async function Page({ params }) {
  const page = await loadPage((await params).slug); // the object you got from getDocument(), compacted or not
  return <FormViewer document={page.document} language="en" maxWidth={768} titleDisplay="auto" />;
}
```

Import from `form-page-builder/viewer` in server components: that bundle has no `"use client"`, hooks, icons or editor code. `FormViewer` is also exported from the main entry for client components.

| Prop | Default | |
|---|---|---|
| `document` | | The document to draw. `null` or empty draws an empty root. |
| `language` | `"en"` | Falls back to `en`, then to any translation that has text. |
| `theme` | `DEFAULT_THEME` | Partial theme. The document's own `themeOverrides` win over it. Values may be `var(--x)` references, which is how a host maps its own light/dark colours. |
| `maxWidth` | `theme.layout.maxWidth` | Number (px) or any CSS length. |
| `titleDisplay` | `"none"` | `"visible"` draws the title as an h1; `"auto"` adds a visually hidden h1 only when the document has no h1 block. |
| `sectionTitles` | `true` | Draw section titles as h2. |
| `headingOffset` | `0` | Pushes every heading down this many levels (`1`: h1 becomes h2, h2 becomes h3; capped at h6). Use it when the host page already has its own h1, so the page keeps exactly one. |
| `sanitizeUrl` | `defaultSanitizeUrl` | `(url, "link" \| "image") => string \| null`; return `null` to drop the URL. |
| `linkRel` | `"noopener noreferrer"` | `rel` for links that open a new tab (add `nofollow`/`ugc` for user content). |
| `eagerImages` | `1` | How many leading images skip lazy loading (the likely LCP image). |
| `as`, `className`, `style` | `div` | Wrapper element and root styling. `style` can override padding/background. |

Columns (1/3, 1/2, 2/3, full) collapse by the width of the container via CSS container queries, so it behaves in a narrow sidebar as well as on a phone.

## The ref handle: `FormBuilderHandle`

Pass a `ref` to `<FormBuilder />` to read or replace its content from your own code, without a submit button.

```tsx
const ref = useRef<FormBuilderHandle>(null);
<FormBuilder ref={ref} />;
```

| Method | Returns | Use it to |
|---|---|---|
| `getDocument()` | `FormDocument` | Save the whole page or form: layout, theme, labels, options **and** the typed values (in each field's `defaultValue`). |
| `exportJson()` | `string` | Same as `JSON.stringify(getDocument())`. |
| `loadDocument(doc)` | `void` | Replace the working document, for example one fetched from your server. Older document shapes are migrated. |
| `getValues()` | `Record<string, unknown>` | Only what was typed: `{ fieldId: rawValue }`. No layout, theme or labels. Checkbox groups give `string[]`, toggles and checkboxes give `boolean`, everything else a string. |
| `getEntries(language?)` | `{ id, label, value }[]` | A readable, ordered list for tables and CSV: the field's label, and the value as display text (option labels instead of option codes, Yes/No for booleans, `""` when empty). `language` defaults to the builder's current one. |
| `getTemplate()` | `FormTemplate` | The portable `{ __fpb: "template", v, document }` envelope used by copy/paste. |
| `loadTemplate(input)` | `boolean` | Load a `FormTemplate`, its JSON, or bare document JSON. `false` if it can't be parsed. |
| `markSaved()` | `void` | Tell the builder the current document is saved, so `onChange` reports `dirty: false`. |

`getDocument()` is for **layouts**; `getValues()` and `getEntries()` are for **data**. A rule of thumb: if you would store it once per template, use `getDocument()`; if you would store it once per customer, order or submission, use `getValues()`.

## API reference: everything exported

Everything below is importable from `"form-page-builder"` unless a different path is shown.

**Components**

| Export | What it is |
|---|---|
| `FormBuilder` (also the default export) | The editor and preview widget. Props: see [Props](#props) and [Features](#features-features). |
| `FormViewer` | Read-only renderer for a saved document. Also importable from `"form-page-builder/viewer"`, a server-safe entry with no editor code and no `"use client"`. |

**Reading and writing values** (all pure functions; none modify their input)

| Export | Signature | What it does |
|---|---|---|
| `collectDocumentValues` | `(document) => Record<string, unknown>` | `{ fieldId: rawValue }` across all sections. The stored form of a record. |
| `collectDocumentEntries` | `(document, language?, strings?) => { id, label, value }[]` | Ordered, display-ready rows for tables and CSV. `strings` overrides the Yes/No wording. |
| `applyDocumentValues` | `(document, values) => FormDocument` | Fills a template with a `{ fieldId: value }` object. The inverse of `collectDocumentValues`. |
| `localizedText` | `(value, language) => string` | Reads a `LocalizedString` the way the builder does: the language, then `en`, then any text. |

**Documents and templates**

| Export | What it is |
|---|---|
| `serializeTemplate(doc)` / `parseTemplate(json)` | Wrap a document into the portable template JSON, and read it back. `parseTemplate` also accepts bare "View JSON" output and returns `null` for anything else. |
| `compactDocument(doc)` | A smaller copy of a document with default-valued props removed. Loading it again (through `initialDocument` or `loadDocument`) restores the same form. |
| `DOCUMENT_VERSION` | The current document format number. Older documents are migrated on load. |
| `DEFAULT_THEME`, `DARK_THEME` | The built-in themes. Pass your own colors with the `theme` prop. |
| `defaultSanitizeUrl` | The link filter the viewer uses; reuse it for your own links. |

**Storage**

| Export | What it is |
|---|---|
| `localStorageAdapter` | The default `StorageAdapter` (browser only). |
| `createMemoryStorage()` | A fresh in-memory `StorageAdapter`. |
| `DRAFT_KEY`, `INDEX_KEY`, `CLIPBOARD_KEY`, `formKey(id)`, `savedFormId(key)` | The keys an adapter receives, so a custom adapter doesn't hardcode strings. |

**Types:** `FormBuilderProps`, `FormBuilderFeatures`, `FormBuilderHandle`, `FormDocument`, `Section`, `FormField` (and one type per field: `InputField`, `TextareaField`, `SelectField`, `RadioField`, `CheckboxGroupField`, `CheckboxField`, `ToggleField`, `ParagraphField`, `ImageField`), `Option`, `LocalizedString`, `ValueEntry`, `SubmitPayload`, `StorageAdapter`, `SavedFormMeta`, `FormTemplate`, `TemplateChange`, `Theme`, `ThemeOverrides`, `ThemeLayout`, `LanguageOption`, `StringsShape`, `ChromeShape`, `ImageUploadContext`, `FormViewerProps`, `ViewerDocument`.

**Shape of a document** (what `getDocument()` returns and `initialDocument` accepts):

```ts
{
  version: 5,
  title: { en: "Maintenance info", ja: "保守情報" },
  theme: DEFAULT_THEME, themeOverrides: {},
  sections: [{
    id: "s1", title: { en: "" }, background: "", collapsed: false,
    fields: [
      { id: "plan", type: "select", label: { en: "Plan", ja: "保守種別" },
        options: [{ label: { en: "Business", ja: "ビジネス会員" }, value: "business" }],
        defaultValue: "business", required: false, /* width, labelPosition, … */ },
    ],
  }],
}
```

- `fields[].id` is the **key** everything else uses (`getValues`, `applyDocumentValues`, `getEntries`). It stays the same when a label is renamed, so store values by id, never by label.
- A field's typed value is its `defaultValue`. That is why a saved document carries the values, and why `applyDocumentValues` only has to set `defaultValue`.
- Content blocks (`paragraph`, `image`, `button`) hold no value and are skipped by every values function.

## Recipes

### Recipe 1: a landing page or content page

Build with `<FormBuilder />`, store `getDocument()`, draw it with `<FormViewer />`.

```tsx
// Editor (client)
<FormBuilder ref={ref} initialDocument={saved}
  features={{ fieldTypes: false, contentBlocks: ["paragraph", "image", "button"], submitButtons: false, templates: false, autosave: false }}
  storage={createMemoryStorage()} />
await save(ref.current!.getDocument()); ref.current!.markSaved();

// Public page (server component)
import { FormViewer } from "form-page-builder/viewer";
<FormViewer document={await load(slug)} language="en" titleDisplay="auto" />
```

Live: [Page builder + viewer](https://mainsolutioncoltd.github.io/form-page-builder/#page-builder-viewer).

### Recipe 2: one template, many records (values only)

You want each customer, order or ticket to fill in the same form, and you want to store only what they typed. Store the **layout once** (the template) and **values per record**.

```tsx
// Admin side: the template is a document. Save it once.
await saveTemplate(templateId, ref.current!.getDocument());

// Record side: lock the layout, let the user fill it in, save only the values.
const filled = applyDocumentValues(template, record?.values ?? {});
<FormBuilder
  ref={ref}
  initialDocument={filled}
  initialMode="preview"
  storage={createMemoryStorage()}
  features={{ previewMode: false, templates: false, newForm: false, autosave: false, naming: false,
              contentBlocks: false, fieldTypes: false, sections: false, dragReorder: false }}
/>;
await saveRecord({ templateId, clientId, values: ref.current!.getValues() });
ref.current!.markSaved();
```

Why this design:

- **A template change reaches every record.** Rename a label, add an option or restyle the form, and all records show it on next load, because layout is not copied into each record.
- **Small, queryable records.** `{ "plan": "business", "amount": "3500" }` can be indexed, filtered and joined by your backend. A whole document cannot.
- **Safe when the template drifts.** Values for a field removed from the template are ignored, and a field added later keeps the template's default. See [the rules](#storing-values-only-applydocumentvalues).

Live: [One template, many records](https://mainsolutioncoltd.github.io/form-page-builder/#values-per-record).

### Recipe 3: a table and CSV across all records

`collectDocumentEntries` gives labels for the header and display text for the cells. Build the header from the **template** and the cells from each record, so every row has the same columns.

```tsx
const header = collectDocumentEntries(template, "ja").map((e) => e.label);     // ["保守種別", "支払時期", …]
const rows = records.map((r) =>
  collectDocumentEntries(applyDocumentValues(template, r.values), "ja").map((e) => e.value)); // ["ビジネス会員", "月払い", …]
```

- **Option codes become labels** (`"business"` → `ビジネス会員`), so the table and the CSV are readable.
- **Checkbox groups** join with `", "`, which is a comma: quote CSV cells (a `"` around any cell containing `,` `"` or a newline).
- **Spreadsheet formulas.** A cell that starts with `=`, `+`, `-` or `@` runs as a formula when opened in Excel. If the values come from users, prefix such cells with `'` before writing the CSV.
- **Excel and Japanese.** Start the CSV with a byte-order mark (`"\ufeff"`) so Excel reads UTF-8.
- **Across all customers**, your backend has to return every record (paged). A browser only has the records it loaded.

### Recipe 4: company templates with roles

Several screens share one template library: one screen curates, the rest only pick.

```tsx
// Settings screen: curate, up to 5, no deleting without the right permission
<FormBuilder features={{ templates: { manage: true, delete: canDelete, max: 5 } }} storage={companyStorage} />

// Everywhere else: pick one and edit a copy
<FormBuilder features={{ templates: { manage: false } }} storage={companyStorage} />
```

`manage: false` hides Save and Delete and turns "Open" into "Apply". `delete: false` keeps Save and overwrite but hides only the delete button. Hiding buttons is not security: enforce permissions in your backend as well. Live: [Template roles](https://mainsolutioncoltd.github.io/form-page-builder/#template-roles).

### Recipe 5: warn before unsaved edits are lost

```tsx
const [dirty, setDirty] = useState(false);
<FormBuilder ref={ref} onChange={({ dirty }) => setDirty(dirty)} />;

async function save() {
  await api.save(ref.current!.getDocument());
  ref.current!.markSaved();      // dirty goes false
}
useEffect(() => {                // leaving the page
  if (!dirty) return;
  const warn = (e: BeforeUnloadEvent) => { e.preventDefault(); e.returnValue = ""; };
  window.addEventListener("beforeunload", warn);
  return () => window.removeEventListener("beforeunload", warn);
}, [dirty]);
```

`onChange` is not fired for the initial load. After `loadTemplate()` the baseline is the document before the load, so `dirty` may read `true` until the next `markSaved()`.

### Recipe 6: moving old records to values-only

If you already store whole documents per record, convert them without a big-bang migration: read both shapes, write the new one.

```ts
const doc = record.values
  ? applyDocumentValues(template, record.values)   // new record
  : parseTemplate(record.data) ?? template;         // old record: it carries its own layout

// Optional one-time backfill
const values = collectDocumentValues(parseTemplate(record.data)!);
```

Prefer `values` when a record has both. Old records keep their own layout until they are saved again; after that they follow the template.

### Recipe 7: a form that is only filled in (no designing)

Lock the structure with `initialDocument` and the allowlists, open in Preview, and read the answers either from a **Submit button** (`onSubmit`) or from your own Save button (`getValues()`). See [Handling submissions](#handling-submissions-onsubmit) and the [Locked-structure demo](https://mainsolutioncoltd.github.io/form-page-builder/#locked-structure).

## Gotchas

- **The package never sends or stores your data.** `onSubmit`, `getValues()` and `getDocument()` hand it to you; saving is your code.
- **`getValues()` is keyed by field id, not label.** Labels are for display only and can be edited; ids are stable.
- **Option fields store the option's `value`, not its label.** Use `getEntries()` (or `collectDocumentEntries`) when you want the label.
- **A document's `defaultValue` is both the default and the typed value.** A filled document and a template are the same shape; only the values differ.
- **Remount to switch records.** Give the builder a `key` (for example the record id) when `initialDocument` changes, or call `loadDocument()`. `initialDocument` is read on mount.
- **Layout language.** A label written in only one language still shows in the other (it falls back to `en`, then to any text), so single-language forms never show blank labels.
- **Hidden does not mean secure.** `features` toggles UI, not permissions.

## Using in a plain HTML page (no bundler)

There's intentionally no UMD/IIFE global-script build (see below), but you don't need a bundler to use this package — a browser-native ES module setup works too, via an [import map](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/script/type/importmap) and a CDN like [esm.sh](https://esm.sh/):

```html
<!DOCTYPE html>
<html>
  <head>
    <script type="importmap">
      {
        "imports": {
          "react": "https://esm.sh/react@18",
          "react-dom/client": "https://esm.sh/react-dom@18/client",
          "form-page-builder": "https://esm.sh/form-page-builder?external=react,react-dom"
        }
      }
    </script>
  </head>
  <body>
    <div id="root"></div>
    <script type="module">
      import React from "react";
      import { createRoot } from "react-dom/client";
      import { FormBuilder } from "form-page-builder";

      createRoot(document.getElementById("root")).render(
        React.createElement(FormBuilder, {})
      );
    </script>
  </body>
</html>
```

The `?external=react,react-dom` query on the `form-page-builder` import tells esm.sh to reuse the same `react`/`react-dom` module the page already imports, instead of bundling its own copy — so there's no duplicate-React problem, and no build step (Vite/Webpack/etc.) required. Since there's no JSX here, components are created with `React.createElement(...)` instead of `<FormBuilder />`; everything else (props, `storage` adapter, etc.) works the same as in the React/Next.js example above.

## Local development

```bash
npm install
npm run dev        # Vite dev harness at http://localhost:5173, imports FormBuilder from src/
npm run typecheck
npm run test        # vitest run -- see tests/
npm run build       # tsup -> dist/ (ESM + CJS + .d.ts), the published package
npm run build:demo  # vite build -> pages-dist/, the GitHub Pages demo site
```

Tests use [Vitest](https://vitest.dev) + [Testing Library](https://testing-library.com/react) against jsdom, covering rendering, the `features` prop's gating of each UI surface, the `FormBuilderHandle` ref API, autosave/`initialDocument`, and the Preview-mode validation + `onSubmit` flow. `npm run test:watch` re-runs on change.

## Releasing

Versioning and the changelog are managed by [Changesets](https://github.com/changesets/changesets); publishing to npm is a separate, deliberate step.

1. On your PR, describe the change for consumers: `npx changeset` (pick patch/minor/major, write a summary, commit the generated file in `.changeset/`).
2. Once merged to `main`, a bot opens/updates a **"Version Packages"** PR that bumps `package.json` and writes `CHANGELOG.md` from the accumulated changesets ([.github/workflows/version.yml](.github/workflows/version.yml)).
3. Merge that PR when you're ready to ship.
4. Cut a [GitHub Release](https://github.com/MainSolutionCoLtd/form-page-builder/releases/new) tagged `vX.Y.Z` matching the new version — this triggers [.github/workflows/release.yml](.github/workflows/release.yml), which builds and runs `npm publish --provenance` via npm's Trusted Publishing (OIDC), so no `NPM_TOKEN` secret is needed.

Pushes to `main` also rebuild and redeploy the [live demo](https://mainsolutioncoltd.github.io/form-page-builder/) via [.github/workflows/pages.yml](.github/workflows/pages.yml).

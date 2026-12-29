import type { FieldType } from "./constants/fieldTypes";
import type { IconKey } from "./constants/icons";
import type { ChromeShape } from "./i18n/chrome";
import type { StringsShape } from "./i18n/strings";
import type { LanguageOption } from "./i18n/languages";

export type { FieldType, IconKey, ChromeShape, StringsShape, LanguageOption };

export type ContentBlockType = "paragraph" | "image" | "button";
export type InputFieldType = "input" | "textarea" | "select" | "radio" | "checkboxGroup" | "checkbox" | "toggle";

// --- i18n / bilingual content ---
export interface LocalizedString {
  en: string;
  [lang: string]: string | undefined;
}

export interface Option {
  label: LocalizedString;
  value: string;
}

// --- field union ---
export type WidthOption = "1/3" | "1/2" | "2/3" | "1/1";
export type VerticalAlign = "top" | "middle" | "bottom";
export type LabelPosition = "top" | "inline";

interface BaseField {
  id: string;
  type: FieldType;
  label: LocalizedString;
  hideLabel: boolean;
  width: WidthOption;
  verticalAlign: VerticalAlign;
  labelPosition: LabelPosition;
  showIcon: boolean;
  displayIcon: IconKey;
  required?: boolean;
}

export interface InputField extends BaseField {
  type: "input";
  inputType: "text" | "email" | "phone" | "number" | "password" | "date" | "time";
  placeholder: LocalizedString;
  maxLength?: number | null;
  min?: number | null;
  max?: number | null;
  defaultValue: string;
  required: boolean;
}
export interface TextareaField extends BaseField {
  type: "textarea";
  placeholder: LocalizedString;
  maxLength?: number | null;
  defaultValue: string;
  required: boolean;
}
export interface SelectField extends BaseField {
  type: "select";
  options: Option[];
  defaultValue: string;
  required: boolean;
}
export interface RadioField extends BaseField {
  type: "radio";
  options: Option[];
  defaultValue: string;
  required: boolean;
}
export interface CheckboxGroupField extends BaseField {
  type: "checkboxGroup";
  options: Option[];
  defaultValue: string[];
  required: boolean;
}
export interface CheckboxField extends BaseField {
  type: "checkbox";
  defaultValue: boolean;
  required: boolean;
}
export interface ToggleField extends BaseField {
  type: "toggle";
  defaultValue: boolean;
  required: boolean;
}
export interface ParagraphField extends BaseField {
  type: "paragraph";
  content: LocalizedString;
  tag: "h1" | "h2" | "h3" | "p" | "caption";
  fontSize: "sm" | "md" | "lg" | "xl";
  fontWeight: "normal" | "bold";
  fontStyle: "normal" | "italic";
  textAlign: "left" | "center" | "right";
  color: string;
}
export interface ImageField extends BaseField {
  type: "image";
  src: string;
  alt: LocalizedString;
  link: string;
  /** `auto` keeps the picture's own proportions (no cropping); the others crop to fill. */
  shape: "square" | "circle" | "banner" | "auto";
}
export interface ButtonField extends BaseField {
  type: "button";
  action: "link" | "submit";
  buttonStyle: SubmitStyle;
  /** Used when `action === "link"`. */
  href: string;
  target: "_self" | "_blank";
  /** Used when `action === "submit"`. */
  submitScope: "section" | "form";
}

export type FormField =
  | InputField | TextareaField | SelectField | RadioField | CheckboxGroupField
  | CheckboxField | ToggleField | ParagraphField | ImageField | ButtonField;

/**
 * Flat, fully-optional patch type for updateField/updateOption call sites.
 * A strict `Partial<FormField>` doesn't typecheck for cross-type shallow
 * merges (e.g. `defaultValue: string` vs `boolean` collapses to `never`),
 * so mutation call sites use this instead of the discriminated union.
 */
export interface FieldPatch {
  label?: LocalizedString;
  hideLabel?: boolean;
  width?: WidthOption;
  verticalAlign?: VerticalAlign;
  labelPosition?: LabelPosition;
  showIcon?: boolean;
  displayIcon?: IconKey;
  required?: boolean;
  inputType?: InputField["inputType"];
  placeholder?: LocalizedString;
  maxLength?: number | null;
  min?: number | null;
  max?: number | null;
  options?: Option[];
  defaultValue?: string | boolean | string[];
  content?: LocalizedString;
  tag?: ParagraphField["tag"];
  fontSize?: ParagraphField["fontSize"];
  fontWeight?: ParagraphField["fontWeight"];
  fontStyle?: ParagraphField["fontStyle"];
  textAlign?: ParagraphField["textAlign"];
  color?: string;
  src?: string;
  alt?: LocalizedString;
  link?: string;
  shape?: ImageField["shape"];
  action?: ButtonField["action"];
  buttonStyle?: SubmitStyle;
  href?: string;
  target?: ButtonField["target"];
  submitScope?: ButtonField["submitScope"];
}

// --- section / document ---
export interface SubmitStyle {
  color: string;
  size: "sm" | "md" | "lg";
}
export interface Section {
  id: string;
  title: LocalizedString;
  background: string;
  collapsed: boolean;
  fields: FormField[];
}

export interface DocumentFields {
  title: LocalizedString;
  themeOverrides: ThemeOverrides;
  sections: Section[];
}
/** Shape used only for the "View JSON" export (stamped with a version). */
export interface FormDocument extends DocumentFields {
  version: 5;
  /** Fully resolved theme (DEFAULT_THEME merged with `themeOverrides`) — lets a host re-render this document's styling without needing its own copy of the defaults. */
  theme: Theme;
}
/** Shape persisted as the autosaved draft. */
export interface DraftRecord extends DocumentFields {
  currentFormId: string | null;
}
/** Shape persisted per saved form in the library. */
export interface SavedFormRecord extends DocumentFields {
  id: string;
  updatedAt: number;
}
export interface SavedFormMeta {
  id: string;
  title: string;
  updatedAt: number;
}

// --- theme ---
export interface ThemeLayout {
  maxWidth: number;
  /** Square and circle images never grow wider than this many px. Default 480. */
  imageMaxWidth?: number;
  pagePadding: number;
  canvasPadding: number;
  sectionGap: number;
  fieldGap: number;
  toolbarPadding: number;
  panelPadding: number;
  ticketPadding: number;
}
export interface Theme {
  primary: string;
  primarySoft: string;
  danger: string;
  dangerSoft: string;
  ink: string;
  muted: string;
  border: string;
  surface: string;
  canvas: string;
  pageBackground: string;
  layout: ThemeLayout;
}
export type ThemeOverrides = Partial<Omit<Theme, "layout">> & { layout?: Partial<ThemeLayout> };

// --- storage adapter (pluggable persistence) ---
/** Persistence backend for the builder's draft and Templates. Keys are `DRAFT_KEY`, `INDEX_KEY` and `formKey(id)`; values are JSON strings. All three calls may be async or reject (the UI shows an error). */
export interface StorageAdapter {
  /** The stored string for `key`, or `null` when there is none. */
  get(key: string): Promise<string | null>;
  /** Create or overwrite `key`. */
  set(key: string, value: string): Promise<void>;
  /** Remove `key`; removing a missing key is fine. */
  delete(key: string): Promise<void>;
}

// --- runtime submission (Preview mode "Submit") ---
export interface SubmitPayload {
  /** id of the button field that triggered this submission. */
  buttonId: string;
  /** Whether the triggering button's scope was the whole form or just its own section. */
  scope: "form" | "section";
  /** Set when `scope === "section"`. */
  sectionId?: string;
  /** fieldId -> raw value, scoped to whatever was just submitted (the whole form for "combined", one section for "section"). */
  values: Record<string, unknown>;
  /** Section-wise breakdown of the *entire* form, regardless of scope. */
  sections: { sectionId: string; values: Record<string, unknown> }[];
  /** Flattened fieldId -> raw value across every section, for convenience. */
  all: Record<string, unknown>;
}

// --- imperative ref handle (programmatic integration) ---
export interface ValueEntry {
  id: string;
  label: string;
  /** Display text: option labels instead of option values, Yes/No for booleans, "" when empty. */
  value: string;
}

export interface FormBuilderHandle {
  /** The current document, fully resolved (same shape as the "View JSON" export). */
  getDocument(): FormDocument;
  /** Replaces the current document — e.g. a form fetched from your own backend. Routes through the same migration path as opening a saved template, so older/looser JSON shapes are tolerated. */
  loadDocument(doc: FormDocument): void;
  /** Treat the current document as saved: it becomes the baseline `onChange` compares against, and `dirty` goes false. */
  markSaved(): void;
  /** Flat `fieldId -> raw value` for every fillable field (same shape as `SubmitPayload.all`) — no layout, theme or labels. Works in Build and Preview, without a submit button. */
  getValues(): Record<string, unknown>;
  /** Ordered `{ id, label, value }` per fillable field with display text (option labels, Yes/No, "" when empty) — for tables and CSV. `language` defaults to the builder's current one. */
  getEntries(language?: string): ValueEntry[];
  /** Convenience for `JSON.stringify(getDocument())`. */
  exportJson(): string;
  /** The current document as a portable `FormTemplate` — pass to another builder's `loadTemplate()` or persist it. */
  getTemplate(): FormTemplate;
  /** Loads a `FormTemplate` (or its JSON, or bare document JSON); `false` if it can't be parsed. */
  loadTemplate(input: FormTemplate | string): boolean;
}

// --- portable template ---
/** Self-describing `FormDocument` wrapper; the `__fpb` tag marks it as ours. See `serializeTemplate` / `parseTemplate`. */
export interface FormTemplate {
  __fpb: "template";
  v: number;
  document: FormDocument;
}

// --- template events ---
export interface TemplateChange {
  /** Affected template's id; `null` when the active template was just deleted. */
  id: string | null;
  title: string;
  /** `new` = created, `saved` = overwritten, `applied` = loaded as the working doc, `deleted`. */
  source: "new" | "saved" | "applied" | "deleted";
}

// --- features (independently-toggleable UI surfaces, kept separate from theme/style props) ---
export interface FormBuilderFeatures {
  /** Editable form title input in the Toolbar. Default true. */
  naming?: boolean;
  /** Render the form title as a heading above the fields in Preview. Default false — the host usually shows the form name in its own chrome. */
  formTitle?: boolean;
  /**
   * Templates library. `true` (default) = full CRUD + toolbar "Save"; `false` = hidden.
   * `{ manage: false }` = pick-and-apply only (no save/overwrite/delete). `{ delete: false }` keeps save/overwrite but removes the delete button. `{ max }` caps the count (default 5).
   */
  templates?: boolean | { manage?: boolean; delete?: boolean; max?: number };
  /** "Copy template" / "Paste template" icons by "View JSON"; paste enables once another instance copies. Default true. */
  templateClipboard?: boolean;
  /** "New Form" reset button. Default true. */
  newForm?: boolean;
  /** Autosave the draft to `storage`. The initial draft load always happens; this only gates the write path. Default true. */
  autosave?: boolean;
  /** "View JSON" button + modal. Default true. */
  jsonView?: boolean;
  /** Build/Preview mode tabs. When false, the builder stays in Build mode and the tabs are hidden. Default true. */
  previewMode?: boolean;
  /** Language switcher in the Toolbar. Default true, or false when the host passes `language` (the host then owns the language; set this to true to show the switcher anyway). */
  languageSwitcher?: boolean;
  /** Global "Design" tab (colors/spacing) in the sidebar. Replaces the old `themeEditable` prop. Default false. */
  design?: boolean;
  /** Per-field styling controls: paragraph heading/font/color, button color. Independent of `design`. Default true. */
  blockStyling?: boolean;
  /** Which content blocks (paragraph/image/button) can be added from the palette. `true` = all, `false` = none, or an allowlist array. Default true. */
  contentBlocks?: boolean | ContentBlockType[];
  /** Which form field types can be added from the palette. `true` = all, `false` = none, or an allowlist array. Default true. */
  fieldTypes?: boolean | InputFieldType[];
  /** Add/duplicate/move/delete section controls + the "Add section" button. Default true. */
  sections?: boolean;
  /** Per-section background-color picker. Independent of `sections`; unset → follows `sections`, else true. */
  sectionBackground?: boolean;
  /** Drag-to-reorder fields within a section. Default true. */
  dragReorder?: boolean;
  /** Laptop/Tablet/Mobile width switcher above the Preview canvas. Default true. */
  deviceToggle?: boolean;
  /** Caps the number of input-type fields (not content blocks) addable across the whole document. Default undefined (unlimited). */
  maxFields?: number;
  /** Caps the number of image blocks across the whole document. Default undefined (unlimited). */
  maxImages?: number;
  /** Offer "Submit" as a button action. When false, buttons are link-only: new buttons default to link and the action picker is hidden. Default true. */
  submitButtons?: boolean;
}

// --- props ---
export interface FormBuilderProps {
  /** Colors and spacing, on top of `DEFAULT_THEME`. `layout` may set just the keys you want (e.g. `{ layout: { imageMaxWidth: 640 } }`). */
  theme?: ThemeOverrides;
  /** Language the builder shows. The builder follows this whenever it changes, and hides its own switcher (override with `features.languageSwitcher: true`). Omit it to let the builder keep its own language and switcher. */
  language?: string;
  /** Fires when the user picks a language with the builder's own switcher (not when the `language` prop changes). */
  onLanguageChange?: (code: string) => void;
  /** Languages the builder offers, `{ code, label }[]` (default EN/JA). Add a code here, then supply its text through `strings` and `chrome`; anything untranslated falls back to English. */
  languages?: LanguageOption[];
  /** Text end users see in Preview (validation messages, Yes/No, the submitted summary), keyed by language code. Partial is fine: missing keys keep the built-in text. */
  strings?: Record<string, Partial<StringsShape>>;
  /** The builder's own UI text (buttons, inspector labels, template dialogs), keyed by language code. Partial is fine: missing keys keep the built-in text. */
  chrome?: Record<string, Partial<ChromeShape>>;
  /** Independently toggle UI surfaces on/off — full-featured by default. See `FormBuilderFeatures`. */
  features?: FormBuilderFeatures;
  /** Where the builder keeps its draft and Templates library. Default: `localStorageAdapter` (browser only). Use `createMemoryStorage()` when your server is the source of truth, or write your own adapter to save through your API. */
  storage?: StorageAdapter;
  /** Called when a Submit-action Button block in Preview is clicked and validation passes. The package never sends or stores the values itself; for values without a button, use `getValues()` on the ref. */
  onSubmit?: (payload: SubmitPayload) => void;
  /** Seeds the builder with this document on mount instead of the autosaved draft — e.g. a template fetched from your own backend. */
  initialDocument?: FormDocument;
  /** Which mode the widget mounts into. Default "build". Pair with `features.previewMode: false` to lock a consumer to just one mode with no tabs. */
  initialMode?: "build" | "preview";
  /** Fires on mount and on every Build/Preview toggle — lets a host mirror the current mode without its own tab UI. */
  onModeChange?: (mode: "build" | "preview") => void;
  /** Fires on template create/overwrite/apply/delete — for syncing a host's own state/backend. */
  onTemplateChange?: (change: TemplateChange) => void;
  /** localStorage key behind copy/paste (default `"form-page-builder:clipboard"`); instances sharing it can paste to each other. */
  templateClipboardKey?: string;
  /**
   * Adds an Upload button beside an image block's URL box. Receives the picked file (open your own crop/compress UI here if you want one)
   * and resolves to the hosted URL, which becomes the block's `src`. Rejecting leaves the block unchanged and shows an error; reject with an `AbortError` to cancel silently (e.g. the user closed your crop dialog). Omit it to keep the URL-only input.
   */
  onImageUpload?: (file: File, ctx: ImageUploadContext) => Promise<string>;
  /**
   * Fires when the working document starts or stops differing from the loaded one (edits, template apply, paste): `dirty` is true after
   * the first change and false again if the user edits back to it or the host calls `markSaved()` on the ref. Use it to warn about
   * unsaved changes or enable a Save button; read the content with `getDocument()`.
   */
  onChange?: (info: { dirty: boolean }) => void;
}

export interface ImageUploadContext {
  fieldId: string;
  shape: NonNullable<ImageField["shape"]>;
}

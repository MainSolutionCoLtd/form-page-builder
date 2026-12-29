import { StrictMode, useRef, useState, type ReactNode } from "react";
import { createRoot } from "react-dom/client";
import FormBuilder from "../src/FormBuilder";
import { FormViewer, type ViewerDocument } from "../src/viewer";
import { DEFAULT_THEME } from "../src/theme/defaultTheme";
import { DARK_THEME } from "../src/theme/darkTheme";
import { ValuesPerRecordDemo } from "./valuesDemo";
import type { FormBuilderHandle, FormDocument, StorageAdapter, SubmitPayload, Theme } from "../src/types";

type UiLang = "en" | "ja";

/**
 * Each example below gets its own draft/template storage namespace so the
 * instances on this one page don't stomp each other's autosaved drafts —
 * a real embed (one `<FormBuilder />` per page) wouldn't need this.
 */
function namespacedStorage(namespace: string): StorageAdapter {
  const scopedKey = (key: string) => `form-page-builder:demo:${namespace}:${key}`;
  return {
    async get(key) {
      return window.localStorage.getItem(scopedKey(key));
    },
    async set(key, value) {
      window.localStorage.setItem(scopedKey(key), value);
    },
    async delete(key) {
      window.localStorage.removeItem(scopedKey(key));
    },
  };
}

const brandTheme: Partial<Theme> = {
  primary: "#7c3aed",
  primarySoft: "#ede9fe",
  ink: "#1e1b2e",
  surface: "#ffffff",
  canvas: "#faf5ff",
  pageBackground: "#f5f3ff",
};

/**
 * A backend-provided document seeding a "restyle only" configurator — see
 * the "Locked-structure form" example below. Hand-built to the public
 * `FormDocument` shape, the same way a consumer's own API response would be.
 */
const jobApplicationDocument: FormDocument = {
  version: 5,
  title: { en: "Job Application" },
  themeOverrides: {},
  theme: DEFAULT_THEME,
  sections: [
    {
      id: "s1",
      title: { en: "Applicant details" },
      background: "",
      collapsed: false,
      fields: [
        {
          id: "f1", type: "paragraph", label: { en: "" }, hideLabel: true,
          width: "1/1", verticalAlign: "top", labelPosition: "top", showIcon: false, displayIcon: "Type",
          content: { en: "Tell us a bit about yourself and the role you're applying for." },
          tag: "p", fontSize: "md", fontWeight: "normal", fontStyle: "normal", textAlign: "left", color: "",
        },
        {
          id: "f2", type: "input", label: { en: "Full name" }, hideLabel: false,
          width: "1/1", verticalAlign: "top", labelPosition: "top", showIcon: true, displayIcon: "User",
          inputType: "text", placeholder: { en: "" }, defaultValue: "", required: true,
        },
        {
          id: "f3", type: "input", label: { en: "Email" }, hideLabel: false,
          width: "1/2", verticalAlign: "top", labelPosition: "top", showIcon: true, displayIcon: "Mail",
          inputType: "email", placeholder: { en: "" }, defaultValue: "", required: true,
        },
        {
          id: "f4", type: "select", label: { en: "Position" }, hideLabel: false,
          width: "1/2", verticalAlign: "top", labelPosition: "top", showIcon: true, displayIcon: "Briefcase",
          options: [
            { label: { en: "Engineering" }, value: "engineering" },
            { label: { en: "Design" }, value: "design" },
            { label: { en: "Support" }, value: "support" },
          ],
          defaultValue: "engineering", required: true,
        },
        {
          id: "f5", type: "button", label: { en: "Submit application" }, hideLabel: false,
          width: "1/1", verticalAlign: "top", labelPosition: "top", showIcon: false, displayIcon: "Type",
          action: "submit", buttonStyle: { color: "", size: "md" }, href: "", target: "_self", submitScope: "form",
        },
      ],
    },
  ],
};

/** A blank starting document for the "pick-and-apply" instance, so it doesn't surface the other instance's autosaved draft. */
const blankStarterDocument: FormDocument = {
  version: 5,
  title: { en: "New form" },
  themeOverrides: {},
  theme: DEFAULT_THEME,
  sections: [{ id: "s1", title: { en: "" }, background: "", collapsed: false, fields: [] }],
};

const block = (id: string, type: string, extra: Record<string, unknown>) => ({
  id, type, label: { en: "" }, hideLabel: true, width: "1/1", verticalAlign: "top", labelPosition: "top", showIcon: false, displayIcon: "Type", ...extra,
});

/** A saved landing page, as a host would load it from its own API — drawn by <FormViewer /> in the "Read-only viewer" example. */
const landingPageDocument: ViewerDocument = {
  title: { en: "Kana's Studio", ja: "カナのスタジオ" },
  sections: [
    {
      id: "hero",
      fields: [
        block("banner", "image", { src: "https://picsum.photos/id/1015/1600/500", alt: { en: "Studio banner", ja: "スタジオのバナー" }, link: "", shape: "banner" }) as never,
        block("h", "paragraph", { content: { en: "Hello, I'm Kana", ja: "はじめまして、カナです" }, tag: "h1", fontSize: "xl", fontWeight: "bold", fontStyle: "normal", textAlign: "center", color: "" }) as never,
        block("p", "paragraph", { content: { en: "I design calm, useful websites for small businesses.", ja: "小さな会社のための、わかりやすいウェブサイトを作っています。" }, tag: "p", fontSize: "md", fontWeight: "normal", fontStyle: "normal", textAlign: "center", color: "" }) as never,
      ],
    },
    {
      id: "cols",
      background: "#F3F6FA",
      title: { en: "What I do", ja: "できること" },
      fields: [
        block("c1", "paragraph", { width: "1/2", content: { en: "Websites — from a one-page site to a full shop.", ja: "ウェブサイト — 1ページから本格的なショップまで。" }, tag: "p", fontSize: "md", fontWeight: "normal", fontStyle: "normal", textAlign: "left", color: "" }) as never,
        block("c2", "paragraph", { width: "1/2", content: { en: "Branding — a logo and colours you can keep using.", ja: "ブランディング — ずっと使えるロゴと配色。" }, tag: "p", fontSize: "md", fontWeight: "normal", fontStyle: "normal", textAlign: "left", color: "" }) as never,
        block("cta", "button", { action: "link", label: { en: "Book a call", ja: "相談する" }, hideLabel: false, href: "https://example.com/book", target: "_blank", buttonStyle: { color: "", size: "lg" } }) as never,
        block("soon", "button", { action: "link", label: { en: "Newsletter (coming soon)", ja: "ニュースレター（準備中）" }, hideLabel: false, href: "", target: "_self", buttonStyle: { color: "#6B7280", size: "md" } }) as never,
      ],
    },
  ],
};

/** The builder's starting point in the "Page builder + viewer" example. */
const landingStarterDocument: FormDocument = {
  version: 5,
  title: { en: "My page", ja: "マイページ" },
  theme: DEFAULT_THEME,
  themeOverrides: {},
  sections: [
    {
      id: "s1", title: { en: "" }, background: "", collapsed: false,
      fields: [
        block("t", "paragraph", { content: { en: "Hello, I'm …", ja: "はじめまして、…です" }, tag: "h1", fontSize: "xl", fontWeight: "bold", fontStyle: "normal", textAlign: "center", color: "" }),
        block("i", "paragraph", { content: { en: "Tell visitors who you are.", ja: "あなたのことを書きましょう。" }, tag: "p", fontSize: "md", fontWeight: "normal", fontStyle: "normal", textAlign: "center", color: "" }),
      ],
    },
  ] as never,
};

/** Builder on the left, the real public view on the right: "Update view" copies `getDocument()` into <FormViewer />. */
function PageBuilderWithViewer({ theme, uiLang, dark }: { theme: Partial<Theme> | undefined; uiLang: UiLang; dark: boolean }) {
  const ref = useRef<FormBuilderHandle>(null);
  const [saved, setSaved] = useState<ViewerDocument>(landingStarterDocument as unknown as ViewerDocument);
  return (
    <div style={{ display: "grid", gap: 16 }}>
      <FormBuilder
        ref={ref}
        theme={theme}
        initialDocument={landingStarterDocument}
        features={{ fieldTypes: false, contentBlocks: ["paragraph", "image", "button"], submitButtons: false, maxImages: 3, templates: false, newForm: false, autosave: false }}
        storage={namespacedStorage("page-builder-viewer")}
      />
      <div>
        <ToggleButton active={false} onClick={() => ref.current && setSaved(ref.current.getDocument() as unknown as ViewerDocument)}>
          {uiLang === "ja" ? "ビューを更新" : "Update view"}
        </ToggleButton>
        <div style={{ marginTop: 12, border: "1px solid var(--demo-border)", borderRadius: 12, overflow: "hidden" }}>
          <FormViewer document={saved} language={uiLang} theme={dark ? DARK_THEME : undefined} maxWidth={760} titleDisplay="auto" />
        </div>
      </div>
    </div>
  );
}

const DEMO_STRINGS = {
  en: {
    title: "form-page-builder — examples",
    intro:
      "The same <FormBuilder /> component, configured a few different ways via its features, theme, storage, initialDocument, and language/strings/chrome props — see the README for the full prop reference.",
    dark: "Dark", light: "Light",
    lockedThemeBadge: "Fixed theme — ignores the toggle above",
    footer: {
      text: "form-page-builder is open source under the MIT license.",
      github: "GitHub", npm: "npm", liveDemo: "Live demo",
    },
    examples: {
      full: {
        title: "Full-featured (default)",
        description:
          "Every toolbar action, the Design tab, and all block/field types available — this is what <FormBuilder /> looks like with no props at all (aside from turning on the Design tab and the Preview form-title heading, since both default to off).",
      },
      minimal: {
        title: "Minimal (forms-only embed)",
        description:
          "Everything optional is switched off — no title editing, no templates/JSON/preview chrome, no theming UI, no sections or drag-reorder — leaving just a bare palette of three field types. A good starting point for embedding the builder inside a larger app that provides its own chrome.",
      },
      branded: {
        title: "Branded, theme locked",
        description:
          "A fixed brand theme is passed via `theme`, and `features.design`/`features.blockStyling` are both off — so whoever builds forms here can't touch a single color, they inherit the brand automatically. `theme` and `features` are independent: this is the 'lock the look, keep the rest' combination called out in the README's Features vs. theming section. This one's theme is intentionally fixed, so it ignores the page's dark-mode toggle above.",
      },
      survey: {
        title: "Survey builder",
        description:
          "`fieldTypes` is restricted to question-style inputs, `contentBlocks` allows only a Button (for the Submit action, no decorative paragraphs/images), and sections/drag-reorder/templates are all off — every survey built here has the same one-section shape. `onSubmit` logs the submitted answers to the console instead of just showing the built-in confirmation.",
      },
      locked: {
        title: "Locked-structure form (initialDocument)",
        description:
          "Seeded via `initialDocument` with a fixed set of fields — as if fetched from your own backend — and `contentBlocks`/`fieldTypes`/`sections`/`dragReorder`/`naming`/`templates`/`newForm` are all off, so the structure can't change. `blockStyling` stays on, so this is purely a 'restyle the fields you were given' configurator; pair with the ref's `getDocument()`/`exportJson()` (see README 'Programmatic integration') to save changes back.",
      },
      localized: {
        title: "Localized (French)",
        description:
          "`language`/`languages` set the initial and available UI languages beyond the built-in EN/JA, and `strings`/`chrome` supply French text for the bits shown here — anything left untranslated quietly falls back to English rather than breaking, so a partial translation is enough to get started.",
      },
      templateRoles: {
        title: "Template roles: manage vs. pick-and-apply",
        description:
          "Two instances sharing one template library (same `storage`). The first uses `features.templates = { manage: true, max: 3 }` — a company-settings screen where someone curates the shared templates. The second uses `{ manage: false }` — everywhere else in the app, where a user can only apply a template as a starting point (no Save, no delete) and then edit the form. \"Copy template\" / \"Paste template\" (next to View JSON) moves a form between the two without going through the library.",
      },
      pageViewer: {
        title: "Page builder + viewer",
        description:
          "A landing-page configuration: `fieldTypes` is off, `contentBlocks` allows paragraph, image and button, `submitButtons: false` makes every button a link and `maxImages` caps the images. The page below the builder is `<FormViewer />` — the read-only renderer a public page would use. Edit, press 'Update view', and what you see there is what visitors get (a real host stores `getDocument()` and renders it server-side).",
      },
      values: {
        title: "One template, many records (values only)",
        description:
          "Store the layout once and only `{ fieldId: value }` per customer. Saving calls `getValues()`; picking a customer rebuilds the form with `applyDocumentValues(template, values)`; the table and CSV below come from `collectDocumentEntries`, which already turns option codes into their labels. Change a value, press Save, and watch the stored JSON and the table update.",
      },
      viewer: {
        title: "Read-only viewer (FormViewer)",
        description:
          "A saved document drawn by `<FormViewer />` from `form-page-builder/viewer`: no toolbars, no state, safe to render in a Next.js server component. It follows the page's language and light/dark toggle; columns collapse with the width of their container, so drag the box's bottom-right corner to see it. Unsafe links such as `javascript:` are dropped, and `titleDisplay=\"auto\"` adds a visually hidden h1 only when the document has none.",
      },
    },
  },
  ja: {
    title: "form-page-builder — 使用例",
    intro:
      "同じ <FormBuilder /> コンポーネントを、features・theme・storage・initialDocument・language/strings/chrome の各propで様々な形に設定した例です — propの全リファレンスはREADMEを参照してください。",
    dark: "ダーク", light: "ライト",
    lockedThemeBadge: "テーマ固定 — 上の切り替えの影響を受けません",
    footer: {
      text: "form-page-builder はMITライセンスのオープンソースです。",
      github: "GitHub", npm: "npm", liveDemo: "ライブデモ",
    },
    examples: {
      full: {
        title: "フル機能（デフォルト）",
        description:
          "すべてのツールバー操作、Designタブ、すべてのブロック/フィールドタイプが利用可能です — propsを一切渡さない場合の <FormBuilder /> はこの状態になります（Designタブとプレビューのフォームタイトル見出しはデフォルトで無効なので、design: true と formTitle: true で有効化しています）。",
      },
      minimal: {
        title: "ミニマル（フォーム専用埋め込み）",
        description:
          "オプション機能をすべて無効化しています — タイトル編集なし、テンプレート/JSON/プレビューのUIなし、テーマ編集UIなし、セクションやドラッグ並べ替えもなし — 残るのは3種類のフィールドだけのシンプルなパレットです。独自のUIを持つ大きなアプリにビルダーを埋め込む際の出発点として最適です。",
      },
      branded: {
        title: "ブランド固定テーマ",
        description:
          "theme で固定のブランドテーマを渡し、features.design / features.blockStyling を両方オフにしています — フォームを作成するユーザーは色を一切変更できず、自動的にブランドカラーを継承します。theme と features は独立した仕組みで、これはREADMEの「Features vs. theming」で紹介されている『見た目を固定し、それ以外は自由に』という組み合わせです。このテーマは意図的に固定されているため、上のダーク切り替えの影響を受けません。",
      },
      survey: {
        title: "アンケートビルダー",
        description:
          "fieldTypes を質問向けの入力タイプに制限し、contentBlocks はSubmit用のButtonのみ許可（装飾用の段落や画像は不可）、セクション/ドラッグ並べ替え/テンプレートもすべてオフにしています — ここで作られるアンケートは常に同じ1セクション構成になります。onSubmit は、組み込みの確認表示の代わりに送信内容をコンソールへログ出力します。",
      },
      locked: {
        title: "構造固定フォーム（initialDocument）",
        description:
          "自社バックエンドから取得したかのような固定フィールド構成を initialDocument で読み込み、contentBlocks / fieldTypes / sections / dragReorder / naming / templates / newForm をすべてオフにして構造を変更できないようにしています。blockStyling はオンのままなので、これは『与えられたフィールドのスタイルだけを調整できる』構成です。変更内容を保存するには refの getDocument() / exportJson()（READMEの「Programmatic integration」参照）と組み合わせてください。",
      },
      localized: {
        title: "多言語対応（フランス語）",
        description:
          "language / languages で、標準搭載のEN/JA以外の言語を初期言語・選択可能言語として設定できます。strings / chrome でここに表示される部分のフランス語訳を渡していますが、未翻訳の項目は静かに英語へフォールバックするため、壊れることなく部分的な翻訳から始められます。",
      },
      templateRoles: {
        title: "テンプレートの役割: 管理 vs. 選択のみ",
        description:
          "1つのテンプレートライブラリ（同じ storage）を共有する2つのインスタンスです。1つ目は features.templates = { manage: true, max: 3 } — 共有テンプレートを整備する会社設定画面を想定しています。2つ目は { manage: false } — アプリの他の画面で、ユーザーはテンプレートを出発点として適用できるだけ（保存・削除は不可）で、その後フォームを編集します。「テンプレートをコピー」/「テンプレートを貼り付け」（View JSONの隣）で、ライブラリを介さずにフォームを2つの間で移動できます。",
      },
      pageViewer: {
        title: "ページビルダー + ビューア",
        description:
          "ランディングページ向けの設定です: fieldTypes はオフ、contentBlocks は段落・画像・ボタンのみ、submitButtons: false で全ボタンをリンクにし、maxImages で画像数を制限しています。ビルダーの下は公開ページが使う読み取り専用レンダラー <FormViewer /> です。編集して「ビューを更新」を押すと、訪問者に表示される内容をそのまま確認できます（実際のホストでは getDocument() を保存し、サーバー側で描画します）。",
      },
      values: {
        title: "1つのテンプレートと複数のレコード（値のみ保存）",
        description:
          "レイアウトは1回だけ保存し、取引先ごとには { フィールドID: 値 } だけを保存します。保存は getValues()、取引先の切り替えは applyDocumentValues(template, values) でフォームを再構築し、下の一覧とCSVは collectDocumentEntries（選択肢のコードをラベルに変換済み）から作ります。値を変更して保存すると、保存されるJSONと一覧が更新されます。",
      },
      viewer: {
        title: "読み取り専用ビューア（FormViewer）",
        description:
          "form-page-builder/viewer の <FormViewer /> で保存済みドキュメントを描画します: ツールバーも状態もなく、Next.js のサーバーコンポーネントで描画できます。ページの言語とライト/ダークの切り替えに追従し、列は親要素の幅に応じて折りたたまれるのでボックス右下の角をドラッグして確認できます。javascript: などの危険なリンクは除外され、titleDisplay=\"auto\" はドキュメントにh1が無い場合のみ非表示のh1を追加します。",
      },
    },
  },
} as const;

function Example({
  id, title, description, badge, children,
}: { id: string; title: string; description: string; badge?: string; children: ReactNode }) {
  return (
    <section id={id} style={{ marginTop: 56, scrollMarginTop: 76 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
        <h2 style={{ margin: 0, fontSize: 20 }}>{title}</h2>
        {badge && (
          <span
            style={{
              fontSize: 11, fontWeight: 700, letterSpacing: 0.2, textTransform: "uppercase",
              padding: "3px 8px", borderRadius: 999,
              border: "1px solid var(--demo-border)", color: "var(--demo-muted)",
            }}
          >
            {badge}
          </span>
        )}
      </div>
      <p style={{ marginTop: 4, marginBottom: 16, maxWidth: 760, color: "var(--demo-muted)", fontSize: 14, lineHeight: 1.5, overflowWrap: "break-word" }}>
        {description}
      </p>
      {children}
    </section>
  );
}

function LinkButton({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      style={{
        padding: "6px 12px",
        borderRadius: 8,
        border: "1px solid var(--demo-border)",
        color: "var(--demo-ink)",
        fontSize: 13,
        fontWeight: 600,
        textDecoration: "none",
        whiteSpace: "nowrap",
      }}
    >
      {children}
    </a>
  );
}

function ToggleButton({ active, onClick, children }: { active: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      style={{
        padding: "6px 14px",
        borderRadius: 8,
        border: `1px solid ${active ? "#7c7fee" : "var(--demo-border)"}`,
        background: active ? "#7c7fee" : "transparent",
        color: active ? "#fff" : "var(--demo-ink)",
        fontSize: 13,
        fontWeight: 600,
        cursor: "pointer",
      }}
    >
      {children}
    </button>
  );
}

function DemoApp() {
  const [uiLang, setUiLang] = useState<UiLang>("en");
  const [dark, setDark] = useState(false);
  const s = DEMO_STRINGS[uiLang];
  const theme = dark ? DARK_THEME : undefined;

  return (
    <div
      style={{
        "--demo-bg": dark ? "#0f1015" : "#ffffff",
        "--demo-ink": dark ? "#e8e9ee" : "#111111",
        "--demo-muted": dark ? "#9096a8" : "#555555",
        "--demo-border": dark ? "#2e313d" : "#dddddd",
        background: "var(--demo-bg)",
        color: "var(--demo-ink)",
        minHeight: "100vh",
      } as React.CSSProperties}
    >
      <header
        style={{
          position: "sticky",
          top: 0,
          zIndex: 20,
          background: "var(--demo-bg)",
          borderBottom: "1px solid var(--demo-border)",
        }}
      >
        <div
          style={{
            maxWidth: 1100,
            margin: "0 auto",
            padding: "12px 16px",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 12,
            flexWrap: "wrap",
          }}
        >
          <strong style={{ fontSize: 15 }}>form-page-builder</strong>
          <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
            <LinkButton href="https://github.com/MainSolutionCoLtd/form-page-builder">GitHub ↗</LinkButton>
            <LinkButton href="https://www.npmjs.com/package/form-page-builder">npm ↗</LinkButton>
            <span style={{ width: 1, alignSelf: "stretch", background: "var(--demo-border)", margin: "0 2px" }} />
            <ToggleButton active={uiLang === "en"} onClick={() => setUiLang("en")}>EN</ToggleButton>
            <ToggleButton active={uiLang === "ja"} onClick={() => setUiLang("ja")}>日本語</ToggleButton>
            <span style={{ width: 1, alignSelf: "stretch", background: "var(--demo-border)", margin: "0 2px" }} />
            <ToggleButton active={!dark} onClick={() => setDark(false)}>{s.light}</ToggleButton>
            <ToggleButton active={dark} onClick={() => setDark(true)}>{s.dark}</ToggleButton>
          </div>
        </div>
      </header>

      <div style={{ maxWidth: 1100, margin: "0 auto", padding: "32px 16px 0" }}>
        <h1 style={{ marginBottom: 4 }}>{s.title}</h1>
        <p style={{ marginTop: 0, color: "var(--demo-muted)", maxWidth: 760, overflowWrap: "break-word" }}>{s.intro}</p>

        <Example id="full-featured" title={s.examples.full.title} description={s.examples.full.description}>
          <FormBuilder features={{ design: true, formTitle: true }} theme={theme} storage={namespacedStorage("full-v2")} />
        </Example>

        <Example id="minimal" title={s.examples.minimal.title} description={s.examples.minimal.description}>
          <FormBuilder
            theme={theme}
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
              fieldTypes: ["input", "select", "checkbox"],
              sections: false,
              dragReorder: false,
            }}
          />
        </Example>

        <Example
          id="branded"
          title={s.examples.branded.title}
          description={s.examples.branded.description}
          badge={s.lockedThemeBadge}
        >
          <div style={{ outline: "2px dashed var(--demo-border)", outlineOffset: 6, borderRadius: 12 }}>
            <FormBuilder theme={brandTheme} features={{ design: false, blockStyling: false }} storage={namespacedStorage("branded")} />
          </div>
        </Example>

        <Example id="survey" title={s.examples.survey.title} description={s.examples.survey.description}>
          <FormBuilder
            theme={theme}
            features={{
              templates: false,
              newForm: false,
              jsonView: false,
              design: false,
              autosave: false,
              contentBlocks: ["button"],
              fieldTypes: ["input", "textarea", "select", "radio", "checkboxGroup"],
              sections: false,
              dragReorder: false,
            }}
            onSubmit={(payload: SubmitPayload) => console.log("[survey] submitted", payload)}
            storage={namespacedStorage("survey-v2")}
          />
        </Example>

        <Example id="locked-structure" title={s.examples.locked.title} description={s.examples.locked.description}>
          <FormBuilder
            theme={theme}
            initialDocument={jobApplicationDocument}
            features={{
              naming: false,
              templates: false,
              newForm: false,
              design: false,
              contentBlocks: false,
              fieldTypes: false,
              sections: false,
              dragReorder: false,
            }}
            storage={namespacedStorage("job-application")}
          />
        </Example>

        <Example id="localized" title={s.examples.localized.title} description={s.examples.localized.description}>
          <FormBuilder
            theme={theme}
            language="fr"
            features={{ languageSwitcher: true }}
            languages={[{ code: "en", label: "EN" }, { code: "fr", label: "FR" }]}
            chrome={{
              fr: {
                build: "Créer", preview: "Aperçu", newForm: "Nouveau", templates: "Modèles", save: "Enregistrer",
                viewJson: "Voir le JSON", label: "Étiquette", required: "requis", addSection: "Ajouter une section",
                properties: "Propriétés", selectFieldHint: "Sélectionnez un champ pour modifier ses propriétés.",
              },
            }}
            strings={{
              fr: {
                submit: "Envoyer", selectPlaceholder: "Sélectionner...", requiredError: "Ce champ est requis.",
                close: "Fermer",
              },
            }}
            storage={namespacedStorage("fr")}
          />
        </Example>

        <Example id="template-roles" title={s.examples.templateRoles.title} description={s.examples.templateRoles.description}>
          <div style={{ display: "grid", gap: 24 }}>
            <div>
              <h3 style={{ margin: "0 0 8px", fontSize: 15, color: "var(--demo-muted)" }}>
                1 · <code>{`templates: { manage: true, max: 3 }`}</code>
              </h3>
              <FormBuilder
                theme={theme}
                features={{ templates: { manage: true, max: 3 } }}
                onTemplateChange={(c) => console.log("[template-roles] change", c)}
                storage={namespacedStorage("company-templates")}
              />
            </div>
            <div>
              <h3 style={{ margin: "0 0 8px", fontSize: 15, color: "var(--demo-muted)" }}>
                2 · <code>{`templates: { manage: false }`}</code>
              </h3>
              <FormBuilder
                theme={theme}
                features={{ templates: { manage: false }, newForm: false, autosave: false }}
                initialDocument={blankStarterDocument}
                storage={namespacedStorage("company-templates")}
              />
            </div>
          </div>
        </Example>
        <Example id="page-builder-viewer" title={s.examples.pageViewer.title} description={s.examples.pageViewer.description}>
          <PageBuilderWithViewer theme={theme} uiLang={uiLang} dark={dark} />
        </Example>

        <Example id="values-per-record" title={s.examples.values.title} description={s.examples.values.description}>
          <ValuesPerRecordDemo theme={theme} uiLang={uiLang} />
        </Example>

        <Example id="viewer" title={s.examples.viewer.title} description={s.examples.viewer.description}>
          <div style={{ border: "1px solid var(--demo-border)", borderRadius: 12, overflow: "hidden", resize: "horizontal", maxWidth: "100%", minWidth: 280, width: 760 }}>
            <FormViewer document={landingPageDocument} language={uiLang} theme={dark ? DARK_THEME : undefined} maxWidth="100%" titleDisplay="auto" />
          </div>
        </Example>
      </div>

      <footer style={{ marginTop: 64, borderTop: "1px solid var(--demo-border)" }}>
        <div
          style={{
            maxWidth: 1100,
            margin: "0 auto",
            padding: "20px 16px 40px",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 12,
            flexWrap: "wrap",
          }}
        >
          <span style={{ fontSize: 13, color: "var(--demo-muted)" }}>{s.footer.text}</span>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <LinkButton href="https://github.com/MainSolutionCoLtd/form-page-builder">{s.footer.github} ↗</LinkButton>
            <LinkButton href="https://www.npmjs.com/package/form-page-builder">{s.footer.npm} ↗</LinkButton>
            <LinkButton href="https://mainsolutioncoltd.github.io/form-page-builder/">{s.footer.liveDemo} ↗</LinkButton>
          </div>
        </div>
      </footer>
    </div>
  );
}

const container = document.getElementById("root");
if (!container) throw new Error("#root element not found");

createRoot(container).render(
  <StrictMode>
    <DemoApp />
  </StrictMode>,
);

import { useRef, useState, type CSSProperties } from "react";
import FormBuilder from "../src/FormBuilder";
import { applyDocumentValues, collectDocumentEntries } from "../src";
import { createMemoryStorage } from "../src/lib/storage/memoryStorageAdapter";
import { DEFAULT_THEME } from "../src/theme/defaultTheme";
import type { FormBuilderHandle, FormDocument, Theme } from "../src/types";

type UiLang = "en" | "ja";

const base = { hideLabel: false, width: "1/2", verticalAlign: "top", labelPosition: "top", showIcon: false, displayIcon: "Type", required: false };

/** The template: layout, labels, options and theme live here once. Records below hold only `{ fieldId: value }`. */
const maintenanceTemplate = {
  version: 5,
  title: { en: "Maintenance info", ja: "保守情報" },
  themeOverrides: {},
  theme: DEFAULT_THEME,
  sections: [{
    id: "s1", title: { en: "" }, background: "", collapsed: false,
    fields: [
      { ...base, id: "kind", type: "select", label: { en: "Plan", ja: "保守種別" }, defaultValue: "",
        options: [
          { label: { en: "Business member", ja: "ビジネス会員" }, value: "business" },
          { label: { en: "Network order", ja: "ネットワーク オーダー" }, value: "network" },
        ] },
      { ...base, id: "pay", type: "radio", label: { en: "Payment", ja: "支払時期" }, defaultValue: "monthly",
        options: [
          { label: { en: "Monthly", ja: "月払い" }, value: "monthly" },
          { label: { en: "Yearly", ja: "年払い" }, value: "yearly" },
        ] },
      { ...base, id: "amount", type: "input", inputType: "number", label: { en: "Amount", ja: "金額" }, placeholder: { en: "" }, defaultValue: "" },
      { ...base, id: "term", type: "input", inputType: "text", label: { en: "Contract term", ja: "契約期間" }, placeholder: { en: "" }, defaultValue: "" },
      { ...base, id: "auto", type: "toggle", label: { en: "Auto renew", ja: "自動更新" }, defaultValue: false },
      { ...base, id: "note", type: "textarea", width: "1/1", label: { en: "Notes", ja: "備考" }, placeholder: { en: "" }, defaultValue: "" },
    ],
  }],
} as unknown as FormDocument;

type Values = Record<string, unknown>;
const START: Record<string, Values> = {
  "A Co.": { kind: "business", pay: "monthly", amount: "3500", term: "2026/9/1~", auto: true, note: "" },
  "B Co.": { kind: "network", pay: "monthly", amount: "10000", term: "2026/8/1~2027/7/31", auto: false, note: "1 year renewal" },
};

const csvCell = (v: string) => (/[",\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v);
const pre: CSSProperties = { margin: 0, padding: 12, borderRadius: 8, border: "1px solid var(--demo-border)", fontSize: 12, overflow: "auto", maxHeight: 220 };
const btn = (active: boolean): CSSProperties => ({
  padding: "6px 14px", borderRadius: 8, fontSize: 13, fontWeight: 600, cursor: "pointer", color: active ? "#fff" : "var(--demo-ink)",
  border: `1px solid ${active ? "#7c7fee" : "var(--demo-border)"}`, background: active ? "#7c7fee" : "transparent",
});

/**
 * One template, many records. Save stores only `getValues()`; picking a customer rebuilds the form with
 * `applyDocumentValues(template, values)`; the table and CSV come from `collectDocumentEntries`.
 */
export function ValuesPerRecordDemo({ theme, uiLang }: { theme: Partial<Theme> | undefined; uiLang: UiLang }) {
  const ref = useRef<FormBuilderHandle>(null);
  const [records, setRecords] = useState(START);
  const [current, setCurrent] = useState("A Co.");
  const [formKey, setFormKey] = useState(0);
  const [lastSaved, setLastSaved] = useState<Values | null>(null);
  const ja = uiLang === "ja";

  const pick = (name: string) => {
    setCurrent(name);
    setFormKey((k) => k + 1); // a fresh builder per record, seeded from template + values
  };
  const save = () => {
    if (!ref.current) return;
    const values = ref.current.getValues();
    setRecords((r) => ({ ...r, [current]: values }));
    setLastSaved(values);
  };

  const filled = (values: Values) => applyDocumentValues(maintenanceTemplate, values);
  const columns = collectDocumentEntries(maintenanceTemplate, uiLang).map((e) => e.label);
  const rows = Object.entries(records).map(([name, values]) => ({ name, entries: collectDocumentEntries(filled(values), uiLang) }));
  const exportCsv = () => {
    const header = [ja ? "取引先" : "Customer", ...columns];
    const lines = rows.map((r) => [r.name, ...r.entries.map((e) => e.value)]);
    const csv = [header, ...lines].map((l) => l.map(csvCell).join(",")).join("\r\n");
    const url = URL.createObjectURL(new Blob(["\ufeff" + csv], { type: "text/csv;charset=utf-8" }));
    Object.assign(document.createElement("a"), { href: url, download: "maintenance.csv" }).click();
    URL.revokeObjectURL(url);
  };

  return (
    <div style={{ display: "grid", gap: 16 }}>
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
        {Object.keys(records).map((name) => (
          <button key={name} type="button" style={btn(name === current)} onClick={() => pick(name)}>{name}</button>
        ))}
        <button type="button" style={btn(false)} onClick={save}>{ja ? "この取引先を保存" : "Save this customer"}</button>
      </div>

      <FormBuilder
        key={`${current}-${formKey}`}
        ref={ref}
        theme={theme}
        language={uiLang}
        initialDocument={filled(records[current])}
        initialMode="preview"
        storage={createMemoryStorage()}
        features={{ previewMode: false, templates: false, newForm: false, autosave: false, jsonView: false, naming: false, design: false, deviceToggle: false, contentBlocks: false, fieldTypes: false, sections: false, dragReorder: false }}
      />

      <div>
        <strong style={{ fontSize: 13 }}>{ja ? "保存されるのは値だけ（getValues）" : "Stored per customer: values only (getValues)"}</strong>
        <pre style={pre}>{JSON.stringify(lastSaved ?? records[current], null, 2)}</pre>
      </div>

      <div>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8, gap: 8, flexWrap: "wrap" }}>
          <strong style={{ fontSize: 13 }}>{ja ? "全取引先の一覧（collectDocumentEntries）" : "All customers (collectDocumentEntries)"}</strong>
          <button type="button" style={btn(false)} onClick={exportCsv}>{ja ? "CSV出力" : "Export CSV"}</button>
        </div>
        <div style={{ overflowX: "auto", border: "1px solid var(--demo-border)", borderRadius: 8 }}>
          <table style={{ borderCollapse: "collapse", width: "100%", fontSize: 13 }}>
            <thead>
              <tr>{[ja ? "取引先" : "Customer", ...columns].map((c) => <th key={c} style={{ textAlign: "left", padding: 8, borderBottom: "1px solid var(--demo-border)", whiteSpace: "nowrap" }}>{c}</th>)}</tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.name}>
                  <td style={{ padding: 8 }}>{r.name}</td>
                  {r.entries.map((e) => <td key={e.id} style={{ padding: 8 }}>{e.value}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

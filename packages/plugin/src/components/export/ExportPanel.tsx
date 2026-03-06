import { useState } from "react";
import { usePluginStore } from "../../ui/store";
import { flattenTokens, resolveTokens } from "@prism-ds/shared";

const s: Record<string, React.CSSProperties> = {
  root: { padding: 12, display: "flex", flexDirection: "column", gap: 10, height: "100%", overflow: "hidden" },
  label: { fontSize: 9, textTransform: "uppercase", letterSpacing: "0.08em", color: "#6c7086", fontWeight: 600 },
  fmtRow: { display: "flex", gap: 6, flexWrap: "wrap" },
  fmtBtn: { background: "#313244", border: "1px solid #45475a", borderRadius: 4, color: "#cdd6f4", fontSize: 10, padding: "4px 10px", cursor: "pointer" },
  fmtBtnActive: { background: "#cba6f7", border: "1px solid #cba6f7", color: "#1e1e2e" },
  genBtn: { background: "#cba6f7", border: "none", borderRadius: 4, color: "#1e1e2e", fontSize: 11, fontWeight: 600, padding: "7px 0", cursor: "pointer" },
  copyBtn: { background: "#313244", border: "1px solid #45475a", borderRadius: 4, color: "#cdd6f4", fontSize: 11, fontWeight: 600, padding: "7px 12px", cursor: "pointer" },
  output: { flex: 1, overflowY: "auto", background: "#181825", borderRadius: 6, padding: 10, fontFamily: "monospace", fontSize: 10, color: "#a6e3a1", whiteSpace: "pre-wrap", wordBreak: "break-all" },
};

type Format = "css" | "scss" | "json" | "js";

export function ExportPanel() {
  const { tokenSets } = usePluginStore();
  const [format, setFormat] = useState<Format>("css");
  const [output, setOutput] = useState("");
  const [copied, setCopied] = useState(false);

  const generate = () => {
    const allFlat: ReturnType<typeof flattenTokens> = {};
    for (const ts of tokenSets) Object.assign(allFlat, flattenTokens(ts.tokens));
    const resolved = resolveTokens(allFlat);

    if (format === "json") {
      const merged: Record<string, unknown> = {};
      for (const ts of tokenSets) Object.assign(merged, ts.tokens);
      setOutput(JSON.stringify(merged, null, 2));
      return;
    }

    if (format === "css" || format === "scss") {
      const varPrefix = format === "scss" ? "$" : "--";
      const lines = Object.entries(resolved).map(([path, info]) => {
        const name = `${varPrefix}${path.replace(/\./g, "-")}`;
        return `  ${name}: ${info.resolved};`;
      });
      setOutput(`:root {\n${lines.join("\n")}\n}`);
      return;
    }

    if (format === "js") {
      const lines = Object.entries(resolved).map(([path, info]) => {
        const key = path.replace(/\./g, "_");
        const val = typeof info.resolved === "string" ? `"${info.resolved}"` : info.resolved;
        return `  ${key}: ${val},`;
      });
      setOutput(`export const tokens = {\n${lines.join("\n")}\n};\n`);
    }
  };

  const copy = async () => {
    await navigator.clipboard.writeText(output);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  const FORMATS: Format[] = ["css", "scss", "json", "js"];

  return (
    <div style={s.root}>
      <div style={s.label}>Export Format</div>
      <div style={s.fmtRow}>
        {FORMATS.map((f) => (
          <button key={f} style={{ ...s.fmtBtn, ...(format === f ? s.fmtBtnActive : {}) }} onClick={() => { setFormat(f); setOutput(""); }}>
            {f.toUpperCase()}
          </button>
        ))}
      </div>

      <div style={{ display: "flex", gap: 6 }}>
        <button style={{ ...s.genBtn, flex: 1 }} onClick={generate}>Generate</button>
        {output && (
          <button style={s.copyBtn} onClick={copy}>{copied ? "✓" : "Copy"}</button>
        )}
      </div>

      {output ? (
        <div style={s.output}>{output}</div>
      ) : (
        <div style={{ color: "#6c7086", fontSize: 11, textAlign: "center", paddingTop: 24 }}>
          Click Generate to preview output.
        </div>
      )}
    </div>
  );
}

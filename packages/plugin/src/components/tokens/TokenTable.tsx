import { useMemo, useState, useEffect } from "react";
import { usePluginStore } from "../../ui/store";
import { flattenTokens, resolveTokens, isAlias } from "@prism-ds/shared";
import type { DesignToken } from "@prism-ds/shared";

const TOKEN_TYPES = [
  "color","spacing","sizing","typography","borderRadius","shadow",
  "opacity","fontFamily","fontWeight","fontSize","lineHeight","number","string","boolean",
];

const s: Record<string, React.CSSProperties> = {
  root: { flex: 1, display: "flex", flexDirection: "column", overflow: "hidden" },
  toolbar: { padding: "6px 10px", borderBottom: "1px solid #313244", display: "flex", gap: 6, alignItems: "center" },
  searchInput: { flex: 1, background: "#313244", border: "1px solid #45475a", borderRadius: 4, color: "#cdd6f4", fontSize: 11, padding: "4px 8px", outline: "none" },
  addBtn: { background: "#cba6f7", border: "none", borderRadius: 4, color: "#1e1e2e", fontSize: 11, fontWeight: 600, padding: "4px 10px", cursor: "pointer" },
  applyBtn: { background: "#a6e3a1", border: "none", borderRadius: 4, color: "#1e1e2e", fontSize: 11, fontWeight: 600, padding: "4px 10px", cursor: "pointer" },
  colHeader: { display: "grid", gridTemplateColumns: "1fr 90px 70px", padding: "4px 10px", borderBottom: "1px solid #313244", background: "#181825" },
  colLabel: { fontSize: 9, textTransform: "uppercase", letterSpacing: "0.08em", color: "#6c7086" },
  list: { flex: 1, overflowY: "auto" },
  groupHeader: { padding: "4px 10px 2px", fontSize: 9, textTransform: "uppercase", color: "#6c7086", letterSpacing: "0.08em", background: "#181825", borderBottom: "1px solid #313244" },
  row: { display: "grid", gridTemplateColumns: "1fr 90px 70px", padding: "4px 10px", borderBottom: "1px solid #1e1e2e", cursor: "pointer", alignItems: "center" },
  rowHover: { background: "#313244" },
  rowSelected: { background: "#45475a" },
  tokenName: { fontSize: 11, color: "#cdd6f4", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" },
  tokenValue: { fontSize: 10, color: "#6c7086", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", fontFamily: "monospace" },
  colorSwatch: { width: 12, height: 12, borderRadius: 2, border: "1px solid #45475a", display: "inline-block", marginRight: 4, flexShrink: 0 },
  emptyState: { padding: 16, textAlign: "center", color: "#6c7086", fontSize: 11 },
  inp: { background: "#1e1e2e", border: "1px solid #585b70", borderRadius: 3, color: "#cdd6f4", fontSize: 11, padding: "3px 6px", outline: "none", width: "100%", boxSizing: "border-box" },
  sel: { background: "#1e1e2e", border: "1px solid #585b70", borderRadius: 3, color: "#cdd6f4", fontSize: 11, padding: "3px 6px", outline: "none", width: "100%", boxSizing: "border-box" },
};

// ── Add form ────────────────────────────────────────────────────────────────

interface AddTokenFormProps { setId: string; onClose: () => void; }

function AddTokenForm({ setId, onClose }: AddTokenFormProps) {
  const { addToken } = usePluginStore();
  const [name, setName] = useState("");
  const [value, setValue] = useState("");
  const [type, setType] = useState("color");

  const submit = () => {
    if (!name.trim() || !value.trim()) return;
    addToken(setId, name.trim(), { $value: value.trim(), $type: type as DesignToken["$type"] });
    onClose();
  };

  return (
    <div style={{ padding: "10px", borderBottom: "1px solid #313244", background: "#181825", display: "flex", flexDirection: "column", gap: 6 }}>
      <div style={{ fontSize: 10, fontWeight: 600, color: "#cba6f7", marginBottom: 2 }}>Add Token</div>
      <input style={s.inp} placeholder="colors.primary.500" value={name} onChange={(e) => setName(e.target.value)} />
      <input style={s.inp} placeholder="#6366f1 or {token.ref}" value={value} onChange={(e) => setValue(e.target.value)} />
      <select style={s.sel} value={type} onChange={(e) => setType(e.target.value)}>
        {TOKEN_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
      </select>
      <div style={{ display: "flex", gap: 6 }}>
        <button style={{ ...s.addBtn, flex: 1 }} onClick={submit}>Add</button>
        <button style={{ ...s.addBtn, background: "#585b70" }} onClick={onClose}>Cancel</button>
      </div>
    </div>
  );
}

// ── Inline edit row ─────────────────────────────────────────────────────────

interface EditRowProps {
  setId: string;
  path: string;
  token: DesignToken;
  onClose: () => void;
}

function EditRow({ setId, path, token, onClose }: EditRowProps) {
  const { updateToken, deleteToken } = usePluginStore();
  const [value, setValue] = useState(String(token.$value));
  const [type, setType] = useState<string>(token.$type ?? "color");

  // Sync if token changes externally
  useEffect(() => {
    setValue(String(token.$value));
    setType(token.$type ?? "color");
  }, [token.$value, token.$type]);

  const save = () => {
    updateToken(setId, path, { $value: value.trim(), $type: type as DesignToken["$type"] });
    onClose();
  };

  const remove = () => {
    deleteToken(setId, path);
    onClose();
  };

  const shortName = path.split(".").slice(1).join(".") || path;

  return (
    <div style={{ borderBottom: "1px solid #313244", background: "#1e1e2e", padding: "8px 10px", display: "flex", flexDirection: "column", gap: 6 }}>
      {/* Label */}
      <div style={{ fontSize: 9, color: "#cba6f7", fontWeight: 600, letterSpacing: "0.05em" }}>
        EDIT · {shortName}
      </div>
      {/* Value */}
      <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
        {type === "color" && (
          <input
            type="color"
            value={value.startsWith("#") && value.length >= 7 ? value.slice(0, 7) : "#000000"}
            onChange={(e) => setValue(e.target.value)}
            style={{ width: 28, height: 22, padding: 0, border: "1px solid #45475a", borderRadius: 3, background: "none", cursor: "pointer", flexShrink: 0 }}
          />
        )}
        <input
          style={s.inp}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={(e) => { if (e.key === "Enter") save(); if (e.key === "Escape") onClose(); }}
          autoFocus
          placeholder="#hex, number, or {alias}"
        />
      </div>
      {/* Type */}
      <select style={s.sel} value={type} onChange={(e) => setType(e.target.value)}>
        {TOKEN_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
      </select>
      {/* Actions */}
      <div style={{ display: "flex", gap: 6 }}>
        <button style={{ ...s.addBtn, flex: 1 }} onClick={save}>Save</button>
        <button style={{ ...s.addBtn, background: "#585b70" }} onClick={onClose}>Cancel</button>
        <button style={{ ...s.addBtn, background: "#f38ba8" }} onClick={remove}>Delete</button>
      </div>
    </div>
  );
}

// ── Main table ───────────────────────────────────────────────────────────────

export function TokenTable() {
  const { tokenSets, activeSetId, figmaVariables, searchQuery, selectedTokenPath, selectToken, setSearchQuery } = usePluginStore();
  const [hoveredPath, setHoveredPath] = useState<string | null>(null);
  const [isAdding, setIsAdding] = useState(false);

  const activeSet = tokenSets.find((ts) => ts.id === activeSetId);

  const allFlat = useMemo(() => {
    const merged: Record<string, DesignToken> = {};
    for (const ts of tokenSets) Object.assign(merged, flattenTokens(ts.tokens));
    return merged;
  }, [tokenSets]);

  const resolved = useMemo(() => resolveTokens(allFlat), [allFlat]);
  const flat = useMemo(() => activeSet ? flattenTokens(activeSet.tokens) : {}, [activeSet]);

  const filtered = useMemo(() => {
    if (!searchQuery.trim()) return flat;
    const q = searchQuery.toLowerCase();
    return Object.fromEntries(Object.entries(flat).filter(([path, token]) =>
      path.toLowerCase().includes(q) || String(token.$value).toLowerCase().includes(q)
    ));
  }, [flat, searchQuery]);

  const groups = useMemo(() => {
    const g: Record<string, Record<string, DesignToken>> = {};
    for (const [path, token] of Object.entries(filtered)) {
      const top = path.split(".")[0];
      if (!g[top]) g[top] = {};
      g[top][path] = token;
    }
    return g;
  }, [filtered]);

  const applyToFigma = () => {
    parent.postMessage({ pluginMessage: { type: "APPLY_TOKENS_TO_FIGMA", tokenSets } }, "*");
  };

  const saveTokens = () => {
    parent.postMessage({ pluginMessage: { type: "SAVE_TOKENS", tokenSets, themes: [] } }, "*");
  };

  if (!activeSet) {
    return (
      <div style={{ ...s.root, alignItems: "center", justifyContent: "center" }}>
        <div style={s.emptyState}>Select or create a token set.</div>
      </div>
    );
  }

  return (
    <div style={s.root}>
      {/* Toolbar */}
      <div style={s.toolbar}>
        <input
          style={s.searchInput}
          placeholder="Search…"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
        <button style={s.addBtn} onClick={() => { setIsAdding(true); selectToken(null); }}>+</button>
        <button style={s.applyBtn} onClick={applyToFigma} title="Apply tokens to Figma Variables">↑F</button>
      </div>

      {isAdding && <AddTokenForm setId={activeSetId!} onClose={() => setIsAdding(false)} />}

      {/* Column headers */}
      <div style={s.colHeader}>
        <span style={s.colLabel}>Name</span>
        <span style={s.colLabel}>Value</span>
        <span style={s.colLabel}>Resolved</span>
      </div>

      {/* Token list */}
      <div style={s.list}>
        {Object.keys(groups).length === 0 && (
          <div style={s.emptyState}>
            {searchQuery ? "No matches." : "No tokens. Click + to add one."}
          </div>
        )}
        {Object.entries(groups).map(([group, groupTokens]) => (
          <div key={group}>
            <div style={s.groupHeader}>{group} ({Object.keys(groupTokens).length})</div>
            {Object.entries(groupTokens).map(([path, token]) => {
              const resolvedInfo = resolved[path];
              const isSelected = selectedTokenPath === path;
              const isHovered = hoveredPath === path;
              const rawValue = String(token.$value);
              const resolvedValue = resolvedInfo ? String(resolvedInfo.resolved) : rawValue;
              const aliasVal = isAlias(rawValue);

              // ── Selected: show edit row ──────────────────────────────────
              if (isSelected) {
                return (
                  <EditRow
                    key={path}
                    setId={activeSetId!}
                    path={path}
                    token={token}
                    onClose={() => selectToken(null)}
                  />
                );
              }

              // ── Normal display row ───────────────────────────────────────
              return (
                <div
                  key={path}
                  style={{ ...s.row, ...(isHovered ? s.rowHover : {}) }}
                  onClick={() => { selectToken(path); setIsAdding(false); }}
                  onMouseEnter={() => setHoveredPath(path)}
                  onMouseLeave={() => setHoveredPath(null)}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: 4, minWidth: 0 }}>
                    {aliasVal && <span style={{ color: "#6c7086", fontSize: 9 }}>↗</span>}
                    <span style={s.tokenName} title={path}>
                      {path.split(".").slice(1).join(".") || path}
                    </span>
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: 4, minWidth: 0 }}>
                    {token.$type === "color" && (
                      <span style={{ ...s.colorSwatch, background: resolvedValue }} />
                    )}
                    <span style={s.tokenValue} title={rawValue}>{rawValue}</span>
                  </div>
                  <span style={{ ...s.tokenValue, color: "#585b70" }} title={resolvedValue}>
                    {resolvedValue !== rawValue ? resolvedValue : "—"}
                  </span>
                </div>
              );
            })}
          </div>
        ))}
      </div>

      {/* Footer */}
      <div style={{ padding: "6px 10px", borderTop: "1px solid #313244", background: "#181825", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <span style={{ fontSize: 9, color: "#6c7086" }}>{Object.keys(flat).length} tokens · {figmaVariables.length} Figma vars</span>
        <button
          style={{ background: "none", border: "none", color: "#6c7086", fontSize: 10, cursor: "pointer", textDecoration: "underline" }}
          onClick={saveTokens}
        >
          Save
        </button>
      </div>
    </div>
  );
}

import { useState } from "react";
import { usePluginStore } from "../../ui/store";

const s: Record<string, React.CSSProperties> = {
  panel: { width: 120, borderRight: "1px solid #313244", background: "#181825", display: "flex", flexDirection: "column", overflow: "hidden" },
  header: { padding: "8px 10px 4px", display: "flex", alignItems: "center", justifyContent: "space-between" },
  headerLabel: { fontSize: 9, textTransform: "uppercase", letterSpacing: "0.08em", color: "#6c7086", fontWeight: 600 },
  addBtn: { background: "none", border: "none", color: "#6c7086", cursor: "pointer", fontSize: 14, lineHeight: 1, padding: "0 2px" },
  list: { flex: 1, overflowY: "auto" },
  item: { padding: "5px 10px", fontSize: 11, cursor: "pointer", color: "#6c7086", display: "flex", alignItems: "center", gap: 4 },
  itemActive: { background: "#313244", color: "#cdd6f4" },
  input: { width: "100%", background: "#313244", border: "1px solid #45475a", borderRadius: 3, color: "#cdd6f4", fontSize: 11, padding: "3px 6px", outline: "none" },
};

export function TokenSetPanel() {
  const { tokenSets, activeSetId, setActiveSet, addTokenSet, removeTokenSet } = usePluginStore();
  const [isAdding, setIsAdding] = useState(false);
  const [newName, setNewName] = useState("");

  const commitAdd = () => {
    if (newName.trim()) addTokenSet(newName.trim());
    setNewName(""); setIsAdding(false);
  };

  return (
    <div style={s.panel}>
      <div style={s.header}>
        <span style={s.headerLabel}>Sets</span>
        <button style={s.addBtn} onClick={() => setIsAdding(true)}>+</button>
      </div>

      {isAdding && (
        <div style={{ padding: "4px 6px" }}>
          <input
            autoFocus
            style={s.input}
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder="Set name…"
            onKeyDown={(e) => { if (e.key === "Enter") commitAdd(); if (e.key === "Escape") setIsAdding(false); }}
            onBlur={commitAdd}
          />
        </div>
      )}

      <div style={s.list}>
        {tokenSets.length === 0 && (
          <div style={{ ...s.item, fontStyle: "italic", fontSize: 10 }}>No sets yet</div>
        )}
        {tokenSets.map((ts) => (
          <div
            key={ts.id}
            style={{ ...s.item, ...(activeSetId === ts.id ? s.itemActive : {}) }}
            onClick={() => setActiveSet(ts.id)}
            title={ts.name}
          >
            <span style={{ fontSize: 9, opacity: 0.6 }}>◻</span>
            <span style={{ flex: 1, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
              {ts.name}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

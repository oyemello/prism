import { usePluginStore } from "../../ui/store";

const s: Record<string, React.CSSProperties> = {
  root: { padding: 12, display: "flex", flexDirection: "column", gap: 10, height: "100%", overflowY: "auto" },
  label: { fontSize: 9, textTransform: "uppercase", letterSpacing: "0.08em", color: "#6c7086", fontWeight: 600 },
  addBtn: { background: "#cba6f7", border: "none", borderRadius: 4, color: "#1e1e2e", fontSize: 11, fontWeight: 600, padding: "5px 12px", cursor: "pointer", alignSelf: "flex-start" },
  themeCard: { background: "#313244", borderRadius: 6, padding: 10 },
  themeName: { fontSize: 12, fontWeight: 600, color: "#cdd6f4", marginBottom: 8 },
  setRow: { display: "flex", alignItems: "center", justifyContent: "space-between", padding: "3px 0" },
  setName: { fontSize: 11, color: "#cdd6f4" },
  statusSelect: { background: "#45475a", border: "none", borderRadius: 3, color: "#cdd6f4", fontSize: 10, padding: "2px 4px", cursor: "pointer" },
  emptyState: { color: "#6c7086", fontSize: 11, textAlign: "center", padding: 16 },
};

export function ThemePanel() {
  const { themes, tokenSets, addTheme, removeTheme, activeThemeId, setActiveTheme } = usePluginStore();

  return (
    <div style={s.root}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <span style={s.label}>Themes</span>
        <button style={s.addBtn} onClick={() => addTheme(`Theme ${themes.length + 1}`)}>+ Add Theme</button>
      </div>

      {themes.length === 0 ? (
        <div style={s.emptyState}>
          No themes yet. Themes let you combine token sets into modes like Light / Dark.
        </div>
      ) : (
        themes.map((theme) => (
          <div
            key={theme.id}
            style={{ ...s.themeCard, outline: activeThemeId === theme.id ? "1px solid #cba6f7" : "none" }}
            onClick={() => setActiveTheme(theme.id === activeThemeId ? null : theme.id)}
          >
            <div style={{ ...s.themeName, display: "flex", justifyContent: "space-between" }}>
              <span>{theme.name}</span>
              <button
                style={{ background: "none", border: "none", color: "#f38ba8", cursor: "pointer", fontSize: 10 }}
                onClick={(e) => { e.stopPropagation(); removeTheme(theme.id); }}
              >
                ✕
              </button>
            </div>

            {tokenSets.map((ts) => {
              const status = theme.selectedTokenSets[ts.id] ?? "disabled";
              return (
                <div key={ts.id} style={s.setRow} onClick={(e) => e.stopPropagation()}>
                  <span style={s.setName}>{ts.name}</span>
                  <select
                    style={s.statusSelect}
                    value={status}
                    onChange={(e) => {
                      // Update in store
                      const newStatus = e.target.value as "enabled" | "disabled" | "source";
                      theme.selectedTokenSets[ts.id] = newStatus;
                    }}
                  >
                    <option value="enabled">Enabled</option>
                    <option value="source">Source</option>
                    <option value="disabled">Disabled</option>
                  </select>
                </div>
              );
            })}

            {tokenSets.length === 0 && (
              <div style={{ fontSize: 10, color: "#6c7086" }}>No token sets to configure.</div>
            )}
          </div>
        ))
      )}
    </div>
  );
}

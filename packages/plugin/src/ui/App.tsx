import { useState, useEffect } from "react";
import { usePluginStore } from "./store";
import { TokenSetPanel } from "../components/sets/TokenSetPanel";
import { TokenTable } from "../components/tokens/TokenTable";
import { ThemePanel } from "../components/themes/ThemePanel";
import { SyncPanel } from "../components/sync/SyncPanel";
import { ExportPanel } from "../components/export/ExportPanel";
import type { PluginMessage } from "../plugin/messages";

type Tab = "tokens" | "themes" | "sync" | "export";

const TABS: { id: Tab; label: string }[] = [
  { id: "tokens", label: "Tokens" },
  { id: "themes", label: "Themes" },
  { id: "sync", label: "Sync" },
  { id: "export", label: "Export" },
];

export function App() {
  const [activeTab, setActiveTab] = useState<Tab>("tokens");
  const { setTokenSets, setFigmaVariables } = usePluginStore();

  // Listen for messages from the plugin sandbox
  useEffect(() => {
    const handler = (event: MessageEvent) => {
      const msg = event.data?.pluginMessage as PluginMessage | undefined;
      if (!msg) return;

      switch (msg.type) {
        case "INIT_DATA":
          if (msg.tokenSets) setTokenSets(msg.tokenSets);
          if (msg.figmaVariables) setFigmaVariables(msg.figmaVariables);
          break;
        case "VARIABLES_UPDATED":
          if (msg.figmaVariables) setFigmaVariables(msg.figmaVariables);
          break;
      }
    };

    window.addEventListener("message", handler);
    // Request initial data from plugin
    parent.postMessage({ pluginMessage: { type: "GET_INIT_DATA" } }, "*");

    return () => window.removeEventListener("message", handler);
  }, [setTokenSets, setFigmaVariables]);

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100vh" }}>
      {/* Header */}
      <div style={styles.header}>
        <div style={styles.logo}>⬡ Prism</div>
      </div>

      {/* Tab bar */}
      <div style={styles.tabBar}>
        {TABS.map((tab) => (
          <button
            key={tab.id}
            style={{
              ...styles.tab,
              ...(activeTab === tab.id ? styles.tabActive : {}),
            }}
            onClick={() => setActiveTab(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Content */}
      <div style={styles.content}>
        {activeTab === "tokens" && (
          <div style={{ display: "flex", height: "100%", overflow: "hidden" }}>
            <TokenSetPanel />
            <TokenTable />
          </div>
        )}
        {activeTab === "themes" && <ThemePanel />}
        {activeTab === "sync" && <SyncPanel />}
        {activeTab === "export" && <ExportPanel />}
      </div>
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  header: {
    display: "flex",
    alignItems: "center",
    padding: "8px 12px",
    borderBottom: "1px solid #313244",
    background: "#181825",
    gap: 8,
  },
  logo: {
    fontSize: 12,
    fontWeight: 600,
    color: "#cba6f7",
    letterSpacing: "-0.01em",
  },
  tabBar: {
    display: "flex",
    borderBottom: "1px solid #313244",
    background: "#181825",
  },
  tab: {
    flex: 1,
    padding: "6px 0",
    border: "none",
    background: "transparent",
    color: "#6c7086",
    fontSize: 11,
    cursor: "pointer",
    fontWeight: 500,
    transition: "color 0.1s",
  },
  tabActive: {
    color: "#cba6f7",
    borderBottom: "2px solid #cba6f7",
  },
  content: {
    flex: 1,
    overflow: "hidden",
  },
};

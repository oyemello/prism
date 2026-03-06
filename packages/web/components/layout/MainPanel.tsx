"use client";

import { useUiStore } from "@/lib/store/uiStore";
import { TokenList } from "@/components/tokens/TokenList";
import { GraphCanvas } from "@/components/graph/GraphCanvas";
import { ThemeEditor } from "@/components/themes/ThemeEditor";

export function MainPanel() {
  const { activeView } = useUiStore();

  return (
    <main className="flex-1 flex flex-col overflow-hidden">
      {activeView === "tokens" && <TokenList />}
      {activeView === "themes" && <ThemeEditor />}
      {activeView === "graph" && <GraphCanvas />}
    </main>
  );
}

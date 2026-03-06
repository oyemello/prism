"use client";

import { useUiStore } from "@/lib/store/uiStore";
import { TokenSetList } from "@/components/sets/TokenSetList";
import { ThemeManager } from "@/components/themes/ThemeManager";
import { ScrollArea } from "@/components/ui/scroll-area";

export function LeftSidebar() {
  const { activeView } = useUiStore();

  return (
    <aside className="w-56 border-r border-border flex flex-col bg-card shrink-0">
      <ScrollArea className="flex-1">
        {activeView === "tokens" && <TokenSetList />}
        {activeView === "themes" && <ThemeManager />}
        {activeView === "graph" && (
          <div className="p-3 text-xs text-muted-foreground">
            Select a node to configure it.
          </div>
        )}
      </ScrollArea>
    </aside>
  );
}

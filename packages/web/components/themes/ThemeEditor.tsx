"use client";

import { useThemeStore } from "@/lib/store/themeStore";
import { useTokenStore } from "@/lib/store/tokenStore";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { TokenSetStatus } from "@prism-ds/shared";
import { FileJson } from "lucide-react";

const STATUS_OPTIONS: TokenSetStatus[] = ["enabled", "disabled", "source"];

export function ThemeEditor() {
  const { themes, activeThemeId, setTokenSetStatus } = useThemeStore();
  const { tokenSets } = useTokenStore();

  const activeTheme = themes.find((t) => t.id === activeThemeId);

  if (!activeTheme) {
    return (
      <div className="flex items-center justify-center h-full text-sm text-muted-foreground p-8 text-center">
        Select a theme from the sidebar to configure it.
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full">
      <div className="px-4 py-3 border-b border-border shrink-0">
        <h2 className="text-sm font-medium">{activeTheme.name}</h2>
        {activeTheme.group && (
          <p className="text-xs text-muted-foreground mt-0.5">Group: {activeTheme.group}</p>
        )}
      </div>

      <ScrollArea className="flex-1">
        <div className="p-4 flex flex-col gap-3">
          <p className="text-xs text-muted-foreground">
            Configure which token sets are active for this theme and their roles.
          </p>

          {/* Column headers */}
          <div className="grid grid-cols-[1fr_80px_100px] items-center py-1.5 border-b border-border">
            <span className="text-[10px] uppercase tracking-wide text-muted-foreground font-medium">Token Set</span>
            <span className="text-[10px] uppercase tracking-wide text-muted-foreground font-medium">Active</span>
            <span className="text-[10px] uppercase tracking-wide text-muted-foreground font-medium">Role</span>
          </div>

          {tokenSets.map((ts) => {
            const status = activeTheme.selectedTokenSets[ts.id] ?? "disabled";
            const isEnabled = status !== "disabled";

            return (
              <div
                key={ts.id}
                className="grid grid-cols-[1fr_80px_100px] items-center py-2 border-b border-border/40"
              >
                <div className="flex items-center gap-2">
                  <FileJson className="w-3.5 h-3.5 text-muted-foreground" />
                  <span className="text-xs font-medium">{ts.name}</span>
                  <Badge variant="outline" className="text-[10px] h-4 px-1">
                    {Object.keys(ts.tokens).length} tokens
                  </Badge>
                </div>

                <Switch
                  checked={isEnabled}
                  onCheckedChange={(checked) =>
                    setTokenSetStatus(
                      activeTheme.id,
                      ts.id,
                      checked ? "enabled" : "disabled"
                    )
                  }
                />

                <Select
                  value={status}
                  onValueChange={(v) =>
                    setTokenSetStatus(activeTheme.id, ts.id, v as TokenSetStatus)
                  }
                  disabled={!isEnabled}
                >
                  <SelectTrigger className="h-7 text-xs">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="enabled" className="text-xs">Enabled</SelectItem>
                    <SelectItem value="source" className="text-xs">Source</SelectItem>
                    <SelectItem value="disabled" className="text-xs">Disabled</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            );
          })}

          {tokenSets.length === 0 && (
            <p className="text-xs text-muted-foreground italic py-4 text-center">
              No token sets found. Create token sets in the Tokens view first.
            </p>
          )}
        </div>
      </ScrollArea>
    </div>
  );
}

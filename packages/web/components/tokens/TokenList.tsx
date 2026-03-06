"use client";

import { useState, useMemo } from "react";
import { useTokenStore } from "@/lib/store/tokenStore";
import { useUiStore } from "@/lib/store/uiStore";
import { flattenTokens, resolveTokens, isAlias } from "@prism-ds/shared";
import type { DesignToken } from "@prism-ds/shared";
import { TokenRow } from "./TokenRow";
import { AddTokenDialog } from "./AddTokenDialog";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { Plus, ChevronRight, ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

export function TokenList() {
  const { tokenSets, activeSetId } = useTokenStore();
  const { searchQuery, selectedTokenPath, selectToken, toggleAddToken, isAddTokenOpen } = useUiStore();
  const [collapsedGroups, setCollapsedGroups] = useState<Set<string>>(new Set());

  const activeSet = tokenSets.find((ts) => ts.id === activeSetId);

  // Flatten all tokens for reference resolution
  const allFlat = useMemo(() => {
    const merged: Record<string, DesignToken> = {};
    for (const ts of tokenSets) {
      Object.assign(merged, flattenTokens(ts.tokens));
    }
    return merged;
  }, [tokenSets]);

  const resolved = useMemo(() => resolveTokens(allFlat), [allFlat]);

  // Flat tokens for the active set
  const flat = useMemo(
    () => (activeSet ? flattenTokens(activeSet.tokens) : {}),
    [activeSet]
  );

  // Filter by search
  const filtered = useMemo(() => {
    if (!searchQuery.trim()) return flat;
    const q = searchQuery.toLowerCase();
    return Object.fromEntries(
      Object.entries(flat).filter(
        ([path, token]) =>
          path.toLowerCase().includes(q) ||
          String(token.$value).toLowerCase().includes(q)
      )
    );
  }, [flat, searchQuery]);

  // Group by top-level key
  const groups = useMemo(() => {
    const g: Record<string, Record<string, DesignToken>> = {};
    for (const [path, token] of Object.entries(filtered)) {
      const top = path.split(".")[0];
      if (!g[top]) g[top] = {};
      g[top][path] = token;
    }
    return g;
  }, [filtered]);

  const toggleGroup = (group: string) => {
    setCollapsedGroups((prev) => {
      const next = new Set(prev);
      if (next.has(group)) next.delete(group);
      else next.add(group);
      return next;
    });
  };

  if (!activeSet) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-center p-8 gap-3">
        <p className="text-sm text-muted-foreground">
          No token set selected. Create or select one from the sidebar.
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-2 border-b border-border shrink-0">
        <div className="flex items-center gap-2">
          <h2 className="text-sm font-medium">{activeSet.name}</h2>
          <Badge variant="secondary" className="text-xs h-4 px-1.5">
            {Object.keys(flat).length}
          </Badge>
        </div>
        <Button
          size="sm"
          className="h-7 px-2.5 text-xs gap-1.5"
          onClick={toggleAddToken}
        >
          <Plus className="w-3.5 h-3.5" />
          Add Token
        </Button>
      </div>

      {/* Column headers */}
      <div className="grid grid-cols-[1fr_120px_80px_80px] items-center px-4 py-1.5 border-b border-border bg-muted/30 shrink-0">
        <span className="text-[10px] uppercase tracking-wide text-muted-foreground font-medium">Name</span>
        <span className="text-[10px] uppercase tracking-wide text-muted-foreground font-medium">Value</span>
        <span className="text-[10px] uppercase tracking-wide text-muted-foreground font-medium">Resolved</span>
        <span className="text-[10px] uppercase tracking-wide text-muted-foreground font-medium">Type</span>
      </div>

      {/* Token rows */}
      <ScrollArea className="flex-1">
        <div>
          {Object.entries(groups).length === 0 && (
            <div className="p-8 text-center text-sm text-muted-foreground">
              {searchQuery ? "No tokens match your search." : "No tokens yet. Add your first token."}
            </div>
          )}
          {Object.entries(groups).map(([group, groupTokens]) => {
            const isCollapsed = collapsedGroups.has(group);
            return (
              <div key={group}>
                {/* Group header */}
                <button
                  className="flex items-center gap-1.5 w-full px-4 py-1.5 text-xs font-medium text-muted-foreground hover:bg-accent/50 transition-colors border-b border-border/50"
                  onClick={() => toggleGroup(group)}
                >
                  {isCollapsed ? (
                    <ChevronRight className="w-3 h-3" />
                  ) : (
                    <ChevronDown className="w-3 h-3" />
                  )}
                  {group}
                  <Badge variant="outline" className="ml-1 text-[10px] h-3.5 px-1">
                    {Object.keys(groupTokens).length}
                  </Badge>
                </button>

                {/* Tokens in group */}
                {!isCollapsed &&
                  Object.entries(groupTokens).map(([path, token]) => (
                    <TokenRow
                      key={path}
                      path={path}
                      token={token}
                      resolvedInfo={resolved[path]}
                      isSelected={selectedTokenPath === path}
                      onClick={() => selectToken(path)}
                    />
                  ))}
              </div>
            );
          })}
        </div>
      </ScrollArea>

      {isAddTokenOpen && <AddTokenDialog setId={activeSetId!} />}
    </div>
  );
}

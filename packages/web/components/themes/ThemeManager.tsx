"use client";

import { useState } from "react";
import { useThemeStore } from "@/lib/store/themeStore";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Plus, MoreHorizontal, Trash2, Layers } from "lucide-react";
import { cn } from "@/lib/utils";

export function ThemeManager() {
  const { themes, activeThemeId, addTheme, removeTheme, setActiveTheme, getThemeGroups } = useThemeStore();
  const [isAdding, setIsAdding] = useState(false);
  const [newName, setNewName] = useState("");
  const [newGroup, setNewGroup] = useState("");

  const groups = getThemeGroups();

  const commitAdd = () => {
    if (newName.trim()) {
      addTheme(newName.trim(), newGroup.trim() || undefined);
      setNewName("");
      setNewGroup("");
    }
    setIsAdding(false);
  };

  return (
    <div className="flex flex-col">
      <div className="flex items-center justify-between px-3 py-2 border-b border-border">
        <span className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
          Themes
        </span>
        <Button
          variant="ghost"
          size="icon"
          className="h-5 w-5"
          onClick={() => setIsAdding(true)}
        >
          <Plus className="w-3 h-3" />
        </Button>
      </div>

      {isAdding && (
        <div className="px-2 py-2 border-b border-border flex flex-col gap-1.5">
          <Input
            autoFocus
            placeholder="Theme name…"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            className="h-6 text-xs"
          />
          <Input
            placeholder="Group (optional)…"
            value={newGroup}
            onChange={(e) => setNewGroup(e.target.value)}
            className="h-6 text-xs"
            onKeyDown={(e) => {
              if (e.key === "Enter") commitAdd();
              if (e.key === "Escape") setIsAdding(false);
            }}
          />
          <div className="flex gap-1">
            <Button size="sm" className="h-6 text-xs flex-1" onClick={commitAdd}>Add</Button>
            <Button size="sm" variant="outline" className="h-6 text-xs" onClick={() => setIsAdding(false)}>Cancel</Button>
          </div>
        </div>
      )}

      <div className="py-1">
        {themes.length === 0 && (
          <p className="px-3 py-2 text-xs text-muted-foreground italic">
            No themes yet.
          </p>
        )}
        {Object.entries(groups).map(([groupName, groupThemes]) => (
          <div key={groupName}>
            <div className="px-3 py-1 text-[10px] uppercase tracking-wide text-muted-foreground font-medium">
              {groupName}
            </div>
            {groupThemes.map((theme) => (
              <div
                key={theme.id}
                className={cn(
                  "group flex items-center gap-1.5 px-3 py-1.5 cursor-pointer hover:bg-accent/50 transition-colors",
                  activeThemeId === theme.id && "bg-accent"
                )}
                onClick={() => setActiveTheme(theme.id)}
              >
                <Layers className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
                <span className="text-xs flex-1 truncate">{theme.name}</span>

                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-5 w-5 opacity-0 group-hover:opacity-100"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <MoreHorizontal className="w-3 h-3" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-32">
                    <DropdownMenuItem
                      className="text-xs text-destructive focus:text-destructive"
                      onClick={(e) => { e.stopPropagation(); removeTheme(theme.id); }}
                    >
                      <Trash2 className="w-3 h-3 mr-2" />
                      Delete
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

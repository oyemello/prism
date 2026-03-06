"use client";

import { useState } from "react";
import { useUiStore } from "@/lib/store/uiStore";
import { useProjectStore } from "@/lib/store/projectStore";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import {
  Hexagon, Layers, GitBranch, Download, Search, Zap, Moon, Sun,
  ChevronDown, Plus, Check, Loader2,
} from "lucide-react";
import { useTheme } from "next-themes";
import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  { id: "tokens" as const, label: "Tokens",  icon: Hexagon },
  { id: "themes" as const, label: "Themes",  icon: Layers  },
  { id: "graph"  as const, label: "Graph",   icon: Zap     },
] as const;

export function TopBar() {
  const { activeView, setActiveView, setSearchQuery, searchQuery, toggleSyncModal, toggleExportModal } = useUiStore();
  const { projects, activeProjectId, switchProject, createProject, isSaving, lastSavedAt } = useProjectStore();
  const { theme, setTheme } = useTheme();

  const [projectMenuOpen, setProjectMenuOpen] = useState(false);
  const [creatingProject, setCreatingProject] = useState(false);
  const [newProjectName, setNewProjectName] = useState("");

  const activeProject = projects.find((p) => p.id === activeProjectId);

  async function handleCreateProject() {
    if (!newProjectName.trim()) return;
    setCreatingProject(false);
    const project = await createProject(newProjectName.trim());
    await switchProject(project.id);
    setNewProjectName("");
    setProjectMenuOpen(false);
  }

  return (
    <header className="flex items-center h-12 px-3 border-b border-border bg-card gap-2 shrink-0">
      {/* Logo */}
      <div className="flex items-center gap-2 mr-1">
        <div className="w-6 h-6 rounded bg-primary flex items-center justify-center">
          <Hexagon className="w-3.5 h-3.5 text-primary-foreground" />
        </div>
        <span className="font-semibold text-sm">Prism</span>
      </div>

      {/* Project selector */}
      <div className="relative">
        <Button
          variant="ghost"
          size="sm"
          className="h-7 px-2 text-xs gap-1 text-muted-foreground hover:text-foreground max-w-[140px]"
          onClick={() => setProjectMenuOpen((o) => !o)}
        >
          <span className="truncate">{activeProject?.name ?? "No project"}</span>
          <ChevronDown className="w-3 h-3 shrink-0" />
        </Button>

        {projectMenuOpen && (
          <div className="absolute top-full left-0 mt-1 w-52 bg-popover border border-border rounded-md shadow-lg z-50 py-1">
            {projects.map((p) => (
              <button
                key={p.id}
                className={cn(
                  "w-full text-left px-3 py-1.5 text-xs hover:bg-accent flex items-center gap-2",
                  p.id === activeProjectId && "text-primary"
                )}
                onClick={async () => {
                  await switchProject(p.id);
                  setProjectMenuOpen(false);
                }}
              >
                {p.id === activeProjectId && <Check className="w-3 h-3 shrink-0" />}
                <span className={cn("truncate", p.id !== activeProjectId && "pl-5")}>{p.name}</span>
              </button>
            ))}

            <Separator className="my-1" />

            {creatingProject ? (
              <div className="px-2 py-1.5 flex gap-1">
                <Input
                  autoFocus
                  value={newProjectName}
                  onChange={(e) => setNewProjectName(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") handleCreateProject();
                    if (e.key === "Escape") setCreatingProject(false);
                  }}
                  placeholder="Project name…"
                  className="h-6 text-xs"
                />
                <Button size="sm" className="h-6 px-2 text-xs" onClick={handleCreateProject}>
                  Add
                </Button>
              </div>
            ) : (
              <button
                className="w-full text-left px-3 py-1.5 text-xs hover:bg-accent flex items-center gap-2 text-muted-foreground"
                onClick={() => setCreatingProject(true)}
              >
                <Plus className="w-3 h-3" /> New project
              </button>
            )}
          </div>
        )}
      </div>

      {/* Save indicator */}
      <div className="text-[10px] text-muted-foreground flex items-center gap-1 min-w-[60px]">
        {isSaving ? (
          <><Loader2 className="w-3 h-3 animate-spin" /> Saving…</>
        ) : lastSavedAt ? (
          <span title={lastSavedAt.toLocaleTimeString()}>Saved</span>
        ) : null}
      </div>

      <Separator orientation="vertical" className="h-6" />

      {/* Nav */}
      <nav className="flex items-center gap-0.5">
        {NAV_ITEMS.map(({ id, label, icon: Icon }) => (
          <Button
            key={id}
            variant="ghost"
            size="sm"
            className={cn(
              "h-7 px-2.5 text-xs gap-1.5",
              activeView === id && "bg-accent text-accent-foreground"
            )}
            onClick={() => setActiveView(id)}
          >
            <Icon className="w-3.5 h-3.5" />
            {label}
          </Button>
        ))}
      </nav>

      <Separator orientation="vertical" className="h-6" />

      {/* Search */}
      <div className="relative flex-1 max-w-xs">
        <Search className="absolute left-2 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
        <Input
          placeholder="Search tokens…"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="h-7 pl-7 text-xs"
        />
      </div>

      <div className="flex-1" />

      {/* Actions */}
      <div className="flex items-center gap-1">
        <Button variant="ghost" size="sm" className="h-7 px-2.5 text-xs gap-1.5" onClick={toggleSyncModal}>
          <GitBranch className="w-3.5 h-3.5" /> Sync
        </Button>
        <Button variant="ghost" size="sm" className="h-7 px-2.5 text-xs gap-1.5" onClick={toggleExportModal}>
          <Download className="w-3.5 h-3.5" /> Export
        </Button>
        <Separator orientation="vertical" className="h-6" />
        <Button
          variant="ghost" size="icon" className="h-7 w-7"
          onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
        >
          {theme === "dark" ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
        </Button>
      </div>

      {/* Close project menu on outside click */}
      {projectMenuOpen && (
        <div className="fixed inset-0 z-40" onClick={() => setProjectMenuOpen(false)} />
      )}
    </header>
  );
}

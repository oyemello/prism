"use client";

import { useState } from "react";
import { useTokenStore } from "@/lib/store/tokenStore";
import { useUiStore } from "@/lib/store/uiStore";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Plus, MoreHorizontal, Pencil, Trash2, FileJson } from "lucide-react";
import { cn } from "@/lib/utils";

export function TokenSetList() {
  const { tokenSets, activeSetId, addTokenSet, removeTokenSet, renameTokenSet, setActiveSet } = useTokenStore();
  const { toggleAddSet } = useUiStore();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editValue, setEditValue] = useState("");
  const [newSetName, setNewSetName] = useState("");
  const [isAdding, setIsAdding] = useState(false);

  const startEdit = (id: string, name: string) => {
    setEditingId(id);
    setEditValue(name);
  };

  const commitEdit = () => {
    if (editingId && editValue.trim()) {
      renameTokenSet(editingId, editValue.trim());
    }
    setEditingId(null);
  };

  const commitAdd = () => {
    if (newSetName.trim()) {
      addTokenSet(newSetName.trim());
      setNewSetName("");
    }
    setIsAdding(false);
  };

  return (
    <div className="flex flex-col">
      <div className="flex items-center justify-between px-3 py-2 border-b border-border">
        <span className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
          Token Sets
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

      {/* New set input */}
      {isAdding && (
        <div className="px-2 py-1.5 border-b border-border">
          <Input
            autoFocus
            placeholder="Set name…"
            value={newSetName}
            onChange={(e) => setNewSetName(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") commitAdd();
              if (e.key === "Escape") setIsAdding(false);
            }}
            onBlur={commitAdd}
            className="h-6 text-xs"
          />
        </div>
      )}

      {/* Sets */}
      <div className="py-1">
        {tokenSets.length === 0 && (
          <p className="px-3 py-2 text-xs text-muted-foreground italic">
            No token sets. Add one to get started.
          </p>
        )}
        {tokenSets.map((ts) => (
          <div
            key={ts.id}
            className={cn(
              "group flex items-center gap-1.5 px-2 py-1.5 cursor-pointer hover:bg-accent/50 transition-colors",
              activeSetId === ts.id && "bg-accent"
            )}
            onClick={() => setActiveSet(ts.id)}
          >
            <FileJson className="w-3.5 h-3.5 text-muted-foreground shrink-0" />

            {editingId === ts.id ? (
              <Input
                autoFocus
                value={editValue}
                onChange={(e) => setEditValue(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") commitEdit();
                  if (e.key === "Escape") setEditingId(null);
                }}
                onBlur={commitEdit}
                className="h-5 text-xs flex-1"
                onClick={(e) => e.stopPropagation()}
              />
            ) : (
              <span className="text-xs flex-1 truncate">{ts.name}</span>
            )}

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-5 w-5 opacity-0 group-hover:opacity-100 shrink-0"
                  onClick={(e) => e.stopPropagation()}
                >
                  <MoreHorizontal className="w-3 h-3" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-36">
                <DropdownMenuItem
                  className="text-xs"
                  onClick={(e) => { e.stopPropagation(); startEdit(ts.id, ts.name); }}
                >
                  <Pencil className="w-3 h-3 mr-2" />
                  Rename
                </DropdownMenuItem>
                <DropdownMenuItem
                  className="text-xs text-destructive focus:text-destructive"
                  onClick={(e) => { e.stopPropagation(); removeTokenSet(ts.id); }}
                >
                  <Trash2 className="w-3 h-3 mr-2" />
                  Delete
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        ))}
      </div>
    </div>
  );
}

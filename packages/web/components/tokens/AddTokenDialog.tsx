"use client";

import { useState } from "react";
import { useTokenStore } from "@/lib/store/tokenStore";
import { useUiStore } from "@/lib/store/uiStore";
import { TOKEN_TYPE_CONFIGS } from "@prism-ds/shared";
import type { TokenType } from "@prism-ds/shared";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";

interface AddTokenDialogProps {
  setId: string;
}

export function AddTokenDialog({ setId }: AddTokenDialogProps) {
  const { addToken } = useTokenStore();
  const { toggleAddToken } = useUiStore();
  const [name, setName] = useState("");
  const [value, setValue] = useState("");
  const [type, setType] = useState<TokenType>("color");
  const [description, setDescription] = useState("");

  const typeConfig = TOKEN_TYPE_CONFIGS[type];

  const handleSubmit = () => {
    if (!name.trim() || !value.trim()) {
      toast.error("Name and value are required.");
      return;
    }
    addToken(setId, name.trim(), {
      $value: value.trim(),
      $type: type,
      $description: description || undefined,
    });
    toast.success(`Token "${name}" created.`);
    toggleAddToken();
  };

  return (
    <Dialog open onOpenChange={toggleAddToken}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-sm">Add Token</DialogTitle>
        </DialogHeader>

        <div className="grid gap-3 py-2">
          <div className="grid gap-1.5">
            <Label className="text-xs">Name</Label>
            <Input
              autoFocus
              placeholder="colors.primary.500"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="text-xs font-mono"
              onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
            />
            <p className="text-[10px] text-muted-foreground">
              Use dots for nesting: <code>group.subgroup.name</code>
            </p>
          </div>

          <div className="grid gap-1.5">
            <Label className="text-xs">Type</Label>
            <Select value={type} onValueChange={(v) => setType(v as TokenType)}>
              <SelectTrigger className="text-xs h-8">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {Object.values(TOKEN_TYPE_CONFIGS).map((cfg) => (
                  <SelectItem key={cfg.type} value={cfg.type} className="text-xs">
                    {cfg.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="grid gap-1.5">
            <Label className="text-xs">Value</Label>
            <Input
              placeholder={typeConfig?.example ?? "Enter value…"}
              value={value}
              onChange={(e) => setValue(e.target.value)}
              className="text-xs font-mono"
              onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
            />
            <p className="text-[10px] text-muted-foreground">
              {typeConfig?.valueHint}. Use <code>{"{group.name}"}</code> for references.
            </p>
          </div>

          <div className="grid gap-1.5">
            <Label className="text-xs">Description (optional)</Label>
            <Input
              placeholder="What this token represents…"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="text-xs"
            />
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" size="sm" onClick={toggleAddToken}>
            Cancel
          </Button>
          <Button size="sm" onClick={handleSubmit}>
            Add Token
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

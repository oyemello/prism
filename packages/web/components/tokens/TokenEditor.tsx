"use client";

import { useState, useEffect } from "react";
import { useTokenStore } from "@/lib/store/tokenStore";
import { useUiStore } from "@/lib/store/uiStore";
import { TOKEN_TYPE_CONFIGS, isAlias, resolveTokens } from "@prism-ds/shared";
import type { DesignToken, TokenType } from "@prism-ds/shared";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { Link2, Check, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

interface TokenEditorProps {
  path: string;
  token: DesignToken;
  allTokens: Record<string, DesignToken>;
}

export function TokenEditor({ path, token, allTokens }: TokenEditorProps) {
  const { activeSetId, updateToken, deleteToken, renameToken } = useTokenStore();
  const { selectToken } = useUiStore();

  const [name, setName] = useState(path);
  const [value, setValue] = useState(String(token.$value));
  const [type, setType] = useState<TokenType>(token.$type ?? "string");
  const [description, setDescription] = useState(token.$description ?? "");
  const [dirty, setDirty] = useState(false);

  useEffect(() => {
    setName(path);
    setValue(String(token.$value));
    setType(token.$type ?? "string");
    setDescription(token.$description ?? "");
    setDirty(false);
  }, [path, token]);

  const resolved = resolveTokens(allTokens);
  const resolvedInfo = resolved[path];
  const typeConfig = TOKEN_TYPE_CONFIGS[type];
  const isAliasValue = isAlias(value);

  const handleSave = () => {
    if (!activeSetId) return;
    if (name !== path) {
      renameToken(activeSetId, path, name);
      selectToken(name);
    }
    updateToken(activeSetId, name !== path ? name : path, {
      $value: value,
      $type: type,
      $description: description || undefined,
    });
    setDirty(false);
    toast.success("Token updated.");
  };

  const handleDelete = () => {
    if (!activeSetId) return;
    deleteToken(activeSetId, path);
    selectToken(null);
    toast.success(`Token "${path}" deleted.`);
  };

  return (
    <div className="flex flex-col gap-4">
      {/* Header */}
      <div>
        <div className="flex items-center gap-2 mb-1">
          <Badge variant="outline" className="text-[10px] px-1.5">
            {typeConfig?.label ?? type}
          </Badge>
          {isAliasValue && (
            <div className="flex items-center gap-1 text-[10px] text-muted-foreground">
              <Link2 className="w-3 h-3" />
              alias
            </div>
          )}
        </div>

        {/* Color preview */}
        {type === "color" && resolvedInfo && (
          <div
            className="w-full h-12 rounded-md border border-border mb-2"
            style={{ background: String(resolvedInfo.resolved) }}
          />
        )}
      </div>

      <Separator />

      {/* Fields */}
      <div className="grid gap-3">
        <div className="grid gap-1.5">
          <Label className="text-xs">Name</Label>
          <Input
            value={name}
            onChange={(e) => { setName(e.target.value); setDirty(true); }}
            className="text-xs font-mono h-7"
          />
        </div>

        <div className="grid gap-1.5">
          <Label className="text-xs">Type</Label>
          <Select value={type} onValueChange={(v) => { setType(v as TokenType); setDirty(true); }}>
            <SelectTrigger className="text-xs h-7">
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
          {type === "color" ? (
            <div className="flex gap-1.5">
              <input
                type="color"
                value={isAliasValue ? "#888888" : value}
                disabled={isAliasValue}
                onChange={(e) => { setValue(e.target.value); setDirty(true); }}
                className="w-8 h-7 rounded border border-border cursor-pointer p-0.5 bg-transparent"
              />
              <Input
                value={value}
                onChange={(e) => { setValue(e.target.value); setDirty(true); }}
                className="text-xs font-mono h-7 flex-1"
                placeholder="#000000 or {token.ref}"
              />
            </div>
          ) : (
            <Input
              value={value}
              onChange={(e) => { setValue(e.target.value); setDirty(true); }}
              className="text-xs font-mono h-7"
              placeholder={typeConfig?.example}
            />
          )}
          {isAliasValue && resolvedInfo && (
            <p className="text-[10px] text-muted-foreground">
              → resolves to: <code>{String(resolvedInfo.resolved)}</code>
            </p>
          )}
        </div>

        <div className="grid gap-1.5">
          <Label className="text-xs">Description</Label>
          <Textarea
            value={description}
            onChange={(e) => { setDescription(e.target.value); setDirty(true); }}
            className="text-xs resize-none h-16"
            placeholder="What this token represents…"
          />
        </div>
      </div>

      <Separator />

      {/* Actions */}
      <div className="flex items-center gap-2">
        <Button
          size="sm"
          className={cn("flex-1 h-7 text-xs gap-1.5", !dirty && "opacity-50")}
          onClick={handleSave}
          disabled={!dirty}
        >
          <Check className="w-3.5 h-3.5" />
          Save
        </Button>
        <Button
          size="sm"
          variant="destructive"
          className="h-7 w-7 p-0"
          onClick={handleDelete}
        >
          <Trash2 className="w-3.5 h-3.5" />
        </Button>
      </div>
    </div>
  );
}

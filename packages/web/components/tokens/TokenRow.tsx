"use client";

import type { DesignToken, TokenType } from "@prism-ds/shared";
import { isAlias } from "@prism-ds/shared";
import { TOKEN_TYPE_CONFIGS } from "@prism-ds/shared";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { Link2 } from "lucide-react";

interface TokenRowProps {
  path: string;
  token: DesignToken;
  resolvedInfo?: {
    resolved: string | number | boolean;
    type: TokenType | undefined;
    isAlias: boolean;
    aliasTarget?: string;
  };
  isSelected: boolean;
  onClick: () => void;
}

export function TokenRow({ path, token, resolvedInfo, isSelected, onClick }: TokenRowProps) {
  const name = path.split(".").slice(1).join(".") || path;
  const rawValue = token.$value;
  const type = token.$type ?? resolvedInfo?.type;
  const typeConfig = type ? TOKEN_TYPE_CONFIGS[type] : null;
  const isAliasValue = typeof rawValue === "string" && isAlias(rawValue);
  const resolvedValue = resolvedInfo?.resolved;

  return (
    <div
      className={cn(
        "grid grid-cols-[1fr_120px_80px_80px] items-center px-4 py-1.5 border-b border-border/40 cursor-pointer hover:bg-accent/50 transition-colors group",
        isSelected && "bg-accent"
      )}
      onClick={onClick}
    >
      {/* Name */}
      <div className="flex items-center gap-1.5 min-w-0">
        {isAliasValue && <Link2 className="w-3 h-3 text-muted-foreground shrink-0" />}
        <span className="text-xs truncate font-mono">{name}</span>
      </div>

      {/* Raw Value */}
      <div className="flex items-center gap-1.5 min-w-0">
        {type === "color" && typeof resolvedValue === "string" && (
          <span
            className="w-3.5 h-3.5 rounded-full border border-border shrink-0"
            style={{ background: resolvedValue }}
          />
        )}
        <span className="text-xs truncate text-muted-foreground font-mono">
          {String(rawValue)}
        </span>
      </div>

      {/* Resolved Value */}
      <div className="flex items-center gap-1 min-w-0">
        {type === "color" && typeof resolvedValue === "string" && resolvedValue !== String(rawValue) && (
          <span
            className="w-3 h-3 rounded-full border border-border shrink-0"
            style={{ background: resolvedValue }}
          />
        )}
        <span className="text-xs truncate text-muted-foreground/70">
          {resolvedValue !== undefined && resolvedValue !== String(rawValue)
            ? String(resolvedValue)
            : "—"}
        </span>
      </div>

      {/* Type */}
      <div>
        {typeConfig && (
          <Badge variant="outline" className="text-[10px] h-4 px-1 font-normal">
            {typeConfig.label}
          </Badge>
        )}
      </div>
    </div>
  );
}

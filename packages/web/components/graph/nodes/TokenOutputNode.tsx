"use client";

import { Handle, Position, type NodeProps } from "reactflow";
import { Badge } from "@/components/ui/badge";

export function TokenOutputNode({ data, selected }: NodeProps) {
  const { tokens, setName } = data as { tokens: Record<string, string>; setName: string };
  const entries = Object.entries(tokens).slice(0, 6);

  return (
    <div
      className="rounded-lg border bg-card shadow-sm w-52"
      style={{ borderColor: selected ? "hsl(var(--primary))" : "hsl(var(--border))" }}
    >
      <div className="px-3 py-2 border-b border-border flex items-center gap-2">
        <span className="text-xs font-medium flex-1">Token Output</span>
        <Badge variant="secondary" className="text-[10px] px-1.5">
          {Object.keys(tokens).length} tokens
        </Badge>
      </div>

      <div className="p-2 flex flex-col gap-1">
        {entries.length > 0 ? (
          entries.map(([step, color]) => (
            <div key={step} className="flex items-center gap-2">
              <span
                className="w-3 h-3 rounded-full border border-border shrink-0"
                style={{ background: color }}
              />
              <span className="text-[10px] font-mono text-muted-foreground">{step}</span>
              <span className="text-[10px] font-mono ml-auto">{color}</span>
            </div>
          ))
        ) : (
          <p className="text-[10px] text-muted-foreground py-1 text-center">
            No tokens yet. Run the graph.
          </p>
        )}
        {Object.keys(tokens).length > 6 && (
          <p className="text-[10px] text-muted-foreground text-center">
            +{Object.keys(tokens).length - 6} more…
          </p>
        )}
        <div className="mt-1 pt-1 border-t border-border">
          <span className="text-[10px] text-muted-foreground">Set: </span>
          <span className="text-[10px] font-mono">{setName}</span>
        </div>
      </div>

      <Handle type="target" position={Position.Left} className="!bg-primary !w-2.5 !h-2.5" />
    </div>
  );
}

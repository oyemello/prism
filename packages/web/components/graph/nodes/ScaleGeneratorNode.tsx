"use client";

import { Handle, Position, type NodeProps } from "reactflow";

export function ScaleGeneratorNode({ data, selected }: NodeProps) {
  const { scale, label } = data as { scale: Record<string, string>; label: string };
  const steps = Object.entries(scale);

  return (
    <div
      className="rounded-lg border bg-card shadow-sm w-52"
      style={{ borderColor: selected ? "hsl(var(--primary))" : "hsl(var(--border))" }}
    >
      <div className="px-3 py-2 border-b border-border">
        <span className="text-xs font-medium">{label}</span>
        <p className="text-[10px] text-muted-foreground">Scale Generator</p>
      </div>

      <div className="p-2">
        {steps.length > 0 ? (
          <div className="flex gap-0.5 rounded overflow-hidden h-5">
            {steps.map(([step, color]) => (
              <div
                key={step}
                className="flex-1 group relative"
                style={{ background: color }}
                title={`${step}: ${color}`}
              />
            ))}
          </div>
        ) : (
          <p className="text-[10px] text-muted-foreground py-1 text-center">
            Connect a color input & run graph
          </p>
        )}
        {steps.length > 0 && (
          <div className="flex justify-between mt-1">
            <span className="text-[9px] text-muted-foreground">50</span>
            <span className="text-[9px] text-muted-foreground">950</span>
          </div>
        )}
      </div>

      <Handle type="target" position={Position.Left} className="!bg-primary !w-2.5 !h-2.5" />
      <Handle type="source" position={Position.Right} className="!bg-primary !w-2.5 !h-2.5" />
    </div>
  );
}

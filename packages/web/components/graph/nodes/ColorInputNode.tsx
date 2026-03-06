"use client";

import { Handle, Position, type NodeProps } from "reactflow";
import { isLightColor } from "@prism-ds/shared";

export function ColorInputNode({ data, selected }: NodeProps) {
  const { color, label } = data as { color: string; label: string };
  const textColor = isLightColor(color) ? "#000" : "#fff";

  return (
    <div
      className="rounded-lg border-2 overflow-hidden shadow-sm w-44"
      style={{ borderColor: selected ? color : "transparent" }}
    >
      {/* Color preview */}
      <div
        className="h-12 flex items-center justify-center"
        style={{ background: color }}
      >
        <span className="text-xs font-mono font-medium" style={{ color: textColor }}>
          {color}
        </span>
      </div>

      {/* Controls */}
      <div className="bg-card p-2 flex flex-col gap-1.5">
        <span className="text-[10px] uppercase tracking-wide text-muted-foreground font-medium">
          {label}
        </span>
        <input
          type="color"
          value={color}
          onChange={(e) => {
            // Update happens via node data — React Flow handles this
            data.color = e.target.value;
          }}
          className="w-full h-6 rounded border border-border cursor-pointer"
        />
      </div>

      <Handle type="source" position={Position.Right} className="!bg-primary !w-2.5 !h-2.5" />
    </div>
  );
}

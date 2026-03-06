"use client";

import dynamic from "next/dynamic";

// React Flow must be loaded client-side only
const GraphCanvasInner = dynamic(() => import("./GraphCanvasInner"), {
  ssr: false,
  loading: () => (
    <div className="flex-1 flex items-center justify-center text-sm text-muted-foreground">
      Loading graph engine…
    </div>
  ),
});

export function GraphCanvas() {
  return <GraphCanvasInner />;
}

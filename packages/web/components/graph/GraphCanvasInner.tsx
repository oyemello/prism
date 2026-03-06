"use client";

import { useCallback, useState } from "react";
import ReactFlow, {
  Background,
  Controls,
  MiniMap,
  addEdge,
  useNodesState,
  useEdgesState,
  type Connection,
  type Node,
  type Edge,
  BackgroundVariant,
} from "reactflow";
import "reactflow/dist/style.css";
import { ColorInputNode } from "./nodes/ColorInputNode";
import { ScaleGeneratorNode } from "./nodes/ScaleGeneratorNode";
import { TokenOutputNode } from "./nodes/TokenOutputNode";
import { Button } from "@/components/ui/button";
import { Plus, Zap } from "lucide-react";
import { useTokenStore } from "@/lib/store/tokenStore";
import { generateColorScale } from "@prism-ds/shared";
import { toast } from "sonner";

const nodeTypes = {
  colorInput: ColorInputNode,
  scaleGenerator: ScaleGeneratorNode,
  tokenOutput: TokenOutputNode,
};

const initialNodes: Node[] = [
  {
    id: "color-1",
    type: "colorInput",
    position: { x: 80, y: 200 },
    data: { color: "#6366f1", label: "Base Color" },
  },
  {
    id: "scale-1",
    type: "scaleGenerator",
    position: { x: 320, y: 160 },
    data: { scale: {}, label: "Color Scale" },
  },
  {
    id: "output-1",
    type: "tokenOutput",
    position: { x: 580, y: 160 },
    data: { tokens: {}, setName: "generated" },
  },
];

const initialEdges: Edge[] = [
  { id: "e1", source: "color-1", target: "scale-1", animated: true },
  { id: "e2", source: "scale-1", target: "output-1", animated: true },
];

export default function GraphCanvasInner() {
  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);
  const { addTokenSet, addToken, tokenSets } = useTokenStore();
  const getTokenStore = useTokenStore.getState;

  const onConnect = useCallback(
    (connection: Connection) => setEdges((eds) => addEdge({ ...connection, animated: true }, eds)),
    [setEdges]
  );

  // Propagate data through the graph
  const runGraph = useCallback(() => {
    let updatedNodes = [...nodes];

    // Find color input nodes
    const colorNodes = updatedNodes.filter((n) => n.type === "colorInput");
    const scaleNodes = updatedNodes.filter((n) => n.type === "scaleGenerator");
    const outputNodes = updatedNodes.filter((n) => n.type === "tokenOutput");

    // For each scale node, find its connected color input
    for (const scaleNode of scaleNodes) {
      const incomingEdge = edges.find((e) => e.target === scaleNode.id);
      if (!incomingEdge) continue;
      const colorNode = colorNodes.find((n) => n.id === incomingEdge.source);
      if (!colorNode) continue;

      const scale = generateColorScale(colorNode.data.color);
      updatedNodes = updatedNodes.map((n) =>
        n.id === scaleNode.id ? { ...n, data: { ...n.data, scale } } : n
      );

      // Find connected output node
      const outEdge = edges.find((e) => e.source === scaleNode.id);
      if (!outEdge) continue;
      const outputNode = outputNodes.find((n) => n.id === outEdge.target);
      if (!outputNode) continue;

      updatedNodes = updatedNodes.map((n) =>
        n.id === outputNode.id ? { ...n, data: { ...n.data, tokens: scale } } : n
      );
    }

    setNodes(updatedNodes);
    toast.success("Graph executed successfully.");
  }, [nodes, edges, setNodes]);

  const applyToTokenSet = useCallback(() => {
    const outputNode = nodes.find((n) => n.type === "tokenOutput");
    if (!outputNode || !outputNode.data.tokens || Object.keys(outputNode.data.tokens).length === 0) {
      toast.error("Run the graph first to generate tokens.");
      return;
    }

    const setName = outputNode.data.setName ?? "generated";
    addTokenSet(setName);

    // Read fresh state after addTokenSet mutated the store
    const freshSets = getTokenStore().tokenSets;
    const newSet = freshSets.find((ts) => ts.name === setName);
    if (!newSet) {
      toast.error("Could not create token set.");
      return;
    }

    for (const [step, color] of Object.entries(outputNode.data.tokens)) {
      addToken(newSet.id, `${setName}.${step}`, {
        $value: color as string,
        $type: "color",
      });
    }

    toast.success(`${Object.keys(outputNode.data.tokens).length} tokens added to set "${setName}".`);
  }, [nodes, tokenSets, addTokenSet, addToken, getTokenStore]);

  const addColorNode = () => {
    const id = `color-${Date.now()}`;
    setNodes((ns) => [
      ...ns,
      {
        id,
        type: "colorInput",
        position: { x: 80, y: 80 + ns.length * 80 },
        data: { color: "#22c55e", label: "Base Color" },
      },
    ]);
  };

  return (
    <div className="flex-1 flex flex-col h-full">
      {/* Toolbar */}
      <div className="flex items-center gap-2 px-3 py-2 border-b border-border shrink-0">
        <span className="text-xs font-medium">Graph Engine</span>
        <div className="flex-1" />
        <Button variant="outline" size="sm" className="h-7 text-xs gap-1.5" onClick={addColorNode}>
          <Plus className="w-3.5 h-3.5" />
          Color Node
        </Button>
        <Button variant="outline" size="sm" className="h-7 text-xs gap-1.5" onClick={runGraph}>
          <Zap className="w-3.5 h-3.5" />
          Run Graph
        </Button>
        <Button size="sm" className="h-7 text-xs" onClick={applyToTokenSet}>
          Apply to Token Set
        </Button>
      </div>

      <div className="flex-1">
        <ReactFlow
          nodes={nodes}
          edges={edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onConnect={onConnect}
          nodeTypes={nodeTypes}
          fitView
          className="bg-background"
        >
          <Background variant={BackgroundVariant.Dots} gap={16} size={1} className="opacity-30" />
          <Controls className="bg-card border border-border rounded-md" />
          <MiniMap className="bg-card border border-border rounded-md" />
        </ReactFlow>
      </div>
    </div>
  );
}

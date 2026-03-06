"use client";

import { useUiStore } from "@/lib/store/uiStore";
import { useTokenStore } from "@/lib/store/tokenStore";
import { TokenEditor } from "@/components/tokens/TokenEditor";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import { flattenTokens, resolveTokens } from "@prism-ds/shared";
import dynamic from "next/dynamic";

const MonacoEditor = dynamic(() => import("@monaco-editor/react"), { ssr: false });

export function RightInspector() {
  const { selectedTokenPath, rightPanel, setRightPanel } = useUiStore();
  const { getActiveSet, tokenSets } = useTokenStore();

  const activeSet = getActiveSet();
  const allFlat = (() => {
    const merged: Record<string, import("@prism-ds/shared").DesignToken> = {};
    for (const ts of tokenSets) {
      Object.assign(merged, flattenTokens(ts.tokens));
    }
    return merged;
  })();

  const jsonValue = activeSet
    ? JSON.stringify(activeSet.tokens, null, 2)
    : "{}";

  return (
    <aside className="w-72 border-l border-border flex flex-col bg-card shrink-0">
      <Tabs
        value={rightPanel ?? "inspector"}
        onValueChange={(v) => setRightPanel(v as "inspector" | "json")}
        className="flex flex-col h-full"
      >
        <TabsList className="shrink-0 rounded-none border-b border-border h-9 px-2 bg-transparent justify-start gap-1">
          <TabsTrigger value="inspector" className="h-7 text-xs px-2.5">Inspector</TabsTrigger>
          <TabsTrigger value="json" className="h-7 text-xs px-2.5">JSON</TabsTrigger>
        </TabsList>

        <TabsContent value="inspector" className="flex-1 overflow-hidden m-0">
          <ScrollArea className="h-full">
            <div className="p-3">
              {selectedTokenPath ? (
                <TokenEditor
                  path={selectedTokenPath}
                  token={allFlat[selectedTokenPath]}
                  allTokens={allFlat}
                />
              ) : (
                <p className="text-xs text-muted-foreground">
                  Select a token to inspect it.
                </p>
              )}
            </div>
          </ScrollArea>
        </TabsContent>

        <TabsContent value="json" className="flex-1 overflow-hidden m-0">
          <MonacoEditor
            height="100%"
            language="json"
            value={jsonValue}
            theme="vs-dark"
            options={{
              minimap: { enabled: false },
              fontSize: 11,
              lineNumbers: "on",
              readOnly: true,
              scrollBeyondLastLine: false,
              wordWrap: "on",
            }}
          />
        </TabsContent>
      </Tabs>
    </aside>
  );
}

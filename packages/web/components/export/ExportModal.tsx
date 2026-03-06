"use client";

import { useState } from "react";
import { useUiStore } from "@/lib/store/uiStore";
import { useTokenStore } from "@/lib/store/tokenStore";
import { flattenTokens, resolveTokens } from "@prism-ds/shared";
import type { ExportFormat } from "@prism-ds/shared";
import type { DesignToken } from "@prism-ds/shared";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { Download, Copy, Loader2, Check } from "lucide-react";
import { toast } from "sonner";
import { tokensToCSS, tokensToJSON } from "@/lib/transform/styleDictionary";
import dynamic from "next/dynamic";

const MonacoEditor = dynamic(() => import("@monaco-editor/react"), { ssr: false });

const FORMATS: { id: ExportFormat; label: string; language: string }[] = [
  { id: "css", label: "CSS Variables", language: "css" },
  { id: "scss", label: "SCSS Variables", language: "scss" },
  { id: "json", label: "JSON (DTCG)", language: "json" },
  { id: "js", label: "JavaScript", language: "javascript" },
  { id: "ts", label: "TypeScript", language: "typescript" },
  { id: "ios-swift", label: "iOS Swift", language: "swift" },
  { id: "android-xml", label: "Android XML", language: "xml" },
];

export function ExportModal() {
  const { toggleExportModal } = useUiStore();
  const { tokenSets } = useTokenStore();
  const [format, setFormat] = useState<ExportFormat>("css");
  const [output, setOutput] = useState("");
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  // Merge all token sets
  const allFlat: Record<string, DesignToken> = {};
  for (const ts of tokenSets) {
    Object.assign(allFlat, flattenTokens(ts.tokens));
  }

  const generateOutput = async () => {
    setLoading(true);
    try {
      const resolved = resolveTokens(allFlat);
      const resolvedSimple: Record<string, string | number | boolean> = {};
      for (const [k, v] of Object.entries(resolved)) {
        resolvedSimple[k] = v.resolved;
      }

      let result = "";
      if (format === "css") {
        result = tokensToCSS(resolvedSimple, "--");
      } else if (format === "scss") {
        result = tokensToCSS(resolvedSimple, "$");
      } else if (format === "json") {
        // Merge all tokens
        const merged: Record<string, unknown> = {};
        for (const ts of tokenSets) {
          Object.assign(merged, ts.tokens);
        }
        result = tokensToJSON(merged as Record<string, DesignToken>);
      } else {
        // Call API for other formats — merge all token sets first
        const mergedTokens: Record<string, unknown> = {};
        for (const ts of tokenSets) Object.assign(mergedTokens, ts.tokens);
        const resp = await fetch("/api/export", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            tokens: mergedTokens,
            config: { format },
          }),
        });
        const data = await resp.json();
        result = data.output ?? data.error ?? "";
      }

      setOutput(result);
    } catch (err) {
      toast.error("Export failed: " + (err instanceof Error ? err.message : "Unknown error"));
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = async () => {
    await navigator.clipboard.writeText(output);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
    toast.success("Copied to clipboard.");
  };

  const downloadFile = () => {
    const ext: Record<ExportFormat, string> = {
      css: "css", scss: "scss", json: "json", js: "js", ts: "ts",
      "ios-swift": "swift", "android-xml": "xml",
    };
    const blob = new Blob([output], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `tokens.${ext[format]}`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const currentFormat = FORMATS.find((f) => f.id === format);

  return (
    <Dialog open onOpenChange={toggleExportModal}>
      <DialogContent className="sm:max-w-2xl h-[80vh] flex flex-col">
        <DialogHeader className="shrink-0">
          <DialogTitle className="text-sm flex items-center gap-2">
            <Download className="w-4 h-4" />
            Export Tokens
            <Badge variant="secondary" className="text-[10px] ml-1">
              {Object.keys(allFlat).length} tokens
            </Badge>
          </DialogTitle>
        </DialogHeader>

        <div className="flex flex-col flex-1 overflow-hidden gap-3">
          {/* Format selector */}
          <div className="flex items-center gap-2 flex-wrap shrink-0">
            {FORMATS.map((f) => (
              <Button
                key={f.id}
                variant={format === f.id ? "default" : "outline"}
                size="sm"
                className="h-7 text-xs"
                onClick={() => { setFormat(f.id); setOutput(""); }}
              >
                {f.label}
              </Button>
            ))}
          </div>

          {/* Generate button */}
          <div className="flex gap-2 shrink-0">
            <Button
              className="h-8 text-xs gap-1.5 flex-1"
              onClick={generateOutput}
              disabled={loading || Object.keys(allFlat).length === 0}
            >
              {loading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Download className="w-3.5 h-3.5" />}
              Generate {currentFormat?.label}
            </Button>
            {output && (
              <>
                <Button variant="outline" size="sm" className="h-8 text-xs gap-1.5" onClick={copyToClipboard}>
                  {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  Copy
                </Button>
                <Button variant="outline" size="sm" className="h-8 text-xs gap-1.5" onClick={downloadFile}>
                  <Download className="w-3.5 h-3.5" />
                  Download
                </Button>
              </>
            )}
          </div>

          {/* Output */}
          <div className="flex-1 overflow-hidden rounded-md border border-border">
            {output ? (
              <MonacoEditor
                height="100%"
                language={currentFormat?.language ?? "plaintext"}
                value={output}
                theme="vs-dark"
                options={{
                  readOnly: true,
                  minimap: { enabled: false },
                  fontSize: 11,
                  scrollBeyondLastLine: false,
                  wordWrap: "on",
                  lineNumbers: "on",
                }}
              />
            ) : (
              <div className="flex items-center justify-center h-full text-sm text-muted-foreground">
                {Object.keys(allFlat).length === 0
                  ? "No tokens to export. Add some tokens first."
                  : `Click "Generate" to preview your ${currentFormat?.label} output.`}
              </div>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

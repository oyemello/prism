import { NextRequest, NextResponse } from "next/server";
import type { ExportConfig, TokenGroup } from "@prism-ds/shared";

export async function POST(req: NextRequest) {
  try {
    const { tokens, config }: { tokens: TokenGroup; config: ExportConfig } = await req.json();

    const { format = "css", prefix = "--" } = config;

    // Flatten tokens for output
    const { flattenTokens, resolveTokens } = await import("@prism-ds/shared");
    const flat = flattenTokens(tokens);
    const resolved = resolveTokens(flat);

    if (format === "css" || format === "scss") {
      const selector = format === "scss" ? ":root" : ":root";
      const varPrefix = format === "scss" ? `$${prefix ?? ""}` : `--${prefix ?? ""}`;
      const lines = Object.entries(resolved).map(([path, info]) => {
        const varName = `${varPrefix}${path.replace(/\./g, "-")}`;
        return `  ${varName}: ${info.resolved};`;
      });
      const output = `${selector} {\n${lines.join("\n")}\n}`;
      return NextResponse.json({ output, format });
    }

    if (format === "json") {
      return NextResponse.json({ output: JSON.stringify(tokens, null, 2), format });
    }

    if (format === "js" || format === "ts") {
      const entries = Object.entries(resolved)
        .map(([path, info]) => {
          const key = path.replace(/\./g, "_").replace(/-/g, "_");
          const val = typeof info.resolved === "string"
            ? `"${info.resolved}"`
            : info.resolved;
          return `  ${key}: ${val},`;
        })
        .join("\n");
      const type = format === "ts" ? "export const tokens: Record<string, string | number | boolean>" : "export const tokens";
      const output = `${type} = {\n${entries}\n};\n`;
      return NextResponse.json({ output, format });
    }

    if (format === "ios-swift") {
      const lines = Object.entries(resolved).map(([path, info]) => {
        const name = path
          .split(".")
          .map((p, i) => (i === 0 ? p : p[0].toUpperCase() + p.slice(1)))
          .join("");
        const val = info.resolved;
        return `  static let ${name} = "${val}"`;
      });
      const output = `import UIKit\n\nstruct DesignTokens {\n${lines.join("\n")}\n}\n`;
      return NextResponse.json({ output, format });
    }

    if (format === "android-xml") {
      const lines = Object.entries(resolved).map(([path, info]) => {
        const name = path.replace(/\./g, "_");
        return `  <item name="${name}" type="string">${info.resolved}</item>`;
      });
      const output = `<?xml version="1.0" encoding="utf-8"?>\n<resources>\n${lines.join("\n")}\n</resources>\n`;
      return NextResponse.json({ output, format });
    }

    return NextResponse.json({ error: "Unsupported format" }, { status: 400 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Export failed" },
      { status: 500 }
    );
  }
}

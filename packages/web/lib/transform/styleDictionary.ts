import type { ExportConfig, TokenGroup } from "@prism-ds/shared";

/**
 * Run Style Dictionary transform via the API route.
 * This calls our server-side route that runs the actual SD transform
 * because style-dictionary uses Node.js fs APIs.
 */
export async function transformTokens(
  tokens: TokenGroup,
  config: ExportConfig
): Promise<Record<string, string>> {
  const response = await fetch("/api/export", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ tokens, config }),
  });

  if (!response.ok) {
    const err = await response.json();
    throw new Error(err.error ?? "Export failed");
  }

  return response.json();
}

/**
 * Generate a CSS custom properties string from resolved tokens
 */
export function tokensToCSS(
  resolvedTokens: Record<string, string | number | boolean>,
  prefix = "--"
): string {
  const lines = Object.entries(resolvedTokens).map(([path, value]) => {
    const varName = `${prefix}${path.replace(/\./g, "-")}`;
    return `  ${varName}: ${value};`;
  });
  return `:root {\n${lines.join("\n")}\n}`;
}

/**
 * Generate JSON output
 */
export function tokensToJSON(tokens: TokenGroup): string {
  return JSON.stringify(tokens, null, 2);
}

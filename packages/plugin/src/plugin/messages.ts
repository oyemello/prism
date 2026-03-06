import type { TokenSet, Theme } from "@prism-ds/shared";

// Messages from UI → Plugin
export type UIMessage =
  | { type: "GET_INIT_DATA" }
  | { type: "APPLY_TOKENS_TO_FIGMA"; tokenSets: TokenSet[]; themeId?: string }
  | { type: "READ_FIGMA_VARIABLES" }
  | { type: "IMPORT_FIGMA_VARIABLES" }
  | { type: "SAVE_TOKENS"; tokenSets: TokenSet[]; themes: Theme[] }
  | { type: "CLOSE" };

// Messages from Plugin → UI
export type PluginMessage =
  | {
      type: "INIT_DATA";
      tokenSets?: TokenSet[];
      themes?: Theme[];
      figmaVariables?: FigmaVariableInfo[];
    }
  | { type: "VARIABLES_UPDATED"; figmaVariables: FigmaVariableInfo[] }
  | { type: "ERROR"; message: string };

export interface FigmaVariableInfo {
  id: string;
  name: string;
  resolvedType: "COLOR" | "FLOAT" | "STRING" | "BOOLEAN";
  valuesByMode: Record<string, unknown>;
}

/// <reference types="@figma/plugin-typings" />

import type { UIMessage, FigmaVariableInfo } from "./messages";
import type { TokenSet, Theme, DesignToken } from "@prism-ds/shared";

// Storage keys
const STORAGE_KEYS = {
  TOKEN_SETS: "prism:tokenSets",
  THEMES: "prism:themes",
};

figma.showUI(__html__, {
  width: 400,
  height: 600,
  themeColors: true,
  title: "Prism",
});

// ── Helpers ────────────────────────────────────────────────────────────────

async function getStoredData() {
  const [tokenSetsRaw, themesRaw] = await Promise.all([
    figma.clientStorage.getAsync(STORAGE_KEYS.TOKEN_SETS),
    figma.clientStorage.getAsync(STORAGE_KEYS.THEMES),
  ]);
  return {
    tokenSets: (tokenSetsRaw ?? []) as TokenSet[],
    themes: (themesRaw ?? []) as Theme[],
  };
}

function readFigmaVariables(): FigmaVariableInfo[] {
  try {
    const collections = figma.variables.getLocalVariableCollections();
    const vars: FigmaVariableInfo[] = [];
    for (const col of collections) {
      for (const varId of col.variableIds) {
        const v = figma.variables.getVariableById(varId);
        if (!v) continue;
        vars.push({
          id: v.id,
          name: `${col.name}/${v.name}`,
          resolvedType: v.resolvedType as "COLOR" | "FLOAT" | "STRING" | "BOOLEAN",
          valuesByMode: v.valuesByMode as Record<string, unknown>,
        });
      }
    }
    return vars;
  } catch {
    return [];
  }
}

function hexFromRgb(r: number, g: number, b: number): string {
  return (
    "#" +
    [r, g, b]
      .map((v) => Math.round(v * 255).toString(16).padStart(2, "0"))
      .join("")
  );
}

/**
 * Apply token sets to Figma Variables (create/update variable collections)
 */
async function applyTokensToFigma(tokenSets: TokenSet[]) {
  for (const ts of tokenSets) {
    // Find or create collection
    let collection = figma.variables
      .getLocalVariableCollections()
      .find((c) => c.name === ts.name);

    if (!collection) {
      collection = figma.variables.createVariableCollection(ts.name);
    }

    const modeId = collection.modes[0]?.modeId ?? collection.defaultModeId;

    // Flatten tokens
    const flat: Record<string, DesignToken> = {};
    function flattenInPlace(group: Record<string, unknown>, prefix = "") {
      for (const [key, val] of Object.entries(group)) {
        if (key.startsWith("$")) continue;
        const path = prefix ? `${prefix}/${key}` : key;
        if (typeof val === "object" && val !== null && "$value" in val) {
          flat[path] = val as DesignToken;
        } else if (typeof val === "object" && val !== null) {
          flattenInPlace(val as Record<string, unknown>, path);
        }
      }
    }
    flattenInPlace(ts.tokens as Record<string, unknown>);

    // Create/update variables
    for (const [path, token] of Object.entries(flat)) {
      const value = token.$value;
      const type = token.$type;

      let resolvedType: VariableResolvedDataType = "STRING";
      if (type === "color") resolvedType = "COLOR";
      else if (type === "number" || type === "spacing" || type === "sizing" || type === "fontSize") resolvedType = "FLOAT";
      else if (type === "boolean") resolvedType = "BOOLEAN";

      let existingVar = figma.variables
        .getLocalVariables()
        .find((v) => v.name === path && v.variableCollectionId === collection!.id);

      if (!existingVar) {
        existingVar = figma.variables.createVariable(path, collection!.id, resolvedType);
      }

      // Set value
      let figmaValue: VariableValue = String(value);
      if (resolvedType === "COLOR" && typeof value === "string") {
        const hex = value.replace("#", "");
        const r = parseInt(hex.slice(0, 2), 16) / 255;
        const g = parseInt(hex.slice(2, 4), 16) / 255;
        const b = parseInt(hex.slice(4, 6), 16) / 255;
        figmaValue = { r, g, b, a: 1 };
      } else if (resolvedType === "FLOAT") {
        figmaValue = parseFloat(String(value)) || 0;
      } else if (resolvedType === "BOOLEAN") {
        figmaValue = value === true || value === "true";
      }

      try {
        existingVar.setValueForMode(modeId, figmaValue);
      } catch {
        // Skip incompatible values
      }
    }
  }
}

// ── Message handler ─────────────────────────────────────────────────────────

figma.ui.onmessage = async (msg: UIMessage) => {
  switch (msg.type) {
    case "GET_INIT_DATA": {
      const stored = await getStoredData();
      const figmaVariables = readFigmaVariables();
      figma.ui.postMessage({
        type: "INIT_DATA",
        ...stored,
        figmaVariables,
      });
      break;
    }

    case "SAVE_TOKENS": {
      await Promise.all([
        figma.clientStorage.setAsync(STORAGE_KEYS.TOKEN_SETS, msg.tokenSets),
        figma.clientStorage.setAsync(STORAGE_KEYS.THEMES, msg.themes),
      ]);
      break;
    }

    case "APPLY_TOKENS_TO_FIGMA": {
      try {
        await applyTokensToFigma(msg.tokenSets);
        const figmaVariables = readFigmaVariables();
        figma.ui.postMessage({ type: "VARIABLES_UPDATED", figmaVariables });
        figma.notify("✓ Tokens applied to Figma Variables", { timeout: 2000 });
      } catch (err) {
        figma.ui.postMessage({
          type: "ERROR",
          message: err instanceof Error ? err.message : "Apply failed",
        });
      }
      break;
    }

    case "READ_FIGMA_VARIABLES": {
      const figmaVariables = readFigmaVariables();
      figma.ui.postMessage({ type: "VARIABLES_UPDATED", figmaVariables });
      break;
    }

    case "IMPORT_FIGMA_VARIABLES": {
      // Read existing Figma variables and convert to token sets
      const collections = figma.variables.getLocalVariableCollections();
      const tokenSets: TokenSet[] = [];

      for (const col of collections) {
        const tokens: Record<string, unknown> = {};
        for (const varId of col.variableIds) {
          const v = figma.variables.getVariableById(varId);
          if (!v) continue;

          const modeId = col.modes[0]?.modeId ?? col.defaultModeId;
          const rawVal = v.valuesByMode[modeId];

          let value: string | number | boolean = String(rawVal);
          let tokenType: string = "string";

          if (v.resolvedType === "COLOR" && rawVal && typeof rawVal === "object") {
            const c = rawVal as { r: number; g: number; b: number };
            value = hexFromRgb(c.r, c.g, c.b);
            tokenType = "color";
          } else if (v.resolvedType === "FLOAT") {
            value = typeof rawVal === "number" ? rawVal : parseFloat(String(rawVal)) || 0;
            tokenType = "number";
          } else if (v.resolvedType === "BOOLEAN") {
            value = rawVal === true;
            tokenType = "boolean";
          }

          // Build nested structure from variable name (slash-separated)
          const parts = v.name.split("/");
          let current: Record<string, unknown> = tokens;
          for (let i = 0; i < parts.length - 1; i++) {
            if (!current[parts[i]]) current[parts[i]] = {};
            current = current[parts[i]] as Record<string, unknown>;
          }
          current[parts[parts.length - 1]] = { $value: value, $type: tokenType };
        }

        tokenSets.push({
          id: col.id,
          name: col.name,
          tokens: tokens as TokenSet["tokens"],
        });
      }

      await figma.clientStorage.setAsync(STORAGE_KEYS.TOKEN_SETS, tokenSets);
      const figmaVariables = readFigmaVariables();
      figma.ui.postMessage({ type: "INIT_DATA", tokenSets, figmaVariables });
      figma.notify(`✓ Imported ${tokenSets.length} collection(s)`, { timeout: 2000 });
      break;
    }

    case "CLOSE":
      figma.closePlugin();
      break;
  }
};

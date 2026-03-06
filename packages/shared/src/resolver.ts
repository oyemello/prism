import type { TokenGroup, DesignToken, TokenValue, TokenType } from "./types";

const ALIAS_REGEX = /^\{([^}]+)\}$/;
const ALIAS_GLOBAL_REGEX = /\{([^}]+)\}/g;

/**
 * Flatten nested token group into dot-notated map
 * e.g. { colors: { primary: { $value: '#000' } } } → { 'colors.primary': { $value: '#000' } }
 */
export function flattenTokens(
  group: TokenGroup,
  prefix = ""
): Record<string, DesignToken> {
  const result: Record<string, DesignToken> = {};

  for (const [key, value] of Object.entries(group)) {
    if (key.startsWith("$")) continue; // skip DTCG meta keys at group level
    const path = prefix ? `${prefix}.${key}` : key;

    if (isDesignToken(value)) {
      result[path] = value;
    } else {
      Object.assign(result, flattenTokens(value as TokenGroup, path));
    }
  }

  return result;
}

function isDesignToken(value: unknown): value is DesignToken {
  return (
    typeof value === "object" &&
    value !== null &&
    "$value" in value
  );
}

/**
 * Check if a value is an alias reference like {colors.primary}
 */
export function isAlias(value: TokenValue): boolean {
  return typeof value === "string" && ALIAS_REGEX.test(value);
}

/**
 * Extract the alias path from {colors.primary} → 'colors.primary'
 */
export function getAliasTarget(value: string): string | null {
  const match = value.match(ALIAS_REGEX);
  return match ? match[1] : null;
}

/**
 * Resolve all token references in a flat token map.
 * Handles nested aliases (A → B → C).
 * Returns a map of token path → resolved value (string/number/boolean).
 */
export function resolveTokens(
  flat: Record<string, DesignToken>,
  maxDepth = 10
): Record<string, { resolved: string | number | boolean; type: TokenType | undefined; isAlias: boolean; aliasTarget?: string }> {
  const resolved: Record<string, { resolved: string | number | boolean; type: TokenType | undefined; isAlias: boolean; aliasTarget?: string }> = {};
  const visited = new Set<string>();

  function resolve(path: string, depth: number): string | number | boolean {
    if (depth > maxDepth) return `{${path}}`; // circular/too deep
    if (resolved[path]) return resolved[path].resolved;
    if (visited.has(path)) return `{${path}}`; // circular ref guard

    visited.add(path);
    const token = flat[path];
    if (!token) return `{${path}}`; // unresolved

    const raw = token.$value;

    if (typeof raw === "string" && isAlias(raw)) {
      const target = getAliasTarget(raw)!;
      const resolvedVal = resolve(target, depth + 1);
      resolved[path] = {
        resolved: resolvedVal,
        type: token.$type,
        isAlias: true,
        aliasTarget: target,
      };
      visited.delete(path);
      return resolvedVal;
    }

    // String with embedded aliases like "{color.base} 50%"
    if (typeof raw === "string" && ALIAS_GLOBAL_REGEX.test(raw)) {
      const resolvedStr = raw.replace(ALIAS_GLOBAL_REGEX, (_, p) => {
        return String(resolve(p, depth + 1));
      });
      resolved[path] = { resolved: resolvedStr, type: token.$type, isAlias: false };
      visited.delete(path);
      return resolvedStr;
    }

    // Primitive
    if (typeof raw === "string" || typeof raw === "number" || typeof raw === "boolean") {
      resolved[path] = { resolved: raw, type: token.$type, isAlias: false };
      visited.delete(path);
      return raw;
    }

    // Composite (typography, shadow, etc.) — serialize as JSON for now
    const serialized = JSON.stringify(raw);
    resolved[path] = { resolved: serialized, type: token.$type, isAlias: false };
    visited.delete(path);
    return serialized;
  }

  for (const path of Object.keys(flat)) {
    resolve(path, 0);
  }

  return resolved;
}

/**
 * Given multiple token sets (ordered), merge them into one flat map.
 * Later sets override earlier ones.
 */
export function mergeTokenSets(
  sets: Array<{ name: string; tokens: TokenGroup }>
): Record<string, DesignToken> {
  let merged: Record<string, DesignToken> = {};
  for (const set of sets) {
    merged = { ...merged, ...flattenTokens(set.tokens) };
  }
  return merged;
}

/**
 * Unflatten dot-notated token map back to nested group
 */
export function unflattenTokens(flat: Record<string, DesignToken>): TokenGroup {
  const result: TokenGroup = {};
  for (const [path, token] of Object.entries(flat)) {
    const parts = path.split(".");
    let current: TokenGroup = result;
    for (let i = 0; i < parts.length - 1; i++) {
      if (!current[parts[i]]) current[parts[i]] = {};
      current = current[parts[i]] as TokenGroup;
    }
    current[parts[parts.length - 1]] = token;
  }
  return result;
}

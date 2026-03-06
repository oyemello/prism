// W3C Design Token Community Group (DTCG) compatible types
// https://design-tokens.github.io/community-group/format/

export type TokenType =
  | "color"
  | "typography"
  | "spacing"
  | "sizing"
  | "borderRadius"
  | "borderWidth"
  | "shadow"
  | "opacity"
  | "fontFamily"
  | "fontWeight"
  | "fontSize"
  | "lineHeight"
  | "letterSpacing"
  | "paragraphSpacing"
  | "textDecoration"
  | "textCase"
  | "composition"
  | "dimension"
  | "border"
  | "gradient"
  | "asset"
  | "number"
  | "boolean"
  | "string";

// Composite value types
export interface TypographyValue {
  fontFamily: string;
  fontWeight: string | number;
  fontSize: string;
  lineHeight: string | number;
  letterSpacing: string;
  paragraphSpacing?: string;
  textDecoration?: string;
  textCase?: string;
}

export interface ShadowValue {
  type?: "dropShadow" | "innerShadow";
  x: string;
  y: string;
  blur: string;
  spread: string;
  color: string;
}

export interface BorderValue {
  color: string;
  width: string;
  style: "solid" | "dashed" | "dotted" | "double" | "none";
}

export interface GradientStop {
  color: string;
  position: number;
}

export interface GradientValue {
  type: "linear" | "radial";
  angle?: string;
  stops: GradientStop[];
}

export type CompositeValue = TypographyValue | ShadowValue | BorderValue | GradientValue | ShadowValue[];

export type TokenValue = string | number | boolean | CompositeValue;

// Core token (DTCG format)
export interface DesignToken {
  $value: TokenValue;
  $type?: TokenType;
  $description?: string;
  $extensions?: {
    "studio.tokens"?: {
      modify?: TokenModification;
    };
  };
}

export interface TokenModification {
  type: "lighten" | "darken" | "mix" | "alpha";
  value: string;
  color?: string;
}

// Token group (nested structure)
export interface TokenGroup {
  [key: string]: DesignToken | TokenGroup;
}

// A token set is a named collection (maps to a JSON file)
export interface TokenSet {
  id: string;
  name: string;
  tokens: TokenGroup;
}

// Theme: a named combination of token sets
export type TokenSetStatus = "enabled" | "disabled" | "source";

export interface Theme {
  id: string;
  name: string;
  group?: string;
  selectedTokenSets: Record<string, TokenSetStatus>;
}

export interface ThemeGroup {
  name: string;
  themes: Theme[];
}

// Resolved token (after reference resolution)
export interface ResolvedToken {
  name: string; // dot-notated path e.g. "colors.primary.500"
  rawValue: TokenValue;
  resolvedValue: string | number | boolean;
  type: TokenType;
  description?: string;
  isAlias: boolean;
  aliasTarget?: string;
}

// Project stored in DB
export interface Project {
  id: string;
  name: string;
  ownerId: string;
  createdAt: string;
  updatedAt: string;
}

// Sync configuration
export interface GitHubSyncConfig {
  id: string;
  projectId: string;
  owner: string;
  repo: string;
  branch: string;
  filePath: string; // e.g. "tokens/tokens.json"
  accessToken?: string; // encrypted server-side
}

// Export format options
export type ExportFormat = "css" | "json" | "ios-swift" | "android-xml" | "scss" | "js" | "ts";

export interface ExportConfig {
  format: ExportFormat;
  prefix?: string;
  themes?: string[];
  tokenSets?: string[];
}

// API response shape
export interface ApiResponse<T> {
  data?: T;
  error?: string;
}

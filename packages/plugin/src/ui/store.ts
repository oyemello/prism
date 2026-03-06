import { create } from "zustand";
import type { TokenSet, Theme } from "@prism-ds/shared";
import { flattenTokens, unflattenTokens } from "@prism-ds/shared";
import type { DesignToken } from "@prism-ds/shared";
import { v4 as uuid } from "uuid";

interface FigmaVariable {
  id: string;
  name: string;
  resolvedType: "COLOR" | "FLOAT" | "STRING" | "BOOLEAN";
  valuesByMode: Record<string, unknown>;
}

interface PluginState {
  tokenSets: TokenSet[];
  activeSetId: string | null;
  themes: Theme[];
  activeThemeId: string | null;
  figmaVariables: FigmaVariable[];
  selectedTokenPath: string | null;
  searchQuery: string;

  setTokenSets: (sets: TokenSet[]) => void;
  setFigmaVariables: (vars: FigmaVariable[]) => void;
  setActiveSet: (id: string) => void;
  setActiveTheme: (id: string | null) => void;
  selectToken: (path: string | null) => void;
  setSearchQuery: (q: string) => void;

  addTokenSet: (name: string) => void;
  removeTokenSet: (id: string) => void;
  addToken: (setId: string, path: string, token: DesignToken) => void;
  updateToken: (setId: string, path: string, updates: Partial<DesignToken>) => void;
  deleteToken: (setId: string, path: string) => void;

  addTheme: (name: string, group?: string) => void;
  removeTheme: (id: string) => void;

  getActiveSet: () => TokenSet | undefined;
  getFlatTokens: (setId: string) => Record<string, DesignToken>;
}

export const usePluginStore = create<PluginState>()((set, get) => ({
  tokenSets: [],
  activeSetId: null,
  themes: [],
  activeThemeId: null,
  figmaVariables: [],
  selectedTokenPath: null,
  searchQuery: "",

  setTokenSets: (sets) => set({ tokenSets: sets, activeSetId: sets[0]?.id ?? null }),
  setFigmaVariables: (vars) => set({ figmaVariables: vars }),
  setActiveSet: (id) => set({ activeSetId: id }),
  setActiveTheme: (id) => set({ activeThemeId: id }),
  selectToken: (path) => set({ selectedTokenPath: path }),
  setSearchQuery: (q) => set({ searchQuery: q }),

  addTokenSet: (name) => {
    const id = uuid();
    set((s) => ({
      tokenSets: [...s.tokenSets, { id, name, tokens: {} }],
      activeSetId: s.activeSetId ?? id,
    }));
  },

  removeTokenSet: (id) =>
    set((s) => {
      const filtered = s.tokenSets.filter((ts) => ts.id !== id);
      return { tokenSets: filtered, activeSetId: filtered[0]?.id ?? null };
    }),

  addToken: (setId, path, token) =>
    set((s) => ({
      tokenSets: s.tokenSets.map((ts) => {
        if (ts.id !== setId) return ts;
        const flat = flattenTokens(ts.tokens);
        flat[path] = token;
        return { ...ts, tokens: unflattenTokens(flat) };
      }),
    })),

  updateToken: (setId, path, updates) =>
    set((s) => ({
      tokenSets: s.tokenSets.map((ts) => {
        if (ts.id !== setId) return ts;
        const flat = flattenTokens(ts.tokens);
        if (!flat[path]) return ts;
        flat[path] = { ...flat[path], ...updates };
        return { ...ts, tokens: unflattenTokens(flat) };
      }),
    })),

  deleteToken: (setId, path) =>
    set((s) => ({
      tokenSets: s.tokenSets.map((ts) => {
        if (ts.id !== setId) return ts;
        const flat = flattenTokens(ts.tokens);
        delete flat[path];
        return { ...ts, tokens: unflattenTokens(flat) };
      }),
    })),

  addTheme: (name, group) => {
    const id = uuid();
    set((s) => ({
      themes: [...s.themes, { id, name, group, selectedTokenSets: {} }],
    }));
  },

  removeTheme: (id) =>
    set((s) => ({ themes: s.themes.filter((t) => t.id !== id) })),

  getActiveSet: () => {
    const { tokenSets, activeSetId } = get();
    return tokenSets.find((ts) => ts.id === activeSetId);
  },

  getFlatTokens: (setId) => {
    const { tokenSets } = get();
    const ts = tokenSets.find((s) => s.id === setId);
    return ts ? flattenTokens(ts.tokens) : {};
  },
}));

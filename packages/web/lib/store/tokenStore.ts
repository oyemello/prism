"use client";

import { create } from "zustand";
import { v4 as uuid } from "uuid";
import type { TokenSet, DesignToken } from "@prism-ds/shared";
import { flattenTokens, unflattenTokens } from "@prism-ds/shared";

interface TokenState {
  projectId: string | null;
  tokenSets: TokenSet[];
  activeSetId: string | null;

  setProjectId: (id: string) => void;
  addTokenSet: (name: string) => void;
  removeTokenSet: (id: string) => void;
  renameTokenSet: (id: string, name: string) => void;
  setActiveSet: (id: string) => void;
  reorderSets: (ids: string[]) => void;

  addToken: (setId: string, path: string, token: DesignToken) => void;
  updateToken: (setId: string, path: string, updates: Partial<DesignToken>) => void;
  deleteToken: (setId: string, path: string) => void;
  renameToken: (setId: string, oldPath: string, newPath: string) => void;

  setTokenSetsFromRemote: (sets: TokenSet[]) => void;
  getActiveSet: () => TokenSet | undefined;
  getFlatTokens: (setId: string) => Record<string, DesignToken>;
}

export const useTokenStore = create<TokenState>()((set, get) => ({
  projectId: null,
  tokenSets: [],
  activeSetId: null,

  setProjectId: (id) => set({ projectId: id }),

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
      return {
        tokenSets: filtered,
        activeSetId: s.activeSetId === id ? (filtered[0]?.id ?? null) : s.activeSetId,
      };
    }),

  renameTokenSet: (id, name) =>
    set((s) => ({
      tokenSets: s.tokenSets.map((ts) => (ts.id === id ? { ...ts, name } : ts)),
    })),

  setActiveSet: (id) => set({ activeSetId: id }),

  reorderSets: (ids) =>
    set((s) => ({
      tokenSets: ids
        .map((id) => s.tokenSets.find((ts) => ts.id === id))
        .filter(Boolean) as TokenSet[],
    })),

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

  renameToken: (setId, oldPath, newPath) =>
    set((s) => ({
      tokenSets: s.tokenSets.map((ts) => {
        if (ts.id !== setId) return ts;
        const flat = flattenTokens(ts.tokens);
        if (!flat[oldPath]) return ts;
        flat[newPath] = flat[oldPath];
        delete flat[oldPath];
        return { ...ts, tokens: unflattenTokens(flat) };
      }),
    })),

  setTokenSetsFromRemote: (sets) =>
    set({ tokenSets: sets, activeSetId: sets[0]?.id ?? null }),

  getActiveSet: () => {
    const { tokenSets, activeSetId } = get();
    return tokenSets.find((ts) => ts.id === activeSetId);
  },

  getFlatTokens: (setId) => {
    const ts = get().tokenSets.find((s) => s.id === setId);
    return ts ? flattenTokens(ts.tokens) : {};
  },
}));

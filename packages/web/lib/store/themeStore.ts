"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { v4 as uuid } from "uuid";
import type { Theme, TokenSetStatus } from "@prism-ds/shared";

interface ThemeState {
  themes: Theme[];
  activeThemeId: string | null;

  addTheme: (name: string, group?: string) => void;
  removeTheme: (id: string) => void;
  updateTheme: (id: string, updates: Partial<Omit<Theme, "id">>) => void;
  setActiveTheme: (id: string | null) => void;
  setTokenSetStatus: (themeId: string, setId: string, status: TokenSetStatus) => void;
  getActiveTheme: () => Theme | undefined;
  getThemeGroups: () => Record<string, Theme[]>;
}

export const useThemeStore = create<ThemeState>()(
  persist(
    (set, get) => ({
      themes: [],
      activeThemeId: null,

      addTheme: (name, group) => {
        const id = uuid();
        set((s) => ({
          themes: [...s.themes, { id, name, group, selectedTokenSets: {} }],
          activeThemeId: s.activeThemeId ?? id,
        }));
      },

      removeTheme: (id) =>
        set((s) => {
          const filtered = s.themes.filter((t) => t.id !== id);
          return {
            themes: filtered,
            activeThemeId:
              s.activeThemeId === id ? (filtered[0]?.id ?? null) : s.activeThemeId,
          };
        }),

      updateTheme: (id, updates) =>
        set((s) => ({
          themes: s.themes.map((t) => (t.id === id ? { ...t, ...updates } : t)),
        })),

      setActiveTheme: (id) => set({ activeThemeId: id }),

      setTokenSetStatus: (themeId, setId, status) =>
        set((s) => ({
          themes: s.themes.map((t) => {
            if (t.id !== themeId) return t;
            return {
              ...t,
              selectedTokenSets: { ...t.selectedTokenSets, [setId]: status },
            };
          }),
        })),

      getActiveTheme: () => {
        const { themes, activeThemeId } = get();
        return themes.find((t) => t.id === activeThemeId);
      },

      getThemeGroups: () => {
        const { themes } = get();
        const groups: Record<string, Theme[]> = {};
        for (const theme of themes) {
          const key = theme.group ?? "Default";
          if (!groups[key]) groups[key] = [];
          groups[key].push(theme);
        }
        return groups;
      },
    }),
    {
      name: "prism-themes",
      version: 1,
    }
  )
);

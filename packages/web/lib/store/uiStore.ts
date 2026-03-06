"use client";

import { create } from "zustand";

type ActiveView = "tokens" | "themes" | "graph" | "export" | "sync";
type RightPanelView = "inspector" | "json" | null;

interface UiState {
  activeView: ActiveView;
  rightPanel: RightPanelView;
  selectedTokenPath: string | null;
  searchQuery: string;
  isSyncModalOpen: boolean;
  isExportModalOpen: boolean;
  isAddTokenOpen: boolean;
  isAddSetOpen: boolean;

  setActiveView: (v: ActiveView) => void;
  setRightPanel: (v: RightPanelView) => void;
  selectToken: (path: string | null) => void;
  setSearchQuery: (q: string) => void;
  toggleSyncModal: () => void;
  toggleExportModal: () => void;
  toggleAddToken: () => void;
  toggleAddSet: () => void;
}

export const useUiStore = create<UiState>()((set) => ({
  activeView: "tokens",
  rightPanel: "inspector",
  selectedTokenPath: null,
  searchQuery: "",
  isSyncModalOpen: false,
  isExportModalOpen: false,
  isAddTokenOpen: false,
  isAddSetOpen: false,

  setActiveView: (v) => set({ activeView: v }),
  setRightPanel: (v) => set({ rightPanel: v }),
  selectToken: (path) => set({ selectedTokenPath: path, rightPanel: path ? "inspector" : null }),
  setSearchQuery: (q) => set({ searchQuery: q }),
  toggleSyncModal: () => set((s) => ({ isSyncModalOpen: !s.isSyncModalOpen })),
  toggleExportModal: () => set((s) => ({ isExportModalOpen: !s.isExportModalOpen })),
  toggleAddToken: () => set((s) => ({ isAddTokenOpen: !s.isAddTokenOpen })),
  toggleAddSet: () => set((s) => ({ isAddSetOpen: !s.isAddSetOpen })),
}));

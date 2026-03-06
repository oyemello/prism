"use client";

import { create } from "zustand";
import type { ProjectMeta, ProjectData } from "@/lib/storage";
import type { TokenSet } from "@prism-ds/shared";

interface ProjectState {
  projects: ProjectMeta[];
  activeProjectId: string | null;
  isLoading: boolean;
  isSaving: boolean;
  lastSavedAt: Date | null;

  // Actions
  loadProjects: () => Promise<void>;
  createProject: (name: string) => Promise<ProjectData>;
  switchProject: (id: string) => Promise<void>;
  saveCurrentProject: (tokenSets: TokenSet[], themes?: unknown[]) => Promise<void>;
  deleteProject: (id: string) => Promise<void>;
}

export const useProjectStore = create<ProjectState>()((set, get) => ({
  projects: [],
  activeProjectId: null,
  isLoading: false,
  isSaving: false,
  lastSavedAt: null,

  loadProjects: async () => {
    set({ isLoading: true });
    try {
      const res = await fetch("/api/projects");
      if (!res.ok) throw new Error("Failed to load projects");
      const projects: ProjectMeta[] = await res.json();
      set({ projects, isLoading: false });
    } catch (err) {
      console.error("[ProjectStore] loadProjects:", err);
      set({ isLoading: false });
    }
  },

  createProject: async (name: string) => {
    const res = await fetch("/api/projects", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name }),
    });
    if (!res.ok) throw new Error("Failed to create project");
    const project: ProjectData = await res.json();

    set((s) => ({
      projects: [
        ...s.projects,
        { id: project.id, name: project.name, createdAt: project.createdAt, updatedAt: project.updatedAt },
      ],
      activeProjectId: project.id,
    }));

    return project;
  },

  switchProject: async (id: string) => {
    set({ isLoading: true });
    try {
      const res = await fetch(`/api/projects/${id}`);
      if (!res.ok) throw new Error("Project not found");
      const project: ProjectData = await res.json();

      // Dynamically import tokenStore to avoid circular deps
      const { useTokenStore } = await import("./tokenStore");
      useTokenStore.getState().setTokenSetsFromRemote(project.tokenSets as TokenSet[]);

      set({ activeProjectId: id, isLoading: false });
    } catch (err) {
      console.error("[ProjectStore] switchProject:", err);
      set({ isLoading: false });
    }
  },

  saveCurrentProject: async (tokenSets, themes = []) => {
    const { activeProjectId, projects } = get();
    if (!activeProjectId) return;

    const meta = projects.find((p) => p.id === activeProjectId);
    if (!meta) return;

    set({ isSaving: true });
    try {
      const body: ProjectData = {
        id: activeProjectId,
        name: meta.name,
        createdAt: meta.createdAt,
        updatedAt: new Date().toISOString(),
        tokenSets: tokenSets.map((ts, i) => ({
          id: ts.id,
          name: ts.name,
          tokens: ts.tokens as Record<string, unknown>,
          sortOrder: i,
        })),
        themes: themes as ProjectData["themes"],
      };

      const res = await fetch(`/api/projects/${activeProjectId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      if (!res.ok) throw new Error("Save failed");
      set({ isSaving: false, lastSavedAt: new Date() });
    } catch (err) {
      console.error("[ProjectStore] saveCurrentProject:", err);
      set({ isSaving: false });
    }
  },

  deleteProject: async (id: string) => {
    await fetch(`/api/projects/${id}`, { method: "DELETE" });
    set((s) => {
      const projects = s.projects.filter((p) => p.id !== id);
      const activeProjectId = s.activeProjectId === id ? (projects[0]?.id ?? null) : s.activeProjectId;
      return { projects, activeProjectId };
    });
  },
}));

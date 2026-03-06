"use client";

import { useEffect, useRef } from "react";
import { useProjectStore } from "@/lib/store/projectStore";
import { useTokenStore } from "@/lib/store/tokenStore";

const AUTOSAVE_DELAY = 800; // ms after last change

export function AppBootstrap() {
  const { loadProjects, projects, activeProjectId, createProject, switchProject, saveCurrentProject } =
    useProjectStore();
  const tokenSets = useTokenStore((s) => s.tokenSets);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isFirstLoad = useRef(true);

  // ── 1. Load projects on mount, auto-create if none ──────────────────────
  useEffect(() => {
    async function boot() {
      await loadProjects();
      const { projects, activeProjectId, switchProject, createProject } =
        useProjectStore.getState();

      if (projects.length === 0) {
        // First run — create a default project
        const project = await createProject("My Project");
        await switchProject(project.id);
      } else if (!activeProjectId) {
        await switchProject(projects[0].id);
      }

      isFirstLoad.current = false;
    }
    boot();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ── 2. Debounced auto-save whenever tokenSets change ────────────────────
  useEffect(() => {
    if (isFirstLoad.current) return; // skip initial population from API
    if (!activeProjectId) return;

    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      saveCurrentProject(tokenSets);
    }, AUTOSAVE_DELAY);

    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [tokenSets, activeProjectId, saveCurrentProject]);

  return null; // purely side-effects, no UI
}

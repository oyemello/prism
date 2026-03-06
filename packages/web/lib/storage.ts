/**
 * File-based JSON storage for Prism.
 * All data lives in packages/web/data/ — no external services needed.
 * Works fully offline and is git-friendly.
 */

import fs from "fs";
import path from "path";

// Resolve data dir relative to this file (works in both dev and production)
const DATA_DIR = path.join(process.cwd(), "data");

function ensureDataDir() {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
}

function projectPath(id: string) {
  return path.join(DATA_DIR, `${id}.json`);
}

// ── Types ────────────────────────────────────────────────────────────────────

export interface ProjectMeta {
  id: string;
  name: string;
  createdAt: string;
  updatedAt: string;
}

export interface ProjectData extends ProjectMeta {
  tokenSets: TokenSetData[];
  themes: ThemeData[];
  syncConfig?: SyncConfigData | null;
}

export interface TokenSetData {
  id: string;
  name: string;
  tokens: Record<string, unknown>;
  sortOrder: number;
}

export interface ThemeData {
  id: string;
  name: string;
  group?: string;
  selectedTokenSets: Record<string, "enabled" | "disabled" | "source">;
}

export interface SyncConfigData {
  provider: "github";
  owner?: string;
  repo?: string;
  branch: string;
  filePath: string;
  accessToken?: string;
}

// ── Index file (list of all projects) ───────────────────────────────────────

const INDEX_FILE = path.join(DATA_DIR, "_index.json");

function readIndex(): ProjectMeta[] {
  ensureDataDir();
  if (!fs.existsSync(INDEX_FILE)) return [];
  try {
    return JSON.parse(fs.readFileSync(INDEX_FILE, "utf-8")) as ProjectMeta[];
  } catch {
    return [];
  }
}

function writeIndex(index: ProjectMeta[]) {
  ensureDataDir();
  fs.writeFileSync(INDEX_FILE, JSON.stringify(index, null, 2));
}

// ── CRUD ─────────────────────────────────────────────────────────────────────

export function listProjects(): ProjectMeta[] {
  return readIndex();
}

export function getProject(id: string): ProjectData | null {
  const filePath = projectPath(id);
  if (!fs.existsSync(filePath)) return null;
  try {
    return JSON.parse(fs.readFileSync(filePath, "utf-8")) as ProjectData;
  } catch {
    return null;
  }
}

export function createProject(name: string): ProjectData {
  const { v4: uuid } = require("uuid") as { v4: () => string };
  const now = new Date().toISOString();
  const id = uuid();

  const project: ProjectData = {
    id,
    name,
    createdAt: now,
    updatedAt: now,
    tokenSets: [{ id: uuid(), name: "global", tokens: {}, sortOrder: 0 }],
    themes: [],
    syncConfig: null,
  };

  ensureDataDir();
  fs.writeFileSync(projectPath(id), JSON.stringify(project, null, 2));

  // Add to index
  const index = readIndex();
  index.push({ id, name, createdAt: now, updatedAt: now });
  writeIndex(index);

  return project;
}

export function saveProject(data: ProjectData): ProjectData {
  const updated = { ...data, updatedAt: new Date().toISOString() };

  ensureDataDir();
  fs.writeFileSync(projectPath(data.id), JSON.stringify(updated, null, 2));

  // Update index entry
  const index = readIndex();
  const idx = index.findIndex((p) => p.id === data.id);
  const meta: ProjectMeta = {
    id: updated.id,
    name: updated.name,
    createdAt: updated.createdAt,
    updatedAt: updated.updatedAt,
  };
  if (idx >= 0) index[idx] = meta;
  else index.push(meta);
  writeIndex(index);

  return updated;
}

export function deleteProject(id: string): void {
  const filePath = projectPath(id);
  if (fs.existsSync(filePath)) fs.unlinkSync(filePath);

  const index = readIndex().filter((p) => p.id !== id);
  writeIndex(index);
}

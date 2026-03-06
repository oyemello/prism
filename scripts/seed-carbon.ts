/**
 * Seed script — creates two IBM Carbon test projects in packages/web/data/
 * Run with: pnpm tsx scripts/seed-carbon.ts
 *
 * Project 1: "IBM Carbon – Web (White)"  — standard light theme
 * Project 2: "IBM Carbon – Web (Custom)" — dark/custom brand variant
 */

import fs from "fs";
import path from "path";
import { randomUUID } from "crypto";

const DATA_DIR = path.join(__dirname, "../packages/web/data");
const INDEX    = path.join(DATA_DIR, "_index.json");

fs.mkdirSync(DATA_DIR, { recursive: true });

const now = new Date().toISOString();

// ── IBM Carbon White Theme tokens ────────────────────────────────────────────

const carbonWhiteTokens = {
  color: {
    brand: {
      primary:       { $value: "#0f62fe", $type: "color" }, // Blue 60
      "primary-hover": { $value: "#0050e6", $type: "color" },
      secondary:     { $value: "#393939", $type: "color" },
    },
    background: {
      default:       { $value: "#ffffff", $type: "color" },
      hover:         { $value: "#e8e8e8", $type: "color" },
      active:        { $value: "#c6c6c6", $type: "color" },
      selected:      { $value: "#e0e0e0", $type: "color" },
    },
    surface: {
      "01":          { $value: "#f4f4f4", $type: "color" },
      "02":          { $value: "#ffffff", $type: "color" },
      "03":          { $value: "#e0e0e0", $type: "color" },
      "04":          { $value: "#8d8d8d", $type: "color" },
    },
    text: {
      primary:       { $value: "#161616", $type: "color" },
      secondary:     { $value: "#525252", $type: "color" },
      placeholder:   { $value: "#a8a8a8", $type: "color" },
      disabled:      { $value: "#c6c6c6", $type: "color" },
      "on-color":    { $value: "#ffffff", $type: "color" },
      inverse:       { $value: "#ffffff", $type: "color" },
    },
    icon: {
      primary:       { $value: "#161616", $type: "color" },
      secondary:     { $value: "#525252", $type: "color" },
      disabled:      { $value: "#c6c6c6", $type: "color" },
      "on-color":    { $value: "#ffffff", $type: "color" },
      inverse:       { $value: "#ffffff", $type: "color" },
    },
    border: {
      subtle:        { $value: "#e0e0e0", $type: "color" },
      strong:        { $value: "#8d8d8d", $type: "color" },
      inverse:       { $value: "#161616", $type: "color" },
      interactive:   { $value: "#0f62fe", $type: "color" },
    },
    support: {
      error:         { $value: "#da1e28", $type: "color" },
      "error-hover": { $value: "#b81921", $type: "color" },
      warning:       { $value: "#f1c21b", $type: "color" },
      success:       { $value: "#198038", $type: "color" },
      info:          { $value: "#0043ce", $type: "color" },
    },
    interactive: {
      default:       { $value: "#0f62fe", $type: "color" },
      hover:         { $value: "#0050e6", $type: "color" },
      active:        { $value: "#002d9c", $type: "color" },
      selected:      { $value: "#d0e2ff", $type: "color" },
      focus:         { $value: "#0f62fe", $type: "color" },
    },
  },
  spacing: {
    "01": { $value: "2px",  $type: "spacing" },
    "02": { $value: "4px",  $type: "spacing" },
    "03": { $value: "8px",  $type: "spacing" },
    "04": { $value: "12px", $type: "spacing" },
    "05": { $value: "16px", $type: "spacing" },
    "06": { $value: "24px", $type: "spacing" },
    "07": { $value: "32px", $type: "spacing" },
    "08": { $value: "40px", $type: "spacing" },
    "09": { $value: "48px", $type: "spacing" },
    "10": { $value: "64px", $type: "spacing" },
    "11": { $value: "80px", $type: "spacing" },
    "12": { $value: "96px", $type: "spacing" },
  },
  font: {
    family: {
      sans:  { $value: "'IBM Plex Sans', 'Helvetica Neue', Arial, sans-serif", $type: "fontFamily" },
      mono:  { $value: "'IBM Plex Mono', 'Menlo', 'DejaVu Sans Mono', monospace", $type: "fontFamily" },
    },
    size: {
      "xs":  { $value: "12px", $type: "fontSize" },
      "sm":  { $value: "14px", $type: "fontSize" },
      "md":  { $value: "16px", $type: "fontSize" },
      "lg":  { $value: "20px", $type: "fontSize" },
      "xl":  { $value: "24px", $type: "fontSize" },
      "2xl": { $value: "32px", $type: "fontSize" },
      "3xl": { $value: "42px", $type: "fontSize" },
      "4xl": { $value: "54px", $type: "fontSize" },
    },
    weight: {
      light:    { $value: "300", $type: "fontWeight" },
      regular:  { $value: "400", $type: "fontWeight" },
      semibold: { $value: "600", $type: "fontWeight" },
    },
    "line-height": {
      tight:  { $value: "1.28572", $type: "lineHeight" },
      normal: { $value: "1.5",     $type: "lineHeight" },
      loose:  { $value: "1.75",    $type: "lineHeight" },
    },
  },
  "border-radius": {
    none: { $value: "0px", $type: "borderRadius" },
    sm:   { $value: "4px", $type: "borderRadius" },
    md:   { $value: "8px", $type: "borderRadius" },
  },
  motion: {
    duration: {
      fast:     { $value: "70ms",  $type: "string" },
      moderate: { $value: "150ms", $type: "string" },
      slow:     { $value: "240ms", $type: "string" },
      "slow-2": { $value: "400ms", $type: "string" },
    },
    easing: {
      standard: { $value: "cubic-bezier(0.2, 0, 0.38, 0.9)",  $type: "string" },
      entrance:  { $value: "cubic-bezier(0, 0, 0.38, 0.9)",   $type: "string" },
      exit:      { $value: "cubic-bezier(0.2, 0, 1, 0.9)",    $type: "string" },
    },
  },
};

// ── IBM Carbon Custom / Dark variant ─────────────────────────────────────────
// Same structure, different values — simulates a second product team using Carbon
// but with their own brand colors + dark background

const carbonCustomTokens = {
  color: {
    brand: {
      primary:         { $value: "#4589ff", $type: "color" }, // Blue 40 (dark theme accessible)
      "primary-hover": { $value: "#74aaff", $type: "color" },
      secondary:       { $value: "#c6c6c6", $type: "color" },
    },
    background: {
      default:         { $value: "#161616", $type: "color" }, // Gray 100
      hover:           { $value: "#282828", $type: "color" },
      active:          { $value: "#3d3d3d", $type: "color" },
      selected:        { $value: "#525252", $type: "color" },
    },
    surface: {
      "01":            { $value: "#262626", $type: "color" }, // Gray 90
      "02":            { $value: "#393939", $type: "color" },
      "03":            { $value: "#525252", $type: "color" },
      "04":            { $value: "#6f6f6f", $type: "color" },
    },
    text: {
      primary:         { $value: "#f4f4f4", $type: "color" },
      secondary:       { $value: "#c6c6c6", $type: "color" },
      placeholder:     { $value: "#6f6f6f", $type: "color" },
      disabled:        { $value: "#525252", $type: "color" },
      "on-color":      { $value: "#ffffff", $type: "color" },
      inverse:         { $value: "#161616", $type: "color" },
    },
    icon: {
      primary:         { $value: "#f4f4f4", $type: "color" },
      secondary:       { $value: "#c6c6c6", $type: "color" },
      disabled:        { $value: "#525252", $type: "color" },
      "on-color":      { $value: "#ffffff", $type: "color" },
      inverse:         { $value: "#161616", $type: "color" },
    },
    border: {
      subtle:          { $value: "#393939", $type: "color" },
      strong:          { $value: "#6f6f6f", $type: "color" },
      inverse:         { $value: "#f4f4f4", $type: "color" },
      interactive:     { $value: "#4589ff", $type: "color" },
    },
    support: {
      error:           { $value: "#ff8389", $type: "color" }, // Red 40 (dark a11y)
      "error-hover":   { $value: "#ffb3b8", $type: "color" },
      warning:         { $value: "#f1c21b", $type: "color" },
      success:         { $value: "#42be65", $type: "color" }, // Green 40
      info:            { $value: "#4589ff", $type: "color" },
    },
    interactive: {
      default:         { $value: "#4589ff", $type: "color" },
      hover:           { $value: "#74aaff", $type: "color" },
      active:          { $value: "#a6c8ff", $type: "color" },
      selected:        { $value: "#002d9c", $type: "color" },
      focus:           { $value: "#ffffff", $type: "color" },
    },
  },
  // Spacing, font, motion — identical to white theme (structure consistency)
  spacing: carbonWhiteTokens.spacing,
  font:    carbonWhiteTokens.font,
  "border-radius": carbonWhiteTokens["border-radius"],
  motion:  carbonWhiteTokens.motion,
};

// ── Write projects ────────────────────────────────────────────────────────────

function writeProject(name: string, sets: { name: string; tokens: object }[]) {
  const id = randomUUID();
  const tokenSets = sets.map((s, i) => ({
    id: randomUUID(),
    name: s.name,
    tokens: s.tokens,
    sortOrder: i,
  }));
  const project = { id, name, createdAt: now, updatedAt: now, tokenSets, themes: [], syncConfig: null };
  fs.writeFileSync(path.join(DATA_DIR, `${id}.json`), JSON.stringify(project, null, 2));
  console.log(`✓ Created project "${name}"  (${id})`);
  return { id, name, createdAt: now, updatedAt: now };
}

// Load existing index
let index: { id: string; name: string; createdAt: string; updatedAt: string }[] = [];
if (fs.existsSync(INDEX)) {
  try { index = JSON.parse(fs.readFileSync(INDEX, "utf-8")); } catch { index = []; }
}

// Remove any existing Carbon projects (idempotent re-seed)
const nonCarbon = index.filter(
  (p) => !p.name.startsWith("IBM Carbon")
);
for (const p of index.filter((p) => p.name.startsWith("IBM Carbon"))) {
  const f = path.join(DATA_DIR, `${p.id}.json`);
  if (fs.existsSync(f)) fs.unlinkSync(f);
  console.log(`  Removed old project "${p.name}"`);
}

// Create fresh
const p1 = writeProject("IBM Carbon – Web (White)", [
  { name: "carbon/global",    tokens: carbonWhiteTokens },
]);
const p2 = writeProject("IBM Carbon – Web (Custom Dark)", [
  { name: "carbon/global",    tokens: carbonCustomTokens },
]);

// Update index
index = [...nonCarbon, p1, p2];
fs.writeFileSync(INDEX, JSON.stringify(index, null, 2));
console.log(`\n✓ data/_index.json updated with ${index.length} project(s)`);
console.log(`\nRestart the Prism web app (pnpm dev:web) if it's already running.`);

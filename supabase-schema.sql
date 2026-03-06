-- Prism — Supabase PostgreSQL Schema
-- Run this in your Supabase SQL editor

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ── Projects ─────────────────────────────────────────────────────────────────

CREATE TABLE projects (
  id         UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name       TEXT NOT NULL,
  owner_id   UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE projects ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can manage their own projects"
  ON projects FOR ALL
  USING (auth.uid() = owner_id);

-- ── Token Sets ───────────────────────────────────────────────────────────────

CREATE TABLE token_sets (
  id         UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  name       TEXT NOT NULL,
  tokens     JSONB NOT NULL DEFAULT '{}',
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE token_sets ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Project members can manage token sets"
  ON token_sets FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM projects
      WHERE projects.id = token_sets.project_id
        AND projects.owner_id = auth.uid()
    )
  );

CREATE INDEX idx_token_sets_project ON token_sets(project_id);

-- ── Themes ───────────────────────────────────────────────────────────────────

CREATE TABLE themes (
  id                   UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  project_id           UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  name                 TEXT NOT NULL,
  group_name           TEXT,
  selected_token_sets  JSONB NOT NULL DEFAULT '{}',
  created_at           TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at           TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE themes ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Project members can manage themes"
  ON themes FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM projects
      WHERE projects.id = themes.project_id
        AND projects.owner_id = auth.uid()
    )
  );

CREATE INDEX idx_themes_project ON themes(project_id);

-- ── Sync Configs ─────────────────────────────────────────────────────────────

CREATE TABLE sync_configs (
  id           UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  project_id   UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE UNIQUE,
  provider     TEXT NOT NULL DEFAULT 'github',
  owner        TEXT,
  repo         TEXT,
  branch       TEXT DEFAULT 'main',
  file_path    TEXT DEFAULT 'tokens/tokens.json',
  -- access token stored encrypted — in production use Vault or KMS
  access_token TEXT,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at   TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE sync_configs ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Project members can manage sync configs"
  ON sync_configs FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM projects
      WHERE projects.id = sync_configs.project_id
        AND projects.owner_id = auth.uid()
    )
  );

-- ── Updated At Trigger ───────────────────────────────────────────────────────

CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_projects_updated_at   BEFORE UPDATE ON projects    FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER trg_token_sets_updated_at BEFORE UPDATE ON token_sets  FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER trg_themes_updated_at     BEFORE UPDATE ON themes       FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER trg_sync_configs_updated_at BEFORE UPDATE ON sync_configs FOR EACH ROW EXECUTE FUNCTION update_updated_at();

import { useState, useEffect } from "react";
import { usePluginStore } from "../../ui/store";
import type { TokenSet } from "@prism-ds/shared";

const inp: React.CSSProperties = {
  background: "#313244", border: "1px solid #45475a", borderRadius: 4,
  color: "#cdd6f4", fontSize: 11, padding: "5px 8px", outline: "none", width: "100%",
  boxSizing: "border-box",
};
const sel: React.CSSProperties = { ...inp };

const s: Record<string, React.CSSProperties> = {
  root: { padding: 12, display: "flex", flexDirection: "column", gap: 12, overflowY: "auto", height: "100%" },
  label: { fontSize: 9, textTransform: "uppercase", letterSpacing: "0.08em", color: "#6c7086", fontWeight: 600, marginBottom: 4 },
  section: { display: "flex", flexDirection: "column", gap: 6 },
  row: { display: "flex", gap: 6 },
  btn: { flex: 1, background: "#cba6f7", border: "none", borderRadius: 4, color: "#1e1e2e", fontSize: 11, fontWeight: 600, padding: "7px 0", cursor: "pointer" },
  btnSecondary: { flex: 1, background: "#313244", border: "1px solid #45475a", borderRadius: 4, color: "#cdd6f4", fontSize: 11, fontWeight: 600, padding: "7px 0", cursor: "pointer" },
  btnGreen: { width: "100%", background: "#a6e3a1", border: "none", borderRadius: 4, color: "#1e1e2e", fontSize: 11, fontWeight: 600, padding: "7px 0", cursor: "pointer" },
  btnBlue: { width: "100%", background: "#89b4fa", border: "none", borderRadius: 4, color: "#1e1e2e", fontSize: 11, fontWeight: 600, padding: "7px 0", cursor: "pointer" },
  status: { fontSize: 10, color: "#6c7086", textAlign: "center", padding: "4px 0" },
  statusOk: { fontSize: 10, color: "#a6e3a1", textAlign: "center", padding: "4px 0" },
  statusErr: { fontSize: 10, color: "#f38ba8", textAlign: "center", padding: "4px 0" },
  divider: { borderTop: "1px solid #313244", margin: "4px 0" },
  hint: { fontSize: 10, color: "#6c7086", lineHeight: 1.4 },
};

const GITHUB_KEY = "prism:github-config";
const PRISM_KEY  = "prism:server-config";

function loadJSON(key: string) {
  try { return JSON.parse(sessionStorage.getItem(key) ?? "{}"); } catch { return {}; }
}

interface StatusMsg { text: string; ok: boolean | null }

// ── Prism Server section ─────────────────────────────────────────────────────

function PrismServerSection() {
  const { setTokenSets } = usePluginStore();
  const saved = loadJSON(PRISM_KEY);

  const [serverUrl, setServerUrl] = useState<string>(saved.serverUrl ?? "http://localhost:3001");
  const [projects, setProjects]   = useState<{ id: string; name: string }[]>([]);
  const [projectId, setProjectId] = useState<string>(saved.projectId ?? "");
  const [status, setStatus]       = useState<StatusMsg>({ text: "", ok: null });
  const [loading, setLoading]     = useState(false);

  const save = () =>
    sessionStorage.setItem(PRISM_KEY, JSON.stringify({ serverUrl, projectId }));

  const fetchProjects = async () => {
    if (!serverUrl) return;
    setLoading(true);
    setStatus({ text: "Connecting…", ok: null });
    try {
      const res = await fetch(`${serverUrl}/api/projects/list`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const list: { id: string; name: string }[] = await res.json();
      setProjects(list);
      if (list.length > 0 && !projectId) setProjectId(list[0].id);
      setStatus({ text: `✓ Found ${list.length} project${list.length !== 1 ? "s" : ""}`, ok: true });
    } catch (err) {
      setStatus({ text: `✗ ${err instanceof Error ? err.message : "Cannot reach server"}`, ok: false });
    } finally {
      setLoading(false);
    }
  };

  // Auto-fetch on mount if we have a saved URL
  useEffect(() => {
    if (saved.serverUrl) fetchProjects();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const pullFromPrism = async () => {
    if (!serverUrl || !projectId) {
      setStatus({ text: "Select a project first.", ok: false });
      return;
    }
    setLoading(true);
    save();
    try {
      const res = await fetch(`${serverUrl}/api/projects/${projectId}`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const project = await res.json();
      const sets: TokenSet[] = (project.tokenSets ?? []).map((ts: {
        id: string; name: string; tokens: Record<string, unknown>; sortOrder?: number
      }) => ({
        id: ts.id,
        name: ts.name,
        tokens: ts.tokens,
      }));
      setTokenSets(sets);
      setStatus({ text: `✓ Loaded "${project.name}" — ${sets.length} set${sets.length !== 1 ? "s" : ""}`, ok: true });
    } catch (err) {
      setStatus({ text: `✗ ${err instanceof Error ? err.message : "Pull failed"}`, ok: false });
    } finally {
      setLoading(false);
    }
  };

  const pushToPrism = async () => {
    const { tokenSets } = usePluginStore.getState();
    if (!serverUrl || !projectId) {
      setStatus({ text: "Select a project first.", ok: false });
      return;
    }
    setLoading(true);
    save();
    try {
      // First fetch existing project to get metadata
      const getRes = await fetch(`${serverUrl}/api/projects/${projectId}`);
      if (!getRes.ok) throw new Error(`HTTP ${getRes.status}`);
      const existing = await getRes.json();

      const body = {
        ...existing,
        tokenSets: tokenSets.map((ts, i) => ({
          id: ts.id,
          name: ts.name,
          tokens: ts.tokens,
          sortOrder: i,
        })),
      };

      const putRes = await fetch(`${serverUrl}/api/projects/${projectId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      if (!putRes.ok) throw new Error(`HTTP ${putRes.status}`);
      setStatus({ text: `✓ Pushed to "${existing.name}"`, ok: true });
    } catch (err) {
      setStatus({ text: `✗ ${err instanceof Error ? err.message : "Push failed"}`, ok: false });
    } finally {
      setLoading(false);
    }
  };

  const applyToFigma = () => {
    const { tokenSets } = usePluginStore.getState();
    parent.postMessage({ pluginMessage: { type: "APPLY_TOKENS_TO_FIGMA", tokenSets } }, "*");
    setStatus({ text: "↑ Applying to Figma Variables…", ok: null });
  };

  return (
    <div style={s.section}>
      <div style={s.label}>⬡ Prism Server</div>
      <div style={s.row}>
        <input
          style={{ ...inp, flex: 1 }}
          value={serverUrl}
          onChange={(e) => setServerUrl(e.target.value)}
          placeholder="http://localhost:3001"
        />
        <button style={{ ...s.btnSecondary, flex: "0 0 auto", padding: "5px 10px" }} onClick={fetchProjects} disabled={loading}>
          Connect
        </button>
      </div>

      {projects.length > 0 && (
        <select style={sel} value={projectId} onChange={(e) => setProjectId(e.target.value)}>
          {projects.map((p) => (
            <option key={p.id} value={p.id}>{p.name}</option>
          ))}
        </select>
      )}

      <div style={s.row}>
        <button style={s.btnSecondary} onClick={pullFromPrism} disabled={loading || !projectId}>
          ↓ Pull from Prism
        </button>
        <button style={s.btn} onClick={pushToPrism} disabled={loading || !projectId}>
          ↑ Push to Prism
        </button>
      </div>

      {projectId && (
        <button style={s.btnGreen} onClick={applyToFigma} disabled={loading}>
          ↑ Apply to Figma Variables
        </button>
      )}

      {status.text && (
        <div style={status.ok === true ? s.statusOk : status.ok === false ? s.statusErr : s.status}>
          {status.text}
        </div>
      )}

      <div style={s.hint}>
        Pull loads tokens from the running Prism web app into the plugin.
        Apply pushes them into Figma Variables.
      </div>
    </div>
  );
}

// ── Figma Variables section ──────────────────────────────────────────────────

function FigmaSection() {
  const [status, setStatus] = useState<StatusMsg>({ text: "", ok: null });

  const importFigmaVars = () => {
    parent.postMessage({ pluginMessage: { type: "IMPORT_FIGMA_VARIABLES" } }, "*");
    setStatus({ text: "Importing Figma Variables…", ok: null });
  };

  return (
    <div style={s.section}>
      <div style={s.label}>Figma Variables</div>
      <button style={s.btnGreen} onClick={importFigmaVars}>
        ↓ Import from Figma Variables
      </button>
      {status.text && <div style={s.status}>{status.text}</div>}
      <div style={s.hint}>
        Reads existing Figma Variable collections and converts them to token sets.
      </div>
    </div>
  );
}

// ── GitHub section ───────────────────────────────────────────────────────────

function GitHubSection() {
  const { tokenSets } = usePluginStore();
  const saved = loadJSON(GITHUB_KEY);

  const [owner, setOwner]       = useState(saved.owner ?? "");
  const [repo, setRepo]         = useState(saved.repo ?? "");
  const [branch, setBranch]     = useState(saved.branch ?? "main");
  const [filePath, setFilePath] = useState(saved.filePath ?? "tokens/tokens.json");
  const [token, setToken]       = useState(saved.token ?? "");
  const [status, setStatus]     = useState<StatusMsg>({ text: "", ok: null });
  const [loading, setLoading]   = useState(false);

  const save = () =>
    sessionStorage.setItem(GITHUB_KEY, JSON.stringify({ owner, repo, branch, filePath, token }));

  const push = async () => {
    if (!owner || !repo || !token) { setStatus({ text: "Owner, repo, and token required.", ok: false }); return; }
    setLoading(true); save();
    try {
      const content = JSON.stringify({ tokenSets, version: "1.0" }, null, 2);
      const encoded = btoa(unescape(encodeURIComponent(content)));
      let sha: string | undefined;
      const getR = await fetch(
        `https://api.github.com/repos/${owner}/${repo}/contents/${filePath}?ref=${branch}`,
        { headers: { Authorization: `token ${token}`, Accept: "application/vnd.github.v3+json" } }
      );
      if (getR.ok) sha = (await getR.json()).sha;

      const putR = await fetch(
        `https://api.github.com/repos/${owner}/${repo}/contents/${filePath}`,
        {
          method: "PUT",
          headers: { Authorization: `token ${token}`, Accept: "application/vnd.github.v3+json", "Content-Type": "application/json" },
          body: JSON.stringify({ message: "chore: update design tokens via Prism", content: encoded, branch, sha }),
        }
      );
      if (putR.ok) setStatus({ text: "✓ Pushed to GitHub.", ok: true });
      else { const e = await putR.json(); setStatus({ text: `✗ ${e.message}`, ok: false }); }
    } catch (err) {
      setStatus({ text: `✗ ${err instanceof Error ? err.message : "Push failed"}`, ok: false });
    } finally { setLoading(false); }
  };

  const pull = async () => {
    if (!owner || !repo) { setStatus({ text: "Owner and repo required.", ok: false }); return; }
    setLoading(true); save();
    try {
      const r = await fetch(
        `https://api.github.com/repos/${owner}/${repo}/contents/${filePath}?ref=${branch}`,
        { headers: token ? { Authorization: `token ${token}` } : {} }
      );
      if (!r.ok) { setStatus({ text: "✗ File not found.", ok: false }); return; }
      const data = await r.json();
      const parsed = JSON.parse(decodeURIComponent(escape(atob(data.content))));
      setStatus({ text: `✓ Pulled. Found ${parsed.tokenSets?.length ?? 0} sets.`, ok: true });
    } catch (err) {
      setStatus({ text: `✗ ${err instanceof Error ? err.message : "Pull failed"}`, ok: false });
    } finally { setLoading(false); }
  };

  return (
    <div style={s.section}>
      <div style={s.label}>GitHub Sync</div>
      <div style={s.row}>
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: 10, color: "#6c7086", marginBottom: 3 }}>Owner</div>
          <input style={inp} value={owner} onChange={(e) => setOwner(e.target.value)} placeholder="org-name" />
        </div>
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: 10, color: "#6c7086", marginBottom: 3 }}>Repo</div>
          <input style={inp} value={repo} onChange={(e) => setRepo(e.target.value)} placeholder="design-tokens" />
        </div>
      </div>
      <div style={s.row}>
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: 10, color: "#6c7086", marginBottom: 3 }}>Branch</div>
          <input style={inp} value={branch} onChange={(e) => setBranch(e.target.value)} />
        </div>
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: 10, color: "#6c7086", marginBottom: 3 }}>File path</div>
          <input style={inp} value={filePath} onChange={(e) => setFilePath(e.target.value)} />
        </div>
      </div>
      <div>
        <div style={{ fontSize: 10, color: "#6c7086", marginBottom: 3 }}>Access Token (repo scope)</div>
        <input style={inp} type="password" value={token} onChange={(e) => setToken(e.target.value)} placeholder="ghp_…" />
      </div>
      <div style={s.row}>
        <button style={s.btnSecondary} onClick={pull} disabled={loading}>↓ Pull</button>
        <button style={s.btn} onClick={push} disabled={loading}>↑ Push</button>
      </div>
      {status.text && (
        <div style={status.ok === true ? s.statusOk : status.ok === false ? s.statusErr : s.status}>
          {status.text}
        </div>
      )}
    </div>
  );
}

// ── Root ─────────────────────────────────────────────────────────────────────

export function SyncPanel() {
  return (
    <div style={s.root}>
      <PrismServerSection />
      <div style={s.divider} />
      <FigmaSection />
      <div style={s.divider} />
      <GitHubSection />
    </div>
  );
}

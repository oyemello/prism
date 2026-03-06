"use client";

import { useState } from "react";
import { useUiStore } from "@/lib/store/uiStore";
import { useTokenStore } from "@/lib/store/tokenStore";
import { useThemeStore } from "@/lib/store/themeStore";
import { pushToGitHub, pullFromGitHub } from "@/lib/sync/github";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { GitBranch, Upload, Download, Loader2 } from "lucide-react";
import { toast } from "sonner";

const STORAGE_KEY = "prism-github-config";

function loadConfig() {
  if (typeof window === "undefined") return {};
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "{}");
  } catch {
    return {};
  }
}

export function SyncModal() {
  const { toggleSyncModal } = useUiStore();
  const { tokenSets, setTokenSetsFromRemote } = useTokenStore();
  const { themes } = useThemeStore();

  const saved = loadConfig();
  const [owner, setOwner] = useState(saved.owner ?? "");
  const [repo, setRepo] = useState(saved.repo ?? "");
  const [branch, setBranch] = useState(saved.branch ?? "main");
  const [filePath, setFilePath] = useState(saved.filePath ?? "tokens/tokens.json");
  const [accessToken, setAccessToken] = useState(saved.accessToken ?? "");
  const [loading, setLoading] = useState<"push" | "pull" | null>(null);

  const saveConfig = () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ owner, repo, branch, filePath, accessToken }));
  };

  const handlePush = async () => {
    if (!owner || !repo || !accessToken) {
      toast.error("Owner, repo, and access token are required.");
      return;
    }
    setLoading("push");
    saveConfig();
    try {
      await pushToGitHub(
        { owner, repo, branch, filePath, accessToken },
        { tokenSets, themes, version: "1.0" }
      );
      toast.success("Tokens pushed to GitHub.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Push failed.");
    } finally {
      setLoading(null);
    }
  };

  const handlePull = async () => {
    if (!owner || !repo) {
      toast.error("Owner and repo are required.");
      return;
    }
    setLoading("pull");
    saveConfig();
    try {
      const data = await pullFromGitHub({ owner, repo, branch, filePath, accessToken });
      if (data.tokenSets) setTokenSetsFromRemote(data.tokenSets);
      toast.success(`Pulled ${data.tokenSets?.length ?? 0} token sets from GitHub.`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Pull failed.");
    } finally {
      setLoading(null);
    }
  };

  return (
    <Dialog open onOpenChange={toggleSyncModal}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-sm flex items-center gap-2">
            <GitBranch className="w-4 h-4" />
            GitHub Sync
          </DialogTitle>
        </DialogHeader>

        <div className="grid gap-3 py-2">
          <div className="grid grid-cols-2 gap-2">
            <div className="grid gap-1.5">
              <Label className="text-xs">Owner</Label>
              <Input value={owner} onChange={(e) => setOwner(e.target.value)} placeholder="your-org" className="text-xs h-7" />
            </div>
            <div className="grid gap-1.5">
              <Label className="text-xs">Repository</Label>
              <Input value={repo} onChange={(e) => setRepo(e.target.value)} placeholder="design-system" className="text-xs h-7" />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div className="grid gap-1.5">
              <Label className="text-xs">Branch</Label>
              <Input value={branch} onChange={(e) => setBranch(e.target.value)} placeholder="main" className="text-xs h-7" />
            </div>
            <div className="grid gap-1.5">
              <Label className="text-xs">File Path</Label>
              <Input value={filePath} onChange={(e) => setFilePath(e.target.value)} placeholder="tokens/tokens.json" className="text-xs h-7 font-mono" />
            </div>
          </div>

          <div className="grid gap-1.5">
            <Label className="text-xs">GitHub Access Token</Label>
            <Input
              type="password"
              value={accessToken}
              onChange={(e) => setAccessToken(e.target.value)}
              placeholder="ghp_…"
              className="text-xs h-7 font-mono"
            />
            <p className="text-[10px] text-muted-foreground">
              Needs <code>repo</code> scope. Stored locally, never sent to our servers.
            </p>
          </div>
        </div>

        <Separator />

        <div className="flex gap-2">
          <Button
            variant="outline"
            className="flex-1 h-8 text-xs gap-1.5"
            onClick={handlePull}
            disabled={!!loading}
          >
            {loading === "pull" ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Download className="w-3.5 h-3.5" />
            )}
            Pull from GitHub
          </Button>
          <Button
            className="flex-1 h-8 text-xs gap-1.5"
            onClick={handlePush}
            disabled={!!loading}
          >
            {loading === "push" ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Upload className="w-3.5 h-3.5" />
            )}
            Push to GitHub
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

import type { TokenSet, Theme } from "@prism-ds/shared";

export interface GitHubSyncPayload {
  owner: string;
  repo: string;
  branch: string;
  filePath: string;
  accessToken: string;
}

export interface TokensFileContent {
  tokenSets: TokenSet[];
  themes: Theme[];
  version: string;
}

/**
 * Push tokens to GitHub via our API route
 */
export async function pushToGitHub(
  payload: GitHubSyncPayload,
  content: TokensFileContent,
  message = "chore: update design tokens"
): Promise<void> {
  const response = await fetch("/api/sync/github", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ...payload, content, message }),
  });

  if (!response.ok) {
    const err = await response.json();
    throw new Error(err.error ?? "GitHub push failed");
  }
}

/**
 * Pull tokens from GitHub via our API route
 */
export async function pullFromGitHub(
  payload: Omit<GitHubSyncPayload, "accessToken"> & { accessToken?: string }
): Promise<TokensFileContent> {
  const response = await fetch("/api/sync/github?" + new URLSearchParams({
    owner: payload.owner,
    repo: payload.repo,
    branch: payload.branch,
    filePath: payload.filePath,
    accessToken: payload.accessToken ?? "",
  }));

  if (!response.ok) {
    const err = await response.json();
    throw new Error(err.error ?? "GitHub pull failed");
  }

  return response.json();
}

import { NextRequest, NextResponse } from "next/server";
import { Octokit } from "@octokit/rest";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const owner = searchParams.get("owner");
  const repo = searchParams.get("repo");
  const branch = searchParams.get("branch") ?? "main";
  const filePath = searchParams.get("filePath");
  const accessToken = searchParams.get("accessToken") ?? undefined;

  if (!owner || !repo || !filePath) {
    return NextResponse.json({ error: "Missing required params" }, { status: 400 });
  }

  try {
    const octokit = new Octokit({ auth: accessToken });
    const response = await octokit.repos.getContent({
      owner,
      repo,
      path: filePath,
      ref: branch,
    });

    const file = response.data as { content?: string };
    if (!file.content) {
      return NextResponse.json({ error: "File is empty or not a file" }, { status: 400 });
    }

    const content = JSON.parse(Buffer.from(file.content, "base64").toString("utf-8"));
    return NextResponse.json(content);
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Pull failed" },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const { owner, repo, branch, filePath, accessToken, content, message } = await req.json();

    if (!owner || !repo || !filePath || !accessToken) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    const octokit = new Octokit({ auth: accessToken });

    // Get current file SHA if it exists (required for update)
    let sha: string | undefined;
    try {
      const existing = await octokit.repos.getContent({ owner, repo, path: filePath, ref: branch });
      const file = existing.data as { sha?: string };
      sha = file.sha;
    } catch {
      // File doesn't exist yet — will be created
    }

    const encodedContent = Buffer.from(JSON.stringify(content, null, 2)).toString("base64");

    await octokit.repos.createOrUpdateFileContents({
      owner,
      repo,
      path: filePath,
      message: message ?? "chore: update design tokens",
      content: encodedContent,
      branch,
      sha,
    });

    return NextResponse.json({ success: true });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Push failed" },
      { status: 500 }
    );
  }
}

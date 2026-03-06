import { NextResponse } from "next/server";
import { listProjects } from "@/lib/storage";

// GET /api/projects/list — lightweight project list for the Figma plugin
// Returns only id + name (no token data) so the plugin can show a picker
export async function GET() {
  try {
    const projects = listProjects();
    return NextResponse.json(projects.map((p) => ({ id: p.id, name: p.name })));
  } catch {
    return NextResponse.json([], { status: 200 });
  }
}

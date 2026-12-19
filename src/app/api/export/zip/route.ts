import { NextResponse } from "next/server";
import { buildStandaloneSiteZip } from "@/lib/zip-exporter";
import type { SiteProject } from "@/types/project";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const project = (body as { project?: SiteProject })?.project;
  if (!project || !Array.isArray(project.pages) || project.pages.length === 0) {
    return NextResponse.json(
      { error: "Missing or invalid project payload" },
      { status: 400 }
    );
  }

  try {
    const result = await buildStandaloneSiteZip(project);
    return new NextResponse(new Uint8Array(result.buffer), {
      status: 200,
      headers: {
        "Content-Type": "application/zip",
        "Content-Disposition": `attachment; filename="${result.filename}"`,
        "X-Export-Files": String(result.files.length),
      },
    });
  } catch {
    return NextResponse.json(
      { error: "Failed to build standalone ZIP archive" },
      { status: 500 }
    );
  }
}

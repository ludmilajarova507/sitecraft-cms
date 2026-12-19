import { NextResponse } from "next/server";
import { deleteMediaAsset, isSafeFilename } from "@/lib/media-storage";

export const dynamic = "force-dynamic";

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ filename: string }> }
) {
  const { filename: rawName } = await context.params;
  const filename = decodeURIComponent(rawName ?? "");

  if (!isSafeFilename(filename)) {
    return NextResponse.json({ error: "Invalid filename" }, { status: 400 });
  }

  const deleted = await deleteMediaAsset(filename);
  if (!deleted) {
    return NextResponse.json({ error: "Media file not found" }, { status: 404 });
  }

  return NextResponse.json({ deleted: true, filename });
}

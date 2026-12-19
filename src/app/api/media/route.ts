import { NextResponse } from "next/server";
import { listMediaAssets } from "@/lib/media-storage";

export const dynamic = "force-dynamic";

export async function GET() {
  const items = await listMediaAssets();
  return NextResponse.json({ items });
}

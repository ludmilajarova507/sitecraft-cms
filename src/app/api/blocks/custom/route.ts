import { corsPreflightResponse, jsonWithCors } from "@/lib/cors";
import { listCustomBlocks } from "@/lib/custom-blocks-db";

export const dynamic = "force-dynamic";

export async function OPTIONS() {
  return corsPreflightResponse();
}

export async function GET() {
  const blocks = await listCustomBlocks();
  return jsonWithCors({ blocks });
}

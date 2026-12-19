import { corsPreflightResponse, jsonWithCors } from "@/lib/cors";
import { deleteCustomBlock } from "@/lib/custom-blocks-db";

export const dynamic = "force-dynamic";

export async function OPTIONS() {
  return corsPreflightResponse();
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  if (!id || !id.trim()) {
    return jsonWithCors({ error: "Invalid block id" }, { status: 400 });
  }

  const deleted = await deleteCustomBlock(id.trim());
  if (!deleted) {
    return jsonWithCors({ error: "Block not found" }, { status: 404 });
  }

  return jsonWithCors({ deleted: true, id: id.trim() });
}

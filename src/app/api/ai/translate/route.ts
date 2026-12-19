import { NextResponse } from "next/server";
import { z } from "zod";
import { translateRecordFields } from "@/lib/ai-translate-server";

export const dynamic = "force-dynamic";

const MAX_TOTAL_CHARS = 120_000;

const translateRequestSchema = z.object({
  from: z.enum(["ru", "uz"]),
  to: z.enum(["ru", "uz"]),
  fields: z.record(z.string(), z.string()),
});

export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = translateRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Validation failed",
        details: parsed.error.flatten().fieldErrors,
      },
      { status: 400 }
    );
  }

  const { from, to, fields } = parsed.data;
  const entries = Object.entries(fields);
  if (entries.length === 0) {
    return NextResponse.json({
      translated: {},
      provider: "fallback",
      model: "none",
      from,
      to,
    });
  }

  let totalChars = 0;
  for (const [, val] of entries) {
    totalChars += val.length;
  }
  if (totalChars > MAX_TOTAL_CHARS) {
    return NextResponse.json(
      { error: `Payload exceeds maximum limit of ${MAX_TOTAL_CHARS} characters` },
      { status: 413 }
    );
  }

  const result = await translateRecordFields(fields, from, to);

  return NextResponse.json({
    translated: result.translated,
    provider: result.provider,
    model: result.model,
    from,
    to,
  });
}

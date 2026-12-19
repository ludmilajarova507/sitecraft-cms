import { z } from "zod";
import { translateRecordFields, type TranslationProvider } from "@/lib/ai-translate-server";
import { corsPreflightResponse, jsonWithCors, verifyImportToken } from "@/lib/cors";
import { saveCustomBlock } from "@/lib/custom-blocks-db";
import {
  extractDataFieldsFromHtml,
  extractDomainFromUrl,
  sanitizeBlockHtml,
} from "@/lib/html-sanitizer";
import { compileTailwindFromHtml } from "@/lib/tailwind-runtime";
import type { CustomChromeBlock } from "@/types/project";

export const dynamic = "force-dynamic";

const importSchema = z.object({
  name: z.string().min(1).max(160),
  category: z
    .enum(["hero", "features", "pricing", "testimonials", "cta", "footer", "custom"])
    .default("custom"),
  sourceUrl: z.string().max(1000).optional().default(""),
  previewImage: z.string().max(2000).optional(),
  html: z.string().min(1).max(200_000),
  designPrompt: z.string().max(40_000).optional(),
  fields: z
    .object({
      ru: z.record(z.string(), z.string()).optional(),
      uz: z.record(z.string(), z.string()).optional(),
    })
    .optional(),
  autoTranslate: z.boolean().optional().default(false),
});

export async function OPTIONS() {
  return corsPreflightResponse();
}

export async function POST(req: Request) {
  if (!verifyImportToken(req)) {
    return jsonWithCors(
      { error: "Unauthorized: invalid or missing CMS import token" },
      { status: 401 }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return jsonWithCors({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = importSchema.safeParse(body);
  if (!parsed.success) {
    return jsonWithCors(
      {
        error: "Validation failed",
        details: parsed.error.flatten().fieldErrors,
      },
      { status: 400 }
    );
  }

  const input = parsed.data;
  const sanitizedHtml = sanitizeBlockHtml(input.html);
  if (!sanitizedHtml) {
    return jsonWithCors(
      { error: "Block HTML is empty after sanitization" },
      { status: 400 }
    );
  }

  const extractedFields = extractDataFieldsFromHtml(sanitizedHtml);
  const ruFields: Record<string, string> = {
    ...extractedFields,
    ...(input.fields?.ru ?? {}),
  };
  const uzFields: Record<string, string> = {
    ...(input.fields?.uz ?? {}),
  };

  let translationProvider: TranslationProvider | "none" = "none";

  if (input.autoTranslate) {
    const missingUz: Record<string, string> = {};
    for (const [k, v] of Object.entries(ruFields)) {
      if ((!uzFields[k] || !uzFields[k].trim()) && v.trim()) {
        missingUz[k] = v;
      }
    }
    if (Object.keys(missingUz).length > 0) {
      try {
        const result = await translateRecordFields(missingUz, "ru", "uz");
        translationProvider = result.provider;
        for (const [k, v] of Object.entries(result.translated)) {
          if (v && v.trim()) {
            uzFields[k] = v;
          }
        }
      } catch {
        // Never fail saving when AI translation is unavailable
        translationProvider = "fallback";
      }
    }
  }

  const id = `chr-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
  const domain = extractDomainFromUrl(input.sourceUrl);
  const compiledCss = compileTailwindFromHtml(sanitizedHtml, { mode: "export" });

  const block: CustomChromeBlock = {
    id,
    name: input.name.trim(),
    category: input.category,
    sourceUrl: input.sourceUrl?.trim() ?? "",
    domain,
    previewImage: input.previewImage?.trim() || undefined,
    html: sanitizedHtml,
    compiledCss,
    designPrompt: input.designPrompt?.trim() || undefined,
    fields: {
      ru: ruFields,
      uz: uzFields,
    },
    createdAt: new Date().toISOString(),
  };

  const saved = await saveCustomBlock(block);

  return jsonWithCors(
    {
      block: saved,
      translationProvider,
    },
    { status: 201 }
  );
}

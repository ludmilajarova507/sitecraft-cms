import type { BlockTextContent, Locale, SiteBlock, SitePage } from "@/types/project";

export type ClientTranslationProvider = "gemini" | "groq" | "fallback";

export interface ClientTranslationResponse {
  translated: Record<string, string>;
  provider: ClientTranslationProvider;
  model: string;
}

const TEXT_KEYS: Array<keyof BlockTextContent> = [
  "badge",
  "title",
  "subtitle",
  "body",
  "primaryCta",
  "secondaryCta",
  "brand",
  "note",
  "copyright",
];

export function collectBlockFields(
  block: SiteBlock,
  sourceLocale: Locale
): Record<string, string> {
  const fields: Record<string, string> = {};

  if (block.type === "chrome-custom" && block.chrome) {
    const src = block.chrome.fields[sourceLocale] ?? {};
    for (const [k, v] of Object.entries(src)) {
      if (v && v.trim() && !/^https?:\/\//i.test(v.trim()) && !v.startsWith("/api/media/")) {
        fields[`chrome.${k}`] = v;
      }
    }
    return fields;
  }

  const c = block.content[sourceLocale] ?? {};
  for (const k of TEXT_KEYS) {
    const val = c[k];
    if (val && val.trim()) {
      fields[`content.${k}`] = val;
    }
  }

  if (block.items) {
    for (const item of block.items) {
      const ic = item.content[sourceLocale];
      if (!ic) continue;
      if (ic.label?.trim()) fields[`item.${item.id}.label`] = ic.label;
      if (ic.title?.trim()) fields[`item.${item.id}.title`] = ic.title;
      if (ic.description?.trim()) fields[`item.${item.id}.description`] = ic.description;
      if (ic.buttonText?.trim()) fields[`item.${item.id}.buttonText`] = ic.buttonText;
      if (ic.features) {
        ic.features.forEach((feat, idx) => {
          if (feat.trim()) fields[`item.${item.id}.feat.${idx}`] = feat;
        });
      }
    }
  }

  return fields;
}

export function collectPageFields(
  page: SitePage,
  sourceLocale: Locale
): Record<string, string> {
  const fields: Record<string, string> = {};
  if (page.title[sourceLocale]?.trim()) {
    fields["page.title"] = page.title[sourceLocale];
  }
  for (const block of page.blocks) {
    const blkFields = collectBlockFields(block, sourceLocale);
    for (const [k, v] of Object.entries(blkFields)) {
      fields[`blk.${block.id}::${k}`] = v;
    }
  }
  return fields;
}

export async function requestAiTranslation(
  fields: Record<string, string>,
  from: Locale,
  to: Locale
): Promise<ClientTranslationResponse> {
  const res = await fetch("/api/ai/translate", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ from, to, fields }),
  });
  if (!res.ok) {
    throw new Error(`Translation failed (${res.status})`);
  }
  return (await res.json()) as ClientTranslationResponse;
}

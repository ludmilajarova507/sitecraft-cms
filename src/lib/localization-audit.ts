import type { Locale, SiteProject } from "@/types/project";

export interface LocalizationAuditResult {
  ruFilled: number;
  uzFilled: number;
  totalFields: number;
  ruPercent: number;
  uzPercent: number;
  missingByLocale: Record<Locale, number>;
}

function hasText(value: string | undefined): boolean {
  return Boolean(value && value.trim().length > 0);
}

export function computeLocalizationStats(
  project: SiteProject
): LocalizationAuditResult {
  let ruFilled = 0;
  let uzFilled = 0;
  let totalFields = 0;

  for (const page of project.pages) {
    for (const block of page.blocks) {
      const ru = block.content.ru ?? {};
      const uz = block.content.uz ?? {};
      const keys = new Set([
        ...Object.keys(ru),
        ...Object.keys(uz),
      ]) as Set<keyof typeof ru>;

      for (const k of keys) {
        if (k === "primaryHref" || k === "secondaryHref") continue;
        if (!hasText(ru[k]) && !hasText(uz[k])) continue;
        totalFields += 1;
        if (hasText(ru[k])) ruFilled += 1;
        if (hasText(uz[k])) uzFilled += 1;
      }

      if (block.items) {
        for (const item of block.items) {
          totalFields += 2;
          if (hasText(item.content.ru?.title)) ruFilled += 1;
          if (hasText(item.content.uz?.title)) uzFilled += 1;
          if (hasText(item.content.ru?.description)) ruFilled += 1;
          if (hasText(item.content.uz?.description)) uzFilled += 1;
        }
      }

      if (block.type === "chrome-custom" && block.chrome) {
        const chromeKeys = new Set([
          ...Object.keys(block.chrome.fields.ru ?? {}),
          ...Object.keys(block.chrome.fields.uz ?? {}),
        ]);
        for (const ck of chromeKeys) {
          const rv = block.chrome.fields.ru?.[ck];
          const uv = block.chrome.fields.uz?.[ck];
          if (!hasText(rv) && !hasText(uv)) continue;
          totalFields += 1;
          if (hasText(rv)) ruFilled += 1;
          if (hasText(uv)) uzFilled += 1;
        }
      }
    }
  }

  for (const cat of project.categories) {
    totalFields += 1;
    if (hasText(cat.name.ru)) ruFilled += 1;
    if (hasText(cat.name.uz)) uzFilled += 1;
  }

  for (const item of project.items) {
    totalFields += 2;
    if (hasText(item.content.ru?.title)) ruFilled += 1;
    if (hasText(item.content.uz?.title)) uzFilled += 1;
    if (hasText(item.content.ru?.excerpt)) ruFilled += 1;
    if (hasText(item.content.uz?.excerpt)) uzFilled += 1;
  }

  const safeTotal = Math.max(totalFields, 1);
  return {
    ruFilled,
    uzFilled,
    totalFields,
    ruPercent: Math.round((ruFilled / safeTotal) * 100),
    uzPercent: Math.round((uzFilled / safeTotal) * 100),
    missingByLocale: {
      ru: totalFields - ruFilled,
      uz: totalFields - uzFilled,
    },
  };
}

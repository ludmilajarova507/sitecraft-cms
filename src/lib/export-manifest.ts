import type { SiteProject } from "@/types/project";

export interface ExportManifestEntry {
  path: string;
  kind: "html" | "css" | "js" | "asset";
}

function collectRawAssetUrls(project: SiteProject): string[] {
  const urls = new Set<string>();

  for (const page of project.pages) {
    for (const block of page.blocks) {
      if (block.hidden) continue;
      if (block.media?.imageUrl?.trim()) urls.add(block.media.imageUrl.trim());
      if (block.styles.bgImage?.trim()) urls.add(block.styles.bgImage.trim());
      if (block.chrome) {
        for (const loc of ["ru", "uz"] as const) {
          for (const val of Object.values(block.chrome.fields[loc] ?? {})) {
            if (
              val &&
              (val.startsWith("/api/media/file/") ||
                val.startsWith("data:image/svg+xml"))
            ) {
              urls.add(val.trim());
            }
          }
        }
      }
    }
  }

  for (const item of project.items) {
    if (item.status !== "published") continue;
    if (item.imageUrl?.trim()) urls.add(item.imageUrl.trim());
  }

  return Array.from(urls);
}

export function getExportFileManifest(project: SiteProject): ExportManifestEntry[] {
  const entries: ExportManifestEntry[] = [];

  for (const page of project.pages) {
    const file = page.slug === "index" ? "index.html" : `${page.slug}.html`;
    entries.push({ path: file, kind: "html" });
  }

  for (const item of project.items) {
    if (item.status !== "published") continue;
    entries.push({ path: `items/${item.slug}.html`, kind: "html" });
  }

  entries.push({ path: "styles.css", kind: "css" });
  entries.push({ path: "app.js", kind: "js" });

  let svgIdx = 1;
  for (const url of collectRawAssetUrls(project)) {
    if (url.startsWith("/api/media/file/")) {
      const name = decodeURIComponent(url.replace("/api/media/file/", "").split("?")[0]);
      if (name) entries.push({ path: `assets/${name}`, kind: "asset" });
    } else if (url.startsWith("data:image/svg+xml")) {
      entries.push({ path: `assets/visual-${svgIdx}.svg`, kind: "asset" });
      svgIdx += 1;
    }
  }

  return entries;
}

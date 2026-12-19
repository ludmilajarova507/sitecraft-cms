// Isomorphic HTML sanitizer and data-field utilities (safe for browser & server)

const FORBIDDEN_TAG_BLOCKS = [
  "script",
  "iframe",
  "object",
  "embed",
  "applet",
  "form",
  "base",
  "meta",
  "link",
];

function escapeHtmlText(text: string): string {
  return text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}

function escapeHtmlAttr(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll('"', "&quot;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}

function decodeBasicEntities(text: string): string {
  return text
    .replaceAll("&nbsp;", " ")
    .replaceAll("&amp;", "&")
    .replaceAll("&lt;", "<")
    .replaceAll("&gt;", ">")
    .replaceAll("&quot;", '"')
    .replaceAll("&#39;", "'");
}

function stripTags(html: string): string {
  return decodeBasicEntities(html.replace(/<[^>]+>/g, " "))
    .replace(/\s+/g, " ")
    .trim();
}

export function sanitizeBlockHtml(rawHtml: string): string {
  let html = String(rawHtml ?? "");

  // Remove HTML comments
  html = html.replace(/<!--[\s\S]*?-->/g, "");

  // Remove dangerous block tags including their content
  for (const tag of FORBIDDEN_TAG_BLOCKS) {
    const pairRegex = new RegExp(`<${tag}\\b[^>]*>[\\s\\S]*?<\\/${tag}>`, "gi");
    const singleRegex = new RegExp(`<${tag}\\b[^>]*\\/?>`, "gi");
    html = html.replace(pairRegex, "").replace(singleRegex, "");
  }

  // Strip unsafe style tags containing @import, expression(, or javascript:
  html = html.replace(/<style\b[^>]*>([\s\S]*?)<\/style>/gi, (_match, css: string) => {
    if (/@import|expression\s*\(|javascript\s*:/i.test(css)) {
      return "";
    }
    return `<style>${css}</style>`;
  });

  // Remove inline event handler attributes (on*="...", on*='...', on*=value)
  html = html.replace(
    /\s+on[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi,
    ""
  );

  // Neutralize javascript:, vbscript:, and data:text/html URLs in href/src/xlink:href/srcset
  html = html.replace(
    /\b(href|src|xlink:href|formaction|poster)\s*=\s*("([^"]*)"|'([^']*)'|([^\s>]+))/gi,
    (_m, attr: string, _full: string, dq?: string, sq?: string, bare?: string) => {
      const value = (dq ?? sq ?? bare ?? "").trim();
      const lower = value.replace(/\s+/g, "").toLowerCase();
      if (
        lower.startsWith("javascript:") ||
        lower.startsWith("vbscript:") ||
        lower.startsWith("data:text/html")
      ) {
        return `${attr}="#"`;
      }
      return `${attr}="${escapeHtmlAttr(value)}"`;
    }
  );

  // Strip javascript: / expression( inside inline style attributes
  html = html.replace(
    /\bstyle\s*=\s*("([^"]*)"|'([^']*)')/gi,
    (_m, _full: string, dq?: string, sq?: string) => {
      const styleVal = dq ?? sq ?? "";
      if (/javascript\s*:|expression\s*\(|@import/i.test(styleVal)) {
        return "";
      }
      return `style="${styleVal}"`;
    }
  );

  return html.trim();
}

export function extractDomainFromUrl(sourceUrl?: string): string {
  if (!sourceUrl || !sourceUrl.trim()) return "chrome-import.local";
  try {
    const normalized = /^https?:\/\//i.test(sourceUrl.trim())
      ? sourceUrl.trim()
      : `https://${sourceUrl.trim()}`;
    const parsed = new URL(normalized);
    return parsed.hostname.replace(/^www\./i, "");
  } catch {
    return "chrome-import.local";
  }
}

export function extractDataFieldsFromHtml(html: string): Record<string, string> {
  const fields: Record<string, string> = {};

  // Match self-closing / void tags (like img) with data-field
  const imgRegex = /<img\b[^>]*\bdata-field\s*=\s*["']([^"']+)["'][^>]*>/gi;
  let imgMatch: RegExpExecArray | null;
  while ((imgMatch = imgRegex.exec(html)) !== null) {
    const tag = imgMatch[0];
    const key = imgMatch[1].trim();
    if (!key) continue;
    const srcMatch = /\bsrc\s*=\s*["']([^"']*)["']/i.exec(tag);
    fields[key] = srcMatch ? srcMatch[1] : "";
  }

  // Match paired tags with data-field="key"
  const tagRegex =
    /<([a-z][a-z0-9-]*)\b[^>]*\bdata-field\s*=\s*["']([^"']+)["'][^>]*>([\s\S]*?)<\/\1>/gi;
  let match: RegExpExecArray | null;
  while ((match = tagRegex.exec(html)) !== null) {
    const key = match[2].trim();
    if (!key || Object.prototype.hasOwnProperty.call(fields, key)) continue;
    const text = stripTags(match[3]);
    fields[key] = text;
  }

  return fields;
}

export function applyDataFieldsToHtml(
  html: string,
  fields: Record<string, string>
): string {
  if (!fields || Object.keys(fields).length === 0) return html;

  let output = html;

  // Replace img src attributes matching data-field
  output = output.replace(
    /<img\b([^>]*\bdata-field\s*=\s*["']([^"']+)["'][^>]*)>/gi,
    (fullMatch, attrs: string, keyRaw: string) => {
      const key = keyRaw.trim();
      if (!Object.prototype.hasOwnProperty.call(fields, key)) return fullMatch;
      const val = fields[key];
      if (!val || !val.trim()) return fullMatch;
      const safe = escapeHtmlAttr(val.trim());
      if (/\bsrc\s*=\s*["'][^"']*["']/i.test(attrs)) {
        const nextAttrs = attrs.replace(
          /\bsrc\s*=\s*["'][^"']*["']/i,
          `src="${safe}"`
        );
        return `<img${nextAttrs}>`;
      }
      return `<img${attrs} src="${safe}">`;
    }
  );

  // Replace inner text of paired elements with data-field="key"
  output = output.replace(
    /<([a-z][a-z0-9-]*)\b([^>]*\bdata-field\s*=\s*["']([^"']+)["'][^>]*)>([\s\S]*?)<\/\1>/gi,
    (fullMatch, tag: string, attrs: string, keyRaw: string) => {
      const key = keyRaw.trim();
      if (!Object.prototype.hasOwnProperty.call(fields, key)) return fullMatch;
      const nextVal = fields[key];
      if (nextVal === undefined) return fullMatch;
      return `<${tag}${attrs}>${escapeHtmlText(nextVal)}</${tag}>`;
    }
  );

  return output;
}

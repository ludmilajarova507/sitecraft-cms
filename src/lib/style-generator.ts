import type {
  BaseBlockStyleConfig,
  HeadingFontChoice,
  ProjectTheme,
  ShadowPreset,
  SiteBlock,
} from "@/types/project";
import { SHADOW_CSS_MAP } from "./default-styles";
import {
  compileTailwindFromHtml,
  generateChromeThemeAdaptationCss,
} from "./tailwind-runtime";

function resolveFontStack(
  choice: HeadingFontChoice,
  theme: ProjectTheme
): string {
  switch (choice) {
    case "sans":
      return theme.fontSans;
    case "serif":
      return theme.fontSerif;
    case "mono":
      return theme.fontMono;
    case "auto":
    default:
      return theme.fontSans;
  }
}

function getThemeColors(
  sectionTheme: BaseBlockStyleConfig["sectionTheme"],
  theme: ProjectTheme
): { bg: string; fg: string; muted: string; border: string; accent: string; accentFg: string } {
  switch (sectionTheme) {
    case "dark":
      return {
        bg: theme.darkSurface,
        fg: theme.darkInk,
        muted: "rgba(244, 244, 245, 0.72)",
        border: "rgba(255, 255, 255, 0.14)",
        accent: theme.accent,
        accentFg: theme.accentInk,
      };
    case "muted":
      return {
        bg: theme.surfaceMuted,
        fg: theme.ink,
        muted: theme.inkMuted,
        border: theme.border,
        accent: theme.accent,
        accentFg: theme.accentInk,
      };
    case "accent":
      return {
        bg: theme.accent,
        fg: theme.accentInk,
        muted: "rgba(255, 255, 255, 0.84)",
        border: "rgba(255, 255, 255, 0.25)",
        accent: theme.accentInk,
        accentFg: theme.accent,
      };
    case "light":
    case "auto":
    default:
      return {
        bg: theme.surface,
        fg: theme.ink,
        muted: theme.inkMuted,
        border: theme.border,
        accent: theme.accent,
        accentFg: theme.accentInk,
      };
  }
}

function shadowValue(shadow: ShadowPreset | undefined): string | null {
  if (!shadow) return null;
  return SHADOW_CSS_MAP[shadow] ?? "none";
}

function buildPartialDecls(
  s: Partial<BaseBlockStyleConfig>,
  theme: ProjectTheme,
  isBase: boolean
): string[] {
  const decls: string[] = [];

  if (s.widthPercent !== undefined) {
    decls.push(`width: ${s.widthPercent}%;`);
    decls.push(`margin-left: auto;`);
    decls.push(`margin-right: auto;`);
  }
  if (s.containerMaxWidth !== undefined) {
    decls.push(`--blk-container-w: ${s.containerMaxWidth}px;`);
  }
  if (s.minHeight !== undefined) {
    decls.push(`min-height: ${s.minHeight > 0 ? `${s.minHeight}px` : "auto"};`);
  }
  if (s.alignX !== undefined) {
    decls.push(`--blk-text-align: ${s.alignX};`);
    const flexJustify =
      s.alignX === "center"
        ? "center"
        : s.alignX === "right"
          ? "flex-end"
          : "flex-start";
    decls.push(`--blk-justify: ${flexJustify};`);
    decls.push(`--blk-align-items: ${flexJustify};`);
  }
  if (s.alignY !== undefined) {
    const alignItems =
      s.alignY === "top"
        ? "flex-start"
        : s.alignY === "bottom"
          ? "flex-end"
          : "center";
    decls.push(`--blk-vertical-align: ${alignItems};`);
  }
  if (s.columns !== undefined) {
    decls.push(`--blk-cols: ${s.columns};`);
  }
  if (s.gap !== undefined) {
    decls.push(`--blk-gap: ${s.gap}px;`);
  }
  if (s.paddingTop !== undefined) {
    decls.push(`--blk-pt: ${s.paddingTop}px;`);
  }
  if (s.paddingBottom !== undefined) {
    decls.push(`--blk-pb: ${s.paddingBottom}px;`);
  }
  if (s.paddingX !== undefined) {
    decls.push(`--blk-px: ${s.paddingX}px;`);
  }
  if (s.marginTop !== undefined) {
    decls.push(`margin-top: ${s.marginTop}px;`);
  }
  if (s.marginBottom !== undefined) {
    decls.push(`margin-bottom: ${s.marginBottom}px;`);
  }
  if (s.blockRadius !== undefined) {
    decls.push(`border-radius: ${s.blockRadius}px;`);
  }
  if (s.cardRadius !== undefined) {
    decls.push(`--blk-card-radius: ${s.cardRadius}px;`);
  }
  if (s.buttonRadius !== undefined) {
    decls.push(`--blk-btn-radius: ${s.buttonRadius >= 99 ? "9999px" : `${s.buttonRadius}px`};`);
  }
  if (s.borderWidth !== undefined) {
    const bColor = s.borderColor && s.borderColor.trim().length > 0 ? s.borderColor : "var(--blk-border)";
    if (s.borderWidth > 0) {
      decls.push(`border: ${s.borderWidth}px solid ${bColor};`);
    } else if (!isBase) {
      decls.push(`border: none;`);
    }
  } else if (s.borderColor && s.borderColor.trim().length > 0) {
    decls.push(`border-color: ${s.borderColor};`);
  }
  if (s.shadow !== undefined) {
    const sv = shadowValue(s.shadow);
    if (sv) decls.push(`box-shadow: ${sv};`);
  }
  if (s.opacity !== undefined) {
    decls.push(`opacity: ${(s.opacity / 100).toFixed(2)};`);
  }

  // Theme & Colors
  if (s.sectionTheme !== undefined || isBase) {
    const palette = getThemeColors(s.sectionTheme ?? "auto", theme);
    decls.push(`--blk-bg: ${palette.bg};`);
    decls.push(`--blk-fg: ${palette.fg};`);
    decls.push(`--blk-muted: ${palette.muted};`);
    decls.push(`--blk-border: ${palette.border};`);
    decls.push(`--blk-accent: ${palette.accent};`);
    decls.push(`--blk-accent-fg: ${palette.accentFg};`);
  }
  if (s.bgColor !== undefined && s.bgColor.trim().length > 0) {
    decls.push(`--blk-bg: ${s.bgColor};`);
  }
  if (s.bgGradient !== undefined && s.bgGradient.trim().length > 0) {
    decls.push(`background-image: ${s.bgGradient};`);
  } else if (!isBase && s.bgGradient === "") {
    decls.push(`background-image: none;`);
  }
  if (s.bgOverlay !== undefined) {
    decls.push(`--blk-overlay: ${(s.bgOverlay / 100).toFixed(2)};`);
  }
  if (s.textColor !== undefined && s.textColor.trim().length > 0) {
    decls.push(`--blk-fg: ${s.textColor};`);
  }
  if (s.accentColor !== undefined && s.accentColor.trim().length > 0) {
    decls.push(`--blk-accent: ${s.accentColor};`);
  }

  // Typography
  if (s.headingFont !== undefined) {
    decls.push(`--blk-heading-font: ${resolveFontStack(s.headingFont, theme)};`);
  }
  if (s.headingSize !== undefined) {
    decls.push(`--blk-heading-size: ${s.headingSize}px;`);
  }
  if (s.bodySize !== undefined) {
    decls.push(`--blk-body-size: ${s.bodySize}px;`);
  }
  if (s.fontWeight !== undefined) {
    decls.push(`--blk-font-weight: ${s.fontWeight};`);
  }
  if (s.lineHeight !== undefined) {
    decls.push(`--blk-line-height: ${s.lineHeight};`);
  }
  if (s.letterSpacing !== undefined) {
    decls.push(`--blk-letter-spacing: ${s.letterSpacing}em;`);
  }

  // Background & foreground direct binding
  if (isBase) {
    decls.push(`background-color: var(--blk-bg);`);
    decls.push(`color: var(--blk-fg);`);
    decls.push(`position: relative;`);
    decls.push(`overflow: hidden;`);
    decls.push(`box-sizing: border-box;`);
    decls.push(`display: flex;`);
    decls.push(`flex-direction: column;`);
    decls.push(`justify-content: var(--blk-vertical-align, center);`);
  }

  return decls;
}

export function generateProjectCss(
  blocks: SiteBlock[],
  theme: ProjectTheme,
  mode: "canvas" | "export"
): string {
  const lines: string[] = [];

  // Shared block layout system
  lines.push(`
.sc-site-root {
  --site-font-sans: ${theme.fontSans};
  --site-font-serif: ${theme.fontSerif};
  --site-font-mono: ${theme.fontMono};
  --site-accent: ${theme.accent};
  --site-border: ${theme.border};
  font-family: ${theme.fontSans};
  background: ${theme.surface};
  color: ${theme.ink};
}
.sc-block-inner {
  position: relative;
  z-index: 2;
  width: 100%;
  max-width: var(--blk-container-w, 1200px);
  margin: 0 auto;
  padding: var(--blk-pt, 64px) var(--blk-px, 28px) var(--blk-pb, 64px);
  text-align: var(--blk-text-align, left);
  box-sizing: border-box;
}
.sc-block-bg-img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  z-index: 0;
  pointer-events: none;
}
.sc-block-bg-overlay {
  position: absolute;
  inset: 0;
  background: rgba(10, 12, 16, var(--blk-overlay, 0.45));
  z-index: 1;
  pointer-events: none;
}
.sc-grid {
  display: grid;
  grid-template-columns: repeat(var(--blk-cols, 3), minmax(0, 1fr));
  gap: var(--blk-gap, 24px);
}
.sc-heading {
  font-family: var(--blk-heading-font, var(--site-font-sans));
  font-size: var(--blk-heading-size, 36px);
  font-weight: var(--blk-font-weight, 700);
  line-height: calc(var(--blk-line-height, 1.5) * 0.78);
  letter-spacing: var(--blk-letter-spacing, -0.02em);
  margin: 0;
}
.sc-body {
  font-size: var(--blk-body-size, 15px);
  line-height: var(--blk-line-height, 1.5);
  color: var(--blk-muted);
}
.sc-btn-primary {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  background: var(--blk-accent);
  color: var(--blk-accent-fg);
  border-radius: var(--blk-btn-radius, 4px);
  padding: 11px 22px;
  font-size: 14px;
  font-weight: 600;
  text-decoration: none;
  border: 1px solid transparent;
  cursor: pointer;
  transition: opacity 0.15s ease;
}
.sc-btn-primary:hover {
  opacity: 0.9;
}
.sc-btn-secondary {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  background: transparent;
  color: var(--blk-fg);
  border: 1px solid var(--blk-border);
  border-radius: var(--blk-btn-radius, 4px);
  padding: 11px 22px;
  font-size: 14px;
  font-weight: 500;
  text-decoration: none;
  cursor: pointer;
}
.sc-card {
  border: 1px solid var(--blk-border);
  border-radius: var(--blk-card-radius, 4px);
  overflow: hidden;
  background: color-mix(in srgb, var(--blk-bg) 96%, var(--blk-fg) 4%);
}
.sc-hero-split {
  display: grid;
  grid-template-columns: minmax(0, 1.12fr) minmax(0, 0.88fr);
  gap: var(--blk-gap, 40px);
  align-items: center;
}
.sc-hero-split[data-media-pos="media-left"] .sc-hero-media {
  order: -1;
}
.sc-hero-split[data-media-pos="column"] {
  grid-template-columns: minmax(0, 1fr);
}
.sc-hero-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  justify-content: var(--blk-justify, flex-start);
}

/* 21ar/open-ui interaction system primitives */
.sc-oui-nav-shell {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  flex-wrap: wrap;
  border: 1px solid var(--blk-border);
  border-radius: var(--blk-card-radius, 6px);
  padding: 10px 16px;
  background: color-mix(in srgb, var(--blk-bg) 92%, var(--blk-fg) 8%);
}
.sc-oui-status-dot {
  width: 7px;
  height: 7px;
  border-radius: 9999px;
  background: var(--blk-accent);
  display: inline-block;
  flex-shrink: 0;
}
.sc-oui-nav-pill {
  padding: 5px 11px;
  font-size: 12px;
  font-weight: 500;
  border-radius: var(--blk-btn-radius, 4px);
  border: 1px solid transparent;
  transition: background-color 0.16s ease, border-color 0.16s ease, opacity 0.16s ease;
  text-decoration: none;
  opacity: 0.82;
}
.sc-oui-nav-pill:hover {
  opacity: 1;
  border-color: var(--blk-border);
  background: color-mix(in srgb, var(--blk-bg) 88%, var(--blk-fg) 12%);
}
.sc-oui-telemetry-rail {
  position: absolute;
  left: 10px;
  top: 24px;
  bottom: 24px;
  width: 3px;
  background-image: repeating-linear-gradient(
    to bottom,
    var(--blk-accent) 0px,
    var(--blk-accent) 8px,
    transparent 8px,
    transparent 18px
  );
  opacity: 0.38;
  pointer-events: none;
  z-index: 1;
}
.sc-oui-pill-token {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 4px 11px;
  border-radius: 9999px;
  border: 1px solid var(--blk-accent);
  background: color-mix(in srgb, var(--blk-accent) 12%, transparent);
  color: var(--blk-fg);
  font-family: var(--site-font-mono);
  font-size: 10px;
  font-weight: 600;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  cursor: pointer;
  transition: background-color 0.18s ease, transform 0.18s ease;
}
.sc-oui-pill-token:hover {
  background: color-mix(in srgb, var(--blk-accent) 22%, transparent);
}
.sc-oui-media-window {
  border: 1px solid var(--blk-border);
  border-radius: var(--blk-card-radius, 6px);
  overflow: hidden;
  background: color-mix(in srgb, var(--blk-bg) 95%, var(--blk-fg) 5%);
}
.sc-oui-media-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 8px 12px;
  border-bottom: 1px solid var(--blk-border);
  font-family: var(--site-font-mono);
  font-size: 9px;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: var(--blk-muted);
}
.sc-oui-window-dots {
  display: inline-flex;
  align-items: center;
  gap: 5px;
}
.sc-oui-window-dots span {
  width: 6px;
  height: 6px;
  border-radius: 9999px;
  border: 1px solid var(--blk-border);
  display: inline-block;
}
.sc-oui-gauge-track {
  width: 100%;
  height: 3px;
  background: color-mix(in srgb, var(--blk-fg) 12%, transparent);
  overflow: hidden;
  margin-top: 6px;
}
.sc-oui-gauge-fill {
  height: 100%;
  background: var(--blk-accent);
  transition: width 0.25s ease;
}
.sc-oui-reticle-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-bottom: 10px;
  margin-bottom: 6px;
  border-bottom: 1px dashed var(--blk-border);
  font-family: var(--site-font-mono);
  font-size: 10px;
  letter-spacing: 0.08em;
  color: var(--blk-muted);
}
.sc-oui-ticks {
  display: inline-flex;
  align-items: flex-end;
  gap: 3px;
  height: 10px;
}
.sc-oui-ticks span {
  width: 1px;
  height: 6px;
  background: var(--blk-border);
  display: inline-block;
}
.sc-oui-ticks span:nth-child(2n) {
  height: 10px;
  background: var(--blk-accent);
}
.sc-oui-feed-card {
  transition: transform 0.2s ease, border-color 0.2s ease;
}
.sc-oui-feed-card:hover {
  border-color: var(--blk-accent);
}
.sc-oui-feed-card img {
  transition: transform 0.28s ease;
}
.sc-oui-feed-card:hover img {
  transform: scale(1.03);
}
.sc-oui-accordion-body {
  display: grid;
  grid-template-rows: 0fr;
  transition: grid-template-rows 0.22s ease;
}
.sc-oui-accordion-body[data-open="true"] {
  grid-template-rows: 1fr;
}
.sc-oui-accordion-inner {
  overflow: hidden;
}
.sc-oui-cta-split {
  display: grid;
  grid-template-columns: minmax(0, 1.25fr) minmax(0, 0.75fr);
  gap: 28px;
  align-items: center;
}
.sc-oui-matrix-panel {
  border: 1px solid var(--blk-border);
  border-radius: var(--blk-card-radius, 6px);
  padding: 20px;
  font-family: var(--site-font-mono);
  font-size: 11px;
  line-height: 1.7;
  background: color-mix(in srgb, var(--blk-bg) 88%, var(--blk-fg) 12%);
  color: var(--blk-muted);
  letter-spacing: 0.08em;
}
.sc-oui-dia-band {
  height: 6px;
  width: 100%;
  background: linear-gradient(
    90deg,
    var(--blk-accent) 0%,
    var(--blk-accent) 28%,
    color-mix(in srgb, var(--blk-accent) 55%, #10b981 45%) 28%,
    color-mix(in srgb, var(--blk-accent) 55%, #10b981 45%) 56%,
    color-mix(in srgb, var(--blk-accent) 35%, #f59e0b 65%) 56%,
    color-mix(in srgb, var(--blk-accent) 35%, #f59e0b 65%) 80%,
    var(--blk-fg) 80%,
    var(--blk-fg) 100%
  );
}
@media (max-width: 768px) {
  .sc-oui-cta-split {
    grid-template-columns: minmax(0, 1fr);
  }
}
@media (prefers-reduced-motion: reduce) {
  .sc-oui-nav-pill,
  .sc-oui-pill-token,
  .sc-oui-gauge-fill,
  .sc-oui-feed-card,
  .sc-oui-feed-card img,
  .sc-oui-accordion-body {
    transition: none !important;
  }
  .sc-oui-feed-card:hover img {
    transform: none !important;
  }
}
`);

  const tabletRules: string[] = [];
  const mobileRules: string[] = [];

  for (const block of blocks) {
    const id = `#block-${block.id}`;
    const baseDecls = buildPartialDecls(block.styles, theme, true);
    lines.push(`${id} {\n  ${baseDecls.join("\n  ")}\n}`);

    if (block.type === "chrome-custom" && block.chrome?.html) {
      const compiledChromeCss = compileTailwindFromHtml(block.chrome.html, {
        scopeSelector: `${id} .chrome-block-surface`,
        mode,
      });
      if (compiledChromeCss.trim()) {
        lines.push(compiledChromeCss);
      }
      lines.push(generateChromeThemeAdaptationCss(`block-${block.id}`));
    }

    const tOverride = block.styles.responsive?.tablet;
    if (tOverride && Object.keys(tOverride).length > 0) {
      const tDecls = buildPartialDecls(tOverride, theme, false);
      if (tDecls.length > 0) {
        if (mode === "canvas") {
          tabletRules.push(
            `[data-canvas-bp="tablet"] ${id},\n[data-canvas-bp="mobile"] ${id} {\n  ${tDecls.join("\n  ")}\n}`
          );
        } else {
          tabletRules.push(`  ${id} {\n    ${tDecls.join("\n    ")}\n  }`);
        }
      }
    }

    const mOverride = block.styles.responsive?.mobile;
    if (mOverride && Object.keys(mOverride).length > 0) {
      const mDecls = buildPartialDecls(mOverride, theme, false);
      if (mDecls.length > 0) {
        if (mode === "canvas") {
          mobileRules.push(
            `[data-canvas-bp="mobile"] ${id} {\n  ${mDecls.join("\n  ")}\n}`
          );
        } else {
          mobileRules.push(`  ${id} {\n    ${mDecls.join("\n    ")}\n  }`);
        }
      }
    }

    // Automatic sensible responsive grid fallback when columns > 1 and not overridden
    if (block.styles.columns > 2 && tOverride?.columns === undefined) {
      const fallback = `--blk-cols: 2;`;
      if (mode === "canvas") {
        tabletRules.push(`[data-canvas-bp="tablet"] ${id} { ${fallback} }`);
      } else {
        tabletRules.push(`  ${id} { ${fallback} }`);
      }
    }
    if (block.styles.columns > 1 && mOverride?.columns === undefined) {
      const fallback = `--blk-cols: 1;`;
      if (mode === "canvas") {
        mobileRules.push(`[data-canvas-bp="mobile"] ${id} { ${fallback} }`);
      } else {
        mobileRules.push(`  ${id} { ${fallback} }`);
      }
    }

    // Inline media position overrides for hero on tablet/mobile
    if (mOverride?.mediaPosition === "column") {
      const rule = `${id} .sc-hero-split { grid-template-columns: minmax(0, 1fr); }`;
      if (mode === "canvas") {
        mobileRules.push(`[data-canvas-bp="mobile"] ${rule}`);
      } else {
        mobileRules.push(`  ${rule}`);
      }
    }
  }

  if (mode === "canvas") {
    lines.push(...tabletRules);
    lines.push(
      `[data-canvas-bp="mobile"] .sc-hero-split { grid-template-columns: minmax(0, 1fr); }`
    );
    lines.push(
      `[data-canvas-bp="mobile"] .sc-heading { font-size: min(var(--blk-heading-size, 32px), 34px); }`
    );
    lines.push(
      `[data-canvas-bp="tablet"] .sc-hero-split { grid-template-columns: minmax(0, 1fr); }`
    );
    lines.push(...mobileRules);
  } else {
    lines.push(`@media (max-width: 1024px) {`);
    lines.push(`  .sc-hero-split { grid-template-columns: minmax(0, 1fr); }`);
    lines.push(...tabletRules);
    lines.push(`}`);

    lines.push(`@media (max-width: 768px) {`);
    lines.push(`  .sc-grid { grid-template-columns: minmax(0, 1fr); }`);
    lines.push(`  .sc-hero-split { grid-template-columns: minmax(0, 1fr); }`);
    lines.push(`  .sc-heading { font-size: min(var(--blk-heading-size, 32px), 34px); }`);
    lines.push(...mobileRules);
    lines.push(`}`);
  }

  return lines.join("\n");
}

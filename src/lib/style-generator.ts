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

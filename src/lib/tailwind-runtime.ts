// Pure isomorphic Tailwind CSS utility runtime compiler (no external CDN, no server-only deps)

const SPACING_SCALE: Record<string, string> = {
  "0": "0px",
  px: "1px",
  "0.5": "0.125rem",
  "1": "0.25rem",
  "1.5": "0.375rem",
  "2": "0.5rem",
  "2.5": "0.625rem",
  "3": "0.75rem",
  "3.5": "0.875rem",
  "4": "1rem",
  "5": "1.25rem",
  "6": "1.5rem",
  "7": "1.75rem",
  "8": "2rem",
  "9": "2.25rem",
  "10": "2.5rem",
  "11": "2.75rem",
  "12": "3rem",
  "14": "3.5rem",
  "16": "4rem",
  "20": "5rem",
  "24": "6rem",
  "28": "7rem",
  "32": "8rem",
  "36": "9rem",
  "40": "10rem",
  "44": "11rem",
  "48": "12rem",
  "52": "13rem",
  "56": "14rem",
  "60": "15rem",
  "64": "16rem",
  "72": "18rem",
  "80": "20rem",
  "96": "24rem",
};

const MAX_W_SCALE: Record<string, string> = {
  none: "none",
  xs: "20rem",
  sm: "24rem",
  md: "28rem",
  lg: "32rem",
  xl: "36rem",
  "2xl": "42rem",
  "3xl": "48rem",
  "4xl": "56rem",
  "5xl": "64rem",
  "6xl": "72rem",
  "7xl": "80rem",
  full: "100%",
  prose: "65ch",
};

const FRACTION_SCALE: Record<string, string> = {
  "1/2": "50%",
  "1/3": "33.333333%",
  "2/3": "66.666667%",
  "1/4": "25%",
  "2/4": "50%",
  "3/4": "75%",
  "1/5": "20%",
  "2/5": "40%",
  "3/5": "60%",
  "4/5": "80%",
  "1/6": "16.666667%",
  "5/6": "83.333333%",
};

const TEXT_SIZE_SCALE: Record<string, [string, string]> = {
  xs: ["0.75rem", "1rem"],
  sm: ["0.875rem", "1.25rem"],
  base: ["1rem", "1.5rem"],
  lg: ["1.125rem", "1.75rem"],
  xl: ["1.25rem", "1.75rem"],
  "2xl": ["1.5rem", "2rem"],
  "3xl": ["1.875rem", "2.25rem"],
  "4xl": ["2.25rem", "2.5rem"],
  "5xl": ["3rem", "1.08"],
  "6xl": ["3.75rem", "1.04"],
  "7xl": ["4.5rem", "1"],
};

const FONT_WEIGHT_SCALE: Record<string, string> = {
  thin: "100",
  extralight: "200",
  light: "300",
  normal: "400",
  medium: "500",
  semibold: "600",
  bold: "700",
  extrabold: "800",
  black: "900",
};

const RADIUS_SCALE: Record<string, string> = {
  none: "0px",
  sm: "0.125rem",
  DEFAULT: "0.25rem",
  md: "0.375rem",
  lg: "0.5rem",
  xl: "0.75rem",
  "2xl": "1rem",
  "3xl": "1.5rem",
  full: "9999px",
};

const SHADOW_SCALE: Record<string, string> = {
  none: "none",
  sm: "0 1px 2px 0 rgba(0, 0, 0, 0.05)",
  DEFAULT: "0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px -1px rgba(0, 0, 0, 0.1)",
  md: "0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -2px rgba(0, 0, 0, 0.1)",
  lg: "0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -4px rgba(0, 0, 0, 0.1)",
  xl: "0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.1)",
  "2xl": "0 25px 50px -12px rgba(0, 0, 0, 0.25)",
};

const COLOR_PALETTE: Record<string, Record<string, string>> = {
  slate: { "50": "#f8fafc", "100": "#f1f5f9", "200": "#e2e8f0", "300": "#cbd5e1", "400": "#94a3b8", "500": "#64748b", "600": "#475569", "700": "#334155", "800": "#1e293b", "900": "#0f172a", "950": "#020617" },
  gray: { "50": "#f9fafb", "100": "#f3f4f6", "200": "#e5e7eb", "300": "#d1d5db", "400": "#9ca3af", "500": "#6b7280", "600": "#4b5563", "700": "#374151", "800": "#1f2937", "900": "#111827", "950": "#030712" },
  zinc: { "50": "#fafafa", "100": "#f4f4f5", "200": "#e4e4e7", "300": "#d4d4d8", "400": "#a1a1aa", "500": "#71717a", "600": "#52525b", "700": "#3f3f46", "800": "#27272a", "900": "#18181b", "950": "#09090b" },
  neutral: { "50": "#fafafa", "100": "#f5f5f5", "200": "#e5e5e5", "300": "#d4d4d4", "400": "#a3a3a3", "500": "#737373", "600": "#525252", "700": "#404040", "800": "#262626", "900": "#171717", "950": "#0a0a0a" },
  stone: { "50": "#fafaf9", "100": "#f5f5f4", "200": "#e7e5e4", "300": "#d6d3d1", "400": "#a8a29e", "500": "#78716c", "600": "#57534e", "700": "#44403c", "800": "#292524", "900": "#1c1917", "950": "#0c0a09" },
  red: { "50": "#fef2f2", "100": "#fee2e2", "200": "#fecaca", "300": "#fca5a5", "400": "#f87171", "500": "#ef4444", "600": "#dc2626", "700": "#b91c1c", "800": "#991b1b", "900": "#7f1d1d", "950": "#450a0a" },
  orange: { "50": "#fff7ed", "100": "#ffedd5", "200": "#fed7aa", "300": "#fdba74", "400": "#fb923c", "500": "#f97316", "600": "#ea580c", "700": "#c2410c", "800": "#9a3412", "900": "#7c2d12", "950": "#431407" },
  amber: { "50": "#fffbeb", "100": "#fef3c7", "200": "#fde68a", "300": "#fcd34d", "400": "#fbbf24", "500": "#f59e0b", "600": "#d97706", "700": "#b45309", "800": "#92400e", "900": "#78350f", "950": "#451a03" },
  yellow: { "50": "#fefce8", "100": "#fef9c3", "200": "#fef08a", "300": "#fde047", "400": "#facc15", "500": "#eab308", "600": "#ca8a04", "700": "#a16207", "800": "#854d0e", "900": "#713f12", "950": "#422006" },
  lime: { "50": "#f7fee7", "100": "#ecfccb", "200": "#d9f99d", "300": "#bef264", "400": "#a3e635", "500": "#84cc16", "600": "#65a30d", "700": "#4d7c0f", "800": "#3f6212", "900": "#365314", "950": "#1a2e05" },
  green: { "50": "#f0fdf4", "100": "#dcfce7", "200": "#bbf7d0", "300": "#86efac", "400": "#4ade80", "500": "#22c55e", "600": "#16a34a", "700": "#15803d", "800": "#166534", "900": "#14532d", "950": "#052e16" },
  emerald: { "50": "#ecfdf5", "100": "#d1fae5", "200": "#a7f3d0", "300": "#6ee7b7", "400": "#34d399", "500": "#10b981", "600": "#059669", "700": "#047857", "800": "#065f46", "900": "#064e3b", "950": "#022c22" },
  teal: { "50": "#f0fdfa", "100": "#ccfbf1", "200": "#99f6e4", "300": "#5eead4", "400": "#2dd4bf", "500": "#14b8a6", "600": "#0d9488", "700": "#0f766e", "800": "#115e59", "900": "#134e4a", "950": "#042f2e" },
  cyan: { "50": "#ecfeff", "100": "#cffafe", "200": "#a5f3fc", "300": "#67e8f9", "400": "#22d3ee", "500": "#06b6d4", "600": "#0891b2", "700": "#0e7490", "800": "#155e75", "900": "#164e63", "950": "#083344" },
  sky: { "50": "#f0f9ff", "100": "#e0f2fe", "200": "#bae6fd", "300": "#7dd3fc", "400": "#38bdf8", "500": "#0ea5e9", "600": "#0284c7", "700": "#0369a1", "800": "#075985", "900": "#0c4a6e", "950": "#082f49" },
  blue: { "50": "#eff6ff", "100": "#dbeafe", "200": "#bfdbfe", "300": "#93c5fd", "400": "#60a5fa", "500": "#3b82f6", "600": "#2563eb", "700": "#1d4ed8", "800": "#1e40af", "900": "#1e3a8a", "950": "#172554" },
  indigo: { "50": "#eef2ff", "100": "#e0e7ff", "200": "#c7d2fe", "300": "#a5b4fc", "400": "#818cf8", "500": "#6366f1", "600": "#4f46e5", "700": "#4338ca", "800": "#3730a3", "900": "#312e81", "950": "#1e1b4b" },
  violet: { "50": "#f5f3ff", "100": "#ede9fe", "200": "#ddd6fe", "300": "#c4b5fd", "400": "#a78bfa", "500": "#8b5cf6", "600": "#7c3aed", "700": "#6d28d9", "800": "#5b21b6", "900": "#4c1d95", "950": "#2e1065" },
  purple: { "50": "#faf5ff", "100": "#f3e8ff", "200": "#e9d5ff", "300": "#d8b4fe", "400": "#c084fc", "500": "#a855f7", "600": "#9333ea", "700": "#7e22ce", "800": "#6b21a8", "900": "#581c87", "950": "#3b0764" },
  fuchsia: { "50": "#fdf4ff", "100": "#fae8ff", "200": "#f5d0fe", "300": "#f0abfc", "400": "#e879f9", "500": "#d946ef", "600": "#c026d3", "700": "#a21caf", "800": "#86198f", "900": "#701a75", "950": "#4a044e" },
  pink: { "50": "#fdf2f8", "100": "#fce7f3", "200": "#fbcfe8", "300": "#f9a8d4", "400": "#f472b6", "500": "#ec4899", "600": "#db2777", "700": "#be185d", "800": "#9d174d", "900": "#831843", "950": "#500724" },
  rose: { "50": "#fff1f2", "100": "#ffe4e6", "200": "#fecdd3", "300": "#fda4af", "400": "#fb7185", "500": "#f43f5e", "600": "#e11d48", "700": "#be123c", "800": "#9f1239", "900": "#881337", "950": "#4c0519" },
};

const BREAKPOINT_MIN_WIDTH: Record<string, string> = {
  sm: "640px",
  md: "768px",
  lg: "1024px",
  xl: "1280px",
  "2xl": "1536px",
};

const GRADIENT_DIRS: Record<string, string> = {
  t: "to top",
  tr: "to top right",
  r: "to right",
  br: "to bottom right",
  b: "to bottom",
  bl: "to bottom left",
  l: "to left",
  tl: "to top left",
};

function hexToRgba(hex: string, alphaPercent: number): string {
  const clean = hex.replace("#", "");
  if (clean.length === 3) {
    const r = parseInt(clean[0] + clean[0], 16);
    const g = parseInt(clean[1] + clean[1], 16);
    const b = parseInt(clean[2] + clean[2], 16);
    return `rgba(${r}, ${g}, ${b}, ${(alphaPercent / 100).toFixed(2)})`;
  }
  if (clean.length === 6) {
    const r = parseInt(clean.slice(0, 2), 16);
    const g = parseInt(clean.slice(2, 4), 16);
    const b = parseInt(clean.slice(4, 6), 16);
    return `rgba(${r}, ${g}, ${b}, ${(alphaPercent / 100).toFixed(2)})`;
  }
  return hex;
}

function resolveColor(token: string): string | null {
  const [base, opacityStr] = token.split("/");
  const opacity =
    opacityStr && /^\d+$/.test(opacityStr)
      ? Math.max(0, Math.min(100, Number(opacityStr)))
      : null;

  let hex: string | null = null;
  if (base === "white") hex = "#ffffff";
  else if (base === "black") hex = "#000000";
  else if (base === "transparent") return "transparent";
  else if (base === "current") return "currentColor";
  else if (base.startsWith("[") && base.endsWith("]")) {
    const inner = base.slice(1, -1).replaceAll("_", " ");
    hex = inner;
  } else {
    const dash = base.indexOf("-");
    if (dash > 0) {
      const fam = base.slice(0, dash);
      const shade = base.slice(dash + 1);
      hex = COLOR_PALETTE[fam]?.[shade] ?? null;
    }
  }

  if (!hex) return null;
  if (opacity !== null && hex.startsWith("#")) {
    return hexToRgba(hex, opacity);
  }
  return hex;
}

function resolveSpace(token: string): string | null {
  if (token === "auto") return "auto";
  if (token === "full") return "100%";
  if (token === "screen") return "100vh";
  if (token === "fit") return "fit-content";
  if (token === "max") return "max-content";
  if (token === "min") return "min-content";
  if (token.startsWith("[") && token.endsWith("]")) {
    return token.slice(1, -1).replaceAll("_", " ");
  }
  if (FRACTION_SCALE[token]) return FRACTION_SCALE[token];
  if (SPACING_SCALE[token]) return SPACING_SCALE[token];
  return null;
}

function escapeClassSelector(cls: string): string {
  return cls.replace(/([^a-zA-Z0-9_-])/g, "\\$1");
}

function compileUtilityDeclarations(rawUtil: string): { decls: string; childSelector?: string } | null {
  const negative = rawUtil.startsWith("-");
  const util = negative ? rawUtil.slice(1) : rawUtil;
  const neg = (val: string) => (negative && !val.startsWith("-") && val !== "0px" ? `-${val}` : val);

  // Display & Layout
  const displayMap: Record<string, string> = {
    block: "display: block;",
    "inline-block": "display: inline-block;",
    inline: "display: inline;",
    flex: "display: flex;",
    "inline-flex": "display: inline-flex;",
    grid: "display: grid;",
    "inline-grid": "display: inline-grid;",
    hidden: "display: none;",
  };
  if (displayMap[util]) return { decls: displayMap[util] };

  // Flex
  if (util === "flex-row") return { decls: "flex-direction: row;" };
  if (util === "flex-row-reverse") return { decls: "flex-direction: row-reverse;" };
  if (util === "flex-col") return { decls: "flex-direction: column;" };
  if (util === "flex-col-reverse") return { decls: "flex-direction: column-reverse;" };
  if (util === "flex-wrap") return { decls: "flex-wrap: wrap;" };
  if (util === "flex-nowrap") return { decls: "flex-wrap: nowrap;" };
  if (util === "flex-1") return { decls: "flex: 1 1 0%;" };
  if (util === "flex-auto") return { decls: "flex: 1 1 auto;" };
  if (util === "flex-none") return { decls: "flex: none;" };
  if (util === "shrink-0") return { decls: "flex-shrink: 0;" };
  if (util === "grow") return { decls: "flex-grow: 1;" };

  const itemsMap: Record<string, string> = {
    start: "flex-start",
    end: "flex-end",
    center: "center",
    baseline: "baseline",
    stretch: "stretch",
  };
  if (util.startsWith("items-")) {
    const v = itemsMap[util.slice(6)];
    if (v) return { decls: `align-items: ${v};` };
  }

  const justifyMap: Record<string, string> = {
    start: "flex-start",
    end: "flex-end",
    center: "center",
    between: "space-between",
    around: "space-around",
    evenly: "space-evenly",
  };
  if (util.startsWith("justify-")) {
    const v = justifyMap[util.slice(8)];
    if (v) return { decls: `justify-content: ${v};` };
  }

  // Grid
  if (util.startsWith("grid-cols-")) {
    const rest = util.slice(10);
    if (rest.startsWith("[") && rest.endsWith("]")) {
      return { decls: `grid-template-columns: ${rest.slice(1, -1).replaceAll("_", " ")};` };
    }
    if (/^\d+$/.test(rest)) {
      return { decls: `grid-template-columns: repeat(${rest}, minmax(0, 1fr));` };
    }
  }
  if (util.startsWith("col-span-")) {
    const rest = util.slice(9);
    if (rest === "full") return { decls: "grid-column: 1 / -1;" };
    if (/^\d+$/.test(rest)) return { decls: `grid-column: span ${rest} / span ${rest};` };
  }

  // Position
  if (["relative", "absolute", "fixed", "sticky", "static"].includes(util)) {
    return { decls: `position: ${util};` };
  }
  if (util === "inset-0") return { decls: "inset: 0px;" };
  if (util === "inset-x-0") return { decls: "left: 0px; right: 0px;" };
  if (util === "inset-y-0") return { decls: "top: 0px; bottom: 0px;" };
  for (const side of ["top", "right", "bottom", "left"] as const) {
    if (util.startsWith(`${side}-`)) {
      const val = resolveSpace(util.slice(side.length + 1));
      if (val) return { decls: `${side}: ${neg(val)};` };
    }
  }
  if (util.startsWith("z-")) {
    const rest = util.slice(2);
    if (rest.startsWith("[") && rest.endsWith("]")) {
      return { decls: `z-index: ${rest.slice(1, -1)};` };
    }
    if (/^\d+$/.test(rest)) return { decls: `z-index: ${rest};` };
  }

  // Spacing: p, px, py, pt, pr, pb, pl, m, mx, my, mt, mr, mb, ml, gap, gap-x, gap-y, space-x, space-y
  const spacingPrefixes: Array<[string, (v: string) => { decls: string; childSelector?: string }]> = [
    ["px-", (v) => ({ decls: `padding-left: ${v}; padding-right: ${v};` })],
    ["py-", (v) => ({ decls: `padding-top: ${v}; padding-bottom: ${v};` })],
    ["pt-", (v) => ({ decls: `padding-top: ${v};` })],
    ["pr-", (v) => ({ decls: `padding-right: ${v};` })],
    ["pb-", (v) => ({ decls: `padding-bottom: ${v};` })],
    ["pl-", (v) => ({ decls: `padding-left: ${v};` })],
    ["p-", (v) => ({ decls: `padding: ${v};` })],
    ["mx-", (v) => ({ decls: `margin-left: ${v}; margin-right: ${v};` })],
    ["my-", (v) => ({ decls: `margin-top: ${v}; margin-bottom: ${v};` })],
    ["mt-", (v) => ({ decls: `margin-top: ${v};` })],
    ["mr-", (v) => ({ decls: `margin-right: ${v};` })],
    ["mb-", (v) => ({ decls: `margin-bottom: ${v};` })],
    ["ml-", (v) => ({ decls: `margin-left: ${v};` })],
    ["m-", (v) => ({ decls: `margin: ${v};` })],
    ["gap-x-", (v) => ({ decls: `column-gap: ${v};` })],
    ["gap-y-", (v) => ({ decls: `row-gap: ${v};` })],
    ["gap-", (v) => ({ decls: `gap: ${v};` })],
    ["space-x-", (v) => ({ decls: `margin-left: ${v};`, childSelector: " > :not(:first-child)" })],
    ["space-y-", (v) => ({ decls: `margin-top: ${v};`, childSelector: " > :not(:first-child)" })],
  ];
  for (const [prefix, build] of spacingPrefixes) {
    if (util.startsWith(prefix)) {
      const val = resolveSpace(util.slice(prefix.length));
      if (val) return build(neg(val));
    }
  }

  // Sizing
  if (util.startsWith("w-")) {
    const val = resolveSpace(util.slice(2));
    if (val) return { decls: `width: ${val === "100vh" ? "100vw" : val};` };
  }
  if (util.startsWith("h-")) {
    const val = resolveSpace(util.slice(2));
    if (val) return { decls: `height: ${val};` };
  }
  if (util.startsWith("min-h-")) {
    const val = resolveSpace(util.slice(6));
    if (val) return { decls: `min-height: ${val};` };
  }
  if (util.startsWith("min-w-")) {
    const val = resolveSpace(util.slice(6));
    if (val) return { decls: `min-width: ${val};` };
  }
  if (util.startsWith("max-w-")) {
    const rest = util.slice(6);
    if (MAX_W_SCALE[rest]) return { decls: `max-width: ${MAX_W_SCALE[rest]};` };
    const val = resolveSpace(rest);
    if (val) return { decls: `max-width: ${val};` };
  }
  if (util.startsWith("max-h-")) {
    const val = resolveSpace(util.slice(6));
    if (val) return { decls: `max-height: ${val};` };
  }

  // Gradients
  if (util.startsWith("bg-gradient-to-")) {
    const dir = GRADIENT_DIRS[util.slice(15)];
    if (dir) {
      return {
        decls: `background-image: linear-gradient(${dir}, var(--tw-grad-from, transparent), var(--tw-grad-via, var(--tw-grad-to, transparent)), var(--tw-grad-to, transparent));`,
      };
    }
  }
  if (util.startsWith("from-")) {
    const c = resolveColor(util.slice(5));
    if (c) return { decls: `--tw-grad-from: ${c};` };
  }
  if (util.startsWith("via-")) {
    const c = resolveColor(util.slice(4));
    if (c) return { decls: `--tw-grad-via: ${c};` };
  }
  if (util.startsWith("to-")) {
    const c = resolveColor(util.slice(3));
    if (c) return { decls: `--tw-grad-to: ${c};` };
  }

  // Background color
  if (util.startsWith("bg-")) {
    const c = resolveColor(util.slice(3));
    if (c) return { decls: `background-color: ${c};` };
  }

  // Text size / alignment / color
  if (util === "text-left") return { decls: "text-align: left;" };
  if (util === "text-center") return { decls: "text-align: center;" };
  if (util === "text-right") return { decls: "text-align: right;" };
  if (util === "text-justify") return { decls: "text-align: justify;" };
  if (util.startsWith("text-")) {
    const rest = util.slice(5);
    if (TEXT_SIZE_SCALE[rest]) {
      const [fs, lh] = TEXT_SIZE_SCALE[rest];
      return { decls: `font-size: ${fs}; line-height: ${lh};` };
    }
    if (rest.startsWith("[") && rest.endsWith("]")) {
      const inner = rest.slice(1, -1).replaceAll("_", " ");
      if (/^(#|rgb|hsl|var\()/i.test(inner)) {
        return { decls: `color: ${inner};` };
      }
      return { decls: `font-size: ${inner};` };
    }
    const c = resolveColor(rest);
    if (c) return { decls: `color: ${c};` };
  }

  // Typography
  if (util.startsWith("font-")) {
    const rest = util.slice(5);
    if (FONT_WEIGHT_SCALE[rest]) {
      return { decls: `font-weight: ${FONT_WEIGHT_SCALE[rest]};` };
    }
    if (rest === "sans") return { decls: `font-family: var(--site-font-sans, 'Inter', sans-serif);` };
    if (rest === "serif") return { decls: `font-family: var(--site-font-serif, 'PT Serif', Georgia, serif);` };
    if (rest === "mono") return { decls: `font-family: var(--site-font-mono, 'JetBrains Mono', monospace);` };
  }
  if (util.startsWith("leading-")) {
    const rest = util.slice(8);
    const map: Record<string, string> = {
      none: "1",
      tight: "1.2",
      snug: "1.375",
      normal: "1.5",
      relaxed: "1.625",
      loose: "2",
    };
    if (map[rest]) return { decls: `line-height: ${map[rest]};` };
    if (rest.startsWith("[") && rest.endsWith("]")) {
      return { decls: `line-height: ${rest.slice(1, -1)};` };
    }
  }
  if (util.startsWith("tracking-")) {
    const rest = util.slice(9);
    const map: Record<string, string> = {
      tighter: "-0.05em",
      tight: "-0.025em",
      normal: "0em",
      wide: "0.025em",
      wider: "0.05em",
      widest: "0.1em",
    };
    if (map[rest]) return { decls: `letter-spacing: ${map[rest]};` };
  }
  if (util === "uppercase") return { decls: "text-transform: uppercase;" };
  if (util === "lowercase") return { decls: "text-transform: lowercase;" };
  if (util === "capitalize") return { decls: "text-transform: capitalize;" };
  if (util === "italic") return { decls: "font-style: italic;" };
  if (util === "underline") return { decls: "text-decoration-line: underline;" };
  if (util === "no-underline") return { decls: "text-decoration-line: none;" };
  if (util === "truncate") {
    return { decls: "overflow: hidden; text-overflow: ellipsis; white-space: nowrap;" };
  }
  if (util === "whitespace-nowrap") return { decls: "white-space: nowrap;" };

  // Border
  if (util === "border") return { decls: "border-width: 1px; border-style: solid;" };
  if (util === "border-0") return { decls: "border-width: 0px;" };
  if (util === "border-2") return { decls: "border-width: 2px; border-style: solid;" };
  if (util === "border-4") return { decls: "border-width: 4px; border-style: solid;" };
  if (util === "border-t") return { decls: "border-top-width: 1px; border-top-style: solid;" };
  if (util === "border-b") return { decls: "border-bottom-width: 1px; border-bottom-style: solid;" };
  if (util === "border-l") return { decls: "border-left-width: 1px; border-left-style: solid;" };
  if (util === "border-r") return { decls: "border-right-width: 1px; border-right-style: solid;" };
  if (util === "border-t-2") return { decls: "border-top-width: 2px; border-top-style: solid;" };
  if (util === "border-b-2") return { decls: "border-bottom-width: 2px; border-bottom-style: solid;" };
  if (util === "border-l-2") return { decls: "border-left-width: 2px; border-left-style: solid;" };
  if (util === "border-r-2") return { decls: "border-right-width: 2px; border-right-style: solid;" };
  if (util.startsWith("border-")) {
    const c = resolveColor(util.slice(7));
    if (c) return { decls: `border-color: ${c};` };
  }

  // Border radius
  if (util === "rounded") return { decls: `border-radius: ${RADIUS_SCALE.DEFAULT};` };
  if (util.startsWith("rounded-")) {
    const rest = util.slice(8);
    if (RADIUS_SCALE[rest]) return { decls: `border-radius: ${RADIUS_SCALE[rest]};` };
    if (rest.startsWith("[") && rest.endsWith("]")) {
      return { decls: `border-radius: ${rest.slice(1, -1)};` };
    }
  }

  // Shadow
  if (util === "shadow") return { decls: `box-shadow: ${SHADOW_SCALE.DEFAULT};` };
  if (util.startsWith("shadow-")) {
    const rest = util.slice(7);
    if (SHADOW_SCALE[rest]) return { decls: `box-shadow: ${SHADOW_SCALE[rest]};` };
    if (rest.startsWith("[") && rest.endsWith("]")) {
      return { decls: `box-shadow: ${rest.slice(1, -1).replaceAll("_", " ")};` };
    }
  }

  // Opacity
  if (util.startsWith("opacity-")) {
    const rest = util.slice(8);
    if (/^\d+$/.test(rest)) {
      return { decls: `opacity: ${(Number(rest) / 100).toFixed(2)};` };
    }
  }

  // Overflow, cursor, object-fit, transitions
  if (util === "overflow-hidden") return { decls: "overflow: hidden;" };
  if (util === "overflow-auto") return { decls: "overflow: auto;" };
  if (util === "overflow-x-auto") return { decls: "overflow-x: auto;" };
  if (util === "cursor-pointer") return { decls: "cursor: pointer;" };
  if (util === "object-cover") return { decls: "object-fit: cover;" };
  if (util === "object-contain") return { decls: "object-fit: contain;" };
  if (util === "transition" || util === "transition-all") {
    return { decls: "transition-property: all; transition-timing-function: cubic-bezier(0.4, 0, 0.2, 1); transition-duration: 150ms;" };
  }
  if (util === "transition-colors") {
    return { decls: "transition-property: color, background-color, border-color; transition-duration: 150ms;" };
  }
  if (util.startsWith("duration-")) {
    const rest = util.slice(9);
    if (/^\d+$/.test(rest)) return { decls: `transition-duration: ${rest}ms;` };
  }
  if (util === "aspect-video") return { decls: "aspect-ratio: 16 / 9;" };
  if (util === "aspect-square") return { decls: "aspect-ratio: 1 / 1;" };
  if (util === "select-none") return { decls: "user-select: none;" };
  if (util === "pointer-events-none") return { decls: "pointer-events: none;" };
  if (util === "backdrop-blur-sm") return { decls: "backdrop-filter: blur(4px);" };
  if (util === "backdrop-blur") return { decls: "backdrop-filter: blur(8px);" };
  if (util === "backdrop-blur-md") return { decls: "backdrop-filter: blur(12px);" };

  return null;
}

export function extractClassNamesFromHtml(html: string): string[] {
  const classes = new Set<string>();
  const regex = /\bclass\s*=\s*(?:"([^"]*)"|'([^']*)')/gi;
  let match: RegExpExecArray | null;
  while ((match = regex.exec(html)) !== null) {
    const raw = (match[1] ?? match[2] ?? "").trim();
    if (!raw) continue;
    for (const token of raw.split(/\s+/)) {
      if (token) classes.add(token);
    }
  }
  return Array.from(classes);
}

export function compileTailwindFromHtml(
  html: string,
  options: { scopeSelector?: string; mode?: "canvas" | "export" } = {}
): string {
  const scope = options.scopeSelector ? `${options.scopeSelector} ` : "";
  const mode = options.mode ?? "export";
  const tokens = extractClassNamesFromHtml(html);

  const baseRules: string[] = [];
  const mediaBuckets: Record<string, string[]> = {
    sm: [],
    md: [],
    lg: [],
    xl: [],
    "2xl": [],
  };
  const canvasBuckets: Record<string, string[]> = {
    sm: [],
    md: [],
    lg: [],
    xl: [],
    "2xl": [],
  };

  for (const fullToken of tokens) {
    const parts = fullToken.split(":");
    const utility = parts.pop() ?? "";
    const variants = parts;

    const compiled = compileUtilityDeclarations(utility);
    if (!compiled) continue;

    let pseudo = "";
    let bpVariant: string | null = null;
    for (const v of variants) {
      if (v === "hover" || v === "focus" || v === "active") {
        pseudo += `:${v}`;
      } else if (BREAKPOINT_MIN_WIDTH[v]) {
        bpVariant = v;
      }
    }

    const escaped = escapeClassSelector(fullToken);
    const child = compiled.childSelector ?? "";
    const rule = `${scope}.${escaped}${pseudo}${child} { ${compiled.decls} }`;

    if (!bpVariant) {
      baseRules.push(rule);
    } else if (mode === "export") {
      mediaBuckets[bpVariant].push(`  ${rule}`);
    } else {
      // Canvas mode scopes responsive prefixes to data-canvas-bp attribute
      const selector =
        bpVariant === "sm"
          ? `[data-canvas-bp="tablet"] ${rule}, [data-canvas-bp="desktop"] ${rule}`
          : bpVariant === "md"
            ? `[data-canvas-bp="tablet"] ${rule}, [data-canvas-bp="desktop"] ${rule}`
            : `[data-canvas-bp="desktop"] ${rule}`;
      canvasBuckets[bpVariant].push(selector);
    }
  }

  const out: string[] = [];
  if (baseRules.length > 0) {
    out.push(baseRules.join("\n"));
  }

  if (mode === "export") {
    for (const bp of ["sm", "md", "lg", "xl", "2xl"] as const) {
      if (mediaBuckets[bp].length > 0) {
        out.push(
          `@media (min-width: ${BREAKPOINT_MIN_WIDTH[bp]}) {\n${mediaBuckets[bp].join("\n")}\n}`
        );
      }
    }
  } else {
    for (const bp of ["sm", "md", "lg", "xl", "2xl"] as const) {
      if (canvasBuckets[bp].length > 0) {
        out.push(canvasBuckets[bp].join("\n"));
      }
    }
  }

  return out.join("\n");
}

export function generateChromeThemeAdaptationCss(blockDomId: string): string {
  const root = `#${blockDomId} .chrome-block-surface[data-adapt-theme="true"]`;
  return `
${root} {
  background-color: var(--blk-bg) !important;
  color: var(--blk-fg) !important;
  font-family: var(--blk-heading-font, var(--site-font-sans)) !important;
}
${root} h1, ${root} h2, ${root} h3, ${root} h4 {
  color: var(--blk-fg) !important;
  font-family: var(--blk-heading-font, var(--site-font-sans)) !important;
}
${root} p, ${root} li {
  color: var(--blk-muted) !important;
}
${root} a, ${root} button {
  background-color: var(--blk-accent) !important;
  color: var(--blk-accent-fg) !important;
  border-color: var(--blk-accent) !important;
  border-radius: var(--blk-btn-radius, 4px) !important;
}
${root} [class*="border"] {
  border-color: var(--blk-border) !important;
}
${root} [class*="rounded"] {
  border-radius: var(--blk-card-radius, 4px) !important;
}
`.trim();
}

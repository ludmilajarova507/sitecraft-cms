import type {
  BaseBlockStyleConfig,
  BlockStyleConfig,
  BlockStyleKey,
  BlockType,
  Breakpoint,
} from "@/types/project";

export const BASE_DEFAULT_STYLE: BaseBlockStyleConfig = {
  widthPercent: 100,
  containerMaxWidth: 1200,
  minHeight: 0,
  alignX: "left",
  alignY: "center",
  mediaPosition: "text-left",
  columns: 3,
  gap: 24,

  paddingTop: 64,
  paddingBottom: 64,
  paddingX: 28,
  marginTop: 0,
  marginBottom: 0,

  blockRadius: 0,
  cardRadius: 4,
  buttonRadius: 4,
  borderWidth: 0,
  borderColor: "",
  shadow: "none",
  opacity: 100,

  sectionTheme: "auto",
  bgColor: "",
  bgGradient: "",
  bgImage: "",
  bgOverlay: 45,
  textColor: "",
  accentColor: "",

  headingFont: "auto",
  headingSize: 36,
  bodySize: 15,
  fontWeight: 700,
  lineHeight: 1.5,
  letterSpacing: -0.02,
};

export function createDefaultStyleForType(
  type: BlockType,
  overrides: Partial<BaseBlockStyleConfig> = {}
): BlockStyleConfig {
  const presets: Record<BlockType, Partial<BaseBlockStyleConfig>> = {
    navbar: {
      paddingTop: 14,
      paddingBottom: 14,
      paddingX: 28,
      headingSize: 18,
      bodySize: 13,
      columns: 1,
      borderWidth: 0,
      sectionTheme: "light",
    },
    hero: {
      paddingTop: 80,
      paddingBottom: 80,
      minHeight: 480,
      headingSize: 52,
      bodySize: 17,
      fontWeight: 700,
      lineHeight: 1.45,
      letterSpacing: -0.03,
      columns: 2,
      gap: 40,
      mediaPosition: "text-left",
    },
    features: {
      paddingTop: 68,
      paddingBottom: 68,
      headingSize: 32,
      columns: 3,
      gap: 20,
    },
    "cms-feed": {
      paddingTop: 68,
      paddingBottom: 68,
      headingSize: 32,
      columns: 2,
      gap: 24,
    },
    pricing: {
      paddingTop: 72,
      paddingBottom: 72,
      headingSize: 34,
      columns: 3,
      gap: 20,
    },
    stats: {
      paddingTop: 40,
      paddingBottom: 40,
      headingSize: 38,
      columns: 4,
      gap: 16,
    },
    testimonials: {
      paddingTop: 64,
      paddingBottom: 64,
      headingSize: 30,
      columns: 3,
      gap: 20,
    },
    faq: {
      paddingTop: 64,
      paddingBottom: 64,
      headingSize: 30,
      columns: 1,
      gap: 12,
      containerMaxWidth: 900,
    },
    cta: {
      paddingTop: 64,
      paddingBottom: 64,
      headingSize: 36,
      alignX: "left",
      sectionTheme: "dark",
    },
    footer: {
      paddingTop: 40,
      paddingBottom: 32,
      headingSize: 18,
      bodySize: 13,
      sectionTheme: "dark",
      columns: 3,
    },
    "chrome-custom": {
      paddingTop: 48,
      paddingBottom: 48,
      headingSize: 32,
      columns: 1,
    },
  };

  return {
    ...BASE_DEFAULT_STYLE,
    ...presets[type],
    ...overrides,
    responsive: {},
  };
}

export function resolveEffectiveStyle(
  styles: BlockStyleConfig,
  breakpoint: Breakpoint
): BaseBlockStyleConfig {
  const base: BaseBlockStyleConfig = {
    widthPercent: styles.widthPercent,
    containerMaxWidth: styles.containerMaxWidth,
    minHeight: styles.minHeight,
    alignX: styles.alignX,
    alignY: styles.alignY,
    mediaPosition: styles.mediaPosition,
    columns: styles.columns,
    gap: styles.gap,
    paddingTop: styles.paddingTop,
    paddingBottom: styles.paddingBottom,
    paddingX: styles.paddingX,
    marginTop: styles.marginTop,
    marginBottom: styles.marginBottom,
    blockRadius: styles.blockRadius,
    cardRadius: styles.cardRadius,
    buttonRadius: styles.buttonRadius,
    borderWidth: styles.borderWidth,
    borderColor: styles.borderColor,
    shadow: styles.shadow,
    opacity: styles.opacity,
    sectionTheme: styles.sectionTheme,
    bgColor: styles.bgColor,
    bgGradient: styles.bgGradient,
    bgImage: styles.bgImage,
    bgOverlay: styles.bgOverlay,
    textColor: styles.textColor,
    accentColor: styles.accentColor,
    headingFont: styles.headingFont,
    headingSize: styles.headingSize,
    bodySize: styles.bodySize,
    fontWeight: styles.fontWeight,
    lineHeight: styles.lineHeight,
    letterSpacing: styles.letterSpacing,
  };

  if (breakpoint === "tablet") {
    return {
      ...base,
      ...(styles.responsive?.tablet ?? {}),
    };
  }

  if (breakpoint === "mobile") {
    return {
      ...base,
      ...(styles.responsive?.tablet ?? {}),
      ...(styles.responsive?.mobile ?? {}),
    };
  }

  return base;
}

export function isPropertyOverridden(
  styles: BlockStyleConfig,
  breakpoint: Breakpoint,
  key: BlockStyleKey
): boolean {
  if (breakpoint === "desktop") {
    return false;
  }
  const bucket = styles.responsive?.[breakpoint];
  return Boolean(bucket && Object.prototype.hasOwnProperty.call(bucket, key));
}

export function isSectionModified(
  styles: BlockStyleConfig,
  blockType: BlockType,
  breakpoint: Breakpoint,
  keys: BlockStyleKey[]
): boolean {
  if (breakpoint !== "desktop") {
    return keys.some((k) => isPropertyOverridden(styles, breakpoint, k));
  }
  const defaults = createDefaultStyleForType(blockType);
  return keys.some((k) => styles[k] !== defaults[k]);
}

export const LAYOUT_KEYS: BlockStyleKey[] = [
  "widthPercent",
  "containerMaxWidth",
  "minHeight",
  "alignX",
  "alignY",
  "mediaPosition",
  "columns",
  "gap",
];

export const SPACING_KEYS: BlockStyleKey[] = [
  "paddingTop",
  "paddingBottom",
  "paddingX",
  "marginTop",
  "marginBottom",
];

export const BORDER_KEYS: BlockStyleKey[] = [
  "blockRadius",
  "cardRadius",
  "buttonRadius",
  "borderWidth",
  "borderColor",
  "shadow",
  "opacity",
];

export const COLOR_KEYS: BlockStyleKey[] = [
  "sectionTheme",
  "bgColor",
  "bgGradient",
  "bgImage",
  "bgOverlay",
  "textColor",
  "accentColor",
];

export const TYPO_KEYS: BlockStyleKey[] = [
  "headingFont",
  "headingSize",
  "bodySize",
  "fontWeight",
  "lineHeight",
  "letterSpacing",
];

export const SHADOW_CSS_MAP: Record<BaseBlockStyleConfig["shadow"], string> = {
  none: "none",
  s: "0 1px 2px rgba(0, 0, 0, 0.14)",
  m: "0 6px 18px rgba(0, 0, 0, 0.18)",
  l: "0 14px 32px rgba(0, 0, 0, 0.24)",
  xl: "0 24px 56px rgba(0, 0, 0, 0.34)",
};

export const GRADIENT_PRESETS = [
  { id: "none", label: "Без", value: "" },
  {
    id: "slate",
    label: "Графит",
    value: "linear-gradient(135deg, #0F172A 0%, #1E293B 100%)",
  },
  {
    id: "paper",
    label: "Бумага",
    value: "linear-gradient(180deg, #FAF9F5 0%, #EFECE4 100%)",
  },
  {
    id: "pine",
    label: "Хвоя",
    value: "linear-gradient(135deg, #0F1C16 0%, #1B4332 100%)",
  },
  {
    id: "cobalt",
    label: "Кобальт",
    value: "linear-gradient(135deg, #0F172A 0%, #1E3A8A 100%)",
  },
] as const;

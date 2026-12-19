export type Locale = "ru" | "uz";

export type Breakpoint = "desktop" | "tablet" | "mobile";

export type StudioTab = "blocks" | "chrome" | "pages" | "cms" | "media";

export type BlockType =
  | "navbar"
  | "hero"
  | "features"
  | "cms-feed"
  | "pricing"
  | "stats"
  | "testimonials"
  | "faq"
  | "cta"
  | "footer"
  | "chrome-custom";

export type AlignX = "left" | "center" | "right";
export type AlignY = "top" | "center" | "bottom";
export type MediaPosition = "text-left" | "media-left" | "column";
export type ShadowPreset = "none" | "s" | "m" | "l" | "xl";
export type SectionTheme = "auto" | "light" | "muted" | "dark" | "accent";
export type HeadingFontChoice = "auto" | "sans" | "serif" | "mono";

export interface BaseBlockStyleConfig {
  // 1. Layout & dimensions
  widthPercent: number;
  containerMaxWidth: number;
  minHeight: number;
  alignX: AlignX;
  alignY: AlignY;
  mediaPosition: MediaPosition;
  columns: number;
  gap: number;

  // 2. Spacing
  paddingTop: number;
  paddingBottom: number;
  paddingX: number;
  marginTop: number;
  marginBottom: number;

  // 3. Radius, border, shadow, opacity
  blockRadius: number;
  cardRadius: number;
  buttonRadius: number;
  borderWidth: number;
  borderColor: string;
  shadow: ShadowPreset;
  opacity: number;

  // 4. Background & colors
  sectionTheme: SectionTheme;
  bgColor: string;
  bgGradient: string;
  bgImage: string;
  bgOverlay: number;
  textColor: string;
  accentColor: string;

  // 5. Typography
  headingFont: HeadingFontChoice;
  headingSize: number;
  bodySize: number;
  fontWeight: number;
  lineHeight: number;
  letterSpacing: number;
}

export interface ResponsiveStyleOverrides {
  tablet?: Partial<BaseBlockStyleConfig>;
  mobile?: Partial<BaseBlockStyleConfig>;
}

export interface BlockStyleConfig extends BaseBlockStyleConfig {
  responsive?: ResponsiveStyleOverrides;
}

export type BlockStyleKey = keyof BaseBlockStyleConfig;

export interface BlockTextContent {
  badge?: string;
  title?: string;
  subtitle?: string;
  body?: string;
  primaryCta?: string;
  primaryHref?: string;
  secondaryCta?: string;
  secondaryHref?: string;
  brand?: string;
  note?: string;
  copyright?: string;
}

export interface BlockCardItem {
  id: string;
  meta?: string;
  price?: string;
  highlighted?: boolean;
  href?: string;
  imageUrl?: string;
  content: Record<
    Locale,
    {
      label?: string;
      title: string;
      description: string;
      buttonText?: string;
      features?: string[];
    }
  >;
}

export interface BlockMediaConfig {
  imageUrl?: string;
  imageAlt?: Record<Locale, string>;
}

export interface CmsFeedConfig {
  categoryId: string;
  limit: number;
  showFilter: boolean;
}

export interface ChromeBlockInstance {
  customBlockId: string;
  name: string;
  category: string;
  sourceUrl: string;
  domain: string;
  html: string;
  compiledCss?: string;
  designPrompt?: string;
  adaptToTheme: boolean;
  fields: Record<Locale, Record<string, string>>;
}

export interface SiteBlock {
  id: string;
  type: BlockType;
  label?: string;
  hidden?: boolean;
  content: Record<Locale, BlockTextContent>;
  items?: BlockCardItem[];
  media?: BlockMediaConfig;
  cmsConfig?: CmsFeedConfig;
  chrome?: ChromeBlockInstance;
  styles: BlockStyleConfig;
}

export interface CmsCategory {
  id: string;
  slug: string;
  name: Record<Locale, string>;
}

export interface CmsItem {
  id: string;
  slug: string;
  categoryId: string;
  priceUzs?: number;
  imageUrl: string;
  publishedAt: string;
  status: "published" | "draft";
  content: Record<
    Locale,
    {
      title: string;
      excerpt: string;
      body: string;
      badge?: string;
      author?: string;
    }
  >;
}

export interface SitePage {
  id: string;
  slug: string;
  title: Record<Locale, string>;
  blocks: SiteBlock[];
}

export interface ProjectTheme {
  surface: string;
  surfaceMuted: string;
  darkSurface: string;
  ink: string;
  inkMuted: string;
  darkInk: string;
  accent: string;
  accentInk: string;
  border: string;
  fontSans: string;
  fontSerif: string;
  fontMono: string;
}

export type TemplateId =
  | "news-portal"
  | "ecommerce-uzs"
  | "business-landing"
  | "corporate-services";

export interface SiteProject {
  id: string;
  templateId: TemplateId;
  name: string;
  niche: Record<Locale, string>;
  description: Record<Locale, string>;
  cmsMode: "articles" | "products";
  theme: ProjectTheme;
  pages: SitePage[];
  activePageId: string;
  categories: CmsCategory[];
  items: CmsItem[];
}

export interface CustomChromeBlock {
  id: string;
  name: string;
  category:
    | "hero"
    | "features"
    | "pricing"
    | "testimonials"
    | "cta"
    | "footer"
    | "custom";
  sourceUrl: string;
  domain: string;
  previewImage?: string;
  html: string;
  compiledCss?: string;
  designPrompt?: string;
  fields: Record<Locale, Record<string, string>>;
  createdAt: string;
}

export interface MediaAsset {
  filename: string;
  url: string;
  originalName?: string;
  width: number;
  height: number;
  sizeBytes: number;
  createdAt: string;
}

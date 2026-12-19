-- SiteCraft Studio & Mini-CMS — PostgreSQL Schema (Neon / Supabase)

CREATE TABLE IF NOT EXISTS custom_blocks (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  category TEXT NOT NULL CHECK (category IN ('hero', 'features', 'pricing', 'testimonials', 'cta', 'footer', 'custom')),
  source_url TEXT NOT NULL DEFAULT '',
  domain TEXT NOT NULL DEFAULT '',
  preview_image TEXT,
  html TEXT NOT NULL,
  compiled_css TEXT NOT NULL DEFAULT '',
  design_prompt TEXT,
  fields_ru JSONB NOT NULL DEFAULT '{}'::jsonb,
  fields_uz JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_custom_blocks_category ON custom_blocks (category);
CREATE INDEX IF NOT EXISTS idx_custom_blocks_created_at ON custom_blocks (created_at DESC);

CREATE TABLE IF NOT EXISTS cms_categories (
  id TEXT PRIMARY KEY,
  project_id TEXT NOT NULL,
  slug TEXT NOT NULL,
  name_ru TEXT NOT NULL,
  name_uz TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (project_id, slug)
);

CREATE INDEX IF NOT EXISTS idx_cms_categories_project ON cms_categories (project_id);

CREATE TABLE IF NOT EXISTS cms_items (
  id TEXT PRIMARY KEY,
  project_id TEXT NOT NULL,
  category_id TEXT REFERENCES cms_categories(id) ON DELETE SET NULL,
  slug TEXT NOT NULL,
  price_uzs BIGINT,
  image_url TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'published' CHECK (status IN ('published', 'draft')),
  content_ru JSONB NOT NULL DEFAULT '{}'::jsonb,
  content_uz JSONB NOT NULL DEFAULT '{}'::jsonb,
  published_at DATE NOT NULL DEFAULT CURRENT_DATE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (project_id, slug)
);

CREATE INDEX IF NOT EXISTS idx_cms_items_project ON cms_items (project_id);
CREATE INDEX IF NOT EXISTS idx_cms_items_category ON cms_items (category_id);
CREATE INDEX IF NOT EXISTS idx_cms_items_slug ON cms_items (slug);

CREATE TABLE IF NOT EXISTS media_assets (
  filename TEXT PRIMARY KEY,
  url TEXT NOT NULL,
  original_name TEXT NOT NULL,
  width INTEGER NOT NULL DEFAULT 0,
  height INTEGER NOT NULL DEFAULT 0,
  size_bytes BIGINT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_media_assets_created_at ON media_assets (created_at DESC);

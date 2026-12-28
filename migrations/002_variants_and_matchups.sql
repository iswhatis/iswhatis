-- Additive variants and matchups. Safe to run repeatedly. Zero drops.

ALTER TABLE entries ADD COLUMN IF NOT EXISTS variant_type TEXT NOT NULL DEFAULT 'stock';

ALTER TABLE submissions ADD COLUMN IF NOT EXISTS variant_type TEXT NOT NULL DEFAULT 'stock';

CREATE TABLE IF NOT EXISTS matchups (
  id TEXT PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  category TEXT NOT NULL,
  subtitle TEXT,
  winner_summary TEXT,
  metrics JSONB NOT NULL DEFAULT '{}'::jsonb,
  source_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS entries_variant_type_idx ON entries (variant_type);
CREATE INDEX IF NOT EXISTS matchups_category_idx ON matchups (category);

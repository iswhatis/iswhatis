-- IsWhatIs schema. Safe to run repeatedly.

CREATE TABLE IF NOT EXISTS entries (
  id TEXT PRIMARY KEY,
  model_name TEXT NOT NULL,
  params_b DOUBLE PRECISION NOT NULL,
  quantization TEXT NOT NULL,
  device_category TEXT NOT NULL,
  device_name TEXT NOT NULL,
  ram_gb DOUBLE PRECISION NOT NULL,
  runtime TEXT NOT NULL,
  tokens_per_sec DOUBLE PRECISION NOT NULL,
  peak_ram_gb DOUBLE PRECISION,
  heat_notes TEXT,
  use_case TEXT NOT NULL,
  setup_command TEXT NOT NULL,
  source_url TEXT NOT NULL DEFAULT '',
  source_label TEXT NOT NULL,
  notes TEXT,
  variant_type TEXT NOT NULL DEFAULT 'stock',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS submissions (
  id TEXT PRIMARY KEY,
  model_name TEXT NOT NULL,
  params_b DOUBLE PRECISION NOT NULL,
  quantization TEXT NOT NULL,
  device_category TEXT NOT NULL,
  device_name TEXT NOT NULL,
  ram_gb DOUBLE PRECISION NOT NULL,
  runtime TEXT NOT NULL,
  tokens_per_sec DOUBLE PRECISION NOT NULL,
  peak_ram_gb DOUBLE PRECISION,
  heat_notes TEXT,
  use_case TEXT NOT NULL,
  setup_command TEXT NOT NULL,
  source_url TEXT NOT NULL,
  submitter_email TEXT,
  status TEXT NOT NULL DEFAULT 'pending',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  reviewed_at TIMESTAMPTZ,
  variant_type TEXT NOT NULL DEFAULT 'stock'
);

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

CREATE TABLE IF NOT EXISTS signups (
  id TEXT PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS zero_result_searches (
  id TEXT PRIMARY KEY,
  query TEXT NOT NULL,
  device_category TEXT,
  runtime TEXT,
  use_case TEXT,
  sort TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS pageviews (
  id TEXT PRIMARY KEY,
  path TEXT NOT NULL,
  referrer TEXT,
  ua_category TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS sponsor_weeks (
  id TEXT PRIMARY KEY,
  slug TEXT UNIQUE,
  sponsor_name TEXT,
  tagline TEXT,
  target_url TEXT,
  week_start DATE,
  status TEXT NOT NULL DEFAULT 'inquiry',
  contact_name TEXT,
  company TEXT,
  email TEXT,
  website_url TEXT,
  preferred_week TEXT,
  message TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS sponsor_clicks (
  id TEXT PRIMARY KEY,
  sponsor_slug TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS errors (
  id TEXT PRIMARY KEY,
  context TEXT NOT NULL,
  message TEXT,
  stack TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE entries ADD COLUMN IF NOT EXISTS variant_type TEXT NOT NULL DEFAULT 'stock';
ALTER TABLE submissions ADD COLUMN IF NOT EXISTS variant_type TEXT NOT NULL DEFAULT 'stock';
ALTER TABLE entries ALTER COLUMN source_url DROP NOT NULL;
ALTER TABLE entries ALTER COLUMN source_url SET DEFAULT '';

CREATE INDEX IF NOT EXISTS entries_device_category_idx ON entries (device_category);
CREATE INDEX IF NOT EXISTS entries_tokens_per_sec_idx ON entries (tokens_per_sec DESC);
CREATE INDEX IF NOT EXISTS entries_variant_type_idx ON entries (variant_type);
CREATE INDEX IF NOT EXISTS matchups_category_idx ON matchups (category);
CREATE INDEX IF NOT EXISTS submissions_status_idx ON submissions (status);
CREATE INDEX IF NOT EXISTS pageviews_created_at_idx ON pageviews (created_at DESC);
CREATE INDEX IF NOT EXISTS sponsor_weeks_status_idx ON sponsor_weeks (status);
CREATE INDEX IF NOT EXISTS sponsor_clicks_slug_idx ON sponsor_clicks (sponsor_slug);
CREATE INDEX IF NOT EXISTS zero_result_searches_created_at_idx ON zero_result_searches (created_at DESC);

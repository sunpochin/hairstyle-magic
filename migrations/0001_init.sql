-- Minimal D1 schema for quota guardrails, deduplication cache, and shareable vote links.
-- All raw user photos live in R2 with a 24-hour lifecycle expiration rule, never in D1.

CREATE TABLE IF NOT EXISTS daily_usage (
  client_key TEXT NOT NULL,
  usage_date TEXT NOT NULL,
  preview_count INTEGER NOT NULL DEFAULT 0,
  updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  PRIMARY KEY (client_key, usage_date)
);

CREATE TABLE IF NOT EXISTS preview_cache (
  cache_key TEXT PRIMARY KEY,
  hairstyle_id TEXT NOT NULL,
  provider_name TEXT NOT NULL,
  image_object_key TEXT,
  salon_card_json TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  expires_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_preview_cache_expires_at
  ON preview_cache (expires_at);

-- Cloudflare D1 Schema for ionity-rag-index-db (index.ionity.co.za)
CREATE TABLE IF NOT EXISTS access_events (
  event_id TEXT PRIMARY KEY,
  ts_iso TEXT NOT NULL,
  created_ms INTEGER NOT NULL,
  path TEXT NOT NULL,
  query_str TEXT,
  agent_family TEXT NOT NULL,
  user_agent TEXT,
  colo TEXT,
  country TEXT,
  visitor_hash TEXT,
  notified INTEGER DEFAULT 0
);
CREATE INDEX IF NOT EXISTS idx_access_created ON access_events(created_ms DESC);
CREATE INDEX IF NOT EXISTS idx_access_agent ON access_events(agent_family);

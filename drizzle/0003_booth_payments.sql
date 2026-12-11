CREATE TABLE IF NOT EXISTS booth_payments (
  id TEXT PRIMARY KEY,
  copies INTEGER NOT NULL CHECK(copies BETWEEN 1 AND 10),
  cents INTEGER NOT NULL CHECK(cents BETWEEN 100 AND 100000),
  expires_at INTEGER NOT NULL,
  mode TEXT NOT NULL CHECK(mode IN ('sandbox','live')),
  status TEXT NOT NULL CHECK(status IN ('creating','open','capturing','paid','expired','review')),
  order_id TEXT UNIQUE,
  approval_url TEXT,
  capture_id TEXT UNIQUE,
  updated_at INTEGER NOT NULL
);

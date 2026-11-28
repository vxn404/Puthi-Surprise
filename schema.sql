CREATE TABLE IF NOT EXISTS content (
  id TEXT PRIMARY KEY,
  type TEXT NOT NULL,
  title TEXT NOT NULL DEFAULT '',
  body TEXT NOT NULL DEFAULT '',
  extra TEXT NOT NULL DEFAULT '',
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS settings (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL DEFAULT ''
);

INSERT OR IGNORE INTO settings (key, value) VALUES ('site_title', 'For My Puthi');
INSERT OR IGNORE INTO settings (key, value) VALUES ('music_url', '');
INSERT OR IGNORE INTO settings (key, value) VALUES ('music_title', 'Our little song');
INSERT OR IGNORE INTO settings (key, value) VALUES ('music_artist', '');

-- Ask a Question session logging.
-- Do not apply to a live database until Vincent approves.
-- Uses the same Postgres (DATABASE_URL) as free_map_leads.
-- Safe on Neon and on Supabase. RLS is on; there are no anon/authenticated
-- policies. The table owner / service role writes and reads. Public roles
-- get nothing.

CREATE TABLE IF NOT EXISTS chat_sessions (
  id UUID PRIMARY KEY,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  page_path TEXT,
  referrer TEXT,
  utm_source TEXT,
  utm_medium TEXT,
  utm_campaign TEXT,
  utm_term TEXT,
  utm_content TEXT,
  callback_submitted BOOLEAN NOT NULL DEFAULT false,
  callback_submitted_at TIMESTAMPTZ
);

CREATE TABLE IF NOT EXISTS chat_turns (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id UUID NOT NULL REFERENCES chat_sessions(id) ON DELETE CASCADE,
  turn_index INTEGER NOT NULL,
  question TEXT NOT NULL,
  answer TEXT NOT NULL,
  mode TEXT NOT NULL,
  ttft_ms INTEGER,
  total_ms INTEGER,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (session_id, turn_index)
);

CREATE TABLE IF NOT EXISTS chat_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id UUID NOT NULL REFERENCES chat_sessions(id) ON DELETE CASCADE,
  event_type TEXT NOT NULL,
  page_path TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS chat_turns_session_idx ON chat_turns (session_id, turn_index);
CREATE INDEX IF NOT EXISTS chat_turns_created_idx ON chat_turns (created_at);
CREATE INDEX IF NOT EXISTS chat_sessions_created_idx ON chat_sessions (created_at);
CREATE INDEX IF NOT EXISTS chat_events_session_idx ON chat_events (session_id, event_type);

ALTER TABLE chat_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE chat_turns ENABLE ROW LEVEL SECURITY;
ALTER TABLE chat_events ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE chat_sessions FROM PUBLIC;
REVOKE ALL ON TABLE chat_turns FROM PUBLIC;
REVOKE ALL ON TABLE chat_events FROM PUBLIC;

-- Supabase: service_role bypasses RLS. Do not grant to anon or authenticated.
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'anon') THEN
    REVOKE ALL ON TABLE chat_sessions FROM anon;
    REVOKE ALL ON TABLE chat_turns FROM anon;
    REVOKE ALL ON TABLE chat_events FROM anon;
  END IF;
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'authenticated') THEN
    REVOKE ALL ON TABLE chat_sessions FROM authenticated;
    REVOKE ALL ON TABLE chat_turns FROM authenticated;
    REVOKE ALL ON TABLE chat_events FROM authenticated;
  END IF;
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'service_role') THEN
    GRANT ALL ON TABLE chat_sessions TO service_role;
    GRANT ALL ON TABLE chat_turns TO service_role;
    GRANT ALL ON TABLE chat_events TO service_role;
  END IF;
END
$$;

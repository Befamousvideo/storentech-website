-- Callback TCPA consent records.
-- Do not apply to a live database until Vincent approves.
-- Kept outside the 12-month chat_sessions purge. No ON DELETE CASCADE
-- from chat_sessions so privacy-request and retention jobs can delete
-- transcripts without wiping the consent proof.

CREATE TABLE IF NOT EXISTS callback_consents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  session_id UUID,
  phone TEXT,
  email TEXT,
  consent_calls_texts BOOLEAN NOT NULL DEFAULT false,
  consent_text_version TEXT NOT NULL,
  consent_text TEXT NOT NULL,
  page_path TEXT,
  source TEXT,
  ip TEXT,
  user_agent TEXT
);

CREATE INDEX IF NOT EXISTS callback_consents_email_idx ON callback_consents (email);
CREATE INDEX IF NOT EXISTS callback_consents_created_idx ON callback_consents (created_at);

ALTER TABLE callback_consents ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE callback_consents FROM PUBLIC;

DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'anon') THEN
    REVOKE ALL ON TABLE callback_consents FROM anon;
  END IF;
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'authenticated') THEN
    REVOKE ALL ON TABLE callback_consents FROM authenticated;
  END IF;
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'service_role') THEN
    GRANT ALL ON TABLE callback_consents TO service_role;
  END IF;
END
$$;

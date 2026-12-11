-- MURMUR Phase 2 — Step 5: Student Session Lookup RPC & Realtime Publication
-- Additive migration: does not modify 0001 or 0002 or drop any tables/data.
-- Purpose:
--   1. Allow unauthenticated students to validate a join_code and read non-private
--      session info + topics via a hardened SECURITY DEFINER RPC (never exposing teacher_id).
--   2. Enable Supabase Realtime on public.anonymous_feedback (RLS SELECT still enforced).

CREATE OR REPLACE FUNCTION public.get_active_session_by_code(p_join_code text)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog
AS $$
DECLARE
  v_code text;
  v_session record;
  v_topics jsonb;
BEGIN
  v_code := pg_catalog.upper(pg_catalog.btrim(coalesce(p_join_code, '')));
  IF v_code = '' THEN
    RETURN pg_catalog.jsonb_build_object(
      'ok', false,
      'error', 'Please enter a classroom joining code.'
    );
  END IF;

  -- Select only safe non-private columns (never select or return teacher_id).
  SELECT s.id, s.course_name, s.lecture_title, s.join_code, s.status
  INTO v_session
  FROM public.lecture_sessions s
  WHERE pg_catalog.upper(pg_catalog.btrim(s.join_code)) = v_code
  LIMIT 1;

  IF NOT FOUND THEN
    RETURN pg_catalog.jsonb_build_object(
      'ok', false,
      'error', 'No lecture session matched that joining code.'
    );
  END IF;

  IF v_session.status = 'paused' THEN
    RETURN pg_catalog.jsonb_build_object(
      'ok', false,
      'error', 'This lecture session is currently paused by the lecturer.'
    );
  END IF;

  IF v_session.status <> 'active' THEN
    RETURN pg_catalog.jsonb_build_object(
      'ok', false,
      'error', 'This lecture session is closed and no longer accepting feedback.'
    );
  END IF;

  SELECT coalesce(
    pg_catalog.jsonb_agg(
      pg_catalog.jsonb_build_object(
        'id', t.id,
        'topic_name', t.topic_name,
        'display_order', t.display_order
      )
      ORDER BY t.display_order ASC, t.created_at ASC
    ),
    '[]'::jsonb
  )
  INTO v_topics
  FROM public.lecture_topics t
  WHERE t.session_id = v_session.id;

  RETURN pg_catalog.jsonb_build_object(
    'ok', true,
    'session', pg_catalog.jsonb_build_object(
      'id', v_session.id,
      'course_name', v_session.course_name,
      'lecture_title', v_session.lecture_title,
      'join_code', v_session.join_code,
      'status', v_session.status,
      'topics', v_topics
    )
  );
END;
$$;

REVOKE ALL ON FUNCTION public.get_active_session_by_code(text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_active_session_by_code(text) TO anon, authenticated;

-- Idempotently add public.anonymous_feedback to supabase_realtime publication.
DO $$
BEGIN
  IF EXISTS (
    SELECT 1
    FROM pg_catalog.pg_publication
    WHERE pubname = 'supabase_realtime'
  ) AND NOT EXISTS (
    SELECT 1
    FROM pg_catalog.pg_publication_tables
    WHERE pubname = 'supabase_realtime'
      AND schemaname = 'public'
      AND tablename = 'anonymous_feedback'
  ) THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.anonymous_feedback;
  END IF;
END;
$$;


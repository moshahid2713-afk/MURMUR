-- MURMUR Phase 2 — Step 3: Row Level Security Policies & Anonymous Submission RPC
-- Safe & idempotent: does not drop tables, modify 0001, or delete existing data.
-- Security goals:
--   1. Strict teacher isolation via auth.uid() on sessions, topics, and feedback.
--   2. Zero direct anonymous table access on any table.
--   3. Students submit feedback exclusively through a hardened SECURITY DEFINER RPC.

-- ============================================================================
-- 1. ENFORCE ROW LEVEL SECURITY & LEAST-PRIVILEGE TABLE GRANTS
-- ============================================================================

ALTER TABLE public.lecture_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.lecture_topics ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.anonymous_feedback ENABLE ROW LEVEL SECURITY;

-- Prevent direct anonymous or unauthenticated table access at the privilege layer.
REVOKE ALL ON TABLE public.lecture_sessions FROM PUBLIC, anon;
REVOKE ALL ON TABLE public.lecture_topics FROM PUBLIC, anon;
REVOKE ALL ON TABLE public.anonymous_feedback FROM PUBLIC, anon, authenticated;

-- Authenticated teachers may operate on sessions/topics (bounded by RLS) and read feedback (bounded by RLS).
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.lecture_sessions TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.lecture_topics TO authenticated;
GRANT SELECT ON TABLE public.anonymous_feedback TO authenticated;

-- Enforce case-insensitive, whitespace-trimmed uniqueness on join_code so
-- submit_anonymous_feedback lookup (upper(btrim(join_code))) is unambiguous.
CREATE UNIQUE INDEX IF NOT EXISTS idx_lecture_sessions_join_code_upper_trim
  ON public.lecture_sessions (upper(trim(join_code)));

-- ============================================================================
-- 2. TEACHER POLICIES — lecture_sessions
-- ============================================================================
-- Teachers can only create sessions owned by themselves (teacher_id = auth.uid())
-- and can only read, update, or delete their own sessions.

DROP POLICY IF EXISTS "Teachers can view own sessions" ON public.lecture_sessions;
CREATE POLICY "Teachers can view own sessions"
  ON public.lecture_sessions
  FOR SELECT
  TO authenticated
  USING (teacher_id = auth.uid());

DROP POLICY IF EXISTS "Teachers can create own sessions" ON public.lecture_sessions;
CREATE POLICY "Teachers can create own sessions"
  ON public.lecture_sessions
  FOR INSERT
  TO authenticated
  WITH CHECK (teacher_id = auth.uid());

DROP POLICY IF EXISTS "Teachers can update own sessions" ON public.lecture_sessions;
CREATE POLICY "Teachers can update own sessions"
  ON public.lecture_sessions
  FOR UPDATE
  TO authenticated
  USING (teacher_id = auth.uid())
  WITH CHECK (teacher_id = auth.uid());

DROP POLICY IF EXISTS "Teachers can delete own sessions" ON public.lecture_sessions;
CREATE POLICY "Teachers can delete own sessions"
  ON public.lecture_sessions
  FOR DELETE
  TO authenticated
  USING (teacher_id = auth.uid());

-- ============================================================================
-- 3. TEACHER POLICIES — lecture_topics
-- ============================================================================
-- Teachers can manage topics only for lecture_sessions they own.
-- UPDATE checks both USING and WITH CHECK so topics cannot be moved to another teacher's session.

DROP POLICY IF EXISTS "Teachers can view own session topics" ON public.lecture_topics;
CREATE POLICY "Teachers can view own session topics"
  ON public.lecture_topics
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1
      FROM public.lecture_sessions s
      WHERE s.id = lecture_topics.session_id
        AND s.teacher_id = auth.uid()
    )
  );

DROP POLICY IF EXISTS "Teachers can create topics for own sessions" ON public.lecture_topics;
CREATE POLICY "Teachers can create topics for own sessions"
  ON public.lecture_topics
  FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1
      FROM public.lecture_sessions s
      WHERE s.id = lecture_topics.session_id
        AND s.teacher_id = auth.uid()
    )
  );

DROP POLICY IF EXISTS "Teachers can update topics for own sessions" ON public.lecture_topics;
CREATE POLICY "Teachers can update topics for own sessions"
  ON public.lecture_topics
  FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1
      FROM public.lecture_sessions s
      WHERE s.id = lecture_topics.session_id
        AND s.teacher_id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1
      FROM public.lecture_sessions s
      WHERE s.id = lecture_topics.session_id
        AND s.teacher_id = auth.uid()
    )
  );

DROP POLICY IF EXISTS "Teachers can delete topics for own sessions" ON public.lecture_topics;
CREATE POLICY "Teachers can delete topics for own sessions"
  ON public.lecture_topics
  FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1
      FROM public.lecture_sessions s
      WHERE s.id = lecture_topics.session_id
        AND s.teacher_id = auth.uid()
    )
  );

-- ============================================================================
-- 4. TEACHER POLICIES — anonymous_feedback (READ-ONLY FOR SESSION OWNER)
-- ============================================================================
-- No INSERT, UPDATE, or DELETE policies exist on anonymous_feedback.
-- Teachers can only read feedback belonging to sessions they own.

DROP POLICY IF EXISTS "Teachers can view feedback for own sessions" ON public.anonymous_feedback;
CREATE POLICY "Teachers can view feedback for own sessions"
  ON public.anonymous_feedback
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1
      FROM public.lecture_sessions s
      WHERE s.id = anonymous_feedback.session_id
        AND s.teacher_id = auth.uid()
    )
  );

-- ============================================================================
-- 5. STUDENT SUBMISSION RPC — submit_anonymous_feedback
-- ============================================================================
-- Hardened SECURITY DEFINER function:
--   - Fixed search_path = pg_catalog with fully schema-qualified tables.
--   - Validates active session via join_code without exposing session records.
--   - Validates optional topic_id belongs to the matched session.
--   - Validates feedback_type and comment length (<= 500 chars).
--   - Inserts zero student-identifying metadata and returns only { "success": true }.

CREATE OR REPLACE FUNCTION public.submit_anonymous_feedback(
  p_join_code text,
  p_topic_id uuid DEFAULT NULL,
  p_feedback_type text DEFAULT NULL,
  p_comment text DEFAULT NULL
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog
AS $$
DECLARE
  v_code text;
  v_feedback_type text;
  v_comment text;
  v_session_id uuid;
  v_session_status text;
BEGIN
  v_code := pg_catalog.upper(pg_catalog.btrim(coalesce(p_join_code, '')));
  IF v_code = '' THEN
    RAISE EXCEPTION 'Invalid or inactive lecture session.';
  END IF;

  v_feedback_type := pg_catalog.lower(pg_catalog.btrim(coalesce(p_feedback_type, '')));
  IF v_feedback_type NOT IN ('understood', 'confused', 'repeat', 'example') THEN
    RAISE EXCEPTION 'Invalid feedback type.';
  END IF;

  v_comment := nullif(pg_catalog.btrim(coalesce(p_comment, '')), '');
  IF v_comment IS NOT NULL AND pg_catalog.char_length(v_comment) > 500 THEN
    RAISE EXCEPTION 'Comment exceeds the 500-character limit.';
  END IF;

  -- Look up session by join_code; reject missing, paused, or closed sessions uniformly.
  SELECT s.id, s.status
  INTO v_session_id, v_session_status
  FROM public.lecture_sessions s
  WHERE pg_catalog.upper(pg_catalog.btrim(s.join_code)) = v_code
  LIMIT 1;

  IF v_session_id IS NULL OR v_session_status <> 'active' THEN
    RAISE EXCEPTION 'Invalid or inactive lecture session.';
  END IF;

  -- Verify optional topic belongs to the same active session.
  IF p_topic_id IS NOT NULL THEN
    IF NOT EXISTS (
      SELECT 1
      FROM public.lecture_topics t
      WHERE t.id = p_topic_id
        AND t.session_id = v_session_id
    ) THEN
      RAISE EXCEPTION 'Invalid topic for this session.';
    END IF;
  END IF;

  INSERT INTO public.anonymous_feedback (
    session_id,
    topic_id,
    feedback_type,
    comment
  )
  VALUES (
    v_session_id,
    p_topic_id,
    v_feedback_type,
    v_comment
  );

  RETURN pg_catalog.jsonb_build_object('success', true);
END;
$$;

-- Restrict execution strictly to anon and authenticated roles.
REVOKE ALL ON FUNCTION public.submit_anonymous_feedback(text, uuid, text, text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.submit_anonymous_feedback(text, uuid, text, text) TO anon, authenticated;

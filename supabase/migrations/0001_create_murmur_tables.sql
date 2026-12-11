-- MURMUR Phase 2 — Step 2: Core Classroom Schema Migration
-- Safe & idempotent: creates tables and indexes only if they do not exist.
-- Privacy: zero student-identifying columns (no names, emails, phones, or IPs).

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- 1. Lecture Sessions
CREATE TABLE IF NOT EXISTS public.lecture_sessions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  teacher_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  course_name text NOT NULL CHECK (char_length(trim(course_name)) > 0),
  lecture_title text NOT NULL CHECK (char_length(trim(lecture_title)) > 0),
  join_code text NOT NULL UNIQUE CHECK (char_length(trim(join_code)) >= 4),
  status text NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'paused', 'closed')),
  created_at timestamptz NOT NULL DEFAULT now()
);

-- 2. Lecture Topics
CREATE TABLE IF NOT EXISTS public.lecture_topics (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id uuid NOT NULL REFERENCES public.lecture_sessions(id) ON DELETE CASCADE,
  topic_name text NOT NULL CHECK (char_length(trim(topic_name)) > 0),
  display_order integer NOT NULL DEFAULT 0 CHECK (display_order >= 0),
  created_at timestamptz NOT NULL DEFAULT now()
);

-- 3. Anonymous Feedback
CREATE TABLE IF NOT EXISTS public.anonymous_feedback (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id uuid NOT NULL REFERENCES public.lecture_sessions(id) ON DELETE CASCADE,
  topic_id uuid REFERENCES public.lecture_topics(id) ON DELETE SET NULL,
  feedback_type text NOT NULL CHECK (feedback_type IN ('understood', 'confused', 'repeat', 'example')),
  comment text CHECK (comment IS NULL OR char_length(comment) <= 500),
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Indexes for common lookup and dashboard queries
CREATE INDEX IF NOT EXISTS idx_lecture_sessions_teacher_id
  ON public.lecture_sessions (teacher_id);

CREATE INDEX IF NOT EXISTS idx_lecture_sessions_status
  ON public.lecture_sessions (status);

CREATE INDEX IF NOT EXISTS idx_lecture_topics_session_order
  ON public.lecture_topics (session_id, display_order);

CREATE INDEX IF NOT EXISTS idx_anonymous_feedback_session_created
  ON public.anonymous_feedback (session_id, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_anonymous_feedback_topic_id
  ON public.anonymous_feedback (topic_id);

-- Enable Row Level Security on all tables (policies to be added in Step 3)
ALTER TABLE public.lecture_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.lecture_topics ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.anonymous_feedback ENABLE ROW LEVEL SECURITY;


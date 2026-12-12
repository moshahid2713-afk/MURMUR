
import { createClient } from '@supabase/supabase-js';

/**
 * MURMUR — Supabase Client & Service Layer
 *
 * Uses Vite public environment variables.
 * Never expose a service-role key in frontend code.
 */

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || '';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

const hasValidKey =
  Boolean(supabaseAnonKey) &&
  supabaseAnonKey !== 'PASTE_MY_PUBLISHABLE_KEY_HERE';

export const SUPABASE_CONFIG = {
  url: supabaseUrl,
  anonKey: supabaseAnonKey,
  isConfigured: Boolean(supabaseUrl && hasValidKey),
  phase: 'Phase 2 — Full Supabase Integration',
  tables: {
    sessions: 'lecture_sessions',
    topics: 'lecture_topics',
    feedback: 'anonymous_feedback',
  },
};

export const supabase = SUPABASE_CONFIG.isConfigured
  ? createClient(SUPABASE_CONFIG.url, SUPABASE_CONFIG.anonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
      realtime: {
        params: {
          eventsPerSecond: 10,
        },
      },
    })
  : null;

const VALID_SESSION_STATUSES = ['active', 'paused', 'closed'];

export const UI_TO_DB_FEEDBACK = {
  understand: 'understood',
  understood: 'understood',
  confused: 'confused',
  explain_again: 'repeat',
  repeat: 'repeat',
  example: 'example',
};

export const DB_TO_UI_FEEDBACK = {
  understood: 'understand',
  understand: 'understand',
  confused: 'confused',
  repeat: 'explain_again',
  explain_again: 'explain_again',
  example: 'example',
};

function generateCandidateJoinCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';

  for (let i = 0; i < 6; i += 1) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }

  return code;
}

export const murmurDataService = {
  getConnectionStatus() {
    return {
      connected: Boolean(supabase),
      mode: supabase ? 'supabase-live' : 'unconfigured',
      label: supabase
        ? 'Supabase Auth, Sessions, Feedback & Realtime Connected'
        : 'Supabase Not Configured — Check .env.local',
    };
  },

  async fetchTeacherSessions(teacherId) {
    if (!supabase) {
      return {
        ok: false,
        error: 'Supabase client is not configured. Check .env.local variables.',
      };
    }

    if (!teacherId) {
      return { ok: false, error: 'Authenticated teacher ID is required.' };
    }

    const { data: sessionRows, error: sessionErr } = await supabase
      .from('lecture_sessions')
      .select('id, teacher_id, course_name, lecture_title, join_code, status, created_at')
      .eq('teacher_id', teacherId)
      .order('created_at', { ascending: false });

    if (sessionErr) {
      return {
        ok: false,
        error: sessionErr.message || 'Failed to load lecture sessions.',
      };
    }

    const sessions = sessionRows || [];

    if (sessions.length === 0) {
      return { ok: true, sessions: [], topicsBySession: {} };
    }

    const sessionIds = sessions.map((s) => s.id);

    const { data: topicRows, error: topicErr } = await supabase
      .from('lecture_topics')
      .select('id, session_id, topic_name, display_order, created_at')
      .in('session_id', sessionIds)
      .order('display_order', { ascending: true });

    if (topicErr) {
      return {
        ok: false,
        error: topicErr.message || 'Failed to load lecture topics.',
      };
    }

    const topicsBySession = {};

    (topicRows || []).forEach((t) => {
      if (!topicsBySession[t.session_id]) {
        topicsBySession[t.session_id] = [];
      }

      topicsBySession[t.session_id].push(t);
    });

    return { ok: true, sessions, topicsBySession };
  },

  async createTeacherSession({
    teacherId,
    courseName,
    lectureTitle,
    status = 'active',
    topics = [],
  }) {
    if (!supabase) {
      return {
        ok: false,
        error: 'Supabase client is not configured. Check .env.local variables.',
      };
    }

    if (!teacherId) {
      return {
        ok: false,
        error: 'You must be signed in to create a lecture session.',
      };
    }

    if (!VALID_SESSION_STATUSES.includes(status)) {
      return { ok: false, error: 'Invalid lecture session status.' };
    }

    const maxAttempts = 6;
    let lastError = null;
    let createdSession = null;

    for (let attempt = 0; attempt < maxAttempts; attempt += 1) {
      const joinCode = generateCandidateJoinCode();

      const { data, error } = await supabase
        .from('lecture_sessions')
        .insert({
          teacher_id: teacherId,
          course_name: courseName.trim(),
          lecture_title: lectureTitle.trim(),
          join_code: joinCode,
          status,
        })
        .select('id, teacher_id, course_name, lecture_title, join_code, status, created_at')
        .single();

      if (!error && data) {
        createdSession = data;
        break;
      }

      lastError = error;

      if (error?.code !== '23505') {
        break;
      }
    }

    if (!createdSession) {
      return {
        ok: false,
        error:
          lastError?.code === '23505'
            ? 'Could not allocate a unique join code after multiple attempts. Please try again.'
            : lastError?.message || 'Failed to create lecture session in Supabase.',
      };
    }

    let createdTopics = [];

    const cleanTopics = (Array.isArray(topics) ? topics : [])
      .map((t) => String(t || '').trim())
      .filter(Boolean);

    if (cleanTopics.length > 0) {
      const rows = cleanTopics.map((topicName, index) => ({
        session_id: createdSession.id,
        topic_name: topicName,
        display_order: index,
      }));

      const { data: topicData, error: topicError } = await supabase
        .from('lecture_topics')
        .insert(rows)
        .select('id, session_id, topic_name, display_order, created_at');

      if (topicError) {
        return {
          ok: false,
          error: `Session ${createdSession.join_code} created, but saving topics failed: ${topicError.message}`,
        };
      }

      createdTopics = topicData || [];
    }

    return {
      ok: true,
      session: createdSession,
      topics: createdTopics,
    };
  },

  async createTeacherTopic({ sessionId, topicName, displayOrder = 0 }) {
    if (!supabase) {
      return { ok: false, error: 'Supabase client is not configured.' };
    }

    const { data, error } = await supabase
      .from('lecture_topics')
      .insert({
        session_id: sessionId,
        topic_name: topicName.trim(),
        display_order: displayOrder,
      })
      .select('id, session_id, topic_name, display_order, created_at')
      .single();

    if (error) {
      return {
        ok: false,
        error: error.message || 'Failed to add lecture topic.',
      };
    }

    return { ok: true, topic: data };
  },

  async updateTeacherSessionStatus({ sessionId, teacherId, status }) {
    if (!supabase) {
      return {
        ok: false,
        error: 'Supabase client is not configured. Check .env.local variables.',
      };
    }

    if (!teacherId || !sessionId) {
      return {
        ok: false,
        error: 'Session ID and authenticated teacher ID are required.',
      };
    }

    if (!VALID_SESSION_STATUSES.includes(status)) {
      return { ok: false, error: 'Invalid session status.' };
    }

    const { data, error } = await supabase
      .from('lecture_sessions')
      .update({ status })
      .eq('id', sessionId)
      .eq('teacher_id', teacherId)
      .select('id, teacher_id, course_name, lecture_title, join_code, status, created_at')
      .single();

    if (error) {
      return {
        ok: false,
        error: error.message || 'Failed to update session status.',
      };
    }

    return { ok: true, session: data };
  },

  async fetchTeacherFeedback(sessionIds = []) {
    if (!supabase) {
      return { ok: false, error: 'Supabase client is not configured.' };
    }

    if (!Array.isArray(sessionIds) || sessionIds.length === 0) {
      return { ok: true, feedback: [] };
    }

    const { data, error } = await supabase
      .from('anonymous_feedback')
      .select('id, session_id, topic_id, feedback_type, comment, created_at')
      .in('session_id', sessionIds)
      .order('created_at', { ascending: false });

    if (error) {
      return {
        ok: false,
        error: error.message || 'Failed to load anonymous feedback.',
      };
    }

    return { ok: true, feedback: data || [] };
  },

  /**
   * Realtime subscription.
   *
   * CLOSED is ignored because it can be caused by intentional cleanup.
   * Real channel errors and timeouts are reported to the caller.
   */
  subscribeToSessionFeedback(sessionId, { onInsert, onError } = {}) {
    if (!supabase || !sessionId) {
      console.warn('[MURMUR REALTIME] Missing Supabase client or session ID.');
      return () => {};
    }

    let isActive = true;
    let isSubscribed = false;

    console.log('[MURMUR REALTIME] Starting subscription:', sessionId);

    const channel = supabase
      .channel(`murmur-feedback-${sessionId}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'anonymous_feedback',
          filter: `session_id=eq.${sessionId}`,
        },
        (payload) => {
          if (!isActive) return;

          console.log('[MURMUR REALTIME] New feedback received:', payload);

          if (payload?.new && onInsert) {
            onInsert(payload.new);
          }
        }
      )
      .subscribe((status, err) => {
        if (!isActive) return;

        console.log('[MURMUR REALTIME] Status:', status, err || '');

        if (status === 'SUBSCRIBED') {
          isSubscribed = true;
          console.log('[MURMUR REALTIME] Successfully connected:', sessionId);
          return;
        }

        if (status === 'CLOSED') {
          // Intentional channel closure is not automatically an error.
          isSubscribed = false;
          console.log('[MURMUR REALTIME] Channel closed:', sessionId);
          return;
        }

        if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT') {
          isSubscribed = false;

          console.error(
            '[MURMUR REALTIME] Connection problem:',
            status,
            err
          );

          if (onError) {
            onError(`Realtime connection status: ${status}`);
          }
        }
      });

    return () => {
      if (!isActive) return;

      // Mark inactive before removing the channel so cleanup
      // cannot generate a misleading CLOSED notification.
      isActive = false;
      isSubscribed = false;

      console.log('[MURMUR REALTIME] Removing subscription:', sessionId);

      void supabase.removeChannel(channel).catch((error) => {
        console.error('[MURMUR REALTIME] Cleanup error:', error);
      });
    };
  },

  // Student: securely look up an active classroom using its join code.
  async fetchSessionByCode(code) {
    if (!supabase) {
      return {
        ok: false,
        error: 'Supabase client is not configured. Check .env.local variables.',
      };
    }

    const normalized = String(code || '').trim().toUpperCase();

    if (!normalized) {
      return {
        ok: false,
        error: 'Please enter a classroom session code.',
      };
    }

    const { data, error } = await supabase.rpc('get_active_session_by_code', {
      p_join_code: normalized,
    });

    if (error) {
      return {
        ok: false,
        error: error.message || 'Unable to validate classroom code.',
      };
    }

    if (!data?.success || !data?.session) {
      return {
        ok: false,
        error: data?.error || 'No active session matched that code.',
      };
    }

    return {
      ok: true,
      session: data.session,
    };
  },

  // Student: submit anonymous feedback only through the secure RPC.
  async submitAnonymousFeedback({
    joinCode,
    topicId = null,
    type,
    comment = '',
  }) {
    if (!supabase) {
      return {
        ok: false,
        error: 'Supabase client is not configured. Check .env.local variables.',
      };
    }

    const dbType = UI_TO_DB_FEEDBACK[type];

    if (!dbType) {
      return {
        ok: false,
        error: 'Please select a valid feedback option.',
      };
    }

    const trimmedComment = String(comment || '').trim();

    if (trimmedComment.length > 500) {
      return {
        ok: false,
        error: 'Comment must be 500 characters or fewer.',
      };
    }

    if (!joinCode) {
      return {
        ok: false,
        error: 'A valid classroom code is required.',
      };
    }

    const { data, error } = await supabase.rpc('submit_anonymous_feedback', {
      p_join_code: String(joinCode).trim().toUpperCase(),
      p_topic_id: topicId || null,
      p_feedback_type: dbType,
      p_comment: trimmedComment || null,
    });

    if (error) {
      return {
        ok: false,
        error: error.message || 'Could not submit anonymous feedback.',
      };
    }

    if (!data?.success) {
      return {
        ok: false,
        error: data?.error || 'Feedback submission was unsuccessful.',
      };
    }

    return { ok: true };
  },
};

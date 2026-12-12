
import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  useCallback,
  useRef,
} from 'react';

import {
  FEEDBACK_TYPES,
  INITIAL_DEMO_RESPONSES,
  INITIAL_DEMO_SESSIONS,
  INITIAL_SETTINGS,
} from '../data/demoData';

import {
  murmurDataService,
  supabase,
  DB_TO_UI_FEEDBACK,
} from '../services/supabaseClient';

const STORAGE_KEY = 'murmur_phase1_state_v1';
const CHANNEL_NAME = 'murmur_phase1_channel_v1';

const MurmurContext = createContext(null);

function mapDbSessionToUi(row, { lecturerName, existingSession, topicRows } = {}) {
  const topicRecords = Array.isArray(topicRows) ? topicRows : [];
  const topics = topicRecords.length
    ? topicRecords.map((t) => t.topic_name)
    : existingSession?.topics?.length
      ? existingSession.topics
      : ['Core Concepts', 'Worked Walkthrough', 'Open Q&A'];

  const currentTopic =
    existingSession?.currentTopic && topics.includes(existingSession.currentTopic)
      ? existingSession.currentTopic
      : topics[0];

  return {
    id: row.id,
    teacher_id: row.teacher_id,
    code: row.join_code,
    courseCode: row.course_name,
    title: row.lecture_title,
    subtitle: existingSession?.subtitle || 'Live Classroom Session',
    lecturer: existingSession?.lecturer || lecturerName || 'Lecturer',
    room: existingSession?.room || 'Lecture Room',
    activeStudents: existingSession?.activeStudents ?? 0,
    status: row.status,
    isActive: row.status === 'active',
    isDemo: false,
    startedAt: row.created_at
      ? new Date(row.created_at).toLocaleTimeString([], {
          hour: '2-digit',
          minute: '2-digit',
        })
      : '',
    currentTopic,
    topics,
    topicRecords,
  };
}

function mapDbFeedbackToUi(row, session) {
  const topic = session?.topicRecords?.find((t) => t.id === row.topic_id);

  return {
    id: row.id,
    sessionId: row.session_id,
    type: DB_TO_UI_FEEDBACK[row.feedback_type] || row.feedback_type,
    topic: topic?.topic_name || 'General',
    topicId: row.topic_id,
    comment: row.comment || '',
    createdAt: row.created_at,
    resolved: false,
    isDemo: false,
  };
}

function loadSavedState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;

    const parsed = JSON.parse(raw);

    if (Array.isArray(parsed.sessions) && Array.isArray(parsed.responses)) {
      return parsed;
    }
  } catch {
    // Ignore malformed local storage.
  }

  return null;
}

export function MurmurProvider({ children }) {
  const saved = useMemo(() => loadSavedState(), []);

  const [demoSessions, setDemoSessions] = useState(
    () => saved?.sessions || INITIAL_DEMO_SESSIONS
  );

  const [teacherSessions, setTeacherSessions] = useState([]);
  const [teacherFeedback, setTeacherFeedback] = useState([]);
  const [sessionsLoading, setSessionsLoading] = useState(false);
  const [sessionsError, setSessionsError] = useState('');

  // Always keep the latest teacher sessions available to Realtime callbacks.
  const teacherSessionsRef = useRef([]);

  const [responses, setResponses] = useState(
    () => saved?.responses || INITIAL_DEMO_RESPONSES
  );

  const [settings, setSettings] = useState(
    () => saved?.settings || INITIAL_SETTINGS
  );

  const [activeTeacherSessionId, setActiveTeacherSessionId] = useState(
    () => saved?.activeTeacherSessionId || INITIAL_DEMO_SESSIONS[0].id
  );

  const [joinedStudentSession, setJoinedStudentSession] = useState(null);

  const [currentView, setCurrentViewState] = useState('landing');
  const [teacherTab, setTeacherTab] = useState('overview');
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authSession, setAuthSession] = useState(null);
  const [authUser, setAuthUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(() => Boolean(supabase));
  const [pendingTeacherRedirect, setPendingTeacherRedirect] = useState(false);
  const [toasts, setToasts] = useState([]);

  // Keep the ref synchronized with the latest session list.
  useEffect(() => {
    teacherSessionsRef.current = teacherSessions;
  }, [teacherSessions]);

  const loggedInEducator = useMemo(() => {
    if (!authUser) {
      return {
        id: null,
        name: 'Lecturer',
        email: '',
        department: 'Faculty',
        signedIn: false,
      };
    }

    const meta = authUser.user_metadata || {};

    return {
      id: authUser.id,
      name: meta.full_name || authUser.email?.split('@')[0] || 'Lecturer',
      email: authUser.email || '',
      department: meta.department || 'Faculty',
      signedIn: true,
    };
  }, [authUser]);

  const addToast = useCallback((message, tone = 'info') => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;

    setToasts((prev) => [...prev.slice(-3), { id, message, tone }]);

    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3600);
  }, []);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const syncHashForView = useCallback((view) => {
    if (typeof window === 'undefined') return;

    const nextHash = view === 'landing' ? '' : `#${view}`;

    if (window.location.hash !== nextHash) {
      window.history.replaceState(
        null,
        '',
        nextHash || window.location.pathname + window.location.search
      );
    }
  }, []);

  // Restore Supabase authentication.
  useEffect(() => {
    const initialHash =
      typeof window !== 'undefined' ? window.location.hash : '';

    if (!supabase) {
      setAuthLoading(false);

      if (initialHash === '#student') {
        setCurrentViewState('student');
      } else if (initialHash === '#teacher') {
        syncHashForView('landing');
        setAuthModalOpen(true);
      }

      return undefined;
    }

    let mounted = true;

    supabase.auth
      .getSession()
      .then(({ data, error }) => {
        if (!mounted) return;

        const session = error ? null : data?.session || null;

        setAuthSession(session);
        setAuthUser(session?.user || null);
        setAuthLoading(false);

        if (initialHash === '#student') {
          setCurrentViewState('student');
        } else if (initialHash === '#teacher') {
          if (session?.user) {
            setCurrentViewState('teacher');
          } else {
            setPendingTeacherRedirect(true);
            setAuthModalOpen(true);
            syncHashForView('landing');
          }
        }
      })
      .catch(() => {
        if (mounted) setAuthLoading(false);
      });

    const { data: authListener } = supabase.auth.onAuthStateChange(
      (event, session) => {
        if (!mounted) return;

        setAuthSession(session || null);
        setAuthUser(session?.user || null);
        setAuthLoading(false);

        if (event === 'SIGNED_OUT') {
          setCurrentViewState((prev) => {
            if (prev === 'teacher') {
              syncHashForView('landing');
              return 'landing';
            }
            return prev;
          });
        }
      }
    );

    return () => {
      mounted = false;
      authListener?.subscription?.unsubscribe();
    };
  }, [syncHashForView]);

  const setCurrentView = useCallback(
    (nextView) => {
      if (nextView === 'teacher') {
        if (authLoading) {
          setPendingTeacherRedirect(true);
          return;
        }

        if (!authUser) {
          setPendingTeacherRedirect(true);
          setAuthModalOpen(true);
          addToast(
            'Please sign in as a teacher to access the dashboard.',
            'info'
          );
          return;
        }
      }

      setCurrentViewState(nextView);
      syncHashForView(nextView);
    },
    [authLoading, authUser, addToast, syncHashForView]
  );

  useEffect(() => {
    if (!authLoading && authUser && pendingTeacherRedirect) {
      setPendingTeacherRedirect(false);
      setAuthModalOpen(false);
      setCurrentViewState('teacher');
      syncHashForView('teacher');
    }
  }, [authLoading, authUser, pendingTeacherRedirect, syncHashForView]);

  // Persist demo data and preferences only.
  // Real teacher sessions and real student feedback are stored in Supabase.
  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          sessions: demoSessions,
          responses,
          settings,
          activeTeacherSessionId,
        })
      );
    } catch {
      // Ignore storage quota issues.
    }
  }, [demoSessions, responses, settings, activeTeacherSessionId]);

  // Demo-mode cross-tab synchronization.
  useEffect(() => {
    if (typeof BroadcastChannel === 'undefined') return undefined;

    const channel = new BroadcastChannel(CHANNEL_NAME);

    channel.onmessage = (event) => {
      const data = event.data;

      if (!data || data.type !== 'SYNC_STATE') return;

      if (data.sessions) setDemoSessions(data.sessions);
      if (data.responses) setResponses(data.responses);
      if (data.settings) setSettings(data.settings);
    };

    return () => channel.close();
  }, []);

  const broadcastUpdate = useCallback(
    (nextDemoSessions, nextResponses, nextSettings) => {
      if (typeof BroadcastChannel === 'undefined') return;

      try {
        const channel = new BroadcastChannel(CHANNEL_NAME);

        channel.postMessage({
          type: 'SYNC_STATE',
          sessions: nextDemoSessions,
          responses: nextResponses,
          settings: nextSettings,
        });

        channel.close();
      } catch {
        // Ignore BroadcastChannel errors.
      }
    },
    []
  );

  // Load the teacher's real sessions and their database topics.
  const refreshTeacherSessions = useCallback(
    async (userOverride) => {
      const targetUser = userOverride || authUser;

      if (!targetUser?.id) {
        setTeacherSessions([]);
        setTeacherFeedback([]);
        setSessionsError('');
        setSessionsLoading(false);

        return { ok: true, sessions: [] };
      }

      setSessionsLoading(true);
      setSessionsError('');

      const result = await murmurDataService.fetchTeacherSessions(
        targetUser.id
      );

      setSessionsLoading(false);

      if (!result.ok) {
        const message =
          result.error || 'Could not load lecture sessions from Supabase.';

        setSessionsError(message);
        addToast(message, 'warning');

        return { ok: false, error: message };
      }

      const lecturerName =
        targetUser.user_metadata?.full_name ||
        targetUser.email?.split('@')[0] ||
        'Lecturer';

      const mappedSessions = result.sessions.map((row) =>
        mapDbSessionToUi(row, {
          lecturerName,
          existingSession: teacherSessions.find((s) => s.id === row.id),
          topicRows: result.topicsBySession?.[row.id] || [],
        })
      );

      setTeacherSessions(mappedSessions);

      setActiveTeacherSessionId((prevId) => {
        if (result.sessions.some((r) => r.id === prevId)) return prevId;
        return result.sessions[0]?.id || '';
      });

      // Load real feedback belonging to this teacher's sessions.
      const sessionIds = result.sessions.map((s) => s.id);

      const feedbackResult =
        await murmurDataService.fetchTeacherFeedback(sessionIds);

      if (!feedbackResult.ok) {
        const message =
          feedbackResult.error || 'Could not load classroom feedback.';

        setSessionsError(message);
        addToast(message, 'warning');

        return { ok: false, error: message };
      }

      const mappedFeedback = (feedbackResult.feedback || []).map((row) => {
        const session = mappedSessions.find((s) => s.id === row.session_id);
        return mapDbFeedbackToUi(row, session);
      });

      setTeacherFeedback(mappedFeedback);

      return { ok: true, sessions: mappedSessions };
    },
    [authUser, addToast, teacherSessions]
  );

  useEffect(() => {
    if (authLoading) return;

    if (authUser?.id) {
      refreshTeacherSessions(authUser);
    } else {
      setTeacherSessions([]);
      setTeacherFeedback([]);
      setSessionsError('');
      setSessionsLoading(false);
    }
  }, [authLoading, authUser?.id]);

  // Subscribe to new feedback for authenticated teacher sessions.
  // This effect depends on session IDs, not the entire session objects.
  const teacherSessionIdsKey = teacherSessions
    .map((session) => session.id)
    .sort()
    .join(',');

  useEffect(() => {
    if (!supabase || !teacherSessionIdsKey) return undefined;

    const sessionIds = teacherSessionIdsKey.split(',');

    console.log(
      '[MURMUR REALTIME] Setting up teacher subscriptions:',
      sessionIds
    );

    const cleanups = sessionIds.map((sessionId) =>
      murmurDataService.subscribeToSessionFeedback(sessionId, {
        onInsert: (row) => {
          setTeacherFeedback((prev) => {
            // Prevent duplicate feedback entries.
            if (prev.some((item) => item.id === row.id)) return prev;

            // Read the latest session information without recreating channels.
            const session = teacherSessionsRef.current.find(
              (s) => s.id === row.session_id
            );

            if (!session) {
              console.warn(
                '[MURMUR REALTIME] Session not found for incoming feedback:',
                row.session_id
              );
              return prev;
            }

            const newFeedback = mapDbFeedbackToUi(row, session);

            console.log(
              '[MURMUR REALTIME] Updating teacher dashboard:',
              newFeedback
            );

            return [newFeedback, ...prev];
          });
        },
        onError: (message) => {
          console.error('[MURMUR REALTIME]', message);
          addToast(message, 'warning');
        },
      })
    );

    return () => {
      console.log('[MURMUR REALTIME] Cleaning up teacher subscriptions');
      cleanups.forEach((cleanup) => cleanup());
    };
  }, [teacherSessionIdsKey, addToast]);

  const sessions = authUser ? teacherSessions : demoSessions;

  const activeTeacherSession = useMemo(
    () =>
      sessions.find((s) => s.id === activeTeacherSessionId) ||
      sessions[0] ||
      null,
    [sessions, activeTeacherSessionId]
  );

  // Create a real teacher session and save its topics in Supabase.
  const createSession = useCallback(
    async ({ courseCode, title, subtitle, lecturer, room, topics }) => {
      if (!authUser?.id) {
        const message =
          'You must be signed in as a teacher to create a session.';

        addToast(message, 'warning');
        setAuthModalOpen(true);

        return { ok: false, error: message };
      }

      const parsedTopics =
        Array.isArray(topics) && topics.length > 0
          ? topics.map((t) => String(t).trim()).filter(Boolean)
          : [
              'Introduction & Core Concepts',
              'Worked Walkthrough',
              'Open Q&A',
            ];

      const result = await murmurDataService.createTeacherSession({
        teacherId: authUser.id,
        courseName: (courseCode || '').trim().toUpperCase(),
        lectureTitle: (title || '').trim(),
        status: 'active',
        topics: parsedTopics,
      });

      if (!result.ok) {
        addToast(result.error || 'Failed to create lecture session.', 'warning');
        return { ok: false, error: result.error };
      }

      const mapped = mapDbSessionToUi(result.session, {
        lecturerName: (lecturer || loggedInEducator.name).trim(),
        existingSession: {
          subtitle: (subtitle || 'Live Comprehension Check').trim(),
          room: (room || 'Main Lecture Hall').trim(),
          topics: parsedTopics,
          currentTopic: parsedTopics[0],
          activeStudents: 0,
        },
        topicRows: result.topics || [],
      });

      setTeacherSessions((prev) => [mapped, ...prev]);
      setActiveTeacherSessionId(mapped.id);
      setSessionsError('');

      addToast(
        `Session ${mapped.code} created and saved to Supabase.`,
        'success'
      );

      return { ok: true, session: mapped };
    },
    [authUser, loggedInEducator.name, addToast]
  );

  // Students join using the secure database lookup RPC.
  const joinSessionByCode = useCallback(
    async (rawCode) => {
      const normalized = String(rawCode || '').trim().toUpperCase();

      if (!normalized) {
        return {
          ok: false,
          error: 'Please enter a classroom session code.',
        };
      }

      if (normalized.length < 4) {
        return {
          ok: false,
          error: 'Session codes are at least 4 characters.',
        };
      }

      const result = await murmurDataService.fetchSessionByCode(normalized);

      if (!result.ok) {
        // Demo classrooms are explicitly kept available for demonstration.
        const demoSession = demoSessions.find(
          (s) => s.code?.toUpperCase() === normalized && s.isActive
        );

        if (demoSession) {
          setJoinedStudentSession(demoSession);
          return { ok: true, session: demoSession };
        }

        return {
          ok: false,
          error: result.error || 'No active classroom found for this code.',
        };
      }

      const row = result.session;

      const topicRecords = Array.isArray(row.topics) ? row.topics : [];

      const studentSession = {
        id: row.id,
        code: row.join_code,
        courseCode: row.course_name,
        title: row.lecture_title,
        subtitle: 'Live Classroom Session',
        lecturer: 'Lecturer',
        room: 'Lecture Room',
        activeStudents: 0,
        status: row.status,
        isActive: row.status === 'active',
        isDemo: false,
        startedAt: row.created_at
          ? new Date(row.created_at).toLocaleTimeString([], {
              hour: '2-digit',
              minute: '2-digit',
            })
          : '',
        topics: topicRecords.map((t) => t.topic_name),
        topicRecords,
        currentTopic: topicRecords[0]?.topic_name || 'General',
      };

      setJoinedStudentSession(studentSession);

      return { ok: true, session: studentSession };
    },
    [demoSessions]
  );

  const leaveStudentSession = useCallback(() => {
    setJoinedStudentSession(null);
  }, []);

  // Submit real student feedback through the secure Supabase RPC.
  const submitFeedback = useCallback(
    async ({ sessionId, type, comment = '', topic }) => {
      const targetSession =
        joinedStudentSession?.id === sessionId
          ? joinedStudentSession
          : [...teacherSessions, ...demoSessions].find(
              (s) => s.id === sessionId
            );

      if (!targetSession) {
        return { ok: false, error: 'Session not found.' };
      }

      if (!FEEDBACK_TYPES[type]) {
        return {
          ok: false,
          error: 'Please choose a feedback option.',
        };
      }

      // Demo feedback remains local and is clearly separated from real data.
      if (targetSession.isDemo) {
        const entry = {
          id: `resp-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          sessionId,
          type,
          topic: topic || targetSession.currentTopic,
          comment: comment.trim(),
          createdAt: new Date().toISOString(),
          resolved: false,
          isDemo: true,
        };

        const nextResponses = [entry, ...responses];

        setResponses(nextResponses);
        broadcastUpdate(demoSessions, nextResponses, settings);

        return { ok: true, entry };
      }

      const topicName = topic || targetSession.currentTopic;

      const topicRecord = targetSession.topicRecords?.find(
        (t) => t.topic_name === topicName
      );

      const result = await murmurDataService.submitAnonymousFeedback({
        joinCode: targetSession.code,
        topicId: topicRecord?.id || null,
        type,
        comment,
      });

      if (!result.ok) {
        addToast(
          result.error || 'Could not submit anonymous feedback.',
          'warning'
        );

        return {
          ok: false,
          error: result.error || 'Could not submit anonymous feedback.',
        };
      }

      const entry = {
        id: `submitted-${Date.now()}`,
        sessionId,
        type,
        topic: topicName,
        comment: comment.trim(),
        createdAt: new Date().toISOString(),
        resolved: false,
        isDemo: false,
      };

      return { ok: true, entry };
    },
    [
      joinedStudentSession,
      teacherSessions,
      demoSessions,
      responses,
      settings,
      broadcastUpdate,
      addToast,
    ]
  );

  const setSessionTopic = useCallback(
    (sessionId, nextTopic) => {
      if (authUser) {
        setTeacherSessions((prev) =>
          prev.map((s) =>
            s.id === sessionId
              ? { ...s, currentTopic: nextTopic }
              : s
          )
        );
      } else {
        const nextSessions = demoSessions.map((s) =>
          s.id === sessionId
            ? { ...s, currentTopic: nextTopic }
            : s
        );

        setDemoSessions(nextSessions);
        broadcastUpdate(nextSessions, responses, settings);
      }

      addToast(`Active lecture topic switched to "${nextTopic}".`, 'info');
    },
    [
      authUser,
      demoSessions,
      responses,
      settings,
      broadcastUpdate,
      addToast,
    ]
  );

  // Add topics to Supabase for real teacher sessions.
  const addTopicToSession = useCallback(
    async (sessionId, topicTitle) => {
      const cleaned = String(topicTitle || '').trim();

      if (!cleaned) return { ok: false, error: 'Enter a topic name.' };

      if (authUser?.id) {
        const target = teacherSessions.find((s) => s.id === sessionId);

        if (!target) {
          return { ok: false, error: 'Session not found.' };
        }

        if (target.topics.includes(cleaned)) {
          setSessionTopic(sessionId, cleaned);
          return { ok: true };
        }

        const result = await murmurDataService.createTeacherTopic({
          sessionId,
          topicName: cleaned,
          displayOrder: target.topics.length,
        });

        if (!result.ok) {
          addToast(result.error || 'Could not save topic.', 'warning');
          return { ok: false, error: result.error };
        }

        setTeacherSessions((prev) =>
          prev.map((s) =>
            s.id === sessionId
              ? {
                  ...s,
                  topics: [...s.topics, cleaned],
                  topicRecords: [...(s.topicRecords || []), result.topic],
                  currentTopic: cleaned,
                }
              : s
          )
        );

        addToast(`Topic "${cleaned}" saved to Supabase.`, 'success');
        return { ok: true, topic: result.topic };
      }

      const nextSessions = demoSessions.map((s) => {
        if (s.id !== sessionId) return s;

        if (s.topics.includes(cleaned)) {
          return { ...s, currentTopic: cleaned };
        }

        return {
          ...s,
          topics: [...s.topics, cleaned],
          currentTopic: cleaned,
        };
      });

      setDemoSessions(nextSessions);
      broadcastUpdate(nextSessions, responses, settings);

      addToast(`Added and activated topic "${cleaned}".`, 'success');

      return { ok: true };
    },
    [
      authUser,
      teacherSessions,
      demoSessions,
      responses,
      settings,
      broadcastUpdate,
      addToast,
      setSessionTopic,
    ]
  );

  const updateSessionStatus = useCallback(
    async (sessionId, nextStatus) => {
      if (!['active', 'paused', 'closed'].includes(nextStatus)) {
        return { ok: false, error: 'Unsupported session status.' };
      }

      if (authUser?.id) {
        const result = await murmurDataService.updateTeacherSessionStatus({
          sessionId,
          teacherId: authUser.id,
          status: nextStatus,
        });

        if (!result.ok) {
          addToast(
            result.error || 'Could not update session status.',
            'warning'
          );

          return { ok: false, error: result.error };
        }

        setTeacherSessions((prev) =>
          prev.map((s) =>
            s.id === sessionId
              ? {
                  ...s,
                  status: result.session.status,
                  isActive: result.session.status === 'active',
                }
              : s
          )
        );

        addToast(
          `Session status updated to ${result.session.status}.`,
          'info'
        );

        return { ok: true, session: result.session };
      }

      const nextSessions = demoSessions.map((s) =>
        s.id === sessionId
          ? {
              ...s,
              status: nextStatus,
              isActive: nextStatus === 'active',
            }
          : s
      );

      setDemoSessions(nextSessions);
      broadcastUpdate(nextSessions, responses, settings);

      addToast(`Session status updated to ${nextStatus}.`, 'info');

      return { ok: true };
    },
    [
      authUser,
      demoSessions,
      responses,
      settings,
      broadcastUpdate,
      addToast,
    ]
  );

  const toggleSessionStatus = useCallback(
    async (sessionId) => {
      const target = sessions.find((s) => s.id === sessionId);

      if (!target) {
        return { ok: false, error: 'Session not found.' };
      }

      const nextStatus = target.isActive ? 'paused' : 'active';

      return updateSessionStatus(sessionId, nextStatus);
    },
    [sessions, updateSessionStatus]
  );

  const toggleResolveFeedback = useCallback(
    (feedbackId) => {
      // Resolution is currently supported only for local demo feedback.
      const nextResponses = responses.map((r) =>
        r.id === feedbackId
          ? { ...r, resolved: !r.resolved }
          : r
      );

      setResponses(nextResponses);
      broadcastUpdate(demoSessions, nextResponses, settings);
    },
    [demoSessions, responses, settings, broadcastUpdate]
  );

  const updateSettings = useCallback(
    (patch) => {
      const next = { ...settings, ...patch };

      setSettings(next);
      broadcastUpdate(demoSessions, responses, next);

      addToast('Classroom preferences saved.', 'success');
    },
    [settings, demoSessions, responses, broadcastUpdate, addToast]
  );

  const resetDemoData = useCallback(() => {
    setDemoSessions(INITIAL_DEMO_SESSIONS);
    setResponses(INITIAL_DEMO_RESPONSES);
    setSettings(INITIAL_SETTINGS);

    if (!authUser) {
      setActiveTeacherSessionId(INITIAL_DEMO_SESSIONS[0].id);
    }

    setJoinedStudentSession(null);
    localStorage.removeItem(STORAGE_KEY);

    broadcastUpdate(
      INITIAL_DEMO_SESSIONS,
      INITIAL_DEMO_RESPONSES,
      INITIAL_SETTINGS
    );

    addToast('Demo data restored to initial lecture snapshot.', 'info');
  }, [authUser, broadcastUpdate, addToast]);

  // Metrics use real Supabase feedback for real teacher sessions.
  const getSessionMetrics = useCallback(
    (sessionId) => {
      const session = sessions.find((s) => s.id === sessionId);

      const isRealSession = Boolean(session && !session.isDemo);

      const sessionResponses = isRealSession
        ? teacherFeedback.filter((r) => r.sessionId === sessionId)
        : responses.filter((r) => r.sessionId === sessionId);

      const total = sessionResponses.length;

      const counts = {
        understand: 0,
        confused: 0,
        explain_again: 0,
        example: 0,
      };

      sessionResponses.forEach((r) => {
        if (counts[r.type] !== undefined) {
          counts[r.type] += 1;
        }
      });

      const understandingPct =
        total > 0
          ? Math.round((counts.understand / total) * 100)
          : 0;

      const confusionSignals = counts.confused + counts.explain_again;

      const confusionPct =
        total > 0
          ? Math.round((confusionSignals / total) * 100)
          : 0;

      const examplePct =
        total > 0
          ? Math.round((counts.example / total) * 100)
          : 0;

      const distributionData = [
        {
          name: 'I understand',
          key: 'understand',
          value: counts.understand,
          color: '#10B981',
        },
        {
          name: "I'm confused",
          key: 'confused',
          value: counts.confused,
          color: '#F59E0B',
        },
        {
          name: 'Explain again',
          key: 'explain_again',
          value: counts.explain_again,
          color: '#F43F5E',
        },
        {
          name: 'Give example',
          key: 'example',
          value: counts.example,
          color: '#38BDF8',
        },
      ];

      const topics = session?.topics || [];

      const topicBreakdownData = topics.map((topicName) => {
        const topicItems = sessionResponses.filter(
          (r) => r.topic === topicName
        );

        const tTotal = topicItems.length;

        const tUnderstand = topicItems.filter(
          (r) => r.type === 'understand'
        ).length;

        const tConfused = topicItems.filter(
          (r) =>
            r.type === 'confused' ||
            r.type === 'explain_again'
        ).length;

        const tExample = topicItems.filter(
          (r) => r.type === 'example'
        ).length;

        return {
          topic: topicName,
          shortTopic:
            topicName.length > 18
              ? `${topicName.slice(0, 16)}…`
              : topicName,
          understandingScore:
            tTotal > 0
              ? Math.round((tUnderstand / tTotal) * 100)
              : 0,
          understand: tUnderstand,
          needsHelp: tConfused + tExample,
          total: tTotal,
        };
      });

      const sorted = [...sessionResponses].sort(
        (a, b) =>
          new Date(a.createdAt).getTime() -
          new Date(b.createdAt).getTime()
      );

      const buckets = [];
      const chunkSize = Math.max(1, Math.ceil(sorted.length / 5));

      for (let i = 0; i < sorted.length; i += chunkSize) {
        const slice = sorted.slice(i, i + chunkSize);

        const sUnderstand = slice.filter(
          (r) => r.type === 'understand'
        ).length;

        const sFriction = slice.filter(
          (r) => r.type !== 'understand'
        ).length;

        const lastTime = new Date(
          slice[slice.length - 1].createdAt
        ).toLocaleTimeString([], {
          hour: '2-digit',
          minute: '2-digit',
        });

        buckets.push({
          window: lastTime,
          clarity: Math.round(
            (sUnderstand / slice.length) * 100
          ),
          understand: sUnderstand,
          signals: sFriction,
        });
      }

      return {
        totalResponses: total,
        counts,
        understandingPct,
        confusionPct,
        examplePct,
        activeStudents: session?.activeStudents || 0,
        distributionData,
        topicBreakdownData,
        timelineData: buckets,
        sessionResponses,
      };
    },
    [sessions, responses, teacherFeedback]
  );

  const signInTeacher = useCallback(
    async ({ email, password }) => {
      if (!supabase) {
        return {
          ok: false,
          error:
            'Supabase is not configured. Check VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.',
        };
      }

      const { data, error } = await supabase.auth.signInWithPassword({
        email: String(email || '').trim(),
        password: String(password || ''),
      });

      if (error) {
        return { ok: false, error: error.message };
      }

      setAuthSession(data.session || null);
      setAuthUser(data.user || data.session?.user || null);
      setPendingTeacherRedirect(false);
      setAuthModalOpen(false);
      setCurrentViewState('teacher');
      syncHashForView('teacher');

      addToast(
        `Signed in as ${data.user?.email || 'teacher'}.`,
        'success'
      );

      return { ok: true, user: data.user };
    },
    [addToast, syncHashForView]
  );

  const signUpTeacher = useCallback(
    async ({ email, password, fullName, department }) => {
      if (!supabase) {
        return {
          ok: false,
          error:
            'Supabase is not configured. Check VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.',
        };
      }

      const cleanEmail = String(email || '').trim();

      const { data, error } = await supabase.auth.signUp({
        email: cleanEmail,
        password: String(password || ''),
        options: {
          data: {
            full_name:
              String(fullName || '').trim() ||
              cleanEmail.split('@')[0],
            department:
              String(department || '').trim() || 'Faculty',
          },
        },
      });

      if (error) {
        return { ok: false, error: error.message };
      }

      if (data.session) {
        setAuthSession(data.session);
        setAuthUser(data.user || data.session.user);
        setPendingTeacherRedirect(false);
        setAuthModalOpen(false);
        setCurrentViewState('teacher');
        syncHashForView('teacher');

        addToast(
          'Teacher account created and signed in.',
          'success'
        );

        return {
          ok: true,
          needsEmailVerification: false,
          user: data.user,
        };
      }

      return {
        ok: true,
        needsEmailVerification: true,
        email: data.user?.email || cleanEmail,
      };
    },
    [addToast, syncHashForView]
  );

  const signOutTeacher = useCallback(async () => {
    if (supabase) {
      const { error } = await supabase.auth.signOut();

      if (error) {
        addToast(
          error.message || 'Could not sign out cleanly.',
          'warning'
        );
        return;
      }
    }

    setAuthSession(null);
    setAuthUser(null);
    setTeacherSessions([]);
    setTeacherFeedback([]);
    setPendingTeacherRedirect(false);
    setCurrentViewState('landing');
    syncHashForView('landing');

    addToast('Signed out successfully.', 'info');
  }, [addToast, syncHashForView]);

  const value = {
    sessions,
    sessionsLoading,
    sessionsError,
    refreshTeacherSessions,
    responses,
    settings,
    activeTeacherSessionId,
    setActiveTeacherSessionId,
    activeTeacherSession,
    joinedStudentSessionId: joinedStudentSession?.id || null,
    joinedStudentSession,
    currentView,
    setCurrentView,
    teacherTab,
    setTeacherTab,
    authModalOpen,
    setAuthModalOpen,
    authUser,
    authSession,
    authLoading,
    loggedInEducator,
    signInTeacher,
    signUpTeacher,
    signOutTeacher,
    signOutEducator: signOutTeacher,
    toasts,
    addToast,
    dismissToast,
    createSession,
    joinSessionByCode,
    leaveStudentSession,
    submitFeedback,
    setSessionTopic,
    addTopicToSession,
    updateSessionStatus,
    toggleSessionStatus,
    toggleResolveFeedback,
    updateSettings,
    resetDemoData,
    getSessionMetrics,
  };

  return (
    <MurmurContext.Provider value={value}>
      {children}
    </MurmurContext.Provider>
  );
}

export function useMurmur() {
  const ctx = useContext(MurmurContext);

  if (!ctx) {
    throw new Error('useMurmur must be used inside MurmurProvider');
  }

  return ctx;
}

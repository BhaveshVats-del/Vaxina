import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ArchiveView } from './components/ArchiveView';
import { FocusTimerView } from './components/FocusTimerView';
import { Header } from './components/Header';
import { PreferencesModal } from './components/PreferencesModal';
import { SessionCompleteView } from './components/SessionCompleteView';
import type { AppView, FocusMode, FocusSession, UserPreferences } from './types';
import { playCompletionChime, playStartTone } from './utils/chime';
import {
  computeStreaks,
  createSeedSessions,
  formatSerialNumber,
  loadPreferences,
  loadSessions,
  savePreferences,
  saveSessions,
} from './utils/storage';

export default function App() {
  const [preferences, setPreferences] = useState<UserPreferences>(() => loadPreferences());
  const [sessions, setSessions] = useState<FocusSession[]>(() => loadSessions());
  // Default to the Session Complete screen so the initial experience faithfully reproduces the Stitch design
  const [activeView, setActiveView] = useState<AppView>('complete');
  const [selectedSessionId, setSelectedSessionId] = useState<string | null>(null);
  const [prefsOpen, setPrefsOpen] = useState(false);

  // Live timer state
  const [durationMinutes, setDurationMinutes] = useState<number>(
    () => loadPreferences().defaultDuration,
  );
  const [mode, setMode] = useState<FocusMode>(() => loadPreferences().defaultMode);
  const [intention, setIntention] = useState('');
  const [secondsRemaining, setSecondsRemaining] = useState<number>(
    () => loadPreferences().defaultDuration * 60,
  );
  const [isRunning, setIsRunning] = useState(false);
  const endTimeRef = useRef<number | null>(null);

  // Sync Tailwind dark mode class with preference
  useEffect(() => {
    const root = document.documentElement;
    if (preferences.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    savePreferences(preferences);
  }, [preferences]);

  // Persist sessions whenever updated
  useEffect(() => {
    saveSessions(sessions);
  }, [sessions]);

  const streaks = useMemo(() => computeStreaks(sessions), [sessions]);

  const activeSession: FocusSession = useMemo(() => {
    if (selectedSessionId) {
      const found = sessions.find((s) => s.id === selectedSessionId);
      if (found) return found;
    }
    if (sessions.length > 0) return sessions[0];
    return {
      id: 'fallback-session',
      recipientName: preferences.recipientName,
      durationMinutes: preferences.defaultDuration,
      mode: preferences.defaultMode,
      completedAt: new Date(2026, 11, 20, 20, 40).toISOString(),
      serialNumber: 'No. VSP-2026-1220',
      letterIndex: 0,
      streakAtCompletion: 1,
    };
  }, [selectedSessionId, sessions, preferences]);

  const completeCurrentSession = useCallback(
    (earnedMinutes: number) => {
      setIsRunning(false);
      endTimeRef.current = null;

      const now = new Date();
      const iso = now.toISOString();
      const todayKey = iso.slice(0, 10);
      const countToday =
        sessions.filter((s) => s.completedAt.slice(0, 10) === todayKey).length + 1;

      const tentativeSession: FocusSession = {
        id: `session-${now.getTime()}`,
        recipientName: preferences.recipientName,
        durationMinutes: Math.max(1, Math.round(earnedMinutes)),
        mode,
        intention: intention.trim() || undefined,
        completedAt: iso,
        serialNumber: formatSerialNumber(iso, countToday),
        letterIndex: sessions.length,
        streakAtCompletion: 1,
      };

      const updatedSessions = [tentativeSession, ...sessions];
      const updatedStreaks = computeStreaks(updatedSessions);
      const finalSession: FocusSession = {
        ...tentativeSession,
        streakAtCompletion: Math.max(1, updatedStreaks.current),
      };

      setSessions([finalSession, ...sessions]);
      setSelectedSessionId(finalSession.id);
      setIntention('');
      setSecondsRemaining(durationMinutes * 60);
      setActiveView('complete');

      if (preferences.soundEnabled) {
        playCompletionChime();
      }
    },
    [durationMinutes, intention, mode, preferences, sessions],
  );

  // Accurate deadline-based countdown tick
  useEffect(() => {
    if (!isRunning) return;

    const tick = () => {
      if (endTimeRef.current === null) return;
      const remaining = Math.max(0, Math.ceil((endTimeRef.current - Date.now()) / 1000));
      setSecondsRemaining(remaining);
      if (remaining <= 0) {
        completeCurrentSession(durationMinutes);
      }
    };

    const interval = window.setInterval(tick, 250);
    return () => window.clearInterval(interval);
  }, [isRunning, durationMinutes, completeCurrentSession]);

  const handleToggleRun = useCallback(() => {
    setIsRunning((prev) => {
      if (prev) {
        if (endTimeRef.current !== null) {
          const remaining = Math.max(0, Math.ceil((endTimeRef.current - Date.now()) / 1000));
          setSecondsRemaining(remaining);
        }
        endTimeRef.current = null;
        return false;
      }
      if (secondsRemaining <= 0) {
        setSecondsRemaining(durationMinutes * 60);
        endTimeRef.current = Date.now() + durationMinutes * 60 * 1000;
      } else {
        endTimeRef.current = Date.now() + secondsRemaining * 1000;
      }
      if (preferences.soundEnabled) {
        playStartTone();
      }
      return true;
    });
  }, [durationMinutes, preferences.soundEnabled, secondsRemaining]);

  const handleReset = useCallback(() => {
    setIsRunning(false);
    endTimeRef.current = null;
    setSecondsRemaining(durationMinutes * 60);
  }, [durationMinutes]);

  const handleChangeDuration = useCallback((minutes: number) => {
    setIsRunning(false);
    endTimeRef.current = null;
    setDurationMinutes(minutes);
    setSecondsRemaining(minutes * 60);
  }, []);

  const handleFinishEarly = useCallback(() => {
    const elapsedSeconds = durationMinutes * 60 - secondsRemaining;
    // Award full target duration if completing from the start so users can preview cleanly,
    // or actual rounded minutes if they spent over 1 minute in session.
    const earnedMinutes =
      elapsedSeconds >= 60 ? Math.max(1, Math.round(elapsedSeconds / 60)) : durationMinutes;
    completeCurrentSession(earnedMinutes);
  }, [completeCurrentSession, durationMinutes, secondsRemaining]);

  const handleStartAnother = useCallback(() => {
    setIsRunning(false);
    endTimeRef.current = null;
    setSecondsRemaining(durationMinutes * 60);
    setActiveView('timer');
  }, [durationMinutes]);

  const handleSavePreferences = useCallback(
    (next: UserPreferences) => {
      const previousName = preferences.recipientName;
      setPreferences(next);
      if (next.defaultDuration !== durationMinutes && !isRunning) {
        setDurationMinutes(next.defaultDuration);
        setSecondsRemaining(next.defaultDuration * 60);
      }
      // Keep the displayed certificate's name synced if the user renamed themselves
      if (next.recipientName !== previousName) {
        setSessions((prev) =>
          prev.map((s) =>
            s.recipientName === previousName
              ? { ...s, recipientName: next.recipientName }
              : s,
          ),
        );
      }
    },
    [durationMinutes, isRunning, preferences.recipientName],
  );

  const handleToggleTheme = useCallback(() => {
    setPreferences((prev) => ({
      ...prev,
      theme: prev.theme === 'dark' ? 'light' : 'dark',
    }));
  }, []);

  const handleToggleSound = useCallback(() => {
    setPreferences((prev) => ({
      ...prev,
      soundEnabled: !prev.soundEnabled,
    }));
  }, []);

  const handleDeleteSession = useCallback(
    (id: string) => {
      setSessions((prev) => {
        const next = prev.filter((s) => s.id !== id);
        if (selectedSessionId === id) {
          setSelectedSessionId(next[0]?.id ?? null);
        }
        return next;
      });
    },
    [selectedSessionId],
  );

  const handleRestoreSampleData = useCallback(() => {
    const seeded = createSeedSessions(preferences.recipientName);
    setSessions(seeded);
    setSelectedSessionId(seeded[0].id);
  }, [preferences.recipientName]);

  return (
    <div className="min-h-dvh w-full bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface flex flex-col">
      <Header
        activeView={activeView}
        theme={preferences.theme}
        onNavigate={setActiveView}
        onToggleTheme={handleToggleTheme}
        onOpenPreferences={() => setPrefsOpen(true)}
      />

      <div className="flex-1 flex flex-col">
        {activeView === 'complete' && (
          <SessionCompleteView
            session={activeSession}
            theme={preferences.theme}
            onStartAnother={handleStartAnother}
            onOpenArchive={() => setActiveView('archive')}
            onEditName={() => setPrefsOpen(true)}
          />
        )}

        {activeView === 'timer' && (
          <FocusTimerView
            recipientName={preferences.recipientName}
            durationMinutes={durationMinutes}
            secondsRemaining={secondsRemaining}
            mode={mode}
            intention={intention}
            isRunning={isRunning}
            soundEnabled={preferences.soundEnabled}
            currentStreak={streaks.current}
            onChangeDuration={handleChangeDuration}
            onChangeMode={setMode}
            onChangeIntention={setIntention}
            onToggleRun={handleToggleRun}
            onReset={handleReset}
            onFinishEarly={handleFinishEarly}
            onToggleSound={handleToggleSound}
            onEditName={() => setPrefsOpen(true)}
          />
        )}

        {activeView === 'archive' && (
          <ArchiveView
            sessions={sessions}
            onSelectSession={(session) => {
              setSelectedSessionId(session.id);
              setActiveView('complete');
            }}
            onDeleteSession={handleDeleteSession}
            onStartNewSession={handleStartAnother}
          />
        )}
      </div>

      <PreferencesModal
        open={prefsOpen}
        preferences={preferences}
        onClose={() => setPrefsOpen(false)}
        onSave={handleSavePreferences}
        onRestoreSampleData={handleRestoreSampleData}
      />
    </div>
  );
}

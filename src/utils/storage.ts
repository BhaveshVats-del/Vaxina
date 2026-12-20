import type { FocusSession, UserPreferences } from '../types';

const SESSIONS_KEY = 'vesper_sessions_v1';
const PREFS_KEY = 'vesper_preferences_v1';

export const DEFAULT_PREFERENCES: UserPreferences = {
  recipientName: 'Elena Vance',
  defaultDuration: 45,
  defaultMode: 'Deep Focus',
  soundEnabled: true,
  theme: 'dark',
};

function isoDaysAgo(daysAgo: number, hour = 20, minute = 15): string {
  const base = new Date(2026, 11, 20, hour, minute, 0, 0);
  base.setDate(base.getDate() - daysAgo);
  return base.toISOString();
}

export function formatShortDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return 'Dec 20';
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  });
}

export function formatSerialNumber(iso: string, suffixCount?: number): string {
  const date = new Date(iso);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  if (suffixCount && suffixCount > 1) {
    return `No. VSP-${year}-${month}${day}-${String(suffixCount).padStart(2, '0')}`;
  }
  return `No. VSP-${year}-${month}${day}`;
}

export function createSeedSessions(recipientName = 'Elena Vance'): FocusSession[] {
  return [
    {
      id: 'seed-1220',
      recipientName,
      durationMinutes: 45,
      mode: 'Deep Focus',
      completedAt: isoDaysAgo(0, 20, 40),
      serialNumber: 'No. VSP-2026-1220',
      letterIndex: 0,
      streakAtCompletion: 7,
    },
    {
      id: 'seed-1219',
      recipientName,
      durationMinutes: 60,
      mode: 'Writing',
      intention: 'Draft closing chapter notes',
      completedAt: isoDaysAgo(1, 19, 15),
      serialNumber: 'No. VSP-2026-1219',
      letterIndex: 1,
      streakAtCompletion: 6,
    },
    {
      id: 'seed-1218',
      recipientName,
      durationMinutes: 30,
      mode: 'Reading',
      intention: 'Annotated essay reading',
      completedAt: isoDaysAgo(2, 21, 5),
      serialNumber: 'No. VSP-2026-1218',
      letterIndex: 2,
      streakAtCompletion: 5,
    },
    {
      id: 'seed-1217',
      recipientName,
      durationMinutes: 45,
      mode: 'Deep Focus',
      completedAt: isoDaysAgo(3, 18, 50),
      serialNumber: 'No. VSP-2026-1217',
      letterIndex: 3,
      streakAtCompletion: 4,
    },
    {
      id: 'seed-1216',
      recipientName,
      durationMinutes: 25,
      mode: 'Review',
      intention: 'Weekly concept synthesis',
      completedAt: isoDaysAgo(4, 20, 10),
      serialNumber: 'No. VSP-2026-1216',
      letterIndex: 0,
      streakAtCompletion: 3,
    },
    {
      id: 'seed-1215',
      recipientName,
      durationMinutes: 45,
      mode: 'Reading',
      completedAt: isoDaysAgo(5, 19, 30),
      serialNumber: 'No. VSP-2026-1215',
      letterIndex: 1,
      streakAtCompletion: 2,
    },
    {
      id: 'seed-1214',
      recipientName,
      durationMinutes: 25,
      mode: 'Deep Focus',
      completedAt: isoDaysAgo(6, 20, 0),
      serialNumber: 'No. VSP-2026-1214',
      letterIndex: 2,
      streakAtCompletion: 1,
    },
  ];
}

export function loadPreferences(): UserPreferences {
  try {
    const raw = window.localStorage.getItem(PREFS_KEY);
    if (!raw) return DEFAULT_PREFERENCES;
    const parsed = JSON.parse(raw) as Partial<UserPreferences>;
    return {
      recipientName:
        typeof parsed.recipientName === 'string' && parsed.recipientName.trim()
          ? parsed.recipientName
          : DEFAULT_PREFERENCES.recipientName,
      defaultDuration:
        typeof parsed.defaultDuration === 'number' && parsed.defaultDuration >= 5
          ? parsed.defaultDuration
          : DEFAULT_PREFERENCES.defaultDuration,
      defaultMode: parsed.defaultMode ?? DEFAULT_PREFERENCES.defaultMode,
      soundEnabled:
        typeof parsed.soundEnabled === 'boolean'
          ? parsed.soundEnabled
          : DEFAULT_PREFERENCES.soundEnabled,
      theme: parsed.theme === 'light' ? 'light' : 'dark',
    };
  } catch {
    return DEFAULT_PREFERENCES;
  }
}

export function savePreferences(prefs: UserPreferences): void {
  try {
    window.localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
  } catch {
    // Ignore storage quota errors
  }
}

export function loadSessions(): FocusSession[] {
  try {
    const raw = window.localStorage.getItem(SESSIONS_KEY);
    if (!raw) {
      const seed = createSeedSessions(DEFAULT_PREFERENCES.recipientName);
      saveSessions(seed);
      return seed;
    }
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return parsed as FocusSession[];
    }
    return createSeedSessions(DEFAULT_PREFERENCES.recipientName);
  } catch {
    return createSeedSessions(DEFAULT_PREFERENCES.recipientName);
  }
}

export function saveSessions(sessions: FocusSession[]): void {
  try {
    window.localStorage.setItem(SESSIONS_KEY, JSON.stringify(sessions));
  } catch {
    // Ignore storage quota errors
  }
}

function dayKey(iso: string): string {
  const d = new Date(iso);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function computeStreaks(sessions: FocusSession[]): {
  current: number;
  best: number;
} {
  if (sessions.length === 0) return { current: 0, best: 0 };

  const uniqueDays = Array.from(new Set(sessions.map((s) => dayKey(s.completedAt)))).sort();
  if (uniqueDays.length === 0) return { current: 0, best: 0 };

  let best = 1;
  let running = 1;
  const toUtcMs = (key: string) => {
    const [y, m, d] = key.split('-').map(Number);
    return Date.UTC(y, m - 1, d);
  };

  for (let i = 1; i < uniqueDays.length; i += 1) {
    const diffDays = Math.round(
      (toUtcMs(uniqueDays[i]) - toUtcMs(uniqueDays[i - 1])) / 86_400_000,
    );
    if (diffDays === 1) {
      running += 1;
      if (running > best) best = running;
    } else if (diffDays > 1) {
      running = 1;
    }
  }

  // Current streak counts backwards from the latest recorded day
  let current = 1;
  for (let i = uniqueDays.length - 1; i > 0; i -= 1) {
    const diffDays = Math.round(
      (toUtcMs(uniqueDays[i]) - toUtcMs(uniqueDays[i - 1])) / 86_400_000,
    );
    if (diffDays === 1) {
      current += 1;
    } else {
      break;
    }
  }

  return { current, best };
}

export type FocusMode = 'Deep Focus' | 'Reading' | 'Writing' | 'Review';

export type AppView = 'complete' | 'timer' | 'archive';

export type ThemeMode = 'dark' | 'light';

export interface FocusSession {
  id: string;
  recipientName: string;
  durationMinutes: number;
  mode: FocusMode;
  intention?: string;
  completedAt: string; // ISO date string
  serialNumber: string; // e.g., VSP-2026-1220
  letterIndex: number;
  streakAtCompletion: number;
}

export interface UserPreferences {
  recipientName: string;
  defaultDuration: number;
  defaultMode: FocusMode;
  soundEnabled: boolean;
  theme: ThemeMode;
}

export const FOCUS_MODES: FocusMode[] = ['Deep Focus', 'Reading', 'Writing', 'Review'];

export const DURATION_PRESETS = [15, 25, 45, 60, 90] as const;

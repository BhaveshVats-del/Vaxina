import { useEffect, useState } from 'react';
import { Moon, Sun, Volume2, X } from 'lucide-react';
import { DURATION_PRESETS, type ThemeMode, type UserPreferences } from '../types';
import { playCompletionChime } from '../utils/chime';

interface PreferencesModalProps {
  open: boolean;
  preferences: UserPreferences;
  onClose: () => void;
  onSave: (next: UserPreferences) => void;
  onRestoreSampleData: () => void;
}

export function PreferencesModal({
  open,
  preferences,
  onClose,
  onSave,
  onRestoreSampleData,
}: PreferencesModalProps) {
  const [name, setName] = useState(preferences.recipientName);
  const [duration, setDuration] = useState(preferences.defaultDuration);
  const [soundEnabled, setSoundEnabled] = useState(preferences.soundEnabled);
  const [theme, setTheme] = useState<ThemeMode>(preferences.theme);
  const [confirmRestore, setConfirmRestore] = useState(false);

  useEffect(() => {
    if (open) {
      setName(preferences.recipientName);
      setDuration(preferences.defaultDuration);
      setSoundEnabled(preferences.soundEnabled);
      setTheme(preferences.theme);
      setConfirmRestore(false);
    }
  }, [open, preferences]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      ...preferences,
      recipientName: name.trim() || 'Elena Vance',
      defaultDuration: duration,
      soundEnabled,
      theme,
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-6 bg-black/55 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="preferences-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-t-3xl sm:rounded-2xl bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-6 flex flex-col gap-5 animate-surface-enter"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <h2
            id="preferences-title"
            className="font-headline text-[22px] font-semibold text-light-on-surface dark:text-dark-on-surface"
          >
            Personalize Vesper
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close preferences"
            className="w-9 h-9 rounded-full inline-flex items-center justify-center text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-high cursor-pointer transition-colors"
          >
            <X className="w-[18px] h-[18px]" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-5">
          {/* Recipient Name */}
          <div className="flex flex-col gap-2">
            <label
              htmlFor="pref-recipient-name"
              className="text-[13px] font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant"
            >
              Name on certificate & letter
            </label>
            <input
              id="pref-recipient-name"
              type="text"
              maxLength={48}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Elena Vance"
              className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant text-[14px] text-light-on-surface dark:text-dark-on-surface focus:outline-none focus:border-light-secondary dark:focus:border-dark-secondary transition-colors"
            />
          </div>

          {/* Default Duration */}
          <div className="flex flex-col gap-2">
            <span className="text-[13px] font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Default session length
            </span>
            <div className="grid grid-cols-5 gap-1.5">
              {DURATION_PRESETS.map((preset) => {
                const active = duration === preset;
                return (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setDuration(preset)}
                    className={`min-h-[40px] rounded-xl text-[13px] font-medium tabular-nums border transition-colors cursor-pointer ${
                      active
                        ? 'bg-light-secondary-container/70 dark:bg-dark-secondary-container/70 border-light-secondary dark:border-dark-secondary text-light-on-secondary-container dark:text-dark-on-secondary-container'
                        : 'bg-light-surface dark:bg-dark-surface border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface-variant dark:text-dark-on-surface-variant'
                    }`}
                  >
                    {preset}m
                  </button>
                );
              })}
            </div>
          </div>

          {/* Theme */}
          <div className="flex flex-col gap-2">
            <span className="text-[13px] font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Appearance
            </span>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setTheme('dark')}
                className={`min-h-[44px] px-3 rounded-xl text-[13px] font-medium border inline-flex items-center justify-center gap-2 transition-colors cursor-pointer ${
                  theme === 'dark'
                    ? 'bg-light-secondary-container/70 dark:bg-dark-secondary-container/70 border-light-secondary dark:border-dark-secondary text-light-on-secondary-container dark:text-dark-on-secondary-container'
                    : 'bg-light-surface dark:bg-dark-surface border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface-variant dark:text-dark-on-surface-variant'
                }`}
              >
                <Moon className="w-4 h-4" aria-hidden="true" />
                <span>Midnight</span>
              </button>
              <button
                type="button"
                onClick={() => setTheme('light')}
                className={`min-h-[44px] px-3 rounded-xl text-[13px] font-medium border inline-flex items-center justify-center gap-2 transition-colors cursor-pointer ${
                  theme === 'light'
                    ? 'bg-light-secondary-container/70 dark:bg-dark-secondary-container/70 border-light-secondary dark:border-dark-secondary text-light-on-secondary-container dark:text-dark-on-secondary-container'
                    : 'bg-light-surface dark:bg-dark-surface border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface-variant dark:text-dark-on-surface-variant'
                }`}
              >
                <Sun className="w-4 h-4" aria-hidden="true" />
                <span>Daylight</span>
              </button>
            </div>
          </div>

          {/* Chime Setting */}
          <div className="flex items-center justify-between gap-3 py-1">
            <div className="flex flex-col">
              <span className="text-[14px] font-medium text-light-on-surface dark:text-dark-on-surface">
                Completion chime
              </span>
              <button
                type="button"
                onClick={() => playCompletionChime()}
                className="inline-flex items-center gap-1 text-[12px] text-light-secondary dark:text-dark-secondary hover:underline w-fit cursor-pointer"
              >
                <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Preview sound</span>
              </button>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={soundEnabled}
              onClick={() => setSoundEnabled((prev) => !prev)}
              className={`w-12 h-7 rounded-full p-0.5 transition-colors cursor-pointer ${
                soundEnabled
                  ? 'bg-light-secondary dark:bg-dark-secondary'
                  : 'bg-light-outline-variant dark:bg-dark-outline-variant'
              }`}
            >
              <span
                className={`block w-6 h-6 rounded-full bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest transition-transform ${
                  soundEnabled ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>

          {/* Save */}
          <button
            type="submit"
            className="w-full min-h-[48px] rounded-full bg-light-secondary dark:bg-dark-secondary text-light-on-secondary dark:text-dark-on-secondary text-[14px] font-semibold hover:opacity-90 active:scale-[0.98] transition-all cursor-pointer"
          >
            Save Preferences
          </button>

          {/* Restore sample archive */}
          <div className="pt-2 border-t border-light-outline-variant/60 dark:border-dark-outline-variant/60 flex items-center justify-between gap-3">
            <span className="text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Archive history
            </span>
            {confirmRestore ? (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onRestoreSampleData();
                    setConfirmRestore(false);
                    onClose();
                  }}
                  className="text-[12px] font-medium text-light-error dark:text-dark-error cursor-pointer"
                >
                  Confirm reset
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmRestore(false)}
                  className="text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmRestore(true)}
                className="text-[12px] font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-secondary dark:hover:text-dark-secondary cursor-pointer transition-colors"
              >
                Restore sample week
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}

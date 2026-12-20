import { useEffect } from 'react';
import {
  CheckCircle2,
  Minus,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  DURATION_PRESETS,
  FOCUS_MODES,
  type FocusMode,
} from '../types';

export interface TimerProps {
  recipientName: string;
  durationMinutes: number;
  secondsRemaining: number;
  mode: FocusMode;
  intention: string;
  isRunning: boolean;
  soundEnabled: boolean;
  currentStreak: number;
  onChangeDuration: (minutes: number) => void;
  onChangeMode: (mode: FocusMode) => void;
  onChangeIntention: (value: string) => void;
  onToggleRun: () => void;
  onReset: () => void;
  onFinishEarly: () => void;
  onToggleSound: () => void;
  onEditName: () => void;
}

const RING_SIZE = 280;
const RING_STROKE = 6;
const RING_RADIUS = (RING_SIZE - RING_STROKE * 2) / 2;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

function formatClock(totalSeconds: number): string {
  const clamped = Math.max(0, totalSeconds);
  const mins = Math.floor(clamped / 60);
  const secs = clamped % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function FocusTimerView({
  recipientName,
  durationMinutes,
  secondsRemaining,
  mode,
  intention,
  isRunning,
  soundEnabled,
  currentStreak,
  onChangeDuration,
  onChangeMode,
  onChangeIntention,
  onToggleRun,
  onReset,
  onFinishEarly,
  onToggleSound,
  onEditName,
}: TimerProps) {
  const totalSeconds = durationMinutes * 60;
  const elapsedSeconds = Math.max(0, totalSeconds - secondsRemaining);
  const progress = totalSeconds > 0 ? Math.min(1, elapsedSeconds / totalSeconds) : 0;
  const strokeDashoffset = RING_CIRCUMFERENCE * (1 - progress);
  const hasStarted = elapsedSeconds > 0 && secondsRemaining < totalSeconds;

  // Spacebar toggles play/pause when not typing in an input
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.code !== 'Space') return;
      const target = event.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }
      event.preventDefault();
      onToggleRun();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onToggleRun]);

  // Keep subtle page title synced while timer is running
  useEffect(() => {
    if (isRunning) {
      document.title = `${formatClock(secondsRemaining)} · ${mode} — Vesper`;
    } else {
      document.title = 'Vesper — Deep Focus Study Timer';
    }
    return () => {
      document.title = 'Vesper — Deep Focus Study Timer';
    };
  }, [isRunning, secondsRemaining, mode]);

  const statusLabel = isRunning
    ? 'In session'
    : hasStarted
      ? 'Paused'
      : 'Ready to begin';

  return (
    <div className="w-full max-w-md lg:max-w-5xl mx-auto px-6 pt-4 pb-24 md:pb-12 flex flex-col gap-7 animate-surface-enter">
      {/* Intro line */}
      <section className="flex flex-col items-center text-center gap-1.5 pt-1">
        <h1 className="font-headline text-[28px] lg:text-[34px] leading-[1.2] tracking-[-0.25px] font-semibold text-light-on-surface dark:text-dark-on-surface">
          {mode}
        </h1>
        <p className="font-body text-[14px] text-light-on-surface-variant dark:text-dark-on-surface-variant flex items-center gap-2 tabular-nums">
          <button
            type="button"
            onClick={onEditName}
            className="hover:text-light-secondary dark:hover:text-dark-secondary transition-colors cursor-pointer"
          >
            {recipientName}
          </button>
          <span aria-hidden="true">·</span>
          <span>
            {currentStreak} {currentStreak === 1 ? 'day' : 'days'} streak
          </span>
        </p>
      </section>

      <main className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Timer Dial Panel */}
        <section className="lg:col-span-7 p-6 lg:p-10 rounded-2xl bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant flex flex-col items-center justify-between gap-7">
          {/* Dial Header Actions */}
          <div className="w-full flex items-center justify-between text-[13px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
            <span className="font-medium">{statusLabel}</span>
            <button
              type="button"
              onClick={onToggleSound}
              aria-label={soundEnabled ? 'Mute completion chime' : 'Enable completion chime'}
              className="inline-flex items-center gap-1.5 py-1.5 px-2.5 -mr-2 rounded-full hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-high transition-colors cursor-pointer"
            >
              {soundEnabled ? (
                <>
                  <Volume2 className="w-4 h-4 text-light-secondary dark:text-dark-secondary" aria-hidden="true" />
                  <span>Chime on</span>
                </>
              ) : (
                <>
                  <VolumeX className="w-4 h-4" aria-hidden="true" />
                  <span>Muted</span>
                </>
              )}
            </button>
          </div>

          {/* Circular Progress Ring */}
          <div className="relative flex items-center justify-center w-[280px] h-[280px]">
            <svg
              width={RING_SIZE}
              height={RING_SIZE}
              viewBox={`0 0 ${RING_SIZE} ${RING_SIZE}`}
              className="-rotate-90"
              aria-hidden="true"
            >
              {/* Track */}
              <circle
                cx={RING_SIZE / 2}
                cy={RING_SIZE / 2}
                r={RING_RADIUS}
                fill="none"
                stroke="currentColor"
                strokeWidth={RING_STROKE}
                className="text-light-outline-variant/40 dark:text-dark-outline-variant/40"
              />
              {/* Progress arc */}
              <circle
                cx={RING_SIZE / 2}
                cy={RING_SIZE / 2}
                r={RING_RADIUS}
                fill="none"
                stroke="currentColor"
                strokeWidth={RING_STROKE}
                strokeLinecap="round"
                strokeDasharray={RING_CIRCUMFERENCE}
                strokeDashoffset={strokeDashoffset}
                className="text-light-secondary dark:text-dark-secondary transition-[stroke-dashoffset] duration-350 ease-[cubic-bezier(0.4,0,0.2,1)]"
              />
            </svg>

            <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
              <span
                role="timer"
                aria-live="off"
                className="font-mono text-[48px] leading-none font-medium tracking-[-0.02em] text-light-on-surface dark:text-dark-on-surface tabular-nums"
              >
                {formatClock(secondsRemaining)}
              </span>
              <span className="mt-3 font-body text-[13px] text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                {durationMinutes} min target
              </span>
            </div>
          </div>

          {/* Primary Controls */}
          <div className="w-full max-w-sm flex flex-col gap-3">
            <button
              type="button"
              onClick={onToggleRun}
              className="w-full inline-flex items-center justify-center gap-2.5 px-6 py-4 rounded-full bg-light-secondary dark:bg-dark-secondary text-light-on-secondary dark:text-dark-on-secondary hover:opacity-90 active:scale-[0.98] transition-all duration-150 cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-secondary dark:focus-visible:outline-dark-secondary"
            >
              {isRunning ? (
                <>
                  <Pause className="w-[18px] h-[18px] fill-current" aria-hidden="true" />
                  <span className="font-label text-[14px] font-semibold">
                    Pause Session
                  </span>
                </>
              ) : (
                <>
                  <Play className="w-[18px] h-[18px] fill-current" aria-hidden="true" />
                  <span className="font-label text-[14px] font-semibold">
                    {hasStarted ? 'Resume Session' : 'Start Focus'}
                  </span>
                </>
              )}
            </button>

            <div className="flex items-center justify-center gap-4 pt-1">
              <button
                type="button"
                onClick={onReset}
                disabled={!hasStarted && !isRunning}
                className="inline-flex items-center gap-1.5 py-2 px-3 rounded-full text-[13px] font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Reset</span>
              </button>

              <span
                aria-hidden="true"
                className="text-light-outline-variant dark:text-dark-outline-variant"
              >
                ·
              </span>

              <button
                type="button"
                onClick={onFinishEarly}
                className="inline-flex items-center gap-1.5 py-2 px-3 rounded-full text-[13px] font-medium text-light-secondary dark:text-dark-secondary hover:opacity-80 cursor-pointer transition-opacity"
              >
                <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                <span>Complete Session</span>
              </button>
            </div>
          </div>
        </section>

        {/* Session Setup Panel */}
        <section className="lg:col-span-5 p-6 lg:p-7 rounded-2xl bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant flex flex-col justify-between gap-6">
          <div className="flex flex-col gap-6">
            {/* Focus Mode Selector */}
            <div className="flex flex-col gap-2.5">
              <label className="font-label text-[13px] font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Study mode
              </label>
              <div className="grid grid-cols-2 gap-2">
                {FOCUS_MODES.map((item) => {
                  const active = mode === item;
                  return (
                    <button
                      key={item}
                      type="button"
                      onClick={() => onChangeMode(item)}
                      className={`min-h-[44px] px-3.5 py-2.5 rounded-xl text-[13px] font-medium border transition-colors duration-150 cursor-pointer whitespace-nowrap ${
                        active
                          ? 'bg-light-secondary-container/70 dark:bg-dark-secondary-container/70 border-light-secondary dark:border-dark-secondary text-light-on-secondary-container dark:text-dark-on-secondary-container'
                          : 'bg-light-surface-container-low dark:bg-dark-surface-container-low border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface'
                      }`}
                    >
                      {item}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Duration Presets & Stepper */}
            <div className="flex flex-col gap-2.5">
              <div className="flex items-center justify-between">
                <label className="font-label text-[13px] font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Duration
                </label>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    disabled={isRunning || hasStarted || durationMinutes <= 5}
                    onClick={() => onChangeDuration(Math.max(5, durationMinutes - 5))}
                    aria-label="Decrease duration by 5 minutes"
                    className="w-8 h-8 rounded-full inline-flex items-center justify-center border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface hover:border-light-secondary dark:hover:border-dark-secondary disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed transition-colors"
                  >
                    <Minus className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                  <span className="font-mono text-[13px] w-14 text-center text-light-on-surface dark:text-dark-on-surface tabular-nums">
                    {durationMinutes} min
                  </span>
                  <button
                    type="button"
                    disabled={isRunning || hasStarted || durationMinutes >= 120}
                    onClick={() => onChangeDuration(Math.min(120, durationMinutes + 5))}
                    aria-label="Increase duration by 5 minutes"
                    className="w-8 h-8 rounded-full inline-flex items-center justify-center border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface hover:border-light-secondary dark:hover:border-dark-secondary disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed transition-colors"
                  >
                    <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-5 gap-1.5">
                {DURATION_PRESETS.map((preset) => {
                  const active = durationMinutes === preset;
                  return (
                    <button
                      key={preset}
                      type="button"
                      disabled={isRunning || hasStarted}
                      onClick={() => onChangeDuration(preset)}
                      className={`min-h-[40px] rounded-xl text-[13px] font-medium tabular-nums border transition-colors cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed ${
                        active
                          ? 'bg-light-secondary-container/70 dark:bg-dark-secondary-container/70 border-light-secondary dark:border-dark-secondary text-light-on-secondary-container dark:text-dark-on-secondary-container'
                          : 'bg-light-surface-container-low dark:bg-dark-surface-container-low border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface'
                      }`}
                    >
                      {preset}m
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Optional Session Intention */}
            <div className="flex flex-col gap-2">
              <label
                htmlFor="vesper-intention"
                className="font-label text-[13px] font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant"
              >
                Intention <span className="opacity-70 font-normal">(optional)</span>
              </label>
              <input
                id="vesper-intention"
                type="text"
                maxLength={80}
                value={intention}
                onChange={(e) => onChangeIntention(e.target.value)}
                placeholder="e.g., Finish chapter three notes"
                className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-[14px] text-light-on-surface dark:text-dark-on-surface placeholder:text-light-on-surface-variant/60 dark:placeholder:text-dark-on-surface-variant/60 focus:outline-none focus:border-light-secondary dark:focus:border-dark-secondary transition-colors"
              />
            </div>
          </div>

          <p className="text-[12px] leading-[18px] text-light-on-surface-variant dark:text-dark-on-surface-variant pt-4 border-t border-light-outline-variant/60 dark:border-dark-outline-variant/60">
            Press Space to start or pause. Completing a session issues your Certificate of Sustained Focus and an appreciation letter.
          </p>
        </section>
      </main>
    </div>
  );
}

import { useMemo, useState } from 'react';
import { Award, ChevronRight, Trash2 } from 'lucide-react';
import { FOCUS_MODES, type FocusMode, type FocusSession } from '../types';
import { computeStreaks, formatShortDate } from '../utils/storage';

interface ArchiveViewProps {
  sessions: FocusSession[];
  onSelectSession: (session: FocusSession) => void;
  onDeleteSession: (id: string) => void;
  onStartNewSession: () => void;
}

type FilterOption = 'All' | FocusMode;

export function ArchiveView({
  sessions,
  onSelectSession,
  onDeleteSession,
  onStartNewSession,
}: ArchiveViewProps) {
  const [filter, setFilter] = useState<FilterOption>('All');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const stats = useMemo(() => {
    const totalMinutes = sessions.reduce((acc, s) => acc + s.durationMinutes, 0);
    const hours = (totalMinutes / 60).toFixed(totalMinutes % 60 === 0 ? 0 : 1);
    const streaks = computeStreaks(sessions);
    return {
      totalSessions: sessions.length,
      totalHours: hours,
      currentStreak: streaks.current,
      bestStreak: streaks.best,
    };
  }, [sessions]);

  const filteredSessions = useMemo(() => {
    if (filter === 'All') return sessions;
    return sessions.filter((s) => s.mode === filter);
  }, [sessions, filter]);

  const filterOptions: FilterOption[] = ['All', ...FOCUS_MODES];

  return (
    <div className="w-full max-w-md lg:max-w-5xl mx-auto px-6 pt-4 pb-24 md:pb-12 flex flex-col gap-7 animate-surface-enter">
      {/* Header */}
      <section className="flex flex-col items-center lg:items-start text-center lg:text-left gap-1.5 pt-1">
        <h1 className="font-headline text-[28px] lg:text-[34px] leading-[1.2] tracking-[-0.25px] font-semibold text-light-on-surface dark:text-dark-on-surface">
          Focus Archive
        </h1>
        <p className="font-body text-[14px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
          Every completed interval and certificate kept in one quiet ledger.
        </p>
      </section>

      {/* Summary Metrics Strip */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4 p-5 lg:p-6 rounded-2xl bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant">
        <div className="flex flex-col gap-1">
          <span className="text-[12px] font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Focused hours
          </span>
          <span className="font-headline text-[26px] lg:text-[30px] leading-tight font-semibold text-light-secondary dark:text-dark-secondary tabular-nums">
            {stats.totalHours}h
          </span>
        </div>

        <div className="flex flex-col gap-1">
          <span className="text-[12px] font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Certificates
          </span>
          <span className="font-headline text-[26px] lg:text-[30px] leading-tight font-semibold text-light-on-surface dark:text-dark-on-surface tabular-nums">
            {stats.totalSessions}
          </span>
        </div>

        <div className="flex flex-col gap-1">
          <span className="text-[12px] font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Current streak
          </span>
          <span className="font-headline text-[26px] lg:text-[30px] leading-tight font-semibold text-light-secondary dark:text-dark-secondary tabular-nums">
            {stats.currentStreak} {stats.currentStreak === 1 ? 'day' : 'days'}
          </span>
        </div>

        <div className="flex flex-col gap-1">
          <span className="text-[12px] font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Best streak
          </span>
          <span className="font-headline text-[26px] lg:text-[30px] leading-tight font-semibold text-light-on-surface dark:text-dark-on-surface tabular-nums">
            {stats.bestStreak} {stats.bestStreak === 1 ? 'day' : 'days'}
          </span>
        </div>
      </section>

      {/* Filter Bar */}
      <div
        role="tablist"
        aria-label="Filter sessions by study mode"
        className="flex items-center gap-1.5 overflow-x-auto pb-1 -mx-1 px-1"
      >
        {filterOptions.map((option) => {
          const active = filter === option;
          return (
            <button
              key={option}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setFilter(option)}
              className={`min-h-[38px] px-3.5 py-1.5 rounded-full text-[13px] font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                active
                  ? 'bg-light-secondary-container/80 dark:bg-dark-secondary-container text-light-on-secondary-container dark:text-dark-on-secondary-container'
                  : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-high hover:text-light-on-surface dark:hover:text-dark-on-surface'
              }`}
            >
              {option}
            </button>
          );
        })}
      </div>

      {/* Session List */}
      <section className="rounded-2xl bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant overflow-hidden">
        {filteredSessions.length === 0 ? (
          <div className="p-10 text-center flex flex-col items-center gap-4">
            <Award className="w-8 h-8 text-light-secondary dark:text-dark-secondary opacity-70" aria-hidden="true" />
            <div className="flex flex-col gap-1">
              <p className="font-headline text-[20px] font-semibold text-light-on-surface dark:text-dark-on-surface">
                {sessions.length === 0 ? 'No sessions recorded yet' : `No ${filter} sessions`}
              </p>
              <p className="text-[14px] text-light-on-surface-variant dark:text-dark-on-surface-variant max-w-sm">
                Complete a study interval to earn your next Certificate of Sustained Focus.
              </p>
            </div>
            <button
              type="button"
              onClick={onStartNewSession}
              className="mt-1 px-6 py-3 rounded-full bg-light-secondary dark:bg-dark-secondary text-light-on-secondary dark:text-dark-on-secondary text-[14px] font-semibold hover:opacity-90 transition-opacity cursor-pointer"
            >
              Begin a Session
            </button>
          </div>
        ) : (
          <ul className="divide-y divide-light-outline-variant/60 dark:divide-dark-outline-variant/60">
            {filteredSessions.map((session) => {
              const isConfirming = confirmDeleteId === session.id;
              return (
                <li
                  key={session.id}
                  className="flex items-center justify-between gap-3 px-5 py-4 hover:bg-light-surface-container-high/50 dark:hover:bg-dark-surface-container-high/40 transition-colors"
                >
                  <button
                    type="button"
                    onClick={() => onSelectSession(session)}
                    className="flex-1 min-w-0 flex items-center gap-3.5 text-left cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-secondary dark:focus-visible:outline-dark-secondary rounded-lg"
                  >
                    <span className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-light-surface-container-high dark:bg-dark-surface-container-high text-light-secondary dark:text-dark-secondary border border-light-outline-variant/70 dark:border-dark-outline-variant/70 shrink-0">
                      <Award className="w-4 h-4" aria-hidden="true" />
                    </span>

                    <div className="min-w-0 flex-1 flex flex-col gap-0.5">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="font-title text-[15px] font-medium text-light-on-surface dark:text-dark-on-surface truncate">
                          {session.intention?.trim() || session.mode}
                        </span>
                      </div>
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                        <span>{session.mode}</span>
                        <span aria-hidden="true">·</span>
                        <span className="text-light-secondary dark:text-dark-secondary font-medium">
                          {session.durationMinutes} min
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{formatShortDate(session.completedAt)}</span>
                        <span className="hidden sm:inline" aria-hidden="true">
                          ·
                        </span>
                        <span className="hidden sm:inline font-mono text-[12px]">
                          {session.serialNumber}
                        </span>
                      </div>
                    </div>
                  </button>

                  <div className="flex items-center gap-1 shrink-0">
                    {isConfirming ? (
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            onDeleteSession(session.id);
                            setConfirmDeleteId(null);
                          }}
                          className="px-2.5 py-1.5 rounded-lg text-[12px] font-medium bg-light-error-container dark:bg-dark-error-container text-light-on-error-container dark:text-dark-on-error-container cursor-pointer"
                        >
                          Remove
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="px-2 py-1.5 rounded-lg text-[12px] font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface cursor-pointer"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(session.id)}
                          aria-label={`Remove session ${session.serialNumber}`}
                          className="w-9 h-9 rounded-full inline-flex items-center justify-center text-light-on-surface-variant/70 dark:text-dark-on-surface-variant/70 hover:text-light-error dark:hover:text-dark-error hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-high transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onSelectSession(session)}
                          aria-label={`Open certificate ${session.serialNumber}`}
                          className="w-9 h-9 rounded-full inline-flex items-center justify-center text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-secondary dark:hover:text-dark-secondary transition-colors cursor-pointer"
                        >
                          <ChevronRight className="w-4 h-4" aria-hidden="true" />
                        </button>
                      </>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}

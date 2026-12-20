import { useState } from 'react';
import {
  Award,
  BadgeCheck,
  BookOpen,
  Check,
  Download,
  RotateCcw,
} from 'lucide-react';
import {
  getAppreciationLetter,
  getCertificateCitation,
  getFirstName,
} from '../data/letters';
import type { FocusSession, ThemeMode } from '../types';
import { downloadCertificatePng } from '../utils/certificateCanvas';
import { formatShortDate } from '../utils/storage';

interface SessionCompleteViewProps {
  session: FocusSession;
  theme: ThemeMode;
  onStartAnother: () => void;
  onOpenArchive: () => void;
  onEditName: () => void;
}

export function SessionCompleteView({
  session,
  theme,
  onStartAnother,
  onOpenArchive,
  onEditName,
}: SessionCompleteViewProps) {
  const [downloadState, setDownloadState] = useState<'idle' | 'saving' | 'saved'>('idle');

  const letter = getAppreciationLetter(
    session.mode,
    session.durationMinutes,
    session.letterIndex,
  );
  const firstName = getFirstName(session.recipientName);
  const citation = getCertificateCitation(session.mode, session.intention);
  const formattedDate = formatShortDate(session.completedAt);
  const streakLabel = `${session.streakAtCompletion} ${
    session.streakAtCompletion === 1 ? 'day' : 'days'
  }`;

  const handleDownload = async () => {
    setDownloadState('saving');
    try {
      await downloadCertificatePng(session, theme);
      setDownloadState('saved');
      window.setTimeout(() => setDownloadState('idle'), 2200);
    } catch {
      setDownloadState('idle');
    }
  };

  return (
    <div className="w-full max-w-md lg:max-w-5xl mx-auto px-6 pt-4 pb-24 md:pb-12 flex flex-col gap-6 lg:gap-8 animate-surface-enter">
      {/* Celebratory Header */}
      <section className="flex flex-col items-center text-center gap-2 pt-1">
        <div className="inline-flex items-center justify-center w-14 h-14 rounded-full bg-light-secondary-container dark:bg-dark-secondary-container text-light-on-secondary-container dark:text-dark-on-secondary-container border border-light-secondary dark:border-dark-secondary">
          <Award className="w-7 h-7" aria-hidden="true" strokeWidth={1.9} />
        </div>
        <h1 className="font-headline text-[28px] lg:text-[34px] leading-[1.2] tracking-[-0.25px] font-semibold text-light-on-surface dark:text-dark-on-surface mt-1">
          Session Complete
        </h1>
        <p className="font-body text-[14px] lg:text-[15px] leading-[22px] text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
          {session.durationMinutes} minutes of uninterrupted{' '}
          {session.mode.toLowerCase()}
        </p>
      </section>

      {/* Main Content: faithful single-column on mobile, balanced spread on desktop */}
      <main className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Personalized Achievement Certificate */}
        <article className="lg:col-span-7 w-full p-6 rounded-2xl bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-secondary dark:border-dark-secondary flex flex-col justify-center text-center">
          <div className="p-5 lg:p-7 rounded-xl border border-light-outline-variant dark:border-dark-outline-variant flex flex-col items-center gap-5 h-full justify-between">
            <header className="flex flex-col items-center gap-1.5">
              <span className="font-label text-[12px] leading-4 tracking-[0.12em] font-medium text-light-secondary dark:text-dark-secondary uppercase">
                Certificate of Sustained Focus
              </span>
              <p className="font-body text-[14px] leading-[22px] text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1">
                Proudly presented to
              </p>
              <button
                type="button"
                onClick={onEditName}
                title="Edit recipient name"
                className="font-headline text-[28px] lg:text-[36px] leading-[1.2] tracking-[-0.25px] font-semibold text-light-on-surface dark:text-dark-on-surface hover:text-light-secondary dark:hover:text-dark-secondary transition-colors duration-150 cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-light-secondary dark:focus-visible:outline-dark-secondary rounded-md px-2"
              >
                {session.recipientName}
              </button>
            </header>

            <p className="font-body text-[14px] lg:text-[15px] leading-[23px] text-light-on-surface-variant dark:text-dark-on-surface-variant max-w-[44ch] text-pretty">
              {citation}
            </p>

            {/* Certificate Metrics */}
            <div className="w-full grid grid-cols-3 gap-2 pt-4 border-t border-light-outline-variant dark:border-dark-outline-variant">
              <div className="flex flex-col items-center gap-1">
                <span className="font-label text-[12px] leading-4 font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Duration
                </span>
                <span className="font-title text-[15px] lg:text-[16px] leading-5 font-medium text-light-secondary dark:text-dark-secondary tabular-nums">
                  {session.durationMinutes} min
                </span>
              </div>
              <div className="flex flex-col items-center gap-1">
                <span className="font-label text-[12px] leading-4 font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Streak
                </span>
                <span className="font-title text-[15px] lg:text-[16px] leading-5 font-medium text-light-secondary dark:text-dark-secondary tabular-nums">
                  {streakLabel}
                </span>
              </div>
              <div className="flex flex-col items-center gap-1">
                <span className="font-label text-[12px] leading-4 font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Date
                </span>
                <span className="font-title text-[15px] lg:text-[16px] leading-5 font-medium text-light-on-surface dark:text-dark-on-surface tabular-nums">
                  {formattedDate}
                </span>
              </div>
            </div>

            <footer className="w-full flex items-center justify-between gap-3 pt-3 border-t border-light-outline-variant dark:border-dark-outline-variant">
              <span className="font-mono text-[13px] leading-[18px] tracking-[0.02em] text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums truncate">
                {session.serialNumber}
              </span>
              <span className="inline-flex items-center gap-1.5 text-light-secondary dark:text-dark-secondary shrink-0">
                <BadgeCheck className="w-4 h-4" aria-hidden="true" />
                <span className="font-label text-[12px] leading-4 font-medium">
                  Verified
                </span>
              </span>
            </footer>
          </div>
        </article>

        {/* Appreciation Letter Layout */}
        <article className="lg:col-span-5 w-full p-6 lg:p-7 rounded-2xl bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant flex flex-col justify-between gap-5">
          <div className="flex flex-col gap-5">
            <header className="flex items-center justify-between gap-3 pb-3.5 border-b border-light-outline-variant dark:border-dark-outline-variant">
              <h2 className="font-headline text-[22px] lg:text-[24px] leading-7 font-semibold text-light-on-surface dark:text-dark-on-surface">
                Dear {firstName},
              </h2>
              <BookOpen
                className="w-[18px] h-[18px] text-light-secondary dark:text-dark-secondary shrink-0"
                aria-hidden="true"
              />
            </header>

            <div className="flex flex-col gap-4 max-w-prose">
              {letter.paragraphs.map((paragraph, idx) => (
                <p
                  key={idx}
                  className="font-body text-[14px] lg:text-[15px] leading-[23px] text-light-on-surface-variant dark:text-dark-on-surface-variant text-pretty"
                >
                  {paragraph}
                </p>
              ))}
            </div>
          </div>

          <footer className="flex flex-col gap-1 pt-2">
            <span className="font-body text-[14px] leading-[22px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
              {letter.closing}
            </span>
            <span className="font-headline text-[16px] leading-6 font-semibold text-light-secondary dark:text-dark-secondary">
              {letter.signature}
            </span>
          </footer>
        </article>
      </main>

      {/* Primary Action Footer */}
      <footer className="w-full lg:max-w-md lg:mx-auto flex flex-col items-center gap-3 pt-1">
        <button
          type="button"
          onClick={onStartAnother}
          className="w-full inline-flex items-center justify-center gap-2.5 px-6 py-4 rounded-full bg-light-secondary dark:bg-dark-secondary text-light-on-secondary dark:text-dark-on-secondary hover:opacity-90 active:scale-[0.98] transition-all duration-150 cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-secondary dark:focus-visible:outline-dark-secondary whitespace-nowrap"
        >
          <RotateCcw className="w-[18px] h-[18px]" aria-hidden="true" />
          <span className="font-label text-[14px] leading-5 font-semibold tracking-[0.02em]">
            Begin Another Session
          </span>
        </button>

        <div className="flex items-center justify-center gap-5 pt-1">
          <button
            type="button"
            onClick={handleDownload}
            disabled={downloadState === 'saving'}
            className="inline-flex items-center gap-1.5 py-2 text-[13px] font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-secondary dark:hover:text-dark-secondary transition-colors cursor-pointer disabled:opacity-60 whitespace-nowrap"
          >
            {downloadState === 'saved' ? (
              <>
                <Check className="w-4 h-4 text-light-secondary dark:text-dark-secondary" aria-hidden="true" />
                <span className="text-light-secondary dark:text-dark-secondary">Saved PNG</span>
              </>
            ) : (
              <>
                <Download className="w-4 h-4" aria-hidden="true" />
                <span>{downloadState === 'saving' ? 'Saving...' : 'Save Certificate'}</span>
              </>
            )}
          </button>

          <span
            aria-hidden="true"
            className="text-light-outline-variant dark:text-dark-outline-variant select-none"
          >
            ·
          </span>

          <button
            type="button"
            onClick={onOpenArchive}
            className="py-2 text-[13px] font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-secondary dark:hover:text-dark-secondary transition-colors cursor-pointer whitespace-nowrap"
          >
            Browse Archive
          </button>
        </div>
      </footer>
    </div>
  );
}

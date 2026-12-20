import { BookMarked, Moon, SlidersHorizontal, Sun, Timer } from 'lucide-react';
import type { AppView, ThemeMode } from '../types';

interface HeaderProps {
  activeView: AppView;
  theme: ThemeMode;
  onNavigate: (view: AppView) => void;
  onToggleTheme: () => void;
  onOpenPreferences: () => void;
}

const NAV_ITEMS: { id: AppView; label: string }[] = [
  { id: 'complete', label: 'Certificate' },
  { id: 'timer', label: 'Timer' },
  { id: 'archive', label: 'Archive' },
];

export function Header({
  activeView,
  theme,
  onNavigate,
  onToggleTheme,
  onOpenPreferences,
}: HeaderProps) {
  return (
    <>
      <header className="w-full max-w-md lg:max-w-5xl mx-auto px-6 pt-6 pb-2 flex items-center justify-between gap-4">
        {/* Zone 1: Brand lockup matching Session_Complete.html */}
        <button
          type="button"
          onClick={() => onNavigate('complete')}
          className="flex items-center gap-2.5 group whitespace-nowrap shrink-0 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-light-secondary dark:focus-visible:outline-dark-secondary rounded-full cursor-pointer"
        >
          <span className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-light-surface-container-high dark:bg-dark-surface-container-high text-light-secondary dark:text-dark-secondary border border-light-outline-variant dark:border-dark-outline-variant group-hover:border-light-secondary dark:group-hover:border-dark-secondary transition-colors duration-150">
            <Moon className="w-4 h-4 fill-current" aria-hidden="true" />
          </span>
          <span className="font-headline text-[22px] leading-7 font-semibold text-light-on-surface dark:text-dark-on-surface tracking-tight">
            Vesper
          </span>
        </button>

        {/* Zone 2: Clean typographic navigation on md+ */}
        <nav
          aria-label="Primary"
          className="hidden md:flex items-center gap-7"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className={`relative py-1.5 text-[14px] font-medium whitespace-nowrap shrink-0 transition-colors duration-150 cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-light-secondary dark:focus-visible:outline-dark-secondary rounded-sm ${
                  isActive
                    ? 'text-light-secondary dark:text-dark-secondary'
                    : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface'
                }`}
              >
                {item.label}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 -bottom-0.5 h-[1.5px] bg-light-secondary dark:bg-dark-secondary rounded-full"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Minimal contextual actions */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            title={theme === 'dark' ? 'Light mode' : 'Dark mode'}
            className="inline-flex items-center justify-center w-10 h-10 rounded-full text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-high transition-colors duration-150 cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-secondary dark:focus-visible:outline-dark-secondary"
          >
            {theme === 'dark' ? (
              <Sun className="w-[18px] h-[18px]" aria-hidden="true" />
            ) : (
              <Moon className="w-[18px] h-[18px]" aria-hidden="true" />
            )}
          </button>

          <button
            type="button"
            onClick={onOpenPreferences}
            aria-label="Personalize Vesper"
            title="Preferences"
            className="inline-flex items-center justify-center w-10 h-10 rounded-full text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-high transition-colors duration-150 cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-secondary dark:focus-visible:outline-dark-secondary"
          >
            <SlidersHorizontal className="w-[18px] h-[18px]" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={() => onNavigate(activeView === 'timer' ? 'archive' : 'timer')}
            aria-label={activeView === 'timer' ? 'Open archive' : 'Return to timer'}
            title={activeView === 'timer' ? 'Archive' : 'Timer'}
            className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-light-surface-container-high dark:bg-dark-surface-container-high text-light-on-surface dark:text-dark-on-surface border border-light-outline-variant dark:border-dark-outline-variant hover:border-light-secondary dark:hover:border-dark-secondary transition-colors duration-150 cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-secondary dark:focus-visible:outline-dark-secondary"
          >
            {activeView === 'timer' ? (
              <BookMarked className="w-[18px] h-[18px]" aria-hidden="true" />
            ) : (
              <Timer className="w-[18px] h-[18px]" aria-hidden="true" />
            )}
          </button>
        </div>
      </header>

      {/* Mobile thumb-zone bottom tab bar (hidden on md+) */}
      <nav
        aria-label="Mobile navigation"
        className="md:hidden fixed bottom-0 inset-x-0 z-40 border-t border-light-outline-variant/60 dark:border-dark-outline-variant/60 bg-light-surface/92 dark:bg-dark-surface/92 backdrop-blur-md"
      >
        <div className="max-w-md mx-auto grid grid-cols-3 h-[60px] items-center px-2">
          <button
            type="button"
            onClick={() => onNavigate('timer')}
            className={`flex flex-col items-center justify-center gap-1 min-h-[44px] cursor-pointer transition-colors ${
              activeView === 'timer'
                ? 'text-light-secondary dark:text-dark-secondary'
                : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
            }`}
          >
            <Timer className="w-[19px] h-[19px]" aria-hidden="true" />
            <span className="text-[11px] font-medium leading-none">Timer</span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('complete')}
            className={`flex flex-col items-center justify-center gap-1 min-h-[44px] cursor-pointer transition-colors ${
              activeView === 'complete'
                ? 'text-light-secondary dark:text-dark-secondary'
                : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
            }`}
          >
            <Moon className="w-[19px] h-[19px]" aria-hidden="true" />
            <span className="text-[11px] font-medium leading-none">Latest</span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('archive')}
            className={`flex flex-col items-center justify-center gap-1 min-h-[44px] cursor-pointer transition-colors ${
              activeView === 'archive'
                ? 'text-light-secondary dark:text-dark-secondary'
                : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
            }`}
          >
            <BookMarked className="w-[19px] h-[19px]" aria-hidden="true" />
            <span className="text-[11px] font-medium leading-none">Archive</span>
          </button>
        </div>
      </nav>
    </>
  );
}

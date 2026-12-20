import type { FocusMode } from '../types';

export interface AppreciationLetter {
  paragraphs: string[];
  closing: string;
  signature: string;
}

const MODE_CITATIONS: Record<FocusMode, string> = {
  'Deep Focus':
    'For completing a full Deep Focus study interval with quiet discipline and steady concentration.',
  Reading:
    'For dedicating an uninterrupted reading session to thoughtful inquiry and patient comprehension.',
  Writing:
    'For shaping ideas into prose across a sustained writing block free from distraction.',
  Review:
    'For revisiting foundational work with calm precision and deliberate attention to detail.',
};

const DURATION_WORDS: Record<number, string> = {
  5: 'five',
  10: 'ten',
  15: 'fifteen',
  20: 'twenty',
  25: 'twenty-five',
  30: 'thirty',
  35: 'thirty-five',
  40: 'forty',
  45: 'forty-five',
  50: 'fifty',
  60: 'sixty',
  75: 'seventy-five',
  90: 'ninety',
  120: 'one hundred and twenty',
};

export function formatDurationWords(minutes: number): string {
  return DURATION_WORDS[minutes] ?? `${minutes}`;
}

export function getCertificateCitation(
  mode: FocusMode,
  intention?: string,
): string {
  const trimmed = intention?.trim();
  if (trimmed) {
    return `For completing a ${mode} session devoted to “${trimmed}” with quiet discipline and steady concentration.`;
  }
  return MODE_CITATIONS[mode];
}

export function getAppreciationLetter(
  mode: FocusMode,
  durationMinutes: number,
  letterIndex: number,
): AppreciationLetter {
  const words = formatDurationWords(durationMinutes);

  const templates: AppreciationLetter[] = [
    {
      paragraphs: [
        `In a world full of interruptions, choosing to sit quietly with your work for ${words} uninterrupted minutes is no small feat. You honored your attention today, and that steady presence compounds far beyond a single study block.`,
        'Take a slow breath, step away from your desk for a few minutes, and let what you studied settle.',
      ],
      closing: 'With quiet admiration,',
      signature: 'Vesper Study',
    },
    {
      paragraphs: [
        `Real progress rarely arrives in a rush. By keeping your focus intact across ${words} minutes of ${mode.toLowerCase()}, you gave your best thinking the stillness it needed to take shape.`,
        'Stand up, stretch your shoulders, and give yourself the same care you just offered your work.',
      ],
      closing: 'With steady regard,',
      signature: 'Vesper Study',
    },
    {
      paragraphs: [
        `Every uninterrupted interval strengthens the habit of showing up when it matters. These ${words} minutes belong entirely to you—undivided, unhurried, and quietly accomplished.`,
        'Drink a glass of water, rest your eyes on something distant, and carry this calm into the rest of your day.',
      ],
      closing: 'With warm respect,',
      signature: 'Vesper Study',
    },
    {
      paragraphs: [
        `Notice how quiet the mind becomes when you refuse to split it in ten directions. Spending ${words} minutes in ${mode.toLowerCase()} is a rare kindness to your future self.`,
        'Close your notebook for a moment and let the effort breathe before returning.',
      ],
      closing: 'With quiet gratitude,',
      signature: 'Vesper Study',
    },
  ];

  return templates[Math.abs(letterIndex) % templates.length];
}

export function getFirstName(fullName: string): string {
  const trimmed = fullName.trim();
  if (!trimmed) return 'Friend';
  return trimmed.split(/\s+/)[0];
}

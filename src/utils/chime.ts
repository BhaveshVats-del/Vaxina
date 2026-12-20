let audioCtx: AudioContext | null = null;

function getContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const AudioContextCtor =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext;
  if (!AudioContextCtor) return null;
  if (!audioCtx) {
    audioCtx = new AudioContextCtor();
  }
  if (audioCtx.state === 'suspended') {
    void audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

/**
 * Plays a warm, serene singing-bowl chime when a focus session finishes.
 */
export function playCompletionChime(): void {
  const ctx = getContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const harmonics = [
    { freq: 392.0, gain: 0.14, decay: 3.4 }, // G4 warm fundamental
    { freq: 587.33, gain: 0.06, decay: 2.6 }, // D5 gentle fifth
    { freq: 783.99, gain: 0.04, decay: 2.0 }, // G5 shimmer
  ];

  harmonics.forEach(({ freq, gain, decay }) => {
    const osc = ctx.createOscillator();
    const env = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);

    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(gain, now + 0.03);
    env.gain.exponentialRampToValueAtTime(0.0001, now + decay);

    osc.connect(env);
    env.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + decay + 0.05);
  });
}

/**
 * Subtle soft chime when starting a focus session.
 */
export function playStartTone(): void {
  const ctx = getContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const env = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(523.25, now);

  env.gain.setValueAtTime(0.0001, now);
  env.gain.linearRampToValueAtTime(0.08, now + 0.02);
  env.gain.exponentialRampToValueAtTime(0.0001, now + 0.9);

  osc.connect(env);
  env.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 1.0);
}

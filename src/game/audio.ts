let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return null;
  if (!audioCtx) {
    audioCtx = new Ctx();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export function unlockAudio(): void {
  const ctx = getAudioContext();
  if (!ctx) return;
  try {
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    const buffer = ctx.createBuffer(1, 1, 22050);
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.connect(ctx.destination);
    source.start(0);
  } catch {
    // Ignore audio unlock errors on restricted browsers
  }
}

function playTone(
  frequency: number,
  durationSec: number,
  type: OscillatorType = 'triangle',
  volume = 0.14,
  delaySec = 0,
  endFrequency?: number
): void {
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime + delaySec;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = type;
  osc.frequency.setValueAtTime(frequency, now);
  if (endFrequency !== undefined) {
    osc.frequency.exponentialRampToValueAtTime(endFrequency, now + durationSec);
  }

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(volume, now + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start(now);
  osc.stop(now + durationSec + 0.02);
}

export function playTap(enabled: boolean): void {
  if (!enabled) return;
  playTone(520, 0.055, 'sine', 0.08, 0, 380);
}

export function playMemoryTile(index: number, enabled: boolean): void {
  if (!enabled) return;
  const pentatonic = [392, 440, 494, 587, 659, 784, 880];
  const freq = pentatonic[index % pentatonic.length];
  playTone(freq, 0.11, 'triangle', 0.11);
}

export function playCorrect(combo: number, enabled: boolean): void {
  if (!enabled) return;
  const base = 440 * Math.pow(1.05946, Math.min(combo, 10));
  playTone(base, 0.11, 'triangle', 0.13, 0);
  playTone(base * 1.25, 0.16, 'sine', 0.12, 0.055);
}

export function playWrong(enabled: boolean): void {
  if (!enabled) return;
  playTone(210, 0.16, 'sawtooth', 0.09, 0, 155);
  playTone(165, 0.22, 'triangle', 0.11, 0.06, 120);
}

export function playUrgentTick(enabled: boolean): void {
  if (!enabled) return;
  playTone(860, 0.04, 'sine', 0.045);
}

export function playVictory(enabled: boolean): void {
  if (!enabled) return;
  const notes = [523.25, 659.25, 783.99, 1046.5];
  notes.forEach((n, i) => {
    playTone(n, 0.26, 'triangle', 0.12, i * 0.075);
  });
}

export function playGameOver(enabled: boolean): void {
  if (!enabled) return;
  const notes = [330, 293.66, 246.94];
  notes.forEach((n, i) => {
    playTone(n, 0.24, 'sine', 0.11, i * 0.1);
  });
}

export function triggerHaptic(pattern: number | number[], enabled: boolean): void {
  if (!enabled) return;
  if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
    try {
      navigator.vibrate(pattern);
    } catch {
      // Ignore unsupported vibration errors
    }
  }
}

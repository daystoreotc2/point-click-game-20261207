// Every sound the game makes, synthesised with WebAudio — no audio files, no network.
// The context is created on the first user gesture (browsers forbid sound before one),
// so every call guards on it existing; silence is always a safe fallback.

let context = null;
let muted = false;

/** Call from the first click or keypress; safe to call again. */
export function ensureAudio() {
  if (context) {
    if (context.state === 'suspended') context.resume().catch(() => {});
    return;
  }
  try {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return;
    context = new AudioContext();
  } catch {
    context = null;
  }
}

export function isMuted() { return muted; }
export function toggleMute() { muted = !muted; return muted; }

/** A short tone: frequency, seconds, shape and loudness in one place. */
function tone(freq, seconds, type = 'sine', gain = 0.08, when = 0) {
  if (!context || muted) return;
  try {
    const t0 = context.currentTime + when;
    const osc = context.createOscillator();
    const amp = context.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    amp.gain.setValueAtTime(0, t0);
    amp.gain.linearRampToValueAtTime(gain, t0 + 0.01);
    amp.gain.exponentialRampToValueAtTime(0.0001, t0 + seconds);
    osc.connect(amp).connect(context.destination);
    osc.start(t0);
    osc.stop(t0 + seconds + 0.05);
  } catch {
    // Sound is garnish: never let it break the game.
  }
}

/** A soft filtered-noise tap, for footsteps and drawer slides. */
function noiseTap(seconds = 0.06, gain = 0.05, when = 0) {
  if (!context || muted) return;
  try {
    const t0 = context.currentTime + when;
    const length = Math.max(1, Math.floor(context.sampleRate * seconds));
    const buffer = context.createBuffer(1, length, context.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / length);
    const source = context.createBufferSource();
    const filter = context.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 900;
    const amp = context.createGain();
    amp.gain.value = gain;
    source.buffer = buffer;
    source.connect(filter).connect(amp).connect(context.destination);
    source.start(t0);
  } catch {
    // Sound is garnish: never let it break the game.
  }
}

/** A UI click: one bright blip. */
export function playClick() { tone(660, 0.07, 'triangle', 0.05); }

/** A footstep: a quiet tap, alternating pitch so walking does not drone. */
export function playStep(alternate) { noiseTap(0.05, alternate ? 0.035 : 0.05); }

/** Picking something up: a small rising two-note lift. */
export function playTake() { tone(520, 0.09, 'triangle', 0.06); tone(780, 0.12, 'triangle', 0.06, 0.07); }

/** A puzzle solved: a warm major arpeggio. */
export function playChime() {
  tone(523.25, 0.5, 'sine', 0.07);
  tone(659.25, 0.5, 'sine', 0.07, 0.12);
  tone(783.99, 0.7, 'sine', 0.07, 0.24);
  tone(1046.5, 0.9, 'sine', 0.05, 0.36);
}

/** The clock striking six: six low bell tones, one a second apart in spirit, faster in play. */
export function playClockStrike() {
  for (let i = 0; i < 3; i += 1) tone(196, 0.9, 'sine', 0.09, i * 0.28);
  tone(392, 0.4, 'triangle', 0.04, 0.05);
}

/** The lantern catching: a soft whoosh of rising light. */
export function playIgnite() {
  tone(220, 0.5, 'sawtooth', 0.02);
  tone(440, 0.8, 'sine', 0.06, 0.1);
  tone(880, 1.1, 'sine', 0.05, 0.25);
}

/** The win: the festival melody, six notes up the scale. */
export function playWinMelody() {
  const notes = [523.25, 587.33, 659.25, 783.99, 880, 1046.5];
  notes.forEach((freq, i) => tone(freq, 0.6, 'triangle', 0.06, i * 0.16));
}

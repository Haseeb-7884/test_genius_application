// Short, soft "tap" sound on button presses. One tiny local file (1.5 KB), one player made once
// and reused, so it costs almost nothing in battery or memory. Students can turn it off in More.
// If the audio package is missing (old build), taps are simply silent; nothing crashes.

type Player = { volume: number; seekTo(s: number): Promise<void> | void; play(): void };
type Store = { getItem(k: string): Promise<string | null>; setItem(k: string, v: string): Promise<void> };

let audio: {
  createAudioPlayer: (src: number) => Player;
  setAudioModeAsync?: (m: Record<string, unknown>) => Promise<void>;
} | null = null;
let store: Store | null = null;
try {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  audio = require('expo-audio');
} catch {
  audio = null;
}
try {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  store = require('@react-native-async-storage/async-storage').default as Store;
} catch {
  store = null;
}

const KEY = 'tg.sound';
let enabled = true;
let player: Player | null = null;
let last = 0;
const listeners = new Set<(on: boolean) => void>();

function getPlayer(): Player | null {
  if (player || !audio) return player;
  try {
    // Mix with music instead of pausing it; stay silent when the iPhone is on silent.
    audio.setAudioModeAsync?.({ playsInSilentMode: false, interruptionMode: 'mixWithOthers', interruptionModeAndroid: 'duckOthers' }).catch(() => {});
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    player = audio.createAudioPlayer(require('@/assets/sounds/tap.wav'));
    player.volume = 0.5;
  } catch {
    audio = null;
    player = null;
  }
  return player;
}

/** Play the tap sound (ignored if turned off, or if called twice within 60 ms). */
export function playTap() {
  if (!enabled) return;
  const now = Date.now();
  if (now - last < 60) return;
  last = now;
  const p = getPlayer();
  if (!p) return;
  try {
    p.seekTo(0);
    p.play();
  } catch {
    /* a missed click is fine */
  }
}

export const isTapSoundOn = () => enabled;

export function setTapSound(on: boolean) {
  enabled = on;
  store?.setItem(KEY, on ? '1' : '0').catch(() => {});
  listeners.forEach((f) => f(on));
}

export function onTapSoundChange(f: (on: boolean) => void) {
  listeners.add(f);
  return () => { listeners.delete(f); };
}

/** Load the saved on/off choice and warm up the player once at launch. */
export async function initTapSound() {
  try {
    const v = await store?.getItem(KEY);
    if (v === '0') enabled = false;
  } catch {
    /* default: on */
  }
  listeners.forEach((f) => f(enabled));
  if (enabled) getPlayer();
}

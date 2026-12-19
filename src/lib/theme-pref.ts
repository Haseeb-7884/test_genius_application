// Light / dark choice from the toggle, kept inside the app (not the phone-wide setting).
// 'system' = follow the phone until the student picks one. The choice is saved when the storage
// package is installed; otherwise it resets to the phone's setting on the next launch.
export type ThemePref = 'system' | 'light' | 'dark';

type Store = { getItem(k: string): Promise<string | null>; setItem(k: string, v: string): Promise<void> };
let store: Store | null = null;
try {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  store = require('@react-native-async-storage/async-storage').default as Store;
} catch {
  store = null;
}

const KEY = 'tg.theme';

export async function loadSavedTheme(): Promise<'light' | 'dark' | null> {
  try {
    const v = await store?.getItem(KEY);
    return v === 'dark' || v === 'light' ? v : null;
  } catch {
    return null;
  }
}

export function saveTheme(v: 'light' | 'dark') {
  store?.setItem(KEY, v).catch(() => {});
}

// The provider (components/theme-provider.tsx) registers how a switch is applied.
let switcher: ((v: 'light' | 'dark') => void) | null = null;
export const registerThemeSwitcher = (f: typeof switcher) => { switcher = f; };

export function setTheme(v: 'light' | 'dark') {
  switcher?.(v);
}

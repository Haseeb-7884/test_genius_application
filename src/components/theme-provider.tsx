import { createContext, useEffect, useState, useTransition, type ReactNode } from 'react';

import { loadSavedTheme, registerThemeSwitcher, saveTheme, type ThemePref } from '@/lib/theme-pref';

/** The applied theme choice (read by useTheme on every screen). */
export const ThemePrefContext = createContext<ThemePref>('system');
/** The choice just tapped, shown at once by the toggle icon while the app re-colours. */
export const ThemeTargetContext = createContext<ThemePref>('system');

/**
 * Smooth light/dark switch without any blank screen:
 * - The new colours are rendered in the background (startTransition). The current screen stays
 *   on display and keeps working, then every screen swaps to the new colours in the same frame.
 * - Only the toggle icon updates immediately (a separate, tiny context), so the tap feels instant.
 */
export function ThemePrefProvider({ children }: { children: ReactNode }) {
  const [pref, setPref] = useState<ThemePref>('system');
  const [target, setTarget] = useState<ThemePref>('system');
  const [, startTransition] = useTransition();

  useEffect(() => {
    // Saved choice is applied while the launch logo is still showing.
    loadSavedTheme().then((v) => { if (v) { setTarget(v); setPref(v); } });
    registerThemeSwitcher((v) => {
      setTarget(v);
      startTransition(() => setPref(v));
      saveTheme(v);
    });
    return () => registerThemeSwitcher(null);
  }, []);

  return (
    <ThemeTargetContext value={target}>
      <ThemePrefContext value={pref}>{children}</ThemePrefContext>
    </ThemeTargetContext>
  );
}

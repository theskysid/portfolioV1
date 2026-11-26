import { useEffect, useLayoutEffect, useState } from 'react';
import { applyPalette, dailyPalette, millisecondsToMidnight, readPreference, resolvePalette, THEME_STORAGE_KEY, validPreference } from '../lib/palettes';

export function useDailyPalette() {
  const [preference, setPreference] = useState(readPreference);
  const [today, setToday] = useState(() => dailyPalette());
  const palette = preference === 'daily' ? today : resolvePalette(preference);

  useLayoutEffect(() => { applyPalette(palette); }, [palette]);

  useEffect(() => {
    let timer;
    const refresh = () => {
      clearTimeout(timer);
      setToday(dailyPalette());
      timer = window.setTimeout(refresh, millisecondsToMidnight() + 50);
    };
    const sync = event => {
      if (event.key === THEME_STORAGE_KEY || event.key === null) setPreference(readPreference());
    };
    refresh();
    window.addEventListener('focus', refresh);
    window.addEventListener('storage', sync);
    document.addEventListener('visibilitychange', refresh);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('focus', refresh);
      window.removeEventListener('storage', sync);
      document.removeEventListener('visibilitychange', refresh);
    };
  }, []);

  function choosePalette(value) {
    const next = validPreference(value);
    setToday(dailyPalette());
    setPreference(next);
    try { window.localStorage.setItem(THEME_STORAGE_KEY, next); }
    catch { /* Private or restricted storage still allows switching this visit. */ }
  }
  return { palette, preference, today, choosePalette };
}

import { useSyncExternalStore } from 'react';
import { todayInIsrael } from './weekdays';

function subscribe(onChange: () => void) {
  const timer = setInterval(onChange, 60_000);
  document.addEventListener('visibilitychange', onChange);
  return () => {
    clearInterval(timer);
    document.removeEventListener('visibilitychange', onChange);
  };
}

/** Today's date in Israel. Moves on by itself when the app stays open past midnight. */
export const useToday = () => useSyncExternalStore(subscribe, () => todayInIsrael());

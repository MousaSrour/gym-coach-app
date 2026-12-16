const PATHS = {
  plus: 'M12 5v14M5 12h14',
  close: 'M6 6l12 12M18 6L6 18',
  up: 'M12 19V5M6 11l6-6 6 6',
  down: 'M12 5v14M6 13l6 6 6-6',
  edit: 'M4 20h4L19 9l-4-4L4 16zM13 7l4 4',
  trash: 'M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13M10 11v5M14 11v5',
  copy: 'M9 9h11v11H9zM5 15H4V4h11v1',
  check: 'M5 12l5 5 9-10',
  calendar: 'M4 6h16v14H4zM4 10h16M8 3v4M16 3v4',
  clock: 'M12 21a9 9 0 100-18 9 9 0 000 18zM12 7v5l3 2',
  forward: 'M9 5l7 7-7 7',
  back: 'M15 5l-7 7 7 7',
  people:
    'M9 11a4 4 0 100-8 4 4 0 000 8zM2 21v-1a6 6 0 0112 0v1M16 4a4 4 0 010 7M18 15a6 6 0 014 5v1',
  person: 'M12 12a4 4 0 100-8 4 4 0 000 8zM4 21v-1a8 8 0 0116 0v1',
  alert: 'M12 4L2.5 20h19zM12 10v4M12 17v.5',
  whistle: 'M9 9h12v4h-6.3A6 6 0 119 9zM9 14.5v1M13 9V5',
  chart: 'M4 20h16M7 16v-5M12 16V6M17 16v-8',
  play: 'M8 5l11 7-11 7z',
  pause: 'M8 5v14M16 5v14',
  dumbbell: 'M6 7v10M3 9v6M18 7v10M21 9v6M6 12h12',
} as const;

export type IconName = keyof typeof PATHS;

/** "forward" and "back" follow the reading direction. */
export function Icon({ name }: { name: IconName }) {
  const isDirectional = name === 'forward' || name === 'back';
  return (
    <svg
      aria-hidden
      viewBox="0 0 24 24"
      className={`size-6 shrink-0 ${isDirectional ? 'rtl:-scale-x-100' : ''}`}
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={PATHS[name]} />
    </svg>
  );
}

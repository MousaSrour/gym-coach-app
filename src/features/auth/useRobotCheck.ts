import { useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { checkForRobot, preloadRobotCheck } from '@/lib/turnstile';

/** For forms that strangers can send. Put `robotBox` on an empty element above the button. */
export function useRobotCheck() {
  const { i18n } = useTranslation();
  const robotBox = useRef<HTMLDivElement>(null);
  useEffect(preloadRobotCheck, []);
  return { robotBox, checkRobot: () => checkForRobot(robotBox.current, i18n.language) };
}

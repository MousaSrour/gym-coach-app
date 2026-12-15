import type { Motion } from '../motion';
import type { AnimationName } from '../names';
import { core } from './core';
import { legs } from './legs';
import { upper } from './upper';

export const MOTIONS: Record<AnimationName, Motion> = { ...legs, ...upper, ...core };

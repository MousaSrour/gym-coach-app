import type { Motion } from '../motion';
import type { AnimationName } from '../names';
import { abs } from './abs';
import { added1 } from './added1';
import { added2 } from './added2';
import { agility } from './agility';
import { arms } from './arms';
import { back } from './back';
import { bandCombos } from './bandCombos';
import { bandExercises } from './bands';
import { barbellExercises } from './barbell';
import { cardio } from './cardio';
import { chest } from './chest';
import { core } from './core';
import { dumbbellExercises } from './dumbbell';
import { floorStretches } from './floorStretches';
import { floorWork } from './floorWork';
import { fullBody } from './fullBody';
import { glutes } from './glutes';
import { legMachines } from './legMachines';
import { legs } from './legs';
import { machines } from './machines';
import { medicineBall } from './medicineBall';
import { planks } from './planks';
import { shoulders } from './shoulders';
import { squats } from './squats';
import { stabilityBall } from './stabilityBall';
import { stretches } from './stretches';
import { trx } from './trx';
import { upper } from './upper';

export const MOTIONS: Record<AnimationName, Motion> = {
  ...legs,
  ...upper,
  ...core,
  ...chest,
  ...back,
  ...shoulders,
  ...arms,
  ...squats,
  ...legMachines,
  ...glutes,
  ...abs,
  ...fullBody,
  ...cardio,
  ...added1,
  ...added2,
  ...trx,
  ...agility,
  ...bandExercises,
  ...machines,
  ...planks,
  ...medicineBall,
  ...stabilityBall,
  ...barbellExercises,
  ...dumbbellExercises,
  ...bandCombos,
  ...floorWork,
  ...stretches,
  ...floorStretches,
};

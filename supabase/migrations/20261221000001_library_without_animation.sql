-- Takes the exercises that have no animation yet out of the library, for now.
-- Their texts are still in 20261220000002_library_ace_additions.sql, to put
-- them back once they have one.
--
-- Only coaches who join from now on are affected. The coaches who are already
-- here keep their exercises, because each has an own copy.

delete from private.exercise_library
where animation in (
  'partner-band-row',
  'partner-see-saw-row',
  'supine-shoulder-roll',
  'partner-band-triceps-extension',
  'lateral-over-under',
  'partner-assisted-squat',
  'glute-activation-lunge',
  'medicine-ball-reverse-slam',
  'partner-v-sit-rotation',
  'plank-knee-drag',
  'spider-crawl',
  'bosu-burpee',
  'inchworm',
  'medicine-ball-power-push-down',
  'turkish-get-up',
  'sprinter-pull',
  'spinal-twist-push-pull'
);

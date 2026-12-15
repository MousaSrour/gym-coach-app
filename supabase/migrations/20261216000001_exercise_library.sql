-- A library of 120 exercises. Every coach starts with a copy, and is free to
-- change or delete exercises without affecting the other coaches.

create type public.equipment as enum (
  'bodyweight', 'barbell', 'dumbbell', 'machine', 'cable',
  'band', 'stability_ball', 'medicine_ball', 'other'
);

alter table public.exercises
  add column equipment public.equipment not null default 'other',
  -- 1 = suits everybody, 5 = needs a lot of strength or technique.
  add column difficulty smallint not null default 3 check (difficulty between 1 and 5),
  -- Name of the app's own 3D animation. The app ignores names that it has no
  -- animation for yet. Not in the column grants, so the API cannot set it.
  add column animation text check (animation ~ '^[a-z-]{1,60}$');

grant insert (equipment, difficulty), update (equipment, difficulty)
  on public.exercises to authenticated;

create table private.exercise_library (
  animation     text primary key,
  muscle_group  public.muscle_group not null,
  equipment     public.equipment not null,
  difficulty    smallint not null,
  name_en       text not null unique,
  name_he       text not null unique,
  description   text not null
);

insert into private.exercise_library values
  -- Chest
  ('bench-press', 'chest', 'barbell', 3, 'Bench Press', 'לחיצת חזה במוט', 'שכבו על הספסל עם כפות הרגליים על הרצפה. הורידו את המוט בשליטה לאמצע החזה ודחפו חזרה למעלה.'),
  ('incline-bench-press', 'chest', 'barbell', 3, 'Incline Bench Press', 'לחיצת חזה במוט בשיפוע חיובי', 'כוונו את הספסל לשיפוע מתון. הורידו את המוט לחזה העליון ודחפו חזרה למעלה.'),
  ('dumbbell-bench-press', 'chest', 'dumbbell', 2, 'Dumbbell Bench Press', 'לחיצת חזה עם משקולות', 'שכבו על הספסל עם משקולת בכל יד. הורידו לצדי החזה בשליטה ודחפו עד יישור הידיים.'),
  ('incline-dumbbell-press', 'chest', 'dumbbell', 3, 'Incline Dumbbell Press', 'לחיצת חזה בשיפוע חיובי עם משקולות', 'כוונו את הספסל לשיפוע מתון. דחפו את המשקולות מעל החזה העליון והורידו לאט.'),
  ('dumbbell-fly', 'chest', 'dumbbell', 3, 'Dumbbell Fly', 'פרפר עם משקולות', 'שכבו על הספסל עם מרפקים כפופים מעט. פתחו את הידיים לצדדים עד גובה החזה וקרבו אותן חזרה.'),
  ('push-up', 'chest', 'bodyweight', 2, 'Push-up', 'שכיבות סמיכה', 'שמרו על גוף ישר מהראש עד העקבים. הורידו את החזה לכיוון הרצפה ודחפו חזרה.'),
  ('knee-push-up', 'chest', 'bodyweight', 1, 'Knee Push-up', 'שכיבות סמיכה על הברכיים', 'הישענו על הברכיים ושמרו על קו ישר מהראש עד הברכיים. הורידו את החזה ודחפו חזרה.'),
  ('incline-push-up', 'chest', 'bodyweight', 1, 'Incline Push-up', 'שכיבות סמיכה עם ידיים על ספסל', 'הניחו את הידיים על ספסל יציב. הורידו את החזה אל הספסל בגוף ישר ודחפו חזרה.'),
  ('decline-push-up', 'chest', 'bodyweight', 4, 'Decline Push-up', 'שכיבות סמיכה עם רגליים על ספסל', 'הניחו את כפות הרגליים על ספסל ואת הידיים על הרצפה. שמרו על בטן אסופה ורדו בשליטה.'),
  ('chest-press-machine', 'chest', 'machine', 1, 'Chest Press Machine', 'לחיצת חזה במכונה', 'כוונו את המושב כך שהידיות בגובה אמצע החזה. דחפו קדימה וחזרו לאט, כשהגב צמוד למשענת.'),
  ('pec-deck', 'chest', 'machine', 1, 'Pec Deck', 'פרפר במכונה', 'שבו עם גב צמוד למשענת. קרבו את הידיות זו לזו מול החזה ופתחו לאט.'),
  ('cable-fly', 'chest', 'cable', 3, 'Cable Fly', 'פרפר בכבלים', 'כפיפה קלה במרפקים. קרבו את הידיים זו לזו מול החזה וחזרו בשליטה.'),
  ('band-chest-press', 'chest', 'band', 1, 'Band Chest Press', 'לחיצת חזה עם גומייה', 'חברו את הגומייה מאחוריכם בגובה החזה. דחפו קדימה עד יישור הידיים וחזרו לאט.'),
  ('stability-ball-push-up', 'chest', 'stability_ball', 4, 'Stability Ball Push-up', 'שכיבות סמיכה על כדור פיזיו', 'הניחו את הידיים על צדי הכדור. שמרו על גוף ישר ויציב, רדו לאט ודחפו חזרה.'),

  -- Back
  ('lat-pulldown', 'back', 'machine', 2, 'Lat Pulldown', 'פולי עליון', 'משכו את המוט לחזה העליון תוך קירוב השכמות, בלי להישען אחורה יותר מדי.'),
  ('close-grip-lat-pulldown', 'back', 'machine', 2, 'Close-grip Lat Pulldown', 'פולי עליון באחיזה צרה', 'אחזו בידית הצרה. משכו לחזה העליון כשהמרפקים קרובים לגוף וחזרו לאט.'),
  ('seated-cable-row', 'back', 'cable', 2, 'Seated Cable Row', 'חתירה בכבל בישיבה', 'שבו זקוף, משכו את הידית לבטן וקרבו את השכמות.'),
  ('seated-row-machine', 'back', 'machine', 1, 'Seated Row Machine', 'חתירה במכונה', 'הצמידו את החזה למשענת. משכו את הידיות לאחור, קרבו את השכמות וחזרו לאט.'),
  ('barbell-row', 'back', 'barbell', 4, 'Barbell Row', 'חתירה במוט', 'הטו את הגוף קדימה עם גב ישר. משכו את המוט לכיוון הבטן והורידו בשליטה.'),
  ('dumbbell-row', 'back', 'dumbbell', 2, 'Dumbbell Row', 'חתירה ביד אחת עם משקולת', 'הישענו עם יד וברך על ספסל בגב ישר. משכו את המשקולת לכיוון האגן והורידו לאט.'),
  ('chest-supported-row', 'back', 'dumbbell', 2, 'Chest-supported Row', 'חתירה עם משקולות בשכיבה על ספסל', 'שכבו על הבטן על ספסל בשיפוע. משכו את המשקולות לצדי הגוף וקרבו את השכמות.'),
  ('pull-up', 'back', 'bodyweight', 5, 'Pull-up', 'מתח', 'אחזו במוט מעט רחב מהכתפיים. משכו עד שהסנטר מעל המוט ורדו לאט.'),
  ('chin-up', 'back', 'bodyweight', 4, 'Chin-up', 'מתח באחיזה הפוכה', 'אחזו במוט ברוחב הכתפיים כשכפות הידיים פונות אליכם. משכו עד שהסנטר מעל המוט ורדו לאט.'),
  ('assisted-pull-up', 'back', 'machine', 2, 'Assisted Pull-up', 'מתח במכונה עם עזרה', 'כרעו על המשטח. משכו עד שהסנטר בגובה הידיות ורדו לאט. יותר משקל במכונה פירושו תרגיל קל יותר.'),
  ('inverted-row', 'back', 'bodyweight', 3, 'Inverted Row', 'חתירה הפוכה במוט', 'היתלו מתחת למוט נמוך בגוף ישר. משכו את החזה אל המוט ורדו בשליטה.'),
  ('straight-arm-pulldown', 'back', 'cable', 2, 'Straight-arm Pulldown', 'פולי עליון בידיים ישרות', 'עמדו מול הכבל עם ידיים כמעט ישרות. משכו את המוט אל הירכיים וחזרו לאט.'),
  ('band-row', 'back', 'band', 1, 'Band Row', 'חתירה עם גומייה', 'חברו את הגומייה מולכם בגובה הבטן. משכו את המרפקים לאחור וקרבו את השכמות.'),
  ('band-pull-apart', 'back', 'band', 1, 'Band Pull-apart', 'פתיחת גומייה מול החזה', 'החזיקו גומייה מול החזה בידיים ישרות. מתחו אותה לצדדים עד שהיא קרובה לחזה וחזרו לאט.'),
  ('back-extension', 'back', 'machine', 2, 'Back Extension', 'פשיטת גב על מתקן', 'רדו קדימה מהאגן עם גב ישר ועלו עד קו ישר עם הרגליים. לא להקשית את הגב למעלה.'),
  ('superman', 'back', 'bodyweight', 1, 'Superman', 'סופרמן', 'שכבו על הבטן. הרימו מעט את הידיים, החזה והרגליים, החזיקו לרגע ורדו לאט.'),
  ('deadlift', 'back', 'barbell', 4, 'Deadlift', 'דדליפט', 'המוט קרוב לשוקיים והגב ישר. דחפו את הרצפה עם הרגליים והתיישרו עד עמידה.'),

  -- Shoulders
  ('overhead-press', 'shoulders', 'barbell', 4, 'Overhead Press', 'לחיצת כתפיים במוט בעמידה', 'התחילו כשהמוט על הכתפיים. דחפו אותו ישר מעל הראש עם בטן אסופה והורידו לאט.'),
  ('dumbbell-shoulder-press', 'shoulders', 'dumbbell', 2, 'Dumbbell Shoulder Press', 'לחיצת כתפיים עם משקולות', 'דחפו את המשקולות מגובה הכתפיים עד מעל הראש, בלי להקשית את הגב.'),
  ('arnold-press', 'shoulders', 'dumbbell', 3, 'Arnold Press', 'לחיצת ארנולד', 'התחילו עם כפות ידיים פונות אליכם. סובבו אותן קדימה תוך כדי דחיפה מעל הראש וחזרו באותה דרך.'),
  ('lateral-raise', 'shoulders', 'dumbbell', 2, 'Lateral Raise', 'הרחקת כתפיים לצדדים', 'הרימו את המשקולות לצדדים עד גובה הכתפיים והורידו לאט.'),
  ('front-raise', 'shoulders', 'dumbbell', 2, 'Front Raise', 'הרמת ידיים לפנים', 'הרימו את המשקולות קדימה עד גובה הכתפיים, בלי תנופה, והורידו לאט.'),
  ('rear-delt-fly', 'shoulders', 'dumbbell', 3, 'Rear Delt Fly', 'פרפר הפוך לכתף אחורית', 'הטו את הגוף קדימה עם גב ישר. פתחו את הידיים לצדדים וקרבו את השכמות.'),
  ('dumbbell-shrug', 'shoulders', 'dumbbell', 1, 'Dumbbell Shrug', 'הרמת כתפיים עם משקולות', 'עמדו זקוף עם ידיים ישרות. הרימו את הכתפיים לכיוון האוזניים, עצרו והורידו לאט.'),
  ('shoulder-press-machine', 'shoulders', 'machine', 1, 'Shoulder Press Machine', 'לחיצת כתפיים במכונה', 'כוונו את המושב כך שהידיות בגובה הכתפיים. דחפו למעלה וחזרו לאט, כשהגב צמוד למשענת.'),
  ('cable-lateral-raise', 'shoulders', 'cable', 3, 'Cable Lateral Raise', 'הרחקת כתף לצד בכבל', 'עמדו לצד הכבל הנמוך ואחזו ביד הרחוקה. הרימו לצד עד גובה הכתף והורידו לאט.'),
  ('face-pull', 'shoulders', 'cable', 2, 'Face Pull', 'פייס פול', 'משכו את החבל לכיוון הפנים עם מרפקים גבוהים וקרבו את השכמות.'),
  ('pike-push-up', 'shoulders', 'bodyweight', 4, 'Pike Push-up', 'שכיבות סמיכה בגוף כפוף', 'הרימו את האגן גבוה, כמו V הפוכה. הורידו את הראש לכיוון הרצפה ודחפו חזרה.'),
  ('band-external-rotation', 'shoulders', 'band', 1, 'Band External Rotation', 'סיבוב כתף החוצה עם גומייה', 'הצמידו מרפק כפוף ב-90 מעלות לגוף. סובבו את האמה החוצה כנגד הגומייה וחזרו לאט.'),

  -- Biceps
  ('barbell-curl', 'biceps', 'barbell', 2, 'Barbell Curl', 'כפיפת מרפקים במוט', 'המרפקים צמודים לגוף. הרימו את המוט בלי להישען לאחור והורידו לאט.'),
  ('dumbbell-curl', 'biceps', 'dumbbell', 1, 'Dumbbell Curl', 'כפיפת מרפקים עם משקולות', 'המרפקים צמודים לגוף. הרימו את המשקולות בלי תנופה והורידו לאט.'),
  ('hammer-curl', 'biceps', 'dumbbell', 1, 'Hammer Curl', 'כפיפת פטישים', 'אחיזה שבה כפות הידיים פונות זו לזו. הרימו והורידו בשליטה.'),
  ('incline-dumbbell-curl', 'biceps', 'dumbbell', 3, 'Incline Dumbbell Curl', 'כפיפת מרפקים בשיפוע', 'הישענו על ספסל בשיפוע ותנו לידיים לרדת ישר למטה. הרימו בלי להזיז את המרפקים קדימה.'),
  ('concentration-curl', 'biceps', 'dumbbell', 2, 'Concentration Curl', 'כפיפת מרפק בישיבה עם תמיכה', 'שבו והשעינו את המרפק על הירך הפנימית. הרימו את המשקולת לכיוון הכתף והורידו לאט.'),
  ('preacher-curl', 'biceps', 'machine', 2, 'Preacher Curl Machine', 'כפיפת מרפקים במכונה', 'השעינו את הזרועות על הכרית. כופפו את המרפקים והורידו לאט בלי לנעול אותם.'),
  ('cable-curl', 'biceps', 'cable', 1, 'Cable Curl', 'כפיפת מרפקים בכבל', 'עמדו מול הכבל הנמוך עם מרפקים צמודים לגוף. כופפו למעלה וחזרו לאט.'),
  ('band-curl', 'biceps', 'band', 1, 'Band Curl', 'כפיפת מרפקים עם גומייה', 'דרכו על הגומייה ואחזו בקצותיה. כופפו את המרפקים למעלה והורידו לאט.'),

  -- Triceps
  ('triceps-pushdown', 'triceps', 'cable', 1, 'Triceps Pushdown', 'פשיטת מרפקים בפולי', 'המרפקים צמודים לגוף. דחפו למטה עד יישור הידיים וחזרו לאט.'),
  ('overhead-cable-extension', 'triceps', 'cable', 2, 'Overhead Cable Extension', 'פשיטת מרפקים מעל הראש בכבל', 'עמדו עם הגב לכבל והמרפקים ליד הראש. ישרו את הידיים קדימה ולמעלה וחזרו לאט.'),
  ('skull-crusher', 'triceps', 'barbell', 3, 'Skull Crusher', 'פשיטת מרפקים בשכיבה', 'שכבו על הספסל עם המוט מעל הכתפיים. כופפו רק את המרפקים עד שהמוט קרוב למצח וישרו חזרה.'),
  ('close-grip-bench-press', 'triceps', 'barbell', 3, 'Close-grip Bench Press', 'לחיצת חזה באחיזה צרה', 'אחזו במוט ברוחב הכתפיים. הורידו לחזה התחתון כשהמרפקים קרובים לגוף ודחפו למעלה.'),
  ('dumbbell-overhead-extension', 'triceps', 'dumbbell', 2, 'Dumbbell Overhead Extension', 'פשיטת מרפקים מעל הראש עם משקולת', 'החזיקו משקולת בשתי ידיים מעל הראש. הורידו אותה מאחורי הראש וישרו את המרפקים.'),
  ('triceps-kickback', 'triceps', 'dumbbell', 2, 'Triceps Kickback', 'פשיטת מרפק לאחור', 'הטו את הגוף קדימה והצמידו את הזרוע לצד הגוף. ישרו את המרפק לאחור וחזרו לאט.'),
  ('bench-dip', 'triceps', 'bodyweight', 2, 'Bench Dip', 'מקבילים על ספסל', 'הניחו ידיים על קצה הספסל מאחוריכם. רדו כשהגב קרוב לספסל ודחפו חזרה למעלה.'),
  ('dip', 'triceps', 'bodyweight', 4, 'Dips', 'מקבילים', 'רדו בשליטה עד כפיפה נוחה במרפקים ודחפו חזרה למעלה.'),

  -- Legs
  ('back-squat', 'legs', 'barbell', 4, 'Back Squat', 'סקוואט במוט', 'המוט על הגב העליון. רדו כאילו מתיישבים, כשהברכיים בכיוון הבהונות, ועלו חזרה.'),
  ('front-squat', 'legs', 'barbell', 5, 'Front Squat', 'סקוואט קדמי במוט', 'המוט מונח על קדמת הכתפיים והמרפקים גבוהים. רדו בגוף זקוף ועלו חזרה.'),
  ('goblet-squat', 'legs', 'dumbbell', 2, 'Goblet Squat', 'סקוואט עם משקולת מול החזה', 'החזיקו משקולת קרוב לחזה. רדו בין הברכיים עם גב ישר ועלו חזרה.'),
  ('bodyweight-squat', 'legs', 'bodyweight', 1, 'Bodyweight Squat', 'סקוואט ללא משקל', 'עמדו ברוחב הכתפיים. רדו כאילו מתיישבים, כשהעקבים על הרצפה, ועלו חזרה.'),
  ('jump-squat', 'legs', 'bodyweight', 3, 'Jump Squat', 'סקוואט בקפיצה', 'רדו לסקוואט וקפצו למעלה. נחתו ברכות עם ברכיים כפופות.'),
  ('wall-sit', 'legs', 'bodyweight', 2, 'Wall Sit', 'ישיבה על קיר', 'הצמידו את הגב לקיר ורדו עד שהירכיים מקבילות לרצפה. החזיקו והמשיכו לנשום.'),
  ('stability-ball-wall-squat', 'legs', 'stability_ball', 1, 'Stability Ball Wall Squat', 'סקוואט עם כדור פיזיו על קיר', 'הניחו את הכדור בין הגב התחתון לקיר. רדו לאט כשהכדור מתגלגל איתכם ועלו חזרה.'),
  ('leg-press', 'legs', 'machine', 2, 'Leg Press', 'לחיצת רגליים', 'הורידו את המשטח בשליטה ודחפו חזרה בלי לנעול את הברכיים.'),
  ('leg-extension', 'legs', 'machine', 1, 'Leg Extension', 'פשיטת ברכיים במכונה', 'כוונו את הכרית מעל כפות הרגליים. ישרו את הברכיים, עצרו לרגע וחזרו לאט.'),
  ('lying-leg-curl', 'legs', 'machine', 1, 'Leg Curl', 'כפיפת ברכיים במכונה בשכיבה', 'שכבו על הבטן. כופפו את הברכיים כנגד ההתנגדות וחזרו לאט.'),
  ('seated-leg-curl', 'legs', 'machine', 1, 'Seated Leg Curl', 'כפיפת ברכיים במכונה בישיבה', 'שבו כשהגב צמוד למשענת. כופפו את הברכיים מתחת למושב וחזרו לאט.'),
  ('reverse-lunge', 'legs', 'dumbbell', 3, 'Reverse Lunge', 'מכרעים לאחור עם משקולות', 'צעדו לאחור ורדו עד שהברך האחורית קרובה לרצפה. עלו בדחיפה מהרגל הקדמית.'),
  ('walking-lunge', 'legs', 'dumbbell', 3, 'Walking Lunge', 'מכרעים בהליכה', 'צעדו קדימה ורדו עד שהברך האחורית קרובה לרצפה. המשיכו לצעד הבא.'),
  ('split-squat', 'legs', 'bodyweight', 2, 'Split Squat', 'מכרע במקום', 'עמדו עם רגל אחת קדימה ואחת לאחור. רדו ישר למטה ועלו בלי להזיז את כפות הרגליים.'),
  ('bulgarian-split-squat', 'legs', 'dumbbell', 4, 'Bulgarian Split Squat', 'מכרע בולגרי', 'הניחו את כף הרגל האחורית על ספסל. רדו לאט על הרגל הקדמית ודחפו חזרה מהעקב.'),
  ('lateral-lunge', 'legs', 'dumbbell', 3, 'Lateral Lunge', 'מכרע לצד', 'צעדו רחב לצד ושלחו את האגן לאחור, כשהרגל השנייה ישרה. דחפו חזרה לעמידה.'),
  ('step-up', 'legs', 'dumbbell', 2, 'Step-up', 'עלייה על מדרגה', 'הניחו את כל כף הרגל על קופסה יציבה. עלו בכוח הרגל העליונה ורדו לאט.'),
  ('standing-calf-raise', 'legs', 'bodyweight', 1, 'Standing Calf Raise', 'הרמת עקבים בעמידה', 'עלו על קצות האצבעות, עצרו לרגע למעלה ורדו לאט.'),
  ('seated-calf-raise', 'legs', 'machine', 1, 'Seated Calf Raise', 'הרמת עקבים בישיבה', 'שבו עם הכרית על הירכיים. הרימו את העקבים גבוה ככל האפשר והורידו לאט.'),
  ('hip-adduction-machine', 'legs', 'machine', 1, 'Hip Adduction Machine', 'קירוב ירכיים במכונה', 'שבו עם גב צמוד למשענת. קרבו את הרגליים זו לזו וחזרו לאט.'),
  ('stability-ball-leg-curl', 'legs', 'stability_ball', 3, 'Stability Ball Leg Curl', 'כפיפת ברכיים על כדור פיזיו', 'שכבו על הגב עם עקבים על הכדור והרימו את האגן. גלגלו את הכדור אליכם וחזרה.'),

  -- Glutes
  ('romanian-deadlift', 'glutes', 'barbell', 3, 'Romanian Deadlift', 'דדליפט רומני', 'ברכיים כפופות מעט. שלחו את האגן לאחור עם גב ישר וחזרו לעמידה.'),
  ('dumbbell-romanian-deadlift', 'glutes', 'dumbbell', 2, 'Dumbbell Romanian Deadlift', 'דדליפט רומני עם משקולות', 'שלחו את האגן לאחור והחליקו את המשקולות לאורך הרגליים. חזרו לעמידה עם גב ישר.'),
  ('single-leg-romanian-deadlift', 'glutes', 'dumbbell', 4, 'Single-leg Romanian Deadlift', 'דדליפט רומני על רגל אחת', 'עמדו על רגל אחת. הטו את הגוף קדימה כשהרגל השנייה עולה לאחור, באגן ישר, וחזרו.'),
  ('sumo-deadlift', 'glutes', 'barbell', 4, 'Sumo Deadlift', 'דדליפט סומו', 'עמדו רחב עם אצבעות פונות החוצה. אחזו במוט בין הרגליים והתיישרו עם גב ישר.'),
  ('hip-thrust', 'glutes', 'barbell', 3, 'Hip Thrust', 'היפ ת׳ראסט', 'השכמות על הספסל. הרימו את האגן עד קו ישר עם הגוף וכווצו את הישבן.'),
  ('glute-bridge', 'glutes', 'bodyweight', 1, 'Glute Bridge', 'גשר ישבן', 'שכבו על הגב עם ברכיים כפופות. הרימו את האגן, כווצו את הישבן ורדו לאט.'),
  ('single-leg-glute-bridge', 'glutes', 'bodyweight', 2, 'Single-leg Glute Bridge', 'גשר ישבן על רגל אחת', 'שכבו על הגב והרימו רגל אחת. דחפו מהעקב השני והרימו את האגן בלי להטות אותו.'),
  ('cable-kickback', 'glutes', 'cable', 2, 'Cable Kickback', 'בעיטה לאחור בכבל', 'חברו את הכבל לקרסול. שלחו את הרגל לאחור בלי להקשית את הגב וחזרו לאט.'),
  ('cable-pull-through', 'glutes', 'cable', 2, 'Cable Pull-through', 'משיכת כבל בין הרגליים', 'עמדו עם הגב לכבל הנמוך. שלחו את האגן לאחור ואז התיישרו תוך כיווץ הישבן.'),
  ('hip-abduction-machine', 'glutes', 'machine', 1, 'Hip Abduction Machine', 'הרחקת ירכיים במכונה', 'שבו עם גב צמוד למשענת. פתחו את הרגליים לצדדים, עצרו לרגע וחזרו לאט.'),
  ('band-lateral-walk', 'glutes', 'band', 1, 'Band Lateral Walk', 'הליכה לצד עם גומייה', 'הניחו גומייה מעל הברכיים וכופפו אותן מעט. צעדו לצד בצעדים קטנים ושמרו על מתח בגומייה.'),

  -- Core
  ('plank', 'core', 'bodyweight', 2, 'Plank', 'פלאנק', 'הישענו על האמות ושמרו על גוף ישר ועל בטן אסופה לאורך כל הזמן.'),
  ('side-plank', 'core', 'bodyweight', 3, 'Side Plank', 'פלאנק צדי', 'הישענו על אמה אחת כשהמרפק מתחת לכתף. הרימו את האגן לקו ישר והחזיקו.'),
  ('crunch', 'core', 'bodyweight', 1, 'Crunch', 'כפיפות בטן', 'שכבו על הגב עם ברכיים כפופות. הרימו את הכתפיים מהרצפה בלי למשוך את הצוואר ורדו לאט.'),
  ('bicycle-crunch', 'core', 'bodyweight', 2, 'Bicycle Crunch', 'כפיפות בטן אופניים', 'קרבו מרפק לברך הנגדית כשהרגל השנייה נמתחת. החליפו צדדים לאט ובשליטה.'),
  ('reverse-crunch', 'core', 'bodyweight', 2, 'Reverse Crunch', 'כפיפות בטן הפוכות', 'שכבו על הגב עם ברכיים מעל האגן. גלגלו את האגן מהרצפה לכיוון החזה ורדו לאט.'),
  ('dead-bug', 'core', 'bodyweight', 1, 'Dead Bug', 'חיפושית הפוכה', 'שכבו על הגב עם ידיים וברכיים למעלה. הורידו יד ורגל נגדיות כשהגב התחתון צמוד לרצפה.'),
  ('bird-dog', 'core', 'bodyweight', 1, 'Bird Dog', 'יד ורגל נגדיות בעמידת שש', 'עמדו על ידיים וברכיים. ישרו יד ורגל נגדיות בלי להזיז את הגב, עצרו והחליפו.'),
  ('leg-raise', 'core', 'bodyweight', 3, 'Lying Leg Raise', 'הרמת רגליים בשכיבה', 'שכבו על הגב. הרימו רגליים ישרות והורידו לאט, כל עוד הגב התחתון נשאר על הרצפה.'),
  ('hanging-leg-raise', 'core', 'bodyweight', 5, 'Hanging Leg Raise', 'הרמת רגליים בתלייה', 'היתלו על המתח והרימו את הרגליים בשליטה, בלי תנופה.'),
  ('hollow-hold', 'core', 'bodyweight', 4, 'Hollow Hold', 'החזקת גוף קעור', 'שכבו על הגב והרימו מעט כתפיים ורגליים. הצמידו את הגב התחתון לרצפה והחזיקו.'),
  ('mountain-climber', 'core', 'bodyweight', 3, 'Mountain Climber', 'מטפס הרים', 'התחילו בתנוחת שכיבת סמיכה. הביאו ברך לכיוון החזה והחליפו רגליים בקצב, עם אגן יציב.'),
  ('russian-twist', 'core', 'medicine_ball', 3, 'Russian Twist', 'סיבובי גו עם כדור כוח', 'שבו עם ברכיים כפופות והישענו מעט לאחור. סובבו את הגו עם הכדור מצד לצד.'),
  ('cable-crunch', 'core', 'cable', 2, 'Cable Crunch', 'כפיפות בטן בכבל', 'כרעו מול הכבל והחזיקו את החבל ליד הראש. גלגלו את הגוף למטה בכוח הבטן וחזרו לאט.'),
  ('pallof-press', 'core', 'cable', 2, 'Pallof Press', 'לחיצת פאלוף', 'עמדו בצד לכבל בגובה החזה. דחפו את הידיים קדימה בלי לתת לגוף להסתובב וחזרו.'),
  ('cable-woodchop', 'core', 'cable', 3, 'Cable Woodchop', 'חטיבת עצים בכבל', 'משכו את הכבל באלכסון מלמעלה לברך הנגדית. הסיבוב מגיע מהגו ומהאגן, והידיים כמעט ישרות.'),
  ('stability-ball-crunch', 'core', 'stability_ball', 2, 'Stability Ball Crunch', 'כפיפות בטן על כדור פיזיו', 'השעינו את הגב התחתון על הכדור. הרימו את הכתפיים בכוח הבטן ורדו לאט.'),
  ('stability-ball-rollout', 'core', 'stability_ball', 3, 'Stability Ball Rollout', 'גלגול כדור פיזיו קדימה', 'כרעו עם אמות על הכדור. גלגלו קדימה עם גב ישר וחזרו בכוח הבטן.'),
  ('stability-ball-knee-tuck', 'core', 'stability_ball', 4, 'Stability Ball Knee Tuck', 'קירוב ברכיים על כדור פיזיו', 'ידיים על הרצפה ושוקיים על הכדור. גלגלו את הכדור עם הברכיים לכיוון החזה וחזרו.'),

  -- Full body
  ('burpee', 'full_body', 'bodyweight', 4, 'Burpee', 'בורפי', 'רדו לתנוחת שכיבת סמיכה, חזרו לכריעה וקפצו למעלה. שמרו על קצב שאפשר להתמיד בו.'),
  ('dumbbell-thruster', 'full_body', 'dumbbell', 4, 'Dumbbell Thruster', 'סקוואט ולחיצת כתפיים', 'החזיקו משקולות בגובה הכתפיים. רדו לסקוואט, ובעלייה דחפו אותן מעל הראש.'),
  ('farmers-carry', 'full_body', 'dumbbell', 2, 'Farmer''s Carry', 'הליכת איכרים', 'לכו זקוף עם משקולת כבדה בכל יד. כתפיים לאחור וצעדים קצרים ויציבים.'),
  ('power-clean', 'full_body', 'barbell', 5, 'Power Clean', 'הנפת מוט לכתפיים', 'התחילו כמו דדליפט, האיצו את המוט קרוב לגוף וקבלו אותו על הכתפיים. מומלץ ללמוד עם מאמן.'),
  ('medicine-ball-slam', 'full_body', 'medicine_ball', 2, 'Medicine Ball Slam', 'הטחת כדור כוח', 'הרימו את הכדור מעל הראש והטיחו אותו בכוח לרצפה לפניכם. הרימו עם גב ישר.'),
  ('wall-ball-throw', 'full_body', 'medicine_ball', 3, 'Wall Ball', 'זריקת כדור כוח לקיר', 'החזיקו כדור מול החזה ורדו לסקוואט. עלו, זרקו אותו גבוה לקיר ותפסו בירידה.'),

  -- Cardio
  ('treadmill-walk', 'cardio', 'machine', 1, 'Treadmill Walk', 'הליכה על הליכון', 'לכו בקצב שמאפשר לדבר. אפשר להוסיף שיפוע להגברת המאמץ.'),
  ('treadmill-run', 'cardio', 'machine', 3, 'Treadmill Run', 'ריצה על הליכון', 'התחילו בהליכה והגבירו בהדרגה. רוצו זקוף בצעדים קלים וסיימו בהליכה.'),
  ('exercise-bike', 'cardio', 'machine', 1, 'Exercise Bike', 'אופני כושר', 'כוונו את המושב כך שהברך כפופה מעט כשהדוושה למטה. דוושו בקצב אחיד.'),
  ('elliptical', 'cardio', 'machine', 1, 'Elliptical', 'אליפטיקל', 'עמדו זקוף עם כל כף הרגל על הדוושה. דחפו עם הרגליים ומשכו עם הידיים בקצב אחיד.'),
  ('rowing-machine', 'cardio', 'machine', 3, 'Rowing Machine', 'מכשיר חתירה', 'דחפו קודם עם הרגליים, אחר כך הישענו מעט לאחור ומשכו לבטן. חזרו בסדר הפוך.');

-- Skips exercises that the coach already has, by either name.
create function private.copy_library_to(p_coach_id uuid) returns void
language sql security definer set search_path = '' as $$
  insert into public.exercises (
    coach_id, name_he, name_en, muscle_group, equipment, difficulty, description, animation
  )
  select p_coach_id, l.name_he, l.name_en, l.muscle_group, l.equipment, l.difficulty,
         l.description, l.animation
  from private.exercise_library l
  where not exists (
    select 1 from public.exercises e
    where e.coach_id = p_coach_id
      and (e.name_he = l.name_he or lower(e.name_en) = lower(l.name_en))
  );
$$;

create function private.give_library_to_new_coach() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  perform private.copy_library_to(new.id);
  return new;
end;
$$;

create trigger on_coach_created
  after insert on public.profiles
  for each row when (new.role = 'coach')
  execute function private.give_library_to_new_coach();

revoke execute on function
  private.copy_library_to(uuid), private.give_library_to_new_coach()
from public;

-- Coaches that are already there: complete their exercises, then add the rest.
update public.exercises e
set equipment = l.equipment, difficulty = l.difficulty, animation = l.animation
from private.exercise_library l
where e.name_he = l.name_he or lower(e.name_en) = lower(l.name_en);

select private.copy_library_to(id) from public.profiles where role = 'coach';

-- Same as before, but the copies keep their equipment, difficulty and animation.
create or replace function public.admin_move_client(p_client_id uuid, p_coach_id uuid)
returns void
language plpgsql security definer set search_path = '' as $$
declare
  v_old_coach_id  uuid;
  v_exercise      public.exercises;
  v_copy_id       uuid;
begin
  if not private.is_admin() then
    raise exception 'not_allowed' using errcode = '42501';
  end if;

  select coach_id into v_old_coach_id from public.profiles
  where id = p_client_id and role = 'client'
  for update;
  if not found then
    raise exception 'client_not_found' using errcode = 'P0002';
  end if;
  if not exists (
    select 1 from public.profiles where id = p_coach_id and role = 'coach' and is_active
  ) then
    raise exception 'coach_not_found' using errcode = 'P0002';
  end if;
  if v_old_coach_id = p_coach_id then
    return;
  end if;

  for v_exercise in
    select e.* from public.exercises e
    where e.coach_id <> p_coach_id
      and exists (
        select 1
        from public.plan_exercises pe
        join public.plan_days pd on pd.id = pe.plan_day_id
        where pe.exercise_id = e.id and pd.client_id = p_client_id
      )
  loop
    -- Reuse an identical exercise, for example from the library. The difficulty
    -- is each coach's own opinion, so it does not have to be the same.
    select e.id into v_copy_id from public.exercises e
    where e.coach_id = p_coach_id
      and (e.name_he, e.name_en, e.muscle_group, e.description, e.video_url)
          is not distinct from
          (v_exercise.name_he, v_exercise.name_en, v_exercise.muscle_group,
           v_exercise.description, v_exercise.video_url)
    order by e.archived_at nulls first
    limit 1;

    if not found then
      insert into public.exercises (
        coach_id, name_he, name_en, muscle_group, description, video_url, archived_at,
        equipment, difficulty, animation
      )
      values (
        p_coach_id, v_exercise.name_he, v_exercise.name_en, v_exercise.muscle_group,
        v_exercise.description, v_exercise.video_url, v_exercise.archived_at,
        v_exercise.equipment, v_exercise.difficulty, v_exercise.animation
      )
      returning id into v_copy_id;
    end if;

    update public.plan_exercises pe set exercise_id = v_copy_id
    from public.plan_days pd
    where pd.id = pe.plan_day_id
      and pd.client_id = p_client_id
      and pe.exercise_id = v_exercise.id;

    update public.workout_logs set exercise_id = v_copy_id
    where client_id = p_client_id and exercise_id = v_exercise.id;
  end loop;

  update public.profiles set coach_id = p_coach_id where id = p_client_id;
end;
$$;

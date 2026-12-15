-- Sample exercise library. Run it in the Supabase SQL editor AFTER creating the
-- coach account. Safe to run again: existing names are skipped.
-- video_url is left empty on purpose, so the coach picks videos he trusts.

do $$
begin
  if not exists (select 1 from public.profiles where role = 'coach') then
    raise exception 'Create the coach account first (see README).';
  end if;
end;
$$;

insert into public.exercises (coach_id, name_he, name_en, muscle_group, description)
select c.id, s.name_he, s.name_en, s.muscle_group::public.muscle_group, s.description
from public.profiles c
cross join (values
  ('לחיצת חזה במוט', 'Bench Press', 'chest', 'שכבו על הספסל עם כפות הרגליים על הרצפה. הורידו את המוט בשליטה לאמצע החזה ודחפו חזרה למעלה.'),
  ('לחיצת חזה בשיפוע חיובי עם משקולות', 'Incline Dumbbell Press', 'chest', 'כוונו את הספסל לשיפוע מתון. דחפו את המשקולות מעל החזה העליון והורידו לאט.'),
  ('שכיבות סמיכה', 'Push-up', 'chest', 'שמרו על גוף ישר מהראש עד העקבים. הורידו את החזה לכיוון הרצפה ודחפו חזרה.'),
  ('פרפר בכבלים', 'Cable Fly', 'chest', 'כפיפה קלה במרפקים. קרבו את הידיים זו לזו מול החזה וחזרו בשליטה.'),
  ('מתח', 'Pull-up', 'back', 'אחזו במוט מעט רחב מהכתפיים. משכו עד שהסנטר מעל המוט ורדו לאט.'),
  ('פולי עליון', 'Lat Pulldown', 'back', 'משכו את המוט לחזה העליון תוך קירוב השכמות, בלי להישען אחורה יותר מדי.'),
  ('חתירה במוט', 'Barbell Row', 'back', 'הטו את הגוף קדימה עם גב ישר. משכו את המוט לכיוון הבטן והורידו בשליטה.'),
  ('חתירה בכבל בישיבה', 'Seated Cable Row', 'back', 'שבו זקוף, משכו את הידית לבטן וקרבו את השכמות.'),
  ('דדליפט', 'Deadlift', 'back', 'המוט קרוב לשוקיים והגב ישר. דחפו את הרצפה עם הרגליים והתיישרו עד עמידה.'),
  ('לחיצת כתפיים עם משקולות', 'Dumbbell Shoulder Press', 'shoulders', 'דחפו את המשקולות מגובה הכתפיים עד מעל הראש, בלי להקשית את הגב.'),
  ('הרחקת כתפיים לצדדים', 'Lateral Raise', 'shoulders', 'הרימו את המשקולות לצדדים עד גובה הכתפיים והורידו לאט.'),
  ('פייס פול', 'Face Pull', 'shoulders', 'משכו את החבל לכיוון הפנים עם מרפקים גבוהים וקרבו את השכמות.'),
  ('כפיפת מרפקים עם משקולות', 'Dumbbell Curl', 'biceps', 'המרפקים צמודים לגוף. הרימו את המשקולות בלי תנופה והורידו לאט.'),
  ('כפיפת פטישים', 'Hammer Curl', 'biceps', 'אחיזה שבה כפות הידיים פונות זו לזו. הרימו והורידו בשליטה.'),
  ('פשיטת מרפקים בפולי', 'Triceps Pushdown', 'triceps', 'המרפקים צמודים לגוף. דחפו למטה עד יישור הידיים וחזרו לאט.'),
  ('מקבילים', 'Dips', 'triceps', 'רדו בשליטה עד כפיפה נוחה במרפקים ודחפו חזרה למעלה.'),
  ('סקוואט במוט', 'Back Squat', 'legs', 'המוט על הגב העליון. רדו כאילו מתיישבים, כשהברכיים בכיוון הבהונות, ועלו חזרה.'),
  ('לחיצת רגליים', 'Leg Press', 'legs', 'הורידו את המשטח בשליטה ודחפו חזרה בלי לנעול את הברכיים.'),
  ('מכרעים בהליכה', 'Walking Lunge', 'legs', 'צעדו קדימה ורדו עד שהברך האחורית קרובה לרצפה. המשיכו לצעד הבא.'),
  ('כפיפת ברכיים במכונה', 'Leg Curl', 'legs', 'כופפו את הברכיים כנגד ההתנגדות וחזרו לאט.'),
  ('הרמת עקבים בעמידה', 'Standing Calf Raise', 'legs', 'עלו על קצות האצבעות, עצרו לרגע למעלה ורדו לאט.'),
  ('דדליפט רומני', 'Romanian Deadlift', 'glutes', 'ברכיים כפופות מעט. שלחו את האגן לאחור עם גב ישר וחזרו לעמידה.'),
  ('היפ ת׳ראסט', 'Hip Thrust', 'glutes', 'השכמות על הספסל. הרימו את האגן עד קו ישר עם הגוף וכווצו את הישבן.'),
  ('פלאנק', 'Plank', 'core', 'הישענו על האמות ושמרו על גוף ישר ועל בטן אסופה לאורך כל הזמן.'),
  ('הרמת רגליים בתלייה', 'Hanging Leg Raise', 'core', 'היתלו על המתח והרימו את הרגליים בשליטה, בלי תנופה.'),
  ('הליכה על הליכון', 'Treadmill Walk', 'cardio', 'לכו בקצב שמאפשר לדבר. אפשר להוסיף שיפוע להגברת המאמץ.')
) as s (name_he, name_en, muscle_group, description)
where c.role = 'coach'
  and not exists (
    select 1 from public.exercises e where e.coach_id = c.id and e.name_he = s.name_he
  );

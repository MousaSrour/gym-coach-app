-- A plan can run for 1 to 4 weeks that repeat. Week 1 starts on plan_starts_on
-- (a Sunday) and on every rotation after it. With one week, every week is the
-- same, as before: existing plans become week 1 of a one-week plan.

alter table public.profiles
  add column plan_weeks smallint not null default 1 check (plan_weeks between 1 and 4),
  add column plan_starts_on date not null default '2026-12-13'
    check (extract(dow from plan_starts_on) = 0);

alter table public.plan_days
  add column week_number smallint not null default 1 check (week_number between 1 and 4);
alter table public.plan_days drop constraint plan_days_client_id_day_of_week_key;
alter table public.plan_days add unique (client_id, week_number, day_of_week);

-- Which week of the plan a date falls in. Also before the start: the weeks
-- simply repeat backwards.
create function private.plan_week(p_weeks smallint, p_starts_on date, p_date date)
returns smallint
language sql immutable set search_path = '' as $$
  select (
    case when p_weeks <= 1 then 1
    else mod(
      mod(((p_date - extract(dow from p_date)::integer) - p_starts_on) / 7, p_weeks::integer)
        + p_weeks,
      p_weeks::integer
    ) + 1
    end
  )::smallint;
$$;

-- The week exists in the client's plan, so no day is saved where nobody sees it.
create function private.fits_plan(p_client_id uuid, p_week_number smallint) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.profiles
    where id = p_client_id and p_week_number <= plan_weeks
  );
$$;

grant insert (week_number) on public.plan_days to authenticated;

drop policy "coach manages own clients' days" on public.plan_days;
create policy "coach manages own clients' days" on public.plan_days
  for all to authenticated
  using (coach_id = (select auth.uid()) and (select private.is_coach()))
  with check (
    coach_id = (select auth.uid())
    and (select private.is_coach())
    and private.is_my_client(client_id)
    and private.fits_plan(client_id, week_number)
  );

-- The plan exercise is the caller's own and belongs to that date's plan day.
create or replace function private.is_my_exercise_on(p_plan_exercise_id uuid, p_date date)
returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1
    from public.plan_exercises pe
    join public.plan_days pd on pd.id = pe.plan_day_id
    join public.profiles c on c.id = pd.client_id
    where pe.id = p_plan_exercise_id
      and pd.client_id = auth.uid()
      and pd.day_of_week = extract(dow from p_date)
      and pd.week_number = private.plan_week(c.plan_weeks, c.plan_starts_on, p_date)
  );
$$;

-- Sets how many weeks the plan has and which of them is running this week.
-- Days in weeks that no longer exist are removed; logged sets keep their copy.
create function public.set_plan_weeks(
  p_client_id     uuid,
  p_weeks         smallint,
  p_current_week  smallint
) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not private.is_coach() or not private.is_my_client(p_client_id) then
    raise exception 'not_allowed' using errcode = '42501';
  end if;
  if p_weeks not between 1 and 4 or p_current_week not between 1 and p_weeks then
    raise exception 'invalid_weeks' using errcode = '22023';
  end if;

  delete from public.plan_days where client_id = p_client_id and week_number > p_weeks;

  update public.profiles
  set plan_weeks = p_weeks,
      plan_starts_on = (private.today() - extract(dow from private.today())::integer)
                       - (p_current_week - 1) * 7
  where id = p_client_id;
end;
$$;

-- Copies a day onto another day, week and/or client. Replaces the version
-- without a week.
drop function public.copy_plan_day(uuid, uuid, smallint, boolean);
create function public.copy_plan_day(
  p_source_day_id        uuid,
  p_target_client_id     uuid,
  p_target_week_number   smallint,
  p_target_day_of_week   smallint,
  p_replace              boolean default false
) returns uuid
language plpgsql security invoker set search_path = '' as $$
declare
  v_source  public.plan_days;
  v_target  uuid;
begin
  if not private.is_coach() then
    raise exception 'not_allowed' using errcode = '42501';
  end if;

  select * into v_source from public.plan_days where id = p_source_day_id;
  if not found then
    raise exception 'day_not_found' using errcode = 'P0002';
  end if;

  select id into v_target from public.plan_days
  where client_id = p_target_client_id
    and week_number = p_target_week_number
    and day_of_week = p_target_day_of_week;

  if v_target = p_source_day_id then
    raise exception 'same_day' using errcode = 'P0001';
  end if;

  if v_target is null then
    insert into public.plan_days (client_id, week_number, day_of_week, title, notes)
    values (
      p_target_client_id, p_target_week_number, p_target_day_of_week,
      v_source.title, v_source.notes
    )
    returning id into v_target;
  else
    if not p_replace
       and exists (select 1 from public.plan_exercises where plan_day_id = v_target) then
      raise exception 'target_not_empty' using errcode = 'P0001';
    end if;
    delete from public.plan_exercises where plan_day_id = v_target;
    update public.plan_days set title = v_source.title, notes = v_source.notes
    where id = v_target;
  end if;

  insert into public.plan_exercises (
    plan_day_id, exercise_id, position, sets, reps_min, reps_max,
    duration_seconds, weight_kg, rest_seconds, notes
  )
  select v_target, exercise_id, position, sets, reps_min, reps_max,
         duration_seconds, weight_kg, rest_seconds, notes
  from public.plan_exercises where plan_day_id = p_source_day_id;

  return v_target;
end;
$$;

revoke execute on function
  private.plan_week(smallint, date, date),
  private.fits_plan(uuid, smallint),
  public.set_plan_weeks(uuid, smallint, smallint),
  public.copy_plan_day(uuid, uuid, smallint, smallint, boolean)
from public, anon, authenticated;
grant execute on function
  private.plan_week(smallint, date, date),
  private.fits_plan(uuid, smallint)
to authenticated;
grant execute on function
  public.set_plan_weeks(uuid, smallint, smallint),
  public.copy_plan_day(uuid, uuid, smallint, smallint, boolean)
to authenticated;

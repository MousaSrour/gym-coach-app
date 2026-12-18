-- Kinds of equipment and a group for stretching, used by the exercises that
-- the next migration adds. New enum values must be committed before they are
-- used, so they get a migration of their own.

alter type public.equipment add value 'kettlebell' before 'other';
alter type public.equipment add value 'trx' before 'other';
alter type public.equipment add value 'bosu' before 'other';
alter type public.equipment add value 'plyo_box' before 'other';
alter type public.equipment add value 'battle_rope' before 'other';
-- Agility ladder, cones and hurdles.
alter type public.equipment add value 'agility' before 'other';

-- Stretching and mobility.
alter type public.muscle_group add value 'mobility' before 'other';

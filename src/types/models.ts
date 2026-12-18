import type { Database } from './database.types';

type Tables = Database['public']['Tables'];

export type Profile = Tables['profiles']['Row'];
export type UserRole = Database['public']['Enums']['user_role'];
export type MuscleGroup = Database['public']['Enums']['muscle_group'];
export type Equipment = Database['public']['Enums']['equipment'];
export type Exercise = Tables['exercises']['Row'];
export type Invite = Tables['invites']['Row'];
export type CoachDetails = Tables['coach_details']['Row'];
export type ClientDetails = Tables['client_details']['Row'];
/** Without the copy of the answers, which the API does not return. */
export type ClientDeclaration = Omit<Tables['client_declarations']['Row'], 'answers'>;
export type ClientWeight = Tables['client_weights']['Row'];
export type PlanDay = Tables['plan_days']['Row'];
export type PlanExercise = Tables['plan_exercises']['Row'];
export type WorkoutLog = Tables['workout_logs']['Row'];

// Mirrors supabase/migrations in the format of `supabase gen types typescript`.
// Regenerate with `npm run gen:types` after every schema change; do not add
// hand-written helpers here (they belong in ./models.ts).

export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type Database = {
  public: {
    Tables: {
      client_declarations: {
        Row: {
          accepted_at: string;
          answers: Json;
          client_id: string;
          id: string;
          language: string;
          version: string;
        };
        Insert: {
          accepted_at?: string;
          answers: Json;
          client_id: string;
          id?: string;
          language: string;
          version: string;
        };
        Update: {
          accepted_at?: string;
          answers?: Json;
          client_id?: string;
          id?: string;
          language?: string;
          version?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'client_declarations_client_id_fkey';
            columns: ['client_id'];
            isOneToOne: false;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
        ];
      };
      client_details: {
        Row: {
          allergies: string;
          birth_date: string;
          client_id: string;
          conditions: string;
          days_per_week: number;
          disabilities: string;
          experience: Database['public']['Enums']['training_experience'];
          goal: Database['public']['Enums']['training_goal'];
          health_consent_at: string;
          height_cm: number;
          home_equipment: string;
          injuries: string;
          other_notes: string;
          place: Database['public']['Enums']['training_place'];
          updated_at: string;
        };
        Insert: {
          allergies?: string;
          birth_date: string;
          client_id: string;
          conditions?: string;
          days_per_week: number;
          disabilities?: string;
          experience: Database['public']['Enums']['training_experience'];
          goal: Database['public']['Enums']['training_goal'];
          health_consent_at?: string;
          height_cm: number;
          home_equipment?: string;
          injuries?: string;
          other_notes?: string;
          place: Database['public']['Enums']['training_place'];
          updated_at?: string;
        };
        Update: {
          allergies?: string;
          birth_date?: string;
          client_id?: string;
          conditions?: string;
          days_per_week?: number;
          disabilities?: string;
          experience?: Database['public']['Enums']['training_experience'];
          goal?: Database['public']['Enums']['training_goal'];
          health_consent_at?: string;
          height_cm?: number;
          home_equipment?: string;
          injuries?: string;
          other_notes?: string;
          place?: Database['public']['Enums']['training_place'];
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'client_details_client_id_fkey';
            columns: ['client_id'];
            isOneToOne: true;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
        ];
      };
      coach_details: {
        Row: {
          bio: string;
          certification: string;
          certification_number: string;
          city: string;
          coach_id: string;
          created_at: string;
          gym: string;
          phone: string;
          plan: string;
        };
        Insert: {
          bio?: string;
          certification?: string;
          certification_number?: string;
          city?: string;
          coach_id: string;
          created_at?: string;
          gym?: string;
          phone?: string;
          plan?: string;
        };
        Update: {
          bio?: string;
          certification?: string;
          certification_number?: string;
          city?: string;
          coach_id?: string;
          created_at?: string;
          gym?: string;
          phone?: string;
          plan?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'coach_details_coach_id_fkey';
            columns: ['coach_id'];
            isOneToOne: true;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
        ];
      };
      client_weights: {
        Row: {
          client_id: string;
          measured_on: string;
          weight_kg: number;
        };
        Insert: {
          client_id: string;
          measured_on: string;
          weight_kg: number;
        };
        Update: {
          client_id?: string;
          measured_on?: string;
          weight_kg?: number;
        };
        Relationships: [
          {
            foreignKeyName: 'client_weights_client_id_fkey';
            columns: ['client_id'];
            isOneToOne: false;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
        ];
      };
      exercises: {
        Row: {
          animation: string | null;
          archived_at: string | null;
          coach_id: string;
          created_at: string;
          description: string;
          difficulty: number;
          equipment: Database['public']['Enums']['equipment'];
          id: string;
          muscle_group: Database['public']['Enums']['muscle_group'];
          name_en: string | null;
          name_he: string;
          video_url: string | null;
        };
        Insert: {
          animation?: string | null;
          archived_at?: string | null;
          coach_id?: string;
          created_at?: string;
          description?: string;
          difficulty?: number;
          equipment?: Database['public']['Enums']['equipment'];
          id?: string;
          muscle_group?: Database['public']['Enums']['muscle_group'];
          name_en?: string | null;
          name_he: string;
          video_url?: string | null;
        };
        Update: {
          animation?: string | null;
          archived_at?: string | null;
          coach_id?: string;
          created_at?: string;
          description?: string;
          difficulty?: number;
          equipment?: Database['public']['Enums']['equipment'];
          id?: string;
          muscle_group?: Database['public']['Enums']['muscle_group'];
          name_en?: string | null;
          name_he?: string;
          video_url?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: 'exercises_coach_id_fkey';
            columns: ['coach_id'];
            isOneToOne: false;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
        ];
      };
      invites: {
        Row: {
          client_name: string;
          coach_id: string;
          code: string;
          created_at: string;
          expires_at: string;
          id: string;
          used_at: string | null;
          used_by: string | null;
        };
        Insert: {
          client_name: string;
          coach_id?: string;
          code?: string;
          created_at?: string;
          expires_at?: string;
          id?: string;
          used_at?: string | null;
          used_by?: string | null;
        };
        Update: {
          client_name?: string;
          coach_id?: string;
          code?: string;
          created_at?: string;
          expires_at?: string;
          id?: string;
          used_at?: string | null;
          used_by?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: 'invites_coach_id_fkey';
            columns: ['coach_id'];
            isOneToOne: false;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'invites_used_by_fkey';
            columns: ['used_by'];
            isOneToOne: false;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
        ];
      };
      plan_days: {
        Row: {
          client_id: string;
          coach_id: string;
          created_at: string;
          day_of_week: number;
          id: string;
          notes: string;
          title: string;
          week_number: number;
        };
        Insert: {
          client_id: string;
          coach_id?: string;
          created_at?: string;
          day_of_week: number;
          id?: string;
          notes?: string;
          title?: string;
          week_number?: number;
        };
        Update: {
          client_id?: string;
          coach_id?: string;
          created_at?: string;
          day_of_week?: number;
          id?: string;
          notes?: string;
          title?: string;
          week_number?: number;
        };
        Relationships: [
          {
            foreignKeyName: 'plan_days_client_id_coach_id_fkey';
            columns: ['client_id', 'coach_id'];
            isOneToOne: false;
            referencedRelation: 'profiles';
            referencedColumns: ['id', 'coach_id'];
          },
        ];
      };
      plan_exercises: {
        Row: {
          added_by: string | null;
          duration_seconds: number | null;
          exercise_id: string;
          id: string;
          notes: string;
          plan_day_id: string;
          position: number;
          reps_max: number | null;
          reps_min: number | null;
          rest_seconds: number;
          sets: number;
          weight_kg: number | null;
        };
        Insert: {
          added_by?: string | null;
          duration_seconds?: number | null;
          exercise_id: string;
          id?: string;
          notes?: string;
          plan_day_id: string;
          position: number;
          reps_max?: number | null;
          reps_min?: number | null;
          rest_seconds?: number;
          sets: number;
          weight_kg?: number | null;
        };
        Update: {
          added_by?: string | null;
          duration_seconds?: number | null;
          exercise_id?: string;
          id?: string;
          notes?: string;
          plan_day_id?: string;
          position?: number;
          reps_max?: number | null;
          reps_min?: number | null;
          rest_seconds?: number;
          sets?: number;
          weight_kg?: number | null;
        };
        Relationships: [
          {
            foreignKeyName: 'plan_exercises_added_by_fkey';
            columns: ['added_by'];
            isOneToOne: false;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'plan_exercises_exercise_id_fkey';
            columns: ['exercise_id'];
            isOneToOne: false;
            referencedRelation: 'exercises';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'plan_exercises_plan_day_id_fkey';
            columns: ['plan_day_id'];
            isOneToOne: false;
            referencedRelation: 'plan_days';
            referencedColumns: ['id'];
          },
        ];
      };
      profiles: {
        Row: {
          coach_id: string | null;
          created_at: string;
          full_name: string;
          id: string;
          awaiting_approval: boolean;
          is_active: boolean;
          locale: string;
          plan_starts_on: string;
          plan_weeks: number;
          role: Database['public']['Enums']['user_role'];
        };
        Insert: {
          coach_id?: string | null;
          created_at?: string;
          full_name: string;
          id: string;
          awaiting_approval?: boolean;
          is_active?: boolean;
          locale?: string;
          plan_starts_on?: string;
          plan_weeks?: number;
          role: Database['public']['Enums']['user_role'];
        };
        Update: {
          coach_id?: string | null;
          created_at?: string;
          full_name?: string;
          id?: string;
          awaiting_approval?: boolean;
          is_active?: boolean;
          locale?: string;
          plan_starts_on?: string;
          plan_weeks?: number;
          role?: Database['public']['Enums']['user_role'];
        };
        Relationships: [
          {
            foreignKeyName: 'profiles_coach_id_fkey';
            columns: ['coach_id'];
            isOneToOne: false;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
        ];
      };
      workout_logs: {
        Row: {
          client_id: string;
          completed_at: string;
          day_title: string;
          duration_done: number | null;
          exercise_id: string | null;
          exercise_name_en: string | null;
          exercise_name_he: string;
          id: string;
          performed_on: string;
          plan_exercise_id: string | null;
          planned_duration_seconds: number | null;
          planned_reps_max: number | null;
          planned_reps_min: number | null;
          planned_sets: number;
          planned_weight_kg: number | null;
          reps_done: number | null;
          set_number: number;
          weight_done: number | null;
        };
        Insert: {
          client_id?: string;
          completed_at?: string;
          day_title: string;
          duration_done?: number | null;
          exercise_id?: string | null;
          exercise_name_en?: string | null;
          exercise_name_he: string;
          id?: string;
          performed_on: string;
          plan_exercise_id?: string | null;
          planned_duration_seconds?: number | null;
          planned_reps_max?: number | null;
          planned_reps_min?: number | null;
          planned_sets: number;
          planned_weight_kg?: number | null;
          reps_done?: number | null;
          set_number: number;
          weight_done?: number | null;
        };
        Update: {
          client_id?: string;
          completed_at?: string;
          day_title?: string;
          duration_done?: number | null;
          exercise_id?: string | null;
          exercise_name_en?: string | null;
          exercise_name_he?: string;
          id?: string;
          performed_on?: string;
          plan_exercise_id?: string | null;
          planned_duration_seconds?: number | null;
          planned_reps_max?: number | null;
          planned_reps_min?: number | null;
          planned_sets?: number;
          planned_weight_kg?: number | null;
          reps_done?: number | null;
          set_number?: number;
          weight_done?: number | null;
        };
        Relationships: [
          {
            foreignKeyName: 'workout_logs_client_id_fkey';
            columns: ['client_id'];
            isOneToOne: false;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'workout_logs_exercise_id_fkey';
            columns: ['exercise_id'];
            isOneToOne: false;
            referencedRelation: 'exercises';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'workout_logs_plan_exercise_id_fkey';
            columns: ['plan_exercise_id'];
            isOneToOne: false;
            referencedRelation: 'plan_exercises';
            referencedColumns: ['id'];
          },
        ];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      admin_move_client: {
        Args: { p_client_id: string; p_coach_id: string };
        Returns: undefined;
      };
      admin_approve_coach: {
        Args: { p_coach_id: string };
        Returns: undefined;
      };
      admin_decline_coach: {
        Args: { p_coach_id: string };
        Returns: undefined;
      };
      admin_people: {
        Args: never;
        Returns: {
          awaiting_approval: boolean;
          coach_id: string;
          created_at: string;
          email: string;
          full_name: string;
          has_details: boolean;
          id: string;
          is_active: boolean;
          last_workout_on: string;
          role: Database['public']['Enums']['user_role'];
          training_days: number;
          workouts_in_week: number;
        }[];
      };
      admin_set_active: {
        Args: { p_is_active: boolean; p_user_id: string };
        Returns: undefined;
      };
      check_invite: {
        Args: { p_code: string };
        Returns: {
          client_name: string;
          coach_name: string;
          role: Database['public']['Enums']['user_role'];
        }[];
      };
      copy_plan_day: {
        Args: {
          p_replace?: boolean;
          p_source_day_id: string;
          p_target_client_id: string;
          p_target_day_of_week: number;
          p_target_week_number: number;
        };
        Returns: string;
      };
      set_plan_weeks: {
        Args: { p_client_id: string; p_current_week: number; p_weeks: number };
        Returns: undefined;
      };
      log_set: {
        Args: {
          p_duration_done?: number;
          p_performed_on: string;
          p_plan_exercise_id: string;
          p_reps_done?: number;
          p_set_number: number;
          p_weight_done?: number;
        };
        Returns: undefined;
      };
      ping: { Args: never; Returns: boolean };
      reorder_plan_exercises: {
        Args: { p_ids: string[]; p_plan_day_id: string };
        Returns: undefined;
      };
      save_my_details: {
        Args: {
          p_allergies: string;
          p_birth_date: string;
          p_conditions: string;
          p_days_per_week: number;
          p_declaration_accepted: boolean;
          p_declaration_language: string;
          p_declaration_version: string;
          p_disabilities: string;
          p_experience: Database['public']['Enums']['training_experience'];
          p_goal: Database['public']['Enums']['training_goal'];
          p_health_consent: boolean;
          p_height_cm: number;
          p_home_equipment: string;
          p_injuries: string;
          p_other_notes: string;
          p_place: Database['public']['Enums']['training_place'];
          p_weight_kg: number;
        };
        Returns: undefined;
      };
      set_client_active: {
        Args: { p_client_id: string; p_is_active: boolean };
        Returns: undefined;
      };
    };
    Enums: {
      equipment:
        | 'bodyweight'
        | 'barbell'
        | 'dumbbell'
        | 'machine'
        | 'cable'
        | 'band'
        | 'stability_ball'
        | 'medicine_ball'
        | 'kettlebell'
        | 'trx'
        | 'bosu'
        | 'plyo_box'
        | 'battle_rope'
        | 'agility'
        | 'other';
      muscle_group:
        | 'chest'
        | 'back'
        | 'shoulders'
        | 'biceps'
        | 'triceps'
        | 'legs'
        | 'glutes'
        | 'core'
        | 'cardio'
        | 'full_body'
        | 'mobility'
        | 'other';
      training_experience: 'none' | 'under_a_year' | 'over_a_year';
      training_goal: 'lose_weight' | 'build_muscle' | 'get_stronger' | 'get_fitter' | 'other';
      training_place: 'gym' | 'home' | 'both';
      user_role: 'coach' | 'client' | 'admin';
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};

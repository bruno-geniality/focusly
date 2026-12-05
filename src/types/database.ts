// Generated from the live Supabase schema. Regenerate with `pnpm db:types`
// after every migration; do not edit by hand.

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  __InternalSupabase: {
    PostgrestVersion: "13.0.5"
  }
  public: {
    Tables: {
      daily_plans: {
        Row: {
          created_at: string
          id: string
          plan_date: string
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          plan_date: string
          updated_at?: string
          user_id?: string
        }
        Update: {
          created_at?: string
          id?: string
          plan_date?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      daily_priorities: {
        Row: {
          created_at: string
          daily_plan_id: string
          id: string
          position: number
          task_id: string
          user_id: string
        }
        Insert: {
          created_at?: string
          daily_plan_id: string
          id?: string
          position: number
          task_id: string
          user_id?: string
        }
        Update: {
          created_at?: string
          daily_plan_id?: string
          id?: string
          position?: number
          task_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "daily_priorities_plan_fk"
            columns: ["daily_plan_id", "user_id"]
            isOneToOne: false
            referencedRelation: "daily_plans"
            referencedColumns: ["id", "user_id"]
          },
          {
            foreignKeyName: "daily_priorities_task_fk"
            columns: ["task_id", "user_id"]
            isOneToOne: false
            referencedRelation: "tasks"
            referencedColumns: ["id", "user_id"]
          },
        ]
      }
      distractions: {
        Row: {
          created_at: string
          focus_session_id: string
          id: string
          note: string
          reviewed_at: string | null
          user_id: string
        }
        Insert: {
          created_at?: string
          focus_session_id: string
          id?: string
          note: string
          reviewed_at?: string | null
          user_id?: string
        }
        Update: {
          created_at?: string
          focus_session_id?: string
          id?: string
          note?: string
          reviewed_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "distractions_session_fk"
            columns: ["focus_session_id", "user_id"]
            isOneToOne: false
            referencedRelation: "focus_sessions"
            referencedColumns: ["id", "user_id"]
          },
        ]
      }
      focus_sessions: {
        Row: {
          accumulated_seconds: number
          actual_seconds: number | null
          created_at: string
          current_segment_started_at: string | null
          ended_at: string | null
          id: string
          paused_at: string | null
          session_type: Database["public"]["Enums"]["focus_session_type"]
          started_at: string
          status: Database["public"]["Enums"]["focus_session_status"]
          target_seconds: number
          task_id: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          accumulated_seconds?: number
          actual_seconds?: number | null
          created_at?: string
          current_segment_started_at?: string | null
          ended_at?: string | null
          id?: string
          paused_at?: string | null
          session_type?: Database["public"]["Enums"]["focus_session_type"]
          started_at?: string
          status?: Database["public"]["Enums"]["focus_session_status"]
          target_seconds: number
          task_id?: string | null
          updated_at?: string
          user_id?: string
        }
        Update: {
          accumulated_seconds?: number
          actual_seconds?: number | null
          created_at?: string
          current_segment_started_at?: string | null
          ended_at?: string | null
          id?: string
          paused_at?: string | null
          session_type?: Database["public"]["Enums"]["focus_session_type"]
          started_at?: string
          status?: Database["public"]["Enums"]["focus_session_status"]
          target_seconds?: number
          task_id?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "focus_sessions_task_fk"
            columns: ["task_id", "user_id"]
            isOneToOne: false
            referencedRelation: "tasks"
            referencedColumns: ["id", "user_id"]
          },
        ]
      }
      profiles: {
        Row: {
          available_weekdays: number[] | null
          context_type: Database["public"]["Enums"]["context_type"] | null
          created_at: string
          day_end_time: string | null
          day_start_time: string | null
          display_name: string | null
          focus_minutes: number
          id: string
          locale: string
          long_break_interval: number
          long_break_minutes: number
          onboarding_completed_at: string | null
          onboarding_step: number
          productivity_goals: string[]
          short_break_minutes: number
          theme: string
          timezone: string
          updated_at: string
        }
        Insert: {
          available_weekdays?: number[] | null
          context_type?: Database["public"]["Enums"]["context_type"] | null
          created_at?: string
          day_end_time?: string | null
          day_start_time?: string | null
          display_name?: string | null
          focus_minutes?: number
          id: string
          locale?: string
          long_break_interval?: number
          long_break_minutes?: number
          onboarding_completed_at?: string | null
          onboarding_step?: number
          productivity_goals?: string[]
          short_break_minutes?: number
          theme?: string
          timezone?: string
          updated_at?: string
        }
        Update: {
          available_weekdays?: number[] | null
          context_type?: Database["public"]["Enums"]["context_type"] | null
          created_at?: string
          day_end_time?: string | null
          day_start_time?: string | null
          display_name?: string | null
          focus_minutes?: number
          id?: string
          locale?: string
          long_break_interval?: number
          long_break_minutes?: number
          onboarding_completed_at?: string | null
          onboarding_step?: number
          productivity_goals?: string[]
          short_break_minutes?: number
          theme?: string
          timezone?: string
          updated_at?: string
        }
        Relationships: []
      }
      tasks: {
        Row: {
          category: string | null
          completed_at: string | null
          created_at: string
          description: string | null
          due_date: string | null
          estimated_minutes: number | null
          id: string
          planned_date: string | null
          priority: Database["public"]["Enums"]["task_priority"] | null
          status: Database["public"]["Enums"]["task_status"]
          title: string
          updated_at: string
          user_id: string
        }
        Insert: {
          category?: string | null
          completed_at?: string | null
          created_at?: string
          description?: string | null
          due_date?: string | null
          estimated_minutes?: number | null
          id?: string
          planned_date?: string | null
          priority?: Database["public"]["Enums"]["task_priority"] | null
          status?: Database["public"]["Enums"]["task_status"]
          title: string
          updated_at?: string
          user_id?: string
        }
        Update: {
          category?: string | null
          completed_at?: string | null
          created_at?: string
          description?: string | null
          due_date?: string | null
          estimated_minutes?: number | null
          id?: string
          planned_date?: string | null
          priority?: Database["public"]["Enums"]["task_priority"] | null
          status?: Database["public"]["Enums"]["task_status"]
          title?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      context_type: "student" | "professional" | "both" | "other"
      focus_session_status: "running" | "paused" | "completed" | "cancelled"
      focus_session_type: "focus" | "short_break" | "long_break"
      task_priority: "low" | "medium" | "high"
      task_status: "inbox" | "todo" | "in_progress" | "completed" | "archived"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type PublicSchema = Database["public"]

export type Tables<T extends keyof PublicSchema["Tables"]> = PublicSchema["Tables"][T]["Row"]
export type TablesInsert<T extends keyof PublicSchema["Tables"]> =
  PublicSchema["Tables"][T]["Insert"]
export type TablesUpdate<T extends keyof PublicSchema["Tables"]> =
  PublicSchema["Tables"][T]["Update"]
export type Enums<T extends keyof PublicSchema["Enums"]> = PublicSchema["Enums"][T]

export const Constants = {
  public: {
    Enums: {
      context_type: ["student", "professional", "both", "other"],
      focus_session_status: ["running", "paused", "completed", "cancelled"],
      focus_session_type: ["focus", "short_break", "long_break"],
      task_priority: ["low", "medium", "high"],
      task_status: ["inbox", "todo", "in_progress", "completed", "archived"],
    },
  },
} as const

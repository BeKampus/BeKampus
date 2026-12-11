export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  graphql_public: {
    Tables: {
      [_ in never]: never
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      graphql: {
        Args: {
          extensions?: Json
          operationName?: string
          query?: string
          variables?: Json
        }
        Returns: Json
      }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
  public: {
    Tables: {
      campuses: {
        Row: {
          id: number
          institution_id: number
          name: string
          slug: string
        }
        ComputedFields: never
        Insert: {
          id?: never
          institution_id: number
          name: string
          slug: string
        }
        Update: {
          id?: never
          institution_id?: number
          name?: string
          slug?: string
        }
        Relationships: [
          {
            foreignKeyName: "campuses_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "institutions"
            referencedColumns: ["id"]
          },
        ]
      }
      communities: {
        Row: {
          banner_url: string | null
          contact_email: string | null
          created_at: string
          description: string | null
          id: number
          kind: Database["public"]["Enums"]["community_kind"]
          links: NonNullable<Json>
          logo_url: string | null
          name: string
          slug: string
          status: Database["public"]["Enums"]["community_status"]
        }
        ComputedFields: never
        Insert: {
          banner_url?: string | null
          contact_email?: string | null
          created_at?: string
          description?: string | null
          id?: never
          kind: Database["public"]["Enums"]["community_kind"]
          links?: NonNullable<Json>
          logo_url?: string | null
          name: string
          slug: string
          status?: Database["public"]["Enums"]["community_status"]
        }
        Update: {
          banner_url?: string | null
          contact_email?: string | null
          created_at?: string
          description?: string | null
          id?: never
          kind?: Database["public"]["Enums"]["community_kind"]
          links?: NonNullable<Json>
          logo_url?: string | null
          name?: string
          slug?: string
          status?: Database["public"]["Enums"]["community_status"]
        }
        Relationships: []
      }
      community_application_campuses: {
        Row: {
          application_id: number
          campus_id: number
        }
        ComputedFields: never
        Insert: {
          application_id: number
          campus_id: number
        }
        Update: {
          application_id?: number
          campus_id?: number
        }
        Relationships: [
          {
            foreignKeyName: "community_application_campuses_application_id_fkey"
            columns: ["application_id"]
            isOneToOne: false
            referencedRelation: "community_applications"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "community_application_campuses_campus_id_fkey"
            columns: ["campus_id"]
            isOneToOne: false
            referencedRelation: "campuses"
            referencedColumns: ["id"]
          },
        ]
      }
      community_application_topics: {
        Row: {
          application_id: number
          topic_id: number
        }
        ComputedFields: never
        Insert: {
          application_id: number
          topic_id: number
        }
        Update: {
          application_id?: number
          topic_id?: number
        }
        Relationships: [
          {
            foreignKeyName: "community_application_topics_application_id_fkey"
            columns: ["application_id"]
            isOneToOne: false
            referencedRelation: "community_applications"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "community_application_topics_topic_id_fkey"
            columns: ["topic_id"]
            isOneToOne: false
            referencedRelation: "topics"
            referencedColumns: ["id"]
          },
        ]
      }
      community_applications: {
        Row: {
          applicant_id: string
          community_name: string
          created_at: string
          created_community_id: number | null
          description: string | null
          id: number
          justification: string | null
          kind: Database["public"]["Enums"]["community_kind"]
          reviewed_at: string | null
          reviewed_by: string | null
          status: Database["public"]["Enums"]["application_status"]
        }
        ComputedFields: never
        Insert: {
          applicant_id?: string
          community_name: string
          created_at?: string
          created_community_id?: number | null
          description?: string | null
          id?: never
          justification?: string | null
          kind: Database["public"]["Enums"]["community_kind"]
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: Database["public"]["Enums"]["application_status"]
        }
        Update: {
          applicant_id?: string
          community_name?: string
          created_at?: string
          created_community_id?: number | null
          description?: string | null
          id?: never
          justification?: string | null
          kind?: Database["public"]["Enums"]["community_kind"]
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: Database["public"]["Enums"]["application_status"]
        }
        Relationships: [
          {
            foreignKeyName: "community_applications_applicant_id_fkey"
            columns: ["applicant_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "community_applications_created_community_id_fkey"
            columns: ["created_community_id"]
            isOneToOne: false
            referencedRelation: "communities"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "community_applications_reviewed_by_fkey"
            columns: ["reviewed_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      community_campuses: {
        Row: {
          campus_id: number
          community_id: number
        }
        ComputedFields: never
        Insert: {
          campus_id: number
          community_id: number
        }
        Update: {
          campus_id?: number
          community_id?: number
        }
        Relationships: [
          {
            foreignKeyName: "community_campuses_campus_id_fkey"
            columns: ["campus_id"]
            isOneToOne: false
            referencedRelation: "campuses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "community_campuses_community_id_fkey"
            columns: ["community_id"]
            isOneToOne: false
            referencedRelation: "communities"
            referencedColumns: ["id"]
          },
        ]
      }
      community_follows: {
        Row: {
          community_id: number
          created_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          community_id: number
          created_at?: string
          user_id?: string
        }
        Update: {
          community_id?: number
          created_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "community_follows_community_id_fkey"
            columns: ["community_id"]
            isOneToOne: false
            referencedRelation: "communities"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "community_follows_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      community_memberships: {
        Row: {
          community_id: number
          created_at: string
          role: Database["public"]["Enums"]["membership_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          community_id: number
          created_at?: string
          role: Database["public"]["Enums"]["membership_role"]
          user_id: string
        }
        Update: {
          community_id?: number
          created_at?: string
          role?: Database["public"]["Enums"]["membership_role"]
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "community_memberships_community_id_fkey"
            columns: ["community_id"]
            isOneToOne: false
            referencedRelation: "communities"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "community_memberships_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      community_team_invitations: {
        Row: {
          community_id: number
          created_at: string
          id: number
          invited_by: string | null
          invited_email: string
          responded_at: string | null
          role: Database["public"]["Enums"]["membership_role"]
          status: Database["public"]["Enums"]["invitation_status"]
        }
        ComputedFields: never
        Insert: {
          community_id: number
          created_at?: string
          id?: never
          invited_by?: string | null
          invited_email: string
          responded_at?: string | null
          role?: Database["public"]["Enums"]["membership_role"]
          status?: Database["public"]["Enums"]["invitation_status"]
        }
        Update: {
          community_id?: number
          created_at?: string
          id?: never
          invited_by?: string | null
          invited_email?: string
          responded_at?: string | null
          role?: Database["public"]["Enums"]["membership_role"]
          status?: Database["public"]["Enums"]["invitation_status"]
        }
        Relationships: [
          {
            foreignKeyName: "community_team_invitations_community_id_fkey"
            columns: ["community_id"]
            isOneToOne: false
            referencedRelation: "communities"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "community_team_invitations_invited_by_fkey"
            columns: ["invited_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      community_topics: {
        Row: {
          community_id: number
          topic_id: number
        }
        ComputedFields: never
        Insert: {
          community_id: number
          topic_id: number
        }
        Update: {
          community_id?: number
          topic_id?: number
        }
        Relationships: [
          {
            foreignKeyName: "community_topics_community_id_fkey"
            columns: ["community_id"]
            isOneToOne: false
            referencedRelation: "communities"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "community_topics_topic_id_fkey"
            columns: ["topic_id"]
            isOneToOne: false
            referencedRelation: "topics"
            referencedColumns: ["id"]
          },
        ]
      }
      event_audience_institutions: {
        Row: {
          event_id: number
          institution_id: number
        }
        ComputedFields: never
        Insert: {
          event_id: number
          institution_id: number
        }
        Update: {
          event_id?: number
          institution_id?: number
        }
        Relationships: [
          {
            foreignKeyName: "event_audience_institutions_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "event_audience_institutions_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "institutions"
            referencedColumns: ["id"]
          },
        ]
      }
      event_interests: {
        Row: {
          created_at: string
          event_id: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          event_id: number
          user_id?: string
        }
        Update: {
          created_at?: string
          event_id?: number
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "event_interests_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "event_interests_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      event_topics: {
        Row: {
          event_id: number
          topic_id: number
        }
        ComputedFields: never
        Insert: {
          event_id: number
          topic_id: number
        }
        Update: {
          event_id?: number
          topic_id?: number
        }
        Relationships: [
          {
            foreignKeyName: "event_topics_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "event_topics_topic_id_fkey"
            columns: ["topic_id"]
            isOneToOne: false
            referencedRelation: "topics"
            referencedColumns: ["id"]
          },
        ]
      }
      events: {
        Row: {
          attendance_mode: Database["public"]["Enums"]["attendance_mode"]
          audience: Database["public"]["Enums"]["event_audience"]
          campus_id: number | null
          capacity: number | null
          community_id: number
          cover_url: string | null
          created_at: string
          created_by: string | null
          description: string | null
          ends_at: string | null
          external_registration_url: string | null
          format: Database["public"]["Enums"]["event_format"]
          id: number
          is_moderated: boolean
          location: string | null
          online_url: string | null
          starts_at: string
          status: Database["public"]["Enums"]["event_status"]
          title: string
          visibility: Database["public"]["Enums"]["event_visibility"]
        }
        ComputedFields: never
        Insert: {
          attendance_mode?: Database["public"]["Enums"]["attendance_mode"]
          audience?: Database["public"]["Enums"]["event_audience"]
          campus_id?: number | null
          capacity?: number | null
          community_id: number
          cover_url?: string | null
          created_at?: string
          created_by?: string | null
          description?: string | null
          ends_at?: string | null
          external_registration_url?: string | null
          format: Database["public"]["Enums"]["event_format"]
          id?: never
          is_moderated?: boolean
          location?: string | null
          online_url?: string | null
          starts_at: string
          status?: Database["public"]["Enums"]["event_status"]
          title: string
          visibility?: Database["public"]["Enums"]["event_visibility"]
        }
        Update: {
          attendance_mode?: Database["public"]["Enums"]["attendance_mode"]
          audience?: Database["public"]["Enums"]["event_audience"]
          campus_id?: number | null
          capacity?: number | null
          community_id?: number
          cover_url?: string | null
          created_at?: string
          created_by?: string | null
          description?: string | null
          ends_at?: string | null
          external_registration_url?: string | null
          format?: Database["public"]["Enums"]["event_format"]
          id?: never
          is_moderated?: boolean
          location?: string | null
          online_url?: string | null
          starts_at?: string
          status?: Database["public"]["Enums"]["event_status"]
          title?: string
          visibility?: Database["public"]["Enums"]["event_visibility"]
        }
        Relationships: [
          {
            foreignKeyName: "events_community_id_campus_id_fkey"
            columns: ["community_id", "campus_id"]
            isOneToOne: false
            referencedRelation: "community_campuses"
            referencedColumns: ["community_id", "campus_id"]
          },
          {
            foreignKeyName: "events_community_id_fkey"
            columns: ["community_id"]
            isOneToOne: false
            referencedRelation: "communities"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "events_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      institution_email_domains: {
        Row: {
          domain: string
          institution_id: number
        }
        ComputedFields: never
        Insert: {
          domain: string
          institution_id: number
        }
        Update: {
          domain?: string
          institution_id?: number
        }
        Relationships: [
          {
            foreignKeyName: "institution_email_domains_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "institutions"
            referencedColumns: ["id"]
          },
        ]
      }
      institutions: {
        Row: {
          id: number
          name: string
          slug: string
        }
        ComputedFields: never
        Insert: {
          id?: never
          name: string
          slug: string
        }
        Update: {
          id?: never
          name?: string
          slug?: string
        }
        Relationships: []
      }
      platform_admins: {
        Row: {
          user_id: string
        }
        ComputedFields: never
        Insert: {
          user_id: string
        }
        Update: {
          user_id?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          academic_affiliation:
            Database["public"]["Enums"]["academic_affiliation"] | null
          avatar_url: string | null
          bio: string | null
          campus_id: number | null
          career: string | null
          created_at: string
          faculty: string | null
          full_name: string | null
          id: string
          is_university_verified: boolean | null
          verified_institution_id: number | null
        }
        ComputedFields: never
        Insert: {
          academic_affiliation?:
            Database["public"]["Enums"]["academic_affiliation"] | null
          avatar_url?: string | null
          bio?: string | null
          campus_id?: number | null
          career?: string | null
          created_at?: string
          faculty?: string | null
          full_name?: string | null
          id: string
          is_university_verified?: never
          verified_institution_id?: number | null
        }
        Update: {
          academic_affiliation?:
            Database["public"]["Enums"]["academic_affiliation"] | null
          avatar_url?: string | null
          bio?: string | null
          campus_id?: number | null
          career?: string | null
          created_at?: string
          faculty?: string | null
          full_name?: string | null
          id?: string
          is_university_verified?: never
          verified_institution_id?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "profiles_campus_id_verified_institution_id_fkey"
            columns: ["campus_id", "verified_institution_id"]
            isOneToOne: false
            referencedRelation: "campuses"
            referencedColumns: ["id", "institution_id"]
          },
          {
            foreignKeyName: "profiles_verified_institution_id_fkey"
            columns: ["verified_institution_id"]
            isOneToOne: false
            referencedRelation: "institutions"
            referencedColumns: ["id"]
          },
        ]
      }
      registrations: {
        Row: {
          attended: boolean
          canceled_at: string | null
          checked_in_at: string | null
          created_at: string
          event_id: number
          id: number
          status: Database["public"]["Enums"]["registration_status"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          attended?: boolean
          canceled_at?: string | null
          checked_in_at?: string | null
          created_at?: string
          event_id: number
          id?: never
          status?: Database["public"]["Enums"]["registration_status"]
          user_id: string
        }
        Update: {
          attended?: boolean
          canceled_at?: string | null
          checked_in_at?: string | null
          created_at?: string
          event_id?: number
          id?: never
          status?: Database["public"]["Enums"]["registration_status"]
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "registrations_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "registrations_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      topics: {
        Row: {
          id: number
          name: string
          parent_id: number | null
          slug: string
        }
        ComputedFields: never
        Insert: {
          id?: never
          name: string
          parent_id?: number | null
          slug: string
        }
        Update: {
          id?: never
          name?: string
          parent_id?: number | null
          slug?: string
        }
        Relationships: [
          {
            foreignKeyName: "topics_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "topics"
            referencedColumns: ["id"]
          },
        ]
      }
      user_topic_interests: {
        Row: {
          topic_id: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          topic_id: number
          user_id?: string
        }
        Update: {
          topic_id?: number
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_topic_interests_topic_id_fkey"
            columns: ["topic_id"]
            isOneToOne: false
            referencedRelation: "topics"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_topic_interests_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      accept_team_invitation: { Args: { p_id: number }; Returns: undefined }
      approve_community_application: {
        Args: {
          p_application_id: number
          p_kind?: Database["public"]["Enums"]["community_kind"]
          p_slug: string
        }
        Returns: number
      }
      cancel_registration: {
        Args: { p_event_id: number }
        Returns: {
          attended: boolean
          canceled_at: string | null
          checked_in_at: string | null
          created_at: string
          event_id: number
          id: number
          status: Database["public"]["Enums"]["registration_status"]
          user_id: string
        }
        SetofOptions: {
          from: "*"
          to: "registrations"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      change_team_member: {
        Args: {
          p_community_id: number
          p_role: Database["public"]["Enums"]["membership_role"]
          p_user_id: string
        }
        Returns: undefined
      }
      check_in_attendee: {
        Args: { p_attended: boolean; p_registration_id: number }
        Returns: undefined
      }
      create_team_invitation: {
        Args: { p_community_id: number; p_email: string }
        Returns: number
      }
      decline_team_invitation: { Args: { p_id: number }; Returns: undefined }
      event_available_slots: { Args: { p_event_id: number }; Returns: number }
      event_interest_count: { Args: { p_event_id: number }; Returns: number }
      leave_community_team: {
        Args: { p_community_id: number }
        Returns: undefined
      }
      list_event_registrants: {
        Args: { p_event_id: number }
        Returns: {
          avatar_url: string
          full_name: string
        }[]
      }
      register_for_event: {
        Args: { p_event_id: number }
        Returns: {
          attended: boolean
          canceled_at: string | null
          checked_in_at: string | null
          created_at: string
          event_id: number
          id: number
          status: Database["public"]["Enums"]["registration_status"]
          user_id: string
        }
        SetofOptions: {
          from: "*"
          to: "registrations"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      reject_community_application: {
        Args: { p_application_id: number }
        Returns: undefined
      }
      revoke_team_invitation: { Args: { p_id: number }; Returns: undefined }
      set_community_status: {
        Args: {
          p_community_id: number
          p_status: Database["public"]["Enums"]["community_status"]
        }
        Returns: undefined
      }
      set_event_audience: {
        Args: {
          p_audience: Database["public"]["Enums"]["event_audience"]
          p_event_id: number
          p_institution_ids?: number[]
        }
        Returns: undefined
      }
      set_event_status: {
        Args: {
          p_event_id: number
          p_status: Database["public"]["Enums"]["event_status"]
        }
        Returns: undefined
      }
    }
    Enums: {
      academic_affiliation:
        "undergraduate" | "graduate" | "faculty" | "staff" | "other"
      application_status: "pending" | "approved" | "rejected"
      attendance_mode: "open_entry" | "in_app" | "external"
      community_kind:
        "student_group" | "academic_group" | "university_unit" | "other"
      community_status: "published" | "unpublished"
      event_audience: "public" | "any_university" | "institution_members"
      event_format: "in_person" | "online" | "hybrid"
      event_status: "draft" | "published" | "unpublished" | "canceled"
      event_visibility: "public" | "authenticated"
      invitation_status: "pending" | "accepted" | "declined" | "revoked"
      membership_role: "owner" | "organizer"
      registration_status: "registered" | "canceled"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    keyof DefaultSchema["Tables"] | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    keyof DefaultSchema["Tables"] | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    keyof DefaultSchema["Enums"] | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  graphql_public: {
    Enums: {},
  },
  public: {
    Enums: {
      academic_affiliation: [
        "undergraduate",
        "graduate",
        "faculty",
        "staff",
        "other",
      ],
      application_status: ["pending", "approved", "rejected"],
      attendance_mode: ["open_entry", "in_app", "external"],
      community_kind: [
        "student_group",
        "academic_group",
        "university_unit",
        "other",
      ],
      community_status: ["published", "unpublished"],
      event_audience: ["public", "any_university", "institution_members"],
      event_format: ["in_person", "online", "hybrid"],
      event_status: ["draft", "published", "unpublished", "canceled"],
      event_visibility: ["public", "authenticated"],
      invitation_status: ["pending", "accepted", "declined", "revoked"],
      membership_role: ["owner", "organizer"],
      registration_status: ["registered", "canceled"],
    },
  },
} as const

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.4"
  }
  public: {
    Tables: {
      agencies: {
        Row: {
          commission_rate: number | null
          contact_person: string
          created_at: string
          documents_uploaded: number | null
          email: string
          id: string
          legal_business_name: string
          manager_user_id: string
          phone: string
          registration_doc_url: string | null
          service_area: Json | null
          service_license_url: string | null
          status: string
          total_documents: number | null
          updated_at: string
        }
        Insert: {
          commission_rate?: number | null
          contact_person?: string
          created_at?: string
          documents_uploaded?: number | null
          email?: string
          id?: string
          legal_business_name: string
          manager_user_id: string
          phone?: string
          registration_doc_url?: string | null
          service_area?: Json | null
          service_license_url?: string | null
          status?: string
          total_documents?: number | null
          updated_at?: string
        }
        Update: {
          commission_rate?: number | null
          contact_person?: string
          created_at?: string
          documents_uploaded?: number | null
          email?: string
          id?: string
          legal_business_name?: string
          manager_user_id?: string
          phone?: string
          registration_doc_url?: string | null
          service_area?: Json | null
          service_license_url?: string | null
          status?: string
          total_documents?: number | null
          updated_at?: string
        }
        Relationships: []
      }
      agency_config: {
        Row: {
          agency_id: string
          auto_accept_enabled: boolean | null
          created_at: string
          id: string
          operating_hours: Json | null
          rate_card: Json | null
          updated_at: string
        }
        Insert: {
          agency_id: string
          auto_accept_enabled?: boolean | null
          created_at?: string
          id?: string
          operating_hours?: Json | null
          rate_card?: Json | null
          updated_at?: string
        }
        Update: {
          agency_id?: string
          auto_accept_enabled?: boolean | null
          created_at?: string
          id?: string
          operating_hours?: Json | null
          rate_card?: Json | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "agency_config_agency_id_fkey"
            columns: ["agency_id"]
            isOneToOne: true
            referencedRelation: "agencies"
            referencedColumns: ["id"]
          },
        ]
      }
      ai_prompts: {
        Row: {
          created_at: string
          id: string
          is_active: boolean | null
          prompt_name: string
          system_prompt: string
          updated_at: string
          updated_by: string | null
        }
        Insert: {
          created_at?: string
          id?: string
          is_active?: boolean | null
          prompt_name: string
          system_prompt?: string
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          created_at?: string
          id?: string
          is_active?: boolean | null
          prompt_name?: string
          system_prompt?: string
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: []
      }
      bookings: {
        Row: {
          agency_id: string
          care_request_id: string
          caregiver_id: string | null
          cost_per_shift: number | null
          created_at: string
          family_user_id: string
          id: string
          notes: string | null
          shift_end: string | null
          shift_start: string | null
          status: string
          total_cost: number | null
          updated_at: string
        }
        Insert: {
          agency_id: string
          care_request_id: string
          caregiver_id?: string | null
          cost_per_shift?: number | null
          created_at?: string
          family_user_id: string
          id?: string
          notes?: string | null
          shift_end?: string | null
          shift_start?: string | null
          status?: string
          total_cost?: number | null
          updated_at?: string
        }
        Update: {
          agency_id?: string
          care_request_id?: string
          caregiver_id?: string | null
          cost_per_shift?: number | null
          created_at?: string
          family_user_id?: string
          id?: string
          notes?: string | null
          shift_end?: string | null
          shift_start?: string | null
          status?: string
          total_cost?: number | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "bookings_agency_id_fkey"
            columns: ["agency_id"]
            isOneToOne: false
            referencedRelation: "agencies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bookings_care_request_id_fkey"
            columns: ["care_request_id"]
            isOneToOne: false
            referencedRelation: "care_requests"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bookings_caregiver_id_fkey"
            columns: ["caregiver_id"]
            isOneToOne: false
            referencedRelation: "caregivers"
            referencedColumns: ["id"]
          },
        ]
      }
      care_requests: {
        Row: {
          care_duration: string
          care_location: Json | null
          contact_email: string
          contact_name: string
          contact_phone: string
          created_at: string
          estimated_cost_max: number | null
          estimated_cost_min: number | null
          family_user_id: string
          frequency: string
          gemini_tags: Json | null
          id: string
          language_preference: Json | null
          patient_age: number | null
          patient_gender: string | null
          qualitative_needs: string | null
          required_skills: Json | null
          service_category: string
          start_date: string
          status: string
          time_preference: string | null
          updated_at: string
        }
        Insert: {
          care_duration: string
          care_location?: Json | null
          contact_email?: string
          contact_name?: string
          contact_phone?: string
          created_at?: string
          estimated_cost_max?: number | null
          estimated_cost_min?: number | null
          family_user_id: string
          frequency?: string
          gemini_tags?: Json | null
          id?: string
          language_preference?: Json | null
          patient_age?: number | null
          patient_gender?: string | null
          qualitative_needs?: string | null
          required_skills?: Json | null
          service_category: string
          start_date: string
          status?: string
          time_preference?: string | null
          updated_at?: string
        }
        Update: {
          care_duration?: string
          care_location?: Json | null
          contact_email?: string
          contact_name?: string
          contact_phone?: string
          created_at?: string
          estimated_cost_max?: number | null
          estimated_cost_min?: number | null
          family_user_id?: string
          frequency?: string
          gemini_tags?: Json | null
          id?: string
          language_preference?: Json | null
          patient_age?: number | null
          patient_gender?: string | null
          qualitative_needs?: string | null
          required_skills?: Json | null
          service_category?: string
          start_date?: string
          status?: string
          time_preference?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      caregiver_credentials: {
        Row: {
          caregiver_id: string
          created_at: string
          credential_type: string
          document_name: string
          document_url: string | null
          expiry_date: string | null
          id: string
          issue_date: string | null
          updated_at: string
          verification_status: string
        }
        Insert: {
          caregiver_id: string
          created_at?: string
          credential_type: string
          document_name?: string
          document_url?: string | null
          expiry_date?: string | null
          id?: string
          issue_date?: string | null
          updated_at?: string
          verification_status?: string
        }
        Update: {
          caregiver_id?: string
          created_at?: string
          credential_type?: string
          document_name?: string
          document_url?: string | null
          expiry_date?: string | null
          id?: string
          issue_date?: string | null
          updated_at?: string
          verification_status?: string
        }
        Relationships: [
          {
            foreignKeyName: "caregiver_credentials_caregiver_id_fkey"
            columns: ["caregiver_id"]
            isOneToOne: false
            referencedRelation: "caregivers"
            referencedColumns: ["id"]
          },
        ]
      }
      caregivers: {
        Row: {
          agency_id: string
          availability: Json | null
          background_check_status: string
          created_at: string
          designation: string
          employee_id: string | null
          full_name: string
          id: string
          languages: Json | null
          profile_photo_url: string | null
          specialization_tags: Json | null
          status: string
          updated_at: string
          user_id: string | null
          years_of_experience: number | null
        }
        Insert: {
          agency_id: string
          availability?: Json | null
          background_check_status?: string
          created_at?: string
          designation?: string
          employee_id?: string | null
          full_name: string
          id?: string
          languages?: Json | null
          profile_photo_url?: string | null
          specialization_tags?: Json | null
          status?: string
          updated_at?: string
          user_id?: string | null
          years_of_experience?: number | null
        }
        Update: {
          agency_id?: string
          availability?: Json | null
          background_check_status?: string
          created_at?: string
          designation?: string
          employee_id?: string | null
          full_name?: string
          id?: string
          languages?: Json | null
          profile_photo_url?: string | null
          specialization_tags?: Json | null
          status?: string
          updated_at?: string
          user_id?: string | null
          years_of_experience?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "caregivers_agency_id_fkey"
            columns: ["agency_id"]
            isOneToOne: false
            referencedRelation: "agencies"
            referencedColumns: ["id"]
          },
        ]
      }
      nurse_checkins: {
        Row: {
          booking_id: string
          caregiver_id: string
          check_in_time: string
          check_out_time: string | null
          created_at: string
          id: string
          location_lat: number | null
          location_lng: number | null
          notes: string | null
        }
        Insert: {
          booking_id: string
          caregiver_id: string
          check_in_time?: string
          check_out_time?: string | null
          created_at?: string
          id?: string
          location_lat?: number | null
          location_lng?: number | null
          notes?: string | null
        }
        Update: {
          booking_id?: string
          caregiver_id?: string
          check_in_time?: string
          check_out_time?: string | null
          created_at?: string
          id?: string
          location_lat?: number | null
          location_lng?: number | null
          notes?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "nurse_checkins_booking_id_fkey"
            columns: ["booking_id"]
            isOneToOne: false
            referencedRelation: "bookings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "nurse_checkins_caregiver_id_fkey"
            columns: ["caregiver_id"]
            isOneToOne: false
            referencedRelation: "caregivers"
            referencedColumns: ["id"]
          },
        ]
      }
      payments: {
        Row: {
          agency_id: string
          agency_payout: number | null
          amount: number
          booking_id: string
          created_at: string
          family_user_id: string
          id: string
          payment_method: string | null
          payment_status: string
          platform_commission: number | null
          transaction_id: string | null
          updated_at: string
        }
        Insert: {
          agency_id: string
          agency_payout?: number | null
          amount?: number
          booking_id: string
          created_at?: string
          family_user_id: string
          id?: string
          payment_method?: string | null
          payment_status?: string
          platform_commission?: number | null
          transaction_id?: string | null
          updated_at?: string
        }
        Update: {
          agency_id?: string
          agency_payout?: number | null
          amount?: number
          booking_id?: string
          created_at?: string
          family_user_id?: string
          id?: string
          payment_method?: string | null
          payment_status?: string
          platform_commission?: number | null
          transaction_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "payments_agency_id_fkey"
            columns: ["agency_id"]
            isOneToOne: false
            referencedRelation: "agencies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payments_booking_id_fkey"
            columns: ["booking_id"]
            isOneToOne: false
            referencedRelation: "bookings"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          avatar_url: string | null
          created_at: string
          full_name: string
          id: string
          phone: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          avatar_url?: string | null
          created_at?: string
          full_name?: string
          id?: string
          phone?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          avatar_url?: string | null
          created_at?: string
          full_name?: string
          id?: string
          phone?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      ratings: {
        Row: {
          agency_id: string | null
          booking_id: string
          caregiver_id: string | null
          created_at: string
          id: string
          rating: number
          review_text: string | null
          reviewer_user_id: string
        }
        Insert: {
          agency_id?: string | null
          booking_id: string
          caregiver_id?: string | null
          created_at?: string
          id?: string
          rating: number
          review_text?: string | null
          reviewer_user_id: string
        }
        Update: {
          agency_id?: string | null
          booking_id?: string
          caregiver_id?: string | null
          created_at?: string
          id?: string
          rating?: number
          review_text?: string | null
          reviewer_user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "ratings_agency_id_fkey"
            columns: ["agency_id"]
            isOneToOne: false
            referencedRelation: "agencies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ratings_booking_id_fkey"
            columns: ["booking_id"]
            isOneToOne: true
            referencedRelation: "bookings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ratings_caregiver_id_fkey"
            columns: ["caregiver_id"]
            isOneToOne: false
            referencedRelation: "caregivers"
            referencedColumns: ["id"]
          },
        ]
      }
      support_ticket_messages: {
        Row: {
          created_at: string
          id: string
          message: string
          sender_user_id: string
          ticket_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          message: string
          sender_user_id: string
          ticket_id: string
        }
        Update: {
          created_at?: string
          id?: string
          message?: string
          sender_user_id?: string
          ticket_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "support_ticket_messages_ticket_id_fkey"
            columns: ["ticket_id"]
            isOneToOne: false
            referencedRelation: "support_tickets"
            referencedColumns: ["id"]
          },
        ]
      }
      support_tickets: {
        Row: {
          agency_id: string | null
          booking_id: string | null
          category: string
          created_at: string
          description: string | null
          id: string
          priority: string
          status: string
          subject: string
          updated_at: string
          user_id: string
        }
        Insert: {
          agency_id?: string | null
          booking_id?: string | null
          category?: string
          created_at?: string
          description?: string | null
          id?: string
          priority?: string
          status?: string
          subject: string
          updated_at?: string
          user_id: string
        }
        Update: {
          agency_id?: string | null
          booking_id?: string | null
          category?: string
          created_at?: string
          description?: string | null
          id?: string
          priority?: string
          status?: string
          subject?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "support_tickets_agency_id_fkey"
            columns: ["agency_id"]
            isOneToOne: false
            referencedRelation: "agencies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "support_tickets_booking_id_fkey"
            columns: ["booking_id"]
            isOneToOne: false
            referencedRelation: "bookings"
            referencedColumns: ["id"]
          },
        ]
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
    }
    Enums: {
      app_role: "admin" | "b2c_family" | "b2b_manager" | "nurse"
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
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
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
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
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      app_role: ["admin", "b2c_family", "b2b_manager", "nurse"],
    },
  },
} as const

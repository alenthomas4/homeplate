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
    PostgrestVersion: "14.1"
  }
  public: {
    Tables: {
      audit_logs: {
        Row: {
          action: string
          created_at: string
          details: Json | null
          entity_id: string | null
          entity_type: string
          id: string
          user_id: string | null
        }
        Insert: {
          action: string
          created_at?: string
          details?: Json | null
          entity_id?: string | null
          entity_type: string
          id?: string
          user_id?: string | null
        }
        Update: {
          action?: string
          created_at?: string
          details?: Json | null
          entity_id?: string | null
          entity_type?: string
          id?: string
          user_id?: string | null
        }
        Relationships: []
      }
      cook_applications: {
        Row: {
          admin_notes: string | null
          city_check_consent: boolean
          cooking_experience: string | null
          created_at: string
          cuisine_specialties: string[] | null
          food_safety_certification: string | null
          id: string
          kitchen_photos: string[]
          reviewed_at: string | null
          reviewed_by: string | null
          status: string
          updated_at: string
          user_id: string
          why_cook: string | null
        }
        Insert: {
          admin_notes?: string | null
          city_check_consent?: boolean
          cooking_experience?: string | null
          created_at?: string
          cuisine_specialties?: string[] | null
          food_safety_certification?: string | null
          id?: string
          kitchen_photos?: string[]
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
          updated_at?: string
          user_id: string
          why_cook?: string | null
        }
        Update: {
          admin_notes?: string | null
          city_check_consent?: boolean
          cooking_experience?: string | null
          created_at?: string
          cuisine_specialties?: string[] | null
          food_safety_certification?: string | null
          id?: string
          kitchen_photos?: string[]
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
          updated_at?: string
          user_id?: string
          why_cook?: string | null
        }
        Relationships: []
      }
      cook_penalties: {
        Row: {
          cook_id: string
          created_at: string
          id: string
          issued_by: string | null
          order_id: string | null
          reason: string
        }
        Insert: {
          cook_id: string
          created_at?: string
          id?: string
          issued_by?: string | null
          order_id?: string | null
          reason: string
        }
        Update: {
          cook_id?: string
          created_at?: string
          id?: string
          issued_by?: string | null
          order_id?: string | null
          reason?: string
        }
        Relationships: [
          {
            foreignKeyName: "cook_penalties_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      delivery_batch_orders: {
        Row: {
          batch_id: string
          created_at: string
          id: string
          order_id: string
        }
        Insert: {
          batch_id: string
          created_at?: string
          id?: string
          order_id: string
        }
        Update: {
          batch_id?: string
          created_at?: string
          id?: string
          order_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "delivery_batch_orders_batch_id_fkey"
            columns: ["batch_id"]
            isOneToOne: false
            referencedRelation: "delivery_batches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "delivery_batch_orders_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      delivery_batches: {
        Row: {
          assigned_at: string | null
          created_at: string
          delivered_at: string | null
          driver_id: string | null
          estimated_earnings: number
          id: string
          notes: string | null
          picked_up_at: string | null
          pickup_hub_id: string
          status: Database["public"]["Enums"]["delivery_batch_status"]
          total_orders: number
          updated_at: string
        }
        Insert: {
          assigned_at?: string | null
          created_at?: string
          delivered_at?: string | null
          driver_id?: string | null
          estimated_earnings?: number
          id?: string
          notes?: string | null
          picked_up_at?: string | null
          pickup_hub_id: string
          status?: Database["public"]["Enums"]["delivery_batch_status"]
          total_orders?: number
          updated_at?: string
        }
        Update: {
          assigned_at?: string | null
          created_at?: string
          delivered_at?: string | null
          driver_id?: string | null
          estimated_earnings?: number
          id?: string
          notes?: string | null
          picked_up_at?: string | null
          pickup_hub_id?: string
          status?: Database["public"]["Enums"]["delivery_batch_status"]
          total_orders?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "delivery_batches_pickup_hub_id_fkey"
            columns: ["pickup_hub_id"]
            isOneToOne: false
            referencedRelation: "pickup_hubs"
            referencedColumns: ["id"]
          },
        ]
      }
      driver_applications: {
        Row: {
          admin_notes: string | null
          car_photos: string[]
          created_at: string
          drivers_license_number: string | null
          id: string
          insurance_info: string | null
          reviewed_at: string | null
          reviewed_by: string | null
          status: string
          updated_at: string
          user_id: string
          vehicle_color: string | null
          vehicle_make: string
          vehicle_model: string
          vehicle_year: number
          vin_number: string
        }
        Insert: {
          admin_notes?: string | null
          car_photos?: string[]
          created_at?: string
          drivers_license_number?: string | null
          id?: string
          insurance_info?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
          updated_at?: string
          user_id: string
          vehicle_color?: string | null
          vehicle_make: string
          vehicle_model: string
          vehicle_year: number
          vin_number: string
        }
        Update: {
          admin_notes?: string | null
          car_photos?: string[]
          created_at?: string
          drivers_license_number?: string | null
          id?: string
          insurance_info?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
          updated_at?: string
          user_id?: string
          vehicle_color?: string | null
          vehicle_make?: string
          vehicle_model?: string
          vehicle_year?: number
          vin_number?: string
        }
        Relationships: []
      }
      driver_availability: {
        Row: {
          created_at: string
          day_of_week: number
          driver_id: string
          end_time: string
          id: string
          is_active: boolean
          start_time: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          day_of_week: number
          driver_id: string
          end_time: string
          id?: string
          is_active?: boolean
          start_time: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          day_of_week?: number
          driver_id?: string
          end_time?: string
          id?: string
          is_active?: boolean
          start_time?: string
          updated_at?: string
        }
        Relationships: []
      }
      driver_status: {
        Row: {
          current_batch_id: string | null
          driver_id: string
          id: string
          is_online: boolean
          updated_at: string
        }
        Insert: {
          current_batch_id?: string | null
          driver_id: string
          id?: string
          is_online?: boolean
          updated_at?: string
        }
        Update: {
          current_batch_id?: string | null
          driver_id?: string
          id?: string
          is_online?: boolean
          updated_at?: string
        }
        Relationships: []
      }
      hub_slot_capacity: {
        Row: {
          created_at: string
          current_orders: number
          hub_id: string
          id: string
          max_orders: number
          slot_end: string
          slot_start: string
        }
        Insert: {
          created_at?: string
          current_orders?: number
          hub_id: string
          id?: string
          max_orders?: number
          slot_end: string
          slot_start: string
        }
        Update: {
          created_at?: string
          current_orders?: number
          hub_id?: string
          id?: string
          max_orders?: number
          slot_end?: string
          slot_start?: string
        }
        Relationships: [
          {
            foreignKeyName: "hub_slot_capacity_hub_id_fkey"
            columns: ["hub_id"]
            isOneToOne: false
            referencedRelation: "pickup_hubs"
            referencedColumns: ["id"]
          },
        ]
      }
      meal_time_slots: {
        Row: {
          available_quantity: number
          created_at: string
          id: string
          meal_id: string
          slot_time: string
        }
        Insert: {
          available_quantity?: number
          created_at?: string
          id?: string
          meal_id: string
          slot_time: string
        }
        Update: {
          available_quantity?: number
          created_at?: string
          id?: string
          meal_id?: string
          slot_time?: string
        }
        Relationships: [
          {
            foreignKeyName: "meal_time_slots_meal_id_fkey"
            columns: ["meal_id"]
            isOneToOne: false
            referencedRelation: "meals"
            referencedColumns: ["id"]
          },
        ]
      }
      meals: {
        Row: {
          allergens: string[]
          calories: number | null
          carbs: number | null
          cook_id: string
          created_at: string
          cuisine: string
          description: string
          dietary_tags: string[]
          fat: number | null
          fiber: number | null
          id: string
          image_url: string | null
          ingredients: string[]
          is_available: boolean
          menu_date: string | null
          name: string
          pickup_hub_id: string | null
          portion_size: string
          prepared_fresh: boolean
          price: number
          protein: number | null
          quantity_limit: number
          updated_at: string
        }
        Insert: {
          allergens?: string[]
          calories?: number | null
          carbs?: number | null
          cook_id: string
          created_at?: string
          cuisine: string
          description?: string
          dietary_tags?: string[]
          fat?: number | null
          fiber?: number | null
          id?: string
          image_url?: string | null
          ingredients?: string[]
          is_available?: boolean
          menu_date?: string | null
          name: string
          pickup_hub_id?: string | null
          portion_size?: string
          prepared_fresh?: boolean
          price: number
          protein?: number | null
          quantity_limit?: number
          updated_at?: string
        }
        Update: {
          allergens?: string[]
          calories?: number | null
          carbs?: number | null
          cook_id?: string
          created_at?: string
          cuisine?: string
          description?: string
          dietary_tags?: string[]
          fat?: number | null
          fiber?: number | null
          id?: string
          image_url?: string | null
          ingredients?: string[]
          is_available?: boolean
          menu_date?: string | null
          name?: string
          pickup_hub_id?: string | null
          portion_size?: string
          prepared_fresh?: boolean
          price?: number
          protein?: number | null
          quantity_limit?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "meals_pickup_hub_id_fkey"
            columns: ["pickup_hub_id"]
            isOneToOne: false
            referencedRelation: "pickup_hubs"
            referencedColumns: ["id"]
          },
        ]
      }
      notifications: {
        Row: {
          created_at: string
          id: string
          is_read: boolean
          message: string
          related_batch_id: string | null
          related_order_id: string | null
          title: string
          type: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          is_read?: boolean
          message: string
          related_batch_id?: string | null
          related_order_id?: string | null
          title: string
          type?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          is_read?: boolean
          message?: string
          related_batch_id?: string | null
          related_order_id?: string | null
          title?: string
          type?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "notifications_related_batch_id_fkey"
            columns: ["related_batch_id"]
            isOneToOne: false
            referencedRelation: "delivery_batches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "notifications_related_order_id_fkey"
            columns: ["related_order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      nutrition_goals: {
        Row: {
          created_at: string
          daily_calories: number
          daily_carbs: number
          daily_fat: number
          daily_fiber: number
          daily_protein: number
          id: string
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          daily_calories?: number
          daily_carbs?: number
          daily_fat?: number
          daily_fiber?: number
          daily_protein?: number
          id?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          daily_calories?: number
          daily_carbs?: number
          daily_fat?: number
          daily_fiber?: number
          daily_protein?: number
          id?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      nutrition_logs: {
        Row: {
          calories: number
          carbs: number
          created_at: string
          fat: number
          fiber: number
          id: string
          logged_at: string
          meal_id: string | null
          meal_name: string
          order_id: string | null
          protein: number
          quantity: number
          user_id: string
        }
        Insert: {
          calories?: number
          carbs?: number
          created_at?: string
          fat?: number
          fiber?: number
          id?: string
          logged_at?: string
          meal_id?: string | null
          meal_name: string
          order_id?: string | null
          protein?: number
          quantity?: number
          user_id: string
        }
        Update: {
          calories?: number
          carbs?: number
          created_at?: string
          fat?: number
          fiber?: number
          id?: string
          logged_at?: string
          meal_id?: string | null
          meal_name?: string
          order_id?: string | null
          protein?: number
          quantity?: number
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "nutrition_logs_meal_id_fkey"
            columns: ["meal_id"]
            isOneToOne: false
            referencedRelation: "meals"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "nutrition_logs_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      orders: {
        Row: {
          cancellation_reason: string | null
          cancelled_at: string | null
          cancelled_by: string | null
          completed_at: string | null
          cook_id: string
          created_at: string
          feedback_comment: string | null
          feedback_rating: number | null
          id: string
          meal_id: string
          ordered_at: string
          pickup_code: string
          pickup_hub_id: string | null
          pickup_slot_id: string | null
          pickup_slot_time: string | null
          quantity: number
          status: Database["public"]["Enums"]["order_status"]
          student_id: string
          total_price: number
          updated_at: string
        }
        Insert: {
          cancellation_reason?: string | null
          cancelled_at?: string | null
          cancelled_by?: string | null
          completed_at?: string | null
          cook_id: string
          created_at?: string
          feedback_comment?: string | null
          feedback_rating?: number | null
          id?: string
          meal_id: string
          ordered_at?: string
          pickup_code: string
          pickup_hub_id?: string | null
          pickup_slot_id?: string | null
          pickup_slot_time?: string | null
          quantity?: number
          status?: Database["public"]["Enums"]["order_status"]
          student_id: string
          total_price: number
          updated_at?: string
        }
        Update: {
          cancellation_reason?: string | null
          cancelled_at?: string | null
          cancelled_by?: string | null
          completed_at?: string | null
          cook_id?: string
          created_at?: string
          feedback_comment?: string | null
          feedback_rating?: number | null
          id?: string
          meal_id?: string
          ordered_at?: string
          pickup_code?: string
          pickup_hub_id?: string | null
          pickup_slot_id?: string | null
          pickup_slot_time?: string | null
          quantity?: number
          status?: Database["public"]["Enums"]["order_status"]
          student_id?: string
          total_price?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "orders_meal_id_fkey"
            columns: ["meal_id"]
            isOneToOne: false
            referencedRelation: "meals"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "orders_pickup_hub_id_fkey"
            columns: ["pickup_hub_id"]
            isOneToOne: false
            referencedRelation: "pickup_hubs"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "orders_pickup_slot_id_fkey"
            columns: ["pickup_slot_id"]
            isOneToOne: false
            referencedRelation: "meal_time_slots"
            referencedColumns: ["id"]
          },
        ]
      }
      payments: {
        Row: {
          amount: number
          cook_id: string
          cook_payout: number
          created_at: string
          id: string
          order_id: string
          payment_method: string
          platform_fee: number
          refund_amount: number | null
          refund_reason: string | null
          refunded_at: string | null
          refunded_by: string | null
          status: string
          student_id: string
          updated_at: string
        }
        Insert: {
          amount: number
          cook_id: string
          cook_payout?: number
          created_at?: string
          id?: string
          order_id: string
          payment_method?: string
          platform_fee?: number
          refund_amount?: number | null
          refund_reason?: string | null
          refunded_at?: string | null
          refunded_by?: string | null
          status?: string
          student_id: string
          updated_at?: string
        }
        Update: {
          amount?: number
          cook_id?: string
          cook_payout?: number
          created_at?: string
          id?: string
          order_id?: string
          payment_method?: string
          platform_fee?: number
          refund_amount?: number | null
          refund_reason?: string | null
          refunded_at?: string | null
          refunded_by?: string | null
          status?: string
          student_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "payments_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      pickup_hubs: {
        Row: {
          address: string
          capacity_limit: number | null
          close_time: string
          created_at: string
          id: string
          is_active: boolean
          name: string
          open_time: string
          updated_at: string
        }
        Insert: {
          address: string
          capacity_limit?: number | null
          close_time?: string
          created_at?: string
          id?: string
          is_active?: boolean
          name: string
          open_time?: string
          updated_at?: string
        }
        Update: {
          address?: string
          capacity_limit?: number | null
          close_time?: string
          created_at?: string
          id?: string
          is_active?: boolean
          name?: string
          open_time?: string
          updated_at?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          address: string | null
          allergens: string[] | null
          avatar_url: string | null
          country: string | null
          created_at: string
          dietary_preferences: string[] | null
          email: string
          full_name: string
          id: string
          is_suspended: boolean
          phone: string | null
          suspension_reason: string | null
          university: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          address?: string | null
          allergens?: string[] | null
          avatar_url?: string | null
          country?: string | null
          created_at?: string
          dietary_preferences?: string[] | null
          email: string
          full_name?: string
          id?: string
          is_suspended?: boolean
          phone?: string | null
          suspension_reason?: string | null
          university?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          address?: string | null
          allergens?: string[] | null
          avatar_url?: string | null
          country?: string | null
          created_at?: string
          dietary_preferences?: string[] | null
          email?: string
          full_name?: string
          id?: string
          is_suspended?: boolean
          phone?: string | null
          suspension_reason?: string | null
          university?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      reviews: {
        Row: {
          comment: string | null
          cook_id: string
          created_at: string
          id: string
          is_flagged: boolean
          is_hidden: boolean
          moderation_note: string | null
          order_id: string
          rating: number
          student_id: string
        }
        Insert: {
          comment?: string | null
          cook_id: string
          created_at?: string
          id?: string
          is_flagged?: boolean
          is_hidden?: boolean
          moderation_note?: string | null
          order_id: string
          rating: number
          student_id: string
        }
        Update: {
          comment?: string | null
          cook_id?: string
          created_at?: string
          id?: string
          is_flagged?: boolean
          is_hidden?: boolean
          moderation_note?: string | null
          order_id?: string
          rating?: number
          student_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "reviews_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: true
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          is_approved: boolean
          onboarding_completed: boolean
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          is_approved?: boolean
          onboarding_completed?: boolean
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          is_approved?: boolean
          onboarding_completed?: boolean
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
      get_user_roles: {
        Args: { _user_id: string }
        Returns: Database["public"]["Enums"]["app_role"][]
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
    }
    Enums: {
      app_role: "student" | "cook" | "driver" | "admin"
      delivery_batch_status:
        | "pending"
        | "assigned"
        | "en_route_pickup"
        | "picked_up"
        | "en_route_hub"
        | "delivered"
        | "cancelled"
      order_status:
        | "pending"
        | "confirmed"
        | "preparing"
        | "ready"
        | "completed"
        | "cancelled"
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
      app_role: ["student", "cook", "driver", "admin"],
      delivery_batch_status: [
        "pending",
        "assigned",
        "en_route_pickup",
        "picked_up",
        "en_route_hub",
        "delivered",
        "cancelled",
      ],
      order_status: [
        "pending",
        "confirmed",
        "preparing",
        "ready",
        "completed",
        "cancelled",
      ],
    },
  },
} as const

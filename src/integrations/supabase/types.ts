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
      alert_votes: {
        Row: {
          alert_id: string
          created_at: string
          id: string
          user_id: string
          vote_type: string
        }
        Insert: {
          alert_id: string
          created_at?: string
          id?: string
          user_id: string
          vote_type: string
        }
        Update: {
          alert_id?: string
          created_at?: string
          id?: string
          user_id?: string
          vote_type?: string
        }
        Relationships: [
          {
            foreignKeyName: "alert_votes_alert_id_fkey"
            columns: ["alert_id"]
            isOneToOne: false
            referencedRelation: "alerts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "alert_votes_alert_id_fkey"
            columns: ["alert_id"]
            isOneToOne: false
            referencedRelation: "public_alerts"
            referencedColumns: ["id"]
          },
        ]
      }
      alerts: {
        Row: {
          alert_type: Database["public"]["Enums"]["alert_type"]
          confirmations: number | null
          created_at: string | null
          description: string | null
          expires_at: string | null
          id: string
          is_active: boolean | null
          latitude: number
          longitude: number
          user_id: string
        }
        Insert: {
          alert_type: Database["public"]["Enums"]["alert_type"]
          confirmations?: number | null
          created_at?: string | null
          description?: string | null
          expires_at?: string | null
          id?: string
          is_active?: boolean | null
          latitude: number
          longitude: number
          user_id: string
        }
        Update: {
          alert_type?: Database["public"]["Enums"]["alert_type"]
          confirmations?: number | null
          created_at?: string | null
          description?: string | null
          expires_at?: string | null
          id?: string
          is_active?: boolean | null
          latitude?: number
          longitude?: number
          user_id?: string
        }
        Relationships: []
      }
      chat_messages: {
        Row: {
          content: string
          conversation_id: string
          created_at: string
          id: string
          read_at: string | null
          sender_id: string
        }
        Insert: {
          content: string
          conversation_id: string
          created_at?: string
          id?: string
          read_at?: string | null
          sender_id: string
        }
        Update: {
          content?: string
          conversation_id?: string
          created_at?: string
          id?: string
          read_at?: string | null
          sender_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "chat_messages_conversation_id_fkey"
            columns: ["conversation_id"]
            isOneToOne: false
            referencedRelation: "conversations"
            referencedColumns: ["id"]
          },
        ]
      }
      conversations: {
        Row: {
          created_at: string
          id: string
          last_message_at: string | null
          participant_1: string
          participant_2: string
        }
        Insert: {
          created_at?: string
          id?: string
          last_message_at?: string | null
          participant_1: string
          participant_2: string
        }
        Update: {
          created_at?: string
          id?: string
          last_message_at?: string | null
          participant_1?: string
          participant_2?: string
        }
        Relationships: []
      }
      driving_log: {
        Row: {
          break_minutes: number | null
          created_at: string
          distance_km: number | null
          end_time: string | null
          id: string
          log_type: string
          notes: string | null
          start_time: string
          user_id: string
        }
        Insert: {
          break_minutes?: number | null
          created_at?: string
          distance_km?: number | null
          end_time?: string | null
          id?: string
          log_type?: string
          notes?: string | null
          start_time?: string
          user_id: string
        }
        Update: {
          break_minutes?: number | null
          created_at?: string
          distance_km?: number | null
          end_time?: string | null
          id?: string
          log_type?: string
          notes?: string | null
          start_time?: string
          user_id?: string
        }
        Relationships: []
      }
      feed_likes: {
        Row: {
          created_at: string
          id: string
          post_id: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          post_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          post_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "feed_likes_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "feed_posts"
            referencedColumns: ["id"]
          },
        ]
      }
      feed_posts: {
        Row: {
          category: string
          content: string
          created_at: string
          id: string
          is_active: boolean
          likes_count: number
          user_id: string
        }
        Insert: {
          category?: string
          content: string
          created_at?: string
          id?: string
          is_active?: boolean
          likes_count?: number
          user_id: string
        }
        Update: {
          category?: string
          content?: string
          created_at?: string
          id?: string
          is_active?: boolean
          likes_count?: number
          user_id?: string
        }
        Relationships: []
      }
      navigation_history: {
        Row: {
          destination_address: string | null
          destination_name: string
          id: string
          latitude: number
          longitude: number
          navigated_at: string
          user_id: string
        }
        Insert: {
          destination_address?: string | null
          destination_name: string
          id?: string
          latitude: number
          longitude: number
          navigated_at?: string
          user_id: string
        }
        Update: {
          destination_address?: string | null
          destination_name?: string
          id?: string
          latitude?: number
          longitude?: number
          navigated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      perfil_veiculo: {
        Row: {
          altura: number | null
          ativo: boolean | null
          comprimento: number | null
          consumo_combustivel: number | null
          created_at: string | null
          id: string
          largura: number | null
          nome_veiculo: string | null
          numero_eixos: number | null
          peso: number | null
          tipo_carga: string | null
          updated_at: string | null
          user_id: string
        }
        Insert: {
          altura?: number | null
          ativo?: boolean | null
          comprimento?: number | null
          consumo_combustivel?: number | null
          created_at?: string | null
          id?: string
          largura?: number | null
          nome_veiculo?: string | null
          numero_eixos?: number | null
          peso?: number | null
          tipo_carga?: string | null
          updated_at?: string | null
          user_id: string
        }
        Update: {
          altura?: number | null
          ativo?: boolean | null
          comprimento?: number | null
          consumo_combustivel?: number | null
          created_at?: string | null
          id?: string
          largura?: number | null
          nome_veiculo?: string | null
          numero_eixos?: number | null
          peso?: number | null
          tipo_carga?: string | null
          updated_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          axle_count: number | null
          cargo_type: Database["public"]["Enums"]["cargo_type"] | null
          created_at: string | null
          driver_level: string | null
          driving_start_time: string | null
          fuel_consumption: number | null
          full_name: string | null
          id: string
          phone: string | null
          theme_mode: string | null
          total_driving_minutes: number | null
          total_km_driven: number | null
          total_trips: number | null
          updated_at: string | null
          vehicle_height: number | null
          vehicle_length: number | null
          vehicle_name: string | null
          vehicle_weight: number | null
          vehicle_width: number | null
          xp_points: number | null
        }
        Insert: {
          axle_count?: number | null
          cargo_type?: Database["public"]["Enums"]["cargo_type"] | null
          created_at?: string | null
          driver_level?: string | null
          driving_start_time?: string | null
          fuel_consumption?: number | null
          full_name?: string | null
          id: string
          phone?: string | null
          theme_mode?: string | null
          total_driving_minutes?: number | null
          total_km_driven?: number | null
          total_trips?: number | null
          updated_at?: string | null
          vehicle_height?: number | null
          vehicle_length?: number | null
          vehicle_name?: string | null
          vehicle_weight?: number | null
          vehicle_width?: number | null
          xp_points?: number | null
        }
        Update: {
          axle_count?: number | null
          cargo_type?: Database["public"]["Enums"]["cargo_type"] | null
          created_at?: string | null
          driver_level?: string | null
          driving_start_time?: string | null
          fuel_consumption?: number | null
          full_name?: string | null
          id?: string
          phone?: string | null
          theme_mode?: string | null
          total_driving_minutes?: number | null
          total_km_driven?: number | null
          total_trips?: number | null
          updated_at?: string | null
          vehicle_height?: number | null
          vehicle_length?: number | null
          vehicle_name?: string | null
          vehicle_weight?: number | null
          vehicle_width?: number | null
          xp_points?: number | null
        }
        Relationships: []
      }
      user_achievements: {
        Row: {
          achievement_name: string
          achievement_type: string
          alerts_confirmed: number | null
          alerts_contributed: number | null
          created_at: string
          description: string | null
          id: string
          total_km: number | null
          unlocked_at: string
          user_id: string
        }
        Insert: {
          achievement_name: string
          achievement_type: string
          alerts_confirmed?: number | null
          alerts_contributed?: number | null
          created_at?: string
          description?: string | null
          id?: string
          total_km?: number | null
          unlocked_at?: string
          user_id: string
        }
        Update: {
          achievement_name?: string
          achievement_type?: string
          alerts_confirmed?: number | null
          alerts_contributed?: number | null
          created_at?: string
          description?: string | null
          id?: string
          total_km?: number | null
          unlocked_at?: string
          user_id?: string
        }
        Relationships: []
      }
      user_api_usage: {
        Row: {
          created_at: string | null
          endpoint: string
          id: string
          request_count: number | null
          reset_at: string
          user_id: string
        }
        Insert: {
          created_at?: string | null
          endpoint: string
          id?: string
          request_count?: number | null
          reset_at: string
          user_id: string
        }
        Update: {
          created_at?: string | null
          endpoint?: string
          id?: string
          request_count?: number | null
          reset_at?: string
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      public_alerts: {
        Row: {
          alert_type: Database["public"]["Enums"]["alert_type"] | null
          confirmations: number | null
          created_at: string | null
          description: string | null
          expires_at: string | null
          id: string | null
          is_active: boolean | null
          latitude: number | null
          longitude: number | null
        }
        Insert: {
          alert_type?: Database["public"]["Enums"]["alert_type"] | null
          confirmations?: number | null
          created_at?: string | null
          description?: string | null
          expires_at?: string | null
          id?: string | null
          is_active?: boolean | null
          latitude?: number | null
          longitude?: number | null
        }
        Update: {
          alert_type?: Database["public"]["Enums"]["alert_type"] | null
          confirmations?: number | null
          created_at?: string | null
          description?: string | null
          expires_at?: string | null
          id?: string | null
          is_active?: boolean | null
          latitude?: number | null
          longitude?: number | null
        }
        Relationships: []
      }
    }
    Functions: {
      check_rate_limit: {
        Args: {
          p_endpoint: string
          p_max_requests: number
          p_user_id: string
          p_window_hours: number
        }
        Returns: boolean
      }
      cleanup_old_api_usage: { Args: never; Returns: undefined }
      find_or_create_conversation: {
        Args: { other_user_id: string }
        Returns: string
      }
    }
    Enums: {
      alert_type:
        | "interditada"
        | "fiscalizacao"
        | "estacionamento_lotado"
        | "ponte_baixa"
        | "acidente"
        | "obra"
        | "buraco"
        | "objeto_via"
        | "radar_fixo"
        | "transito_lento"
        | "perigo"
        | "balanca"
        | "restricao_circulacao"
        | "posto_apoio"
      cargo_type: "comum" | "perigosa" | "inflamavel" | "refrigerada" | "viva"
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
      alert_type: [
        "interditada",
        "fiscalizacao",
        "estacionamento_lotado",
        "ponte_baixa",
        "acidente",
        "obra",
        "buraco",
        "objeto_via",
        "radar_fixo",
        "transito_lento",
        "perigo",
        "balanca",
        "restricao_circulacao",
        "posto_apoio",
      ],
      cargo_type: ["comum", "perigosa", "inflamavel", "refrigerada", "viva"],
    },
  },
} as const

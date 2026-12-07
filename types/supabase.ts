export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string
          username: string
          full_name: string
          phone: string | null
          role: 'user' | 'admin' | 'responder'
          created_at: string
          updated_at: string
        }
        Insert: {
          id: string
          username: string
          full_name: string
          phone?: string | null
          role?: 'user' | 'admin' | 'responder'
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          username?: string
          full_name?: string
          phone?: string | null
          role?: 'user' | 'admin' | 'responder'
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      disaster_types: {
        Row: {
          id: string
          name: string
          name_id: string
          icon: string | null
          color: string | null
          created_at: string
        }
        Insert: {
          id?: string
          name: string
          name_id: string
          icon?: string | null
          color?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          name?: string
          name_id?: string
          icon?: string | null
          color?: string | null
          created_at?: string
        }
        Relationships: []
      }
      reports: {
        Row: {
          id: string
          user_id: string
          disaster_type_id: string
          title: string
          description: string
          location: string
          location_point: unknown | null
          severity: 'rendah' | 'sedang' | 'tinggi' | 'kritis'
          status: 'pending' | 'verified' | 'in_progress' | 'resolved' | 'rejected'
          image_url: string | null
          contact_name: string | null
          contact_phone: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          disaster_type_id: string
          title: string
          description: string
          location: string
          location_point?: unknown | null
          severity: 'rendah' | 'sedang' | 'tinggi' | 'kritis'
          status?: 'pending' | 'verified' | 'in_progress' | 'resolved' | 'rejected'
          image_url?: string | null
          contact_name?: string | null
          contact_phone?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          disaster_type_id?: string
          title?: string
          description?: string
          location?: string
          location_point?: unknown | null
          severity?: 'rendah' | 'sedang' | 'tinggi' | 'kritis'
          status?: 'pending' | 'verified' | 'in_progress' | 'resolved' | 'rejected'
          image_url?: string | null
          contact_name?: string | null
          contact_phone?: string | null
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      comments: {
        Row: {
          id: string
          report_id: string
          user_id: string
          comment: string
          created_at: string
        }
        Insert: {
          id?: string
          report_id: string
          user_id: string
          comment: string
          created_at?: string
        }
        Update: {
          id?: string
          report_id?: string
          user_id?: string
          comment?: string
          created_at?: string
        }
        Relationships: []
      }
      report_updates: {
        Row: {
          id: string
          report_id: string
          user_id: string
          status: 'pending' | 'verified' | 'in_progress' | 'resolved' | 'rejected'
          comment: string | null
          created_at: string
        }
        Insert: {
          id?: string
          report_id: string
          user_id: string
          status: 'pending' | 'verified' | 'in_progress' | 'resolved' | 'rejected'
          comment?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          report_id?: string
          user_id?: string
          status?: 'pending' | 'verified' | 'in_progress' | 'resolved' | 'rejected'
          comment?: string | null
          created_at?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      process_report: {
        Args: {
          p_report_id: string
          p_status: 'pending' | 'verified' | 'in_progress' | 'resolved' | 'rejected'
          p_comment?: string | null
        }
        Returns: undefined
      }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

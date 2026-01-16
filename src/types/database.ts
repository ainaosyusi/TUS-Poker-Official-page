export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string
          display_name: string
          avatar_url: string | null
          role: 'admin' | 'member'
          created_at: string
        }
        Insert: {
          id: string
          display_name: string
          avatar_url?: string | null
          role?: 'admin' | 'member'
          created_at?: string
        }
        Update: {
          id?: string
          display_name?: string
          avatar_url?: string | null
          role?: 'admin' | 'member'
          created_at?: string
        }
      }
      chip_balances: {
        Row: {
          user_id: string
          balance: number
          updated_at: string
        }
        Insert: {
          user_id: string
          balance?: number
          updated_at?: string
        }
        Update: {
          user_id?: string
          balance?: number
          updated_at?: string
        }
      }
      chip_transactions: {
        Row: {
          id: string
          user_id: string
          amount: number
          type: 'game' | 'admin_add' | 'admin_remove'
          description: string | null
          created_by: string
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          amount: number
          type: 'game' | 'admin_add' | 'admin_remove'
          description?: string | null
          created_by: string
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          amount?: number
          type?: 'game' | 'admin_add' | 'admin_remove'
          description?: string | null
          created_by?: string
          created_at?: string
        }
      }
      activities: {
        Row: {
          id: string
          title: string
          date: string
          location: string | null
          description: string | null
          status: 'scheduled' | 'completed' | 'cancelled'
          created_by: string
          created_at: string
        }
        Insert: {
          id?: string
          title: string
          date: string
          location?: string | null
          description?: string | null
          status?: 'scheduled' | 'completed' | 'cancelled'
          created_by: string
          created_at?: string
        }
        Update: {
          id?: string
          title?: string
          date?: string
          location?: string | null
          description?: string | null
          status?: 'scheduled' | 'completed' | 'cancelled'
          created_by?: string
          created_at?: string
        }
      }
      announcements: {
        Row: {
          id: string
          title: string
          content: string
          author_id: string
          created_at: string
        }
        Insert: {
          id?: string
          title: string
          content: string
          author_id: string
          created_at?: string
        }
        Update: {
          id?: string
          title?: string
          content?: string
          author_id?: string
          created_at?: string
        }
      }
      announcement_comments: {
        Row: {
          id: string
          announcement_id: string
          author_id: string
          content: string
          created_at: string
        }
        Insert: {
          id?: string
          announcement_id: string
          author_id: string
          content: string
          created_at?: string
        }
        Update: {
          id?: string
          announcement_id?: string
          author_id?: string
          content?: string
          created_at?: string
        }
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      [_ in never]: never
    }
  }
}

// 便利な型エイリアス
export type Profile = Database['public']['Tables']['profiles']['Row']
export type ChipBalance = Database['public']['Tables']['chip_balances']['Row']
export type ChipTransaction = Database['public']['Tables']['chip_transactions']['Row']
export type Activity = Database['public']['Tables']['activities']['Row']
export type Announcement = Database['public']['Tables']['announcements']['Row']
export type AnnouncementComment = Database['public']['Tables']['announcement_comments']['Row']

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
      users: {
        Row: {
          id: string
          email: string
          full_name: string | null
          avatar_url: string | null
          role: 'user' | 'admin'
          created_at: string
          updated_at: string
        }
        Insert: {
          id: string
          email: string
          full_name?: string | null
          avatar_url?: string | null
          role?: 'user' | 'admin'
          created_at?: string
          updated_at?: string
        }
        Update: {
          full_name?: string | null
          avatar_url?: string | null
          updated_at?: string
        }
      }
      subscriptions: {
        Row: {
          id: string
          user_id: string
          stripe_customer_id: string | null
          stripe_subscription_id: string | null
          plan_type: 'monthly' | 'yearly'
          status: 'active' | 'inactive' | 'cancelled' | 'past_due'
          current_period_end: string | null
          cancelled_at: string | null
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          stripe_customer_id?: string | null
          stripe_subscription_id?: string | null
          plan_type: 'monthly' | 'yearly'
          status?: 'active' | 'inactive' | 'cancelled' | 'past_due'
          current_period_end?: string | null
        }
        Update: {
          stripe_customer_id?: string | null
          stripe_subscription_id?: string | null
          plan_type?: 'monthly' | 'yearly'
          status?: 'active' | 'inactive' | 'cancelled' | 'past_due'
          current_period_end?: string | null
          cancelled_at?: string | null
        }
      }
      scores: {
        Row: {
          id: string
          user_id: string
          stableford_score: number
          played_on: string
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          stableford_score: number
          played_on: string
        }
        Update: {
          stableford_score?: number
          played_on?: string
        }
      }
      charities: {
        Row: {
          id: string
          name: string
          description: string | null
          image_url: string | null
          website_url: string | null
          is_featured: boolean
          is_active: boolean
          created_at: string
        }
        Insert: {
          id?: string
          name: string
          description?: string | null
          image_url?: string | null
          website_url?: string | null
          is_featured?: boolean
          is_active?: boolean
        }
        Update: {
          name?: string
          description?: string | null
          image_url?: string | null
          website_url?: string | null
          is_featured?: boolean
          is_active?: boolean
        }
      }
      charity_selections: {
        Row: {
          id: string
          user_id: string
          charity_id: string
          contribution_percent: number
          selected_at: string
        }
        Insert: {
          id?: string
          user_id: string
          charity_id: string
          contribution_percent?: number
        }
        Update: {
          charity_id?: string
          contribution_percent?: number
        }
      }
      draws: {
        Row: {
          id: string
          month_year: string
          status: 'pending' | 'simulated' | 'published'
          draw_type: 'random' | 'weighted'
          drawn_numbers: number[] | null
          jackpot_amount: number
          jackpot_rolled_over: boolean
          published_at: string | null
          created_at: string
        }
        Insert: {
          id?: string
          month_year: string
          status?: 'pending' | 'simulated' | 'published'
          draw_type?: 'random' | 'weighted'
          drawn_numbers?: number[] | null
          jackpot_amount?: number
          jackpot_rolled_over?: boolean
        }
        Update: {
          status?: 'pending' | 'simulated' | 'published'
          drawn_numbers?: number[] | null
          jackpot_amount?: number
          jackpot_rolled_over?: boolean
          published_at?: string | null
        }
      }
      draw_entries: {
        Row: {
          id: string
          draw_id: string
          user_id: string
          score_snapshot: number[]
          match_count: number | null
          created_at: string
        }
        Insert: {
          id?: string
          draw_id: string
          user_id: string
          score_snapshot: number[]
          match_count?: number | null
        }
        Update: {
          match_count?: number | null
        }
      }
      winners: {
        Row: {
          id: string
          draw_id: string
          user_id: string
          match_type: '5_match' | '4_match' | '3_match'
          prize_amount: number
          verification_status: 'pending' | 'approved' | 'rejected'
          proof_url: string | null
          payout_status: 'pending' | 'paid'
          verified_at: string | null
          created_at: string
        }
        Insert: {
          id?: string
          draw_id: string
          user_id: string
          match_type: '5_match' | '4_match' | '3_match'
          prize_amount: number
          verification_status?: 'pending' | 'approved' | 'rejected'
          payout_status?: 'pending' | 'paid'
        }
        Update: {
          verification_status?: 'pending' | 'approved' | 'rejected'
          proof_url?: string | null
          payout_status?: 'pending' | 'paid'
          verified_at?: string | null
        }
      }
      prize_pool_contributions: {
        Row: {
          id: string
          draw_month: string
          total_pool: number
          pool_5match: number
          pool_4match: number
          pool_3match: number
          active_subscribers: number
          created_at: string
        }
        Insert: {
          id?: string
          draw_month: string
          total_pool: number
          pool_5match: number
          pool_4match: number
          pool_3match: number
          active_subscribers: number
        }
        Update: {
          total_pool?: number
          pool_5match?: number
          pool_4match?: number
          pool_3match?: number
        }
      }
    }
  }
}
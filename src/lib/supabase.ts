import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
  },
});

// Database schema types for Supabase
export interface Database {
  public: {
    Tables: {
      users: {
        Row: {
          user_id: string;
          farcaster_id: string | null;
          eth_address: string | null;
          alert_preferences: {
            emailNotifications: boolean;
            pushNotifications: boolean;
            soundEnabled: boolean;
            vibrationEnabled: boolean;
          };
          credit_balance: number;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          user_id?: string;
          farcaster_id?: string | null;
          eth_address?: string | null;
          alert_preferences?: {
            emailNotifications: boolean;
            pushNotifications: boolean;
            soundEnabled: boolean;
            vibrationEnabled: boolean;
          };
          credit_balance?: number;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          user_id?: string;
          farcaster_id?: string | null;
          eth_address?: string | null;
          alert_preferences?: {
            emailNotifications: boolean;
            pushNotifications: boolean;
            soundEnabled: boolean;
            vibrationEnabled: boolean;
          };
          credit_balance?: number;
          created_at?: string;
          updated_at?: string;
        };
      };
      alerts: {
        Row: {
          alert_id: string;
          user_id: string;
          crypto_symbol: string;
          crypto_name: string;
          target_price: number;
          direction: 'above' | 'below';
          created_at: string;
          triggered_at: string | null;
          is_active: boolean;
        };
        Insert: {
          alert_id?: string;
          user_id: string;
          crypto_symbol: string;
          crypto_name: string;
          target_price: number;
          direction: 'above' | 'below';
          created_at?: string;
          triggered_at?: string | null;
          is_active?: boolean;
        };
        Update: {
          alert_id?: string;
          user_id?: string;
          crypto_symbol?: string;
          crypto_name?: string;
          target_price?: number;
          direction?: 'above' | 'below';
          created_at?: string;
          triggered_at?: string | null;
          is_active?: boolean;
        };
      };
      watched_assets: {
        Row: {
          watch_id: string;
          user_id: string;
          crypto_symbol: string;
          crypto_name: string;
          added_at: string;
        };
        Insert: {
          watch_id?: string;
          user_id: string;
          crypto_symbol: string;
          crypto_name: string;
          added_at?: string;
        };
        Update: {
          watch_id?: string;
          user_id?: string;
          crypto_symbol?: string;
          crypto_name?: string;
          added_at?: string;
        };
      };
      credit_transactions: {
        Row: {
          id: string;
          user_id: string;
          amount: number;
          type: 'purchase' | 'usage' | 'refund';
          description: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          amount: number;
          type: 'purchase' | 'usage' | 'refund';
          description: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          amount?: number;
          type?: 'purchase' | 'usage' | 'refund';
          description?: string;
          created_at?: string;
        };
      };
    };
  };
}

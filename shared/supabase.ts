import { createClient, SupabaseClient, User } from '@supabase/supabase-js';

// Supabase configuration
const supabaseUrl = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL || '';
const supabaseAnonKey = process.env.SUPABASE_ANON_KEY || process.env.VITE_SUPABASE_ANON_KEY || '';

// Only create client if we have the required config
export const supabase = supabaseUrl && supabaseAnonKey
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null;

// Database table types
export interface Database {
  public: {
    Tables: {
      users: {
        Row: {
          id: string;
          email: string;
          name: string;
          phone?: string;
          plan: 'free' | 'basic' | 'pro' | 'enterprise';
          status: 'active' | 'inactive' | 'suspended';
          settings: any;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          email: string;
          name: string;
          phone?: string;
          plan?: 'free' | 'basic' | 'pro' | 'enterprise';
          status?: 'active' | 'inactive' | 'suspended';
          settings?: any;
        };
        Update: {
          email?: string;
          name?: string;
          phone?: string;
          plan?: 'free' | 'basic' | 'pro' | 'enterprise';
          status?: 'active' | 'inactive' | 'suspended';
          settings?: any;
        };
      };
      whatsapp_accounts: {
        Row: {
          id: string;
          user_id: string;
          name: string;
          phone_number?: string;
          is_connected: boolean;
          session_data?: any;
          settings: any;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          user_id: string;
          name: string;
          phone_number?: string;
          is_connected?: boolean;
          session_data?: any;
          settings?: any;
        };
        Update: {
          name?: string;
          phone_number?: string;
          is_connected?: boolean;
          session_data?: any;
          settings?: any;
        };
      };
      messages: {
        Row: {
          id: string;
          account_id: string;
          user_id: string;
          chat_id: string;
          from: string;
          to: string;
          text: string;
          type: 'text' | 'media' | 'location' | 'contact';
          media_url?: string;
          status: 'sent' | 'delivered' | 'read' | 'failed';
          is_incoming: boolean;
          timestamp: string;
          created_at: string;
        };
        Insert: {
          account_id: string;
          user_id: string;
          chat_id: string;
          from: string;
          to: string;
          text: string;
          type?: 'text' | 'media' | 'location' | 'contact';
          media_url?: string;
          status?: 'sent' | 'delivered' | 'read' | 'failed';
          is_incoming?: boolean;
          timestamp: string;
        };
        Update: {
          text?: string;
          media_url?: string;
          status?: 'sent' | 'delivered' | 'read' | 'failed';
        };
      };
      templates: {
        Row: {
          id: string;
          user_id: string;
          name: string;
          content: string;
          category: 'greeting' | 'away' | 'promotion' | 'sales' | 'support';
          media_url?: string;
          variables: any;
          is_active: boolean;
          usage_count: number;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          user_id: string;
          name: string;
          content: string;
          category?: 'greeting' | 'away' | 'promotion' | 'sales' | 'support';
          media_url?: string;
          variables?: any;
          is_active?: boolean;
          usage_count?: number;
        };
        Update: {
          name?: string;
          content?: string;
          category?: 'greeting' | 'away' | 'promotion' | 'sales' | 'support';
          media_url?: string;
          variables?: any;
          is_active?: boolean;
          usage_count?: number;
        };
      };
      auto_replies: {
        Row: {
          id: string;
          user_id: string;
          account_id: string;
          name: string;
          keywords: string[];
          response: string;
          media_url?: string;
          conditions: any;
          is_active: boolean;
          priority: number;
          usage_count: number;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          user_id: string;
          account_id: string;
          name: string;
          keywords: string[];
          response: string;
          media_url?: string;
          conditions?: any;
          is_active?: boolean;
          priority?: number;
          usage_count?: number;
        };
        Update: {
          name?: string;
          keywords?: string[];
          response?: string;
          media_url?: string;
          conditions?: any;
          is_active?: boolean;
          priority?: number;
          usage_count?: number;
        };
      };
      file_uploads: {
        Row: {
          id: string;
          user_id: string;
          original_name: string;
          file_name: string;
          file_path: string;
          file_url: string;
          mime_type: string;
          file_size: number;
          thumbnail_url?: string;
          description?: string;
          tags: string[];
          is_public: boolean;
          download_count: number;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          user_id: string;
          original_name: string;
          file_name: string;
          file_path: string;
          file_url: string;
          mime_type: string;
          file_size: number;
          thumbnail_url?: string;
          description?: string;
          tags?: string[];
          is_public?: boolean;
          download_count?: number;
        };
        Update: {
          description?: string;
          tags?: string[];
          is_public?: boolean;
          download_count?: number;
        };
      };
      ai_conversations: {
        Row: {
          id: string;
          user_id: string;
          account_id: string;
          model: string;
          prompt: string;
          response: string;
          tokens_used: number;
          cost: number;
          context: any;
          created_at: string;
        };
        Insert: {
          user_id: string;
          account_id: string;
          model: string;
          prompt: string;
          response: string;
          tokens_used: number;
          cost: number;
          context?: any;
        };
        Update: {};
      };
      blast_campaigns: {
        Row: {
          id: string;
          user_id: string;
          account_id: string;
          name: string;
          message: string;
          media_url?: string;
          recipients: string[];
          scheduled_at?: string;
          sent_at?: string;
          status: 'draft' | 'scheduled' | 'sending' | 'sent' | 'failed';
          sent_count: number;
          failed_count: number;
          delivered_count: number;
          read_count: number;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          user_id: string;
          account_id: string;
          name: string;
          message: string;
          media_url?: string;
          recipients: string[];
          scheduled_at?: string;
          status?: 'draft' | 'scheduled' | 'sending' | 'sent' | 'failed';
          sent_count?: number;
          failed_count?: number;
          delivered_count?: number;
          read_count?: number;
        };
        Update: {
          name?: string;
          message?: string;
          media_url?: string;
          recipients?: string[];
          scheduled_at?: string;
          sent_at?: string;
          status?: 'draft' | 'scheduled' | 'sending' | 'sent' | 'failed';
          sent_count?: number;
          failed_count?: number;
          delivered_count?: number;
          read_count?: number;
        };
      };
      analytics_data: {
        Row: {
          id: string;
          user_id: string;
          account_id?: string;
          metric_type: string;
          metric_value: number;
          metadata: any;
          date: string;
          created_at: string;
        };
        Insert: {
          user_id: string;
          account_id?: string;
          metric_type: string;
          metric_value: number;
          metadata?: any;
          date: string;
        };
        Update: {};
      };
      api_keys: {
        Row: {
          id: string;
          user_id: string;
          name: string;
          key_hash: string;
          permissions: string[];
          is_active: boolean;
          last_used_at?: string;
          expires_at?: string;
          created_at: string;
        };
        Insert: {
          user_id: string;
          name: string;
          key_hash: string;
          permissions?: string[];
          is_active?: boolean;
          expires_at?: string;
        };
        Update: {
          name?: string;
          permissions?: string[];
          is_active?: boolean;
          last_used_at?: string;
        };
      };
    };
  };
}

export type Tables<T extends keyof Database['public']['Tables']> = Database['public']['Tables'][T]['Row'];
export type InsertTables<T extends keyof Database['public']['Tables']> = Database['public']['Tables'][T]['Insert'];
export type UpdateTables<T extends keyof Database['public']['Tables']> = Database['public']['Tables'][T]['Update'];

// Typed Supabase client
export type SupabaseClientType = SupabaseClient<Database>;

// Helper functions for common operations
export const createTypedSupabaseClient = () => {
  if (!supabaseUrl || !supabaseAnonKey) {
    throw new Error('Supabase URL and anon key are required');
  }
  return createClient<Database>(supabaseUrl, supabaseAnonKey);
};

// Malaysian localization helpers
export const formatMalaysianDate = (date: string) => {
  return new Date(date).toLocaleDateString('ms-MY', {
    timeZone: 'Asia/Kuala_Lumpur',
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });
};

export const formatMalaysianTime = (date: string) => {
  return new Date(date).toLocaleTimeString('ms-MY', {
    timeZone: 'Asia/Kuala_Lumpur',
    hour: '2-digit',
    minute: '2-digit'
  });
};

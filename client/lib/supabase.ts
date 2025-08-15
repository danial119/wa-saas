import { createClient } from '@supabase/supabase-js';
import { Database } from '../../shared/supabase.js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || '';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

// Only create client if we have the required config
export const supabase = supabaseUrl && supabaseAnonKey
  ? createClient<Database>(supabaseUrl, supabaseAnonKey)
  : null;

// Client-side utilities for real-time subscriptions
export const createRealtimeSubscription = (
  table: keyof Database['public']['Tables'],
  filter?: string,
  callback?: (payload: any) => void
) => {
  return supabase
    .channel(`${table}_changes`)
    .on(
      'postgres_changes',
      {
        event: '*',
        schema: 'public',
        table,
        filter
      },
      callback || (() => {})
    )
    .subscribe();
};

// Malaysian formatting utilities
export const formatMalaysianCurrency = (amount: number) => {
  return new Intl.NumberFormat('ms-MY', {
    style: 'currency',
    currency: 'MYR'
  }).format(amount);
};

export const formatMalaysianDateTime = (date: string) => {
  return new Date(date).toLocaleString('ms-MY', {
    timeZone: 'Asia/Kuala_Lumpur',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
};

export const formatMalaysianPhoneNumber = (phone: string) => {
  if (!phone) return '';
  
  // Remove any non-digits
  const cleaned = phone.replace(/\D/g, '');
  
  // Check if it starts with Malaysia country code
  if (cleaned.startsWith('60')) {
    const number = cleaned.substring(2);
    if (number.length === 9 || number.length === 10) {
      return `+60 ${number.substring(0, 2)} ${number.substring(2, 5)} ${number.substring(5)}`;
    }
  }
  
  // Local format
  if (cleaned.length === 9 || cleaned.length === 10) {
    return `0${cleaned.substring(0, 2)} ${cleaned.substring(2, 5)} ${cleaned.substring(5)}`;
  }
  
  return phone;
};

// Error handling utility
export const handleSupabaseError = (error: any) => {
  console.error('Supabase error:', error);
  
  if (error.code === 'PGRST116') {
    return 'Data tidak ditemukan';
  }
  
  if (error.code === '23505') {
    return 'Data sudah wujud dalam sistem';
  }
  
  if (error.code === '23503') {
    return 'Tidak dapat memadamkan data yang masih digunakan';
  }
  
  if (error.message?.includes('JWT')) {
    return 'Sesi telah tamat. Sila log masuk semula';
  }
  
  if (error.message?.includes('Row Level Security')) {
    return 'Anda tidak mempunyai kebenaran untuk akses data ini';
  }
  
  return error.message || 'Ralat sistem. Sila cuba lagi';
};

// Auth utilities
export const getCurrentUser = async () => {
  const { data: { user }, error } = await supabase.auth.getUser();
  if (error) throw error;
  return user;
};

export const signInWithEmail = async (email: string, password: string) => {
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password
  });
  if (error) throw error;
  return data;
};

export const signUpWithEmail = async (email: string, password: string, userData: any) => {
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: userData
    }
  });
  if (error) throw error;
  return data;
};

export const signOut = async () => {
  const { error } = await supabase.auth.signOut();
  if (error) throw error;
};

export const resetPassword = async (email: string) => {
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${window.location.origin}/reset-password`
  });
  if (error) throw error;
};

// File upload utilities
export const uploadFile = async (file: File, bucket: string, path: string) => {
  const { data, error } = await supabase.storage
    .from(bucket)
    .upload(path, file);
  
  if (error) throw error;
  return data;
};

export const getFileUrl = (bucket: string, path: string) => {
  const { data } = supabase.storage
    .from(bucket)
    .getPublicUrl(path);
  
  return data.publicUrl;
};

export const deleteFile = async (bucket: string, path: string) => {
  const { error } = await supabase.storage
    .from(bucket)
    .remove([path]);
  
  if (error) throw error;
};

// Helper for checking user permissions
export const checkUserPermissions = async (userId: string, requiredPlan: string[] = []) => {
  const { data: user, error } = await supabase
    .from('users')
    .select('plan, status')
    .eq('id', userId)
    .single();
  
  if (error) throw error;
  
  if (user.status !== 'active') {
    throw new Error('Akaun anda tidak aktif. Sila hubungi sokongan');
  }
  
  if (requiredPlan.length > 0 && !requiredPlan.includes(user.plan)) {
    throw new Error('Anda perlu menaik taraf pelan untuk menggunakan ciri ini');
  }
  
  return user;
};

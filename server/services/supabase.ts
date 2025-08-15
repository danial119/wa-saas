import { createClient } from '@supabase/supabase-js';
import { Database, Tables, InsertTables, UpdateTables } from '../../shared/supabase.js';

const supabaseUrl = process.env.SUPABASE_URL || '';
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || '';

// Server-side client with service role key for admin operations
export const supabaseAdmin = supabaseUrl && supabaseServiceKey
  ? createClient<Database>(supabaseUrl, supabaseServiceKey, {
      auth: {
        autoRefreshToken: false,
        persistSession: false
      }
    })
  : null;

// Helper function to check if Supabase is properly configured
const checkSupabaseClient = () => {
  if (!supabaseAdmin) {
    throw new Error('Supabase client not initialized. Please check environment variables: SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY');
  }
};

// User service
export class UserService {
  static async createUser(userData: InsertTables<'users'>) {
    checkSupabaseClient();

    const { data, error } = await supabaseAdmin!
      .from('users')
      .insert(userData)
      .select()
      .single();

    if (error) throw new Error(`Failed to create user: ${error.message}`);
    return data;
  }

  static async getUserById(userId: string) {
    checkSupabaseClient();

    const { data, error } = await supabaseAdmin!
      .from('users')
      .select('*')
      .eq('id', userId)
      .single();

    if (error && error.code !== 'PGRST116') throw new Error(`Failed to get user: ${error.message}`);
    return data;
  }

  static async getUserByEmail(email: string) {
    checkSupabaseClient();

    const { data, error } = await supabaseAdmin!
      .from('users')
      .select('*')
      .eq('email', email)
      .single();

    if (error && error.code !== 'PGRST116') throw new Error(`Failed to get user: ${error.message}`);
    return data;
  }

  static async updateUser(userId: string, updates: UpdateTables<'users'>) {
    const { data, error } = await supabaseAdmin
      .from('users')
      .update({ ...updates, updated_at: new Date().toISOString() })
      .eq('id', userId)
      .select()
      .single();
    
    if (error) throw new Error(`Failed to update user: ${error.message}`);
    return data;
  }

  static async deleteUser(userId: string) {
    const { error } = await supabaseAdmin
      .from('users')
      .delete()
      .eq('id', userId);
    
    if (error) throw new Error(`Failed to delete user: ${error.message}`);
  }

  static async getAllUsers(limit = 50, offset = 0) {
    const { data, error, count } = await supabaseAdmin
      .from('users')
      .select('*', { count: 'exact' })
      .order('created_at', { ascending: false })
      .range(offset, offset + limit - 1);
    
    if (error) throw new Error(`Failed to get users: ${error.message}`);
    return { users: data || [], total: count || 0 };
  }
}

// WhatsApp Account service
export class WhatsAppAccountService {
  static async createAccount(accountData: InsertTables<'whatsapp_accounts'>) {
    const { data, error } = await supabaseAdmin
      .from('whatsapp_accounts')
      .insert(accountData)
      .select()
      .single();
    
    if (error) throw new Error(`Failed to create WhatsApp account: ${error.message}`);
    return data;
  }

  static async getAccountsByUserId(userId: string) {
    const { data, error } = await supabaseAdmin
      .from('whatsapp_accounts')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });
    
    if (error) throw new Error(`Failed to get WhatsApp accounts: ${error.message}`);
    return data || [];
  }

  static async updateAccount(accountId: string, updates: UpdateTables<'whatsapp_accounts'>) {
    const { data, error } = await supabaseAdmin
      .from('whatsapp_accounts')
      .update({ ...updates, updated_at: new Date().toISOString() })
      .eq('id', accountId)
      .select()
      .single();
    
    if (error) throw new Error(`Failed to update WhatsApp account: ${error.message}`);
    return data;
  }

  static async deleteAccount(accountId: string) {
    const { error } = await supabaseAdmin
      .from('whatsapp_accounts')
      .delete()
      .eq('id', accountId);
    
    if (error) throw new Error(`Failed to delete WhatsApp account: ${error.message}`);
  }
}

// Message service
export class MessageService {
  static async saveMessage(messageData: InsertTables<'messages'>) {
    const { data, error } = await supabaseAdmin
      .from('messages')
      .insert(messageData)
      .select()
      .single();
    
    if (error) throw new Error(`Failed to save message: ${error.message}`);
    return data;
  }

  static async getMessagesByAccount(accountId: string, limit = 100, offset = 0) {
    const { data, error } = await supabaseAdmin
      .from('messages')
      .select('*')
      .eq('account_id', accountId)
      .order('timestamp', { ascending: false })
      .range(offset, offset + limit - 1);
    
    if (error) throw new Error(`Failed to get messages: ${error.message}`);
    return data || [];
  }

  static async getMessagesByChat(accountId: string, chatId: string, limit = 50) {
    const { data, error } = await supabaseAdmin
      .from('messages')
      .select('*')
      .eq('account_id', accountId)
      .eq('chat_id', chatId)
      .order('timestamp', { ascending: true })
      .limit(limit);
    
    if (error) throw new Error(`Failed to get chat messages: ${error.message}`);
    return data || [];
  }

  static async updateMessageStatus(messageId: string, status: Tables<'messages'>['status']) {
    const { data, error } = await supabaseAdmin
      .from('messages')
      .update({ status })
      .eq('id', messageId)
      .select()
      .single();
    
    if (error) throw new Error(`Failed to update message status: ${error.message}`);
    return data;
  }
}

// Template service
export class TemplateService {
  static async createTemplate(templateData: InsertTables<'templates'>) {
    const { data, error } = await supabaseAdmin
      .from('templates')
      .insert(templateData)
      .select()
      .single();
    
    if (error) throw new Error(`Failed to create template: ${error.message}`);
    return data;
  }

  static async getTemplatesByUserId(userId: string) {
    const { data, error } = await supabaseAdmin
      .from('templates')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });
    
    if (error) throw new Error(`Failed to get templates: ${error.message}`);
    return data || [];
  }

  static async updateTemplate(templateId: string, updates: UpdateTables<'templates'>) {
    const { data, error } = await supabaseAdmin
      .from('templates')
      .update({ ...updates, updated_at: new Date().toISOString() })
      .eq('id', templateId)
      .select()
      .single();
    
    if (error) throw new Error(`Failed to update template: ${error.message}`);
    return data;
  }

  static async deleteTemplate(templateId: string) {
    const { error } = await supabaseAdmin
      .from('templates')
      .delete()
      .eq('id', templateId);
    
    if (error) throw new Error(`Failed to delete template: ${error.message}`);
  }

  static async incrementUsageCount(templateId: string) {
    const { data, error } = await supabaseAdmin
      .from('templates')
      .update({ usage_count: 'usage_count + 1' })
      .eq('id', templateId)
      .select()
      .single();
    
    if (error) throw new Error(`Failed to increment template usage: ${error.message}`);
    return data;
  }
}

// Auto Reply service
export class AutoReplyService {
  static async createAutoReply(autoReplyData: InsertTables<'auto_replies'>) {
    const { data, error } = await supabaseAdmin
      .from('auto_replies')
      .insert(autoReplyData)
      .select()
      .single();
    
    if (error) throw new Error(`Failed to create auto reply: ${error.message}`);
    return data;
  }

  static async getAutoRepliesByAccount(accountId: string) {
    const { data, error } = await supabaseAdmin
      .from('auto_replies')
      .select('*')
      .eq('account_id', accountId)
      .eq('is_active', true)
      .order('priority', { ascending: false });
    
    if (error) throw new Error(`Failed to get auto replies: ${error.message}`);
    return data || [];
  }

  static async updateAutoReply(autoReplyId: string, updates: UpdateTables<'auto_replies'>) {
    const { data, error } = await supabaseAdmin
      .from('auto_replies')
      .update({ ...updates, updated_at: new Date().toISOString() })
      .eq('id', autoReplyId)
      .select()
      .single();
    
    if (error) throw new Error(`Failed to update auto reply: ${error.message}`);
    return data;
  }

  static async deleteAutoReply(autoReplyId: string) {
    const { error } = await supabaseAdmin
      .from('auto_replies')
      .delete()
      .eq('id', autoReplyId);
    
    if (error) throw new Error(`Failed to delete auto reply: ${error.message}`);
  }
}

// File Upload service
export class FileUploadService {
  static async saveFileRecord(fileData: InsertTables<'file_uploads'>) {
    const { data, error } = await supabaseAdmin
      .from('file_uploads')
      .insert(fileData)
      .select()
      .single();
    
    if (error) throw new Error(`Failed to save file record: ${error.message}`);
    return data;
  }

  static async getFilesByUserId(userId: string, limit = 50, offset = 0) {
    const { data, error } = await supabaseAdmin
      .from('file_uploads')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .range(offset, offset + limit - 1);
    
    if (error) throw new Error(`Failed to get files: ${error.message}`);
    return data || [];
  }

  static async getFileById(fileId: string) {
    const { data, error } = await supabaseAdmin
      .from('file_uploads')
      .select('*')
      .eq('id', fileId)
      .single();
    
    if (error && error.code !== 'PGRST116') throw new Error(`Failed to get file: ${error.message}`);
    return data;
  }

  static async updateFile(fileId: string, updates: UpdateTables<'file_uploads'>) {
    const { data, error } = await supabaseAdmin
      .from('file_uploads')
      .update({ ...updates, updated_at: new Date().toISOString() })
      .eq('id', fileId)
      .select()
      .single();
    
    if (error) throw new Error(`Failed to update file: ${error.message}`);
    return data;
  }

  static async deleteFile(fileId: string) {
    const { error } = await supabaseAdmin
      .from('file_uploads')
      .delete()
      .eq('id', fileId);
    
    if (error) throw new Error(`Failed to delete file: ${error.message}`);
  }

  static async incrementDownloadCount(fileId: string) {
    const { data, error } = await supabaseAdmin
      .from('file_uploads')
      .update({ download_count: 'download_count + 1' })
      .eq('id', fileId)
      .select()
      .single();
    
    if (error) throw new Error(`Failed to increment download count: ${error.message}`);
    return data;
  }
}

// Analytics service
export class AnalyticsService {
  static async saveAnalytics(analyticsData: InsertTables<'analytics_data'>) {
    const { data, error } = await supabaseAdmin
      .from('analytics_data')
      .insert(analyticsData)
      .select()
      .single();
    
    if (error) throw new Error(`Failed to save analytics: ${error.message}`);
    return data;
  }

  static async getAnalyticsByUser(userId: string, metricType?: string, days = 30) {
    let query = supabaseAdmin
      .from('analytics_data')
      .select('*')
      .eq('user_id', userId)
      .gte('date', new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString().split('T')[0])
      .order('date', { ascending: true });

    if (metricType) {
      query = query.eq('metric_type', metricType);
    }

    const { data, error } = await query;
    
    if (error) throw new Error(`Failed to get analytics: ${error.message}`);
    return data || [];
  }

  static async getAnalyticsSummary(userId: string, days = 30) {
    const { data, error } = await supabaseAdmin
      .from('analytics_data')
      .select('metric_type, metric_value')
      .eq('user_id', userId)
      .gte('date', new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString().split('T')[0]);
    
    if (error) throw new Error(`Failed to get analytics summary: ${error.message}`);
    
    // Aggregate by metric type
    const summary = (data || []).reduce((acc, item) => {
      if (!acc[item.metric_type]) {
        acc[item.metric_type] = 0;
      }
      acc[item.metric_type] += item.metric_value;
      return acc;
    }, {} as Record<string, number>);
    
    return summary;
  }
}

// AI Conversation service
export class AIConversationService {
  static async saveConversation(conversationData: InsertTables<'ai_conversations'>) {
    const { data, error } = await supabaseAdmin
      .from('ai_conversations')
      .insert(conversationData)
      .select()
      .single();
    
    if (error) throw new Error(`Failed to save AI conversation: ${error.message}`);
    return data;
  }

  static async getConversationsByUser(userId: string, limit = 50, offset = 0) {
    const { data, error } = await supabaseAdmin
      .from('ai_conversations')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .range(offset, offset + limit - 1);
    
    if (error) throw new Error(`Failed to get AI conversations: ${error.message}`);
    return data || [];
  }

  static async getUsageSummary(userId: string, days = 30) {
    const { data, error } = await supabaseAdmin
      .from('ai_conversations')
      .select('model, tokens_used, cost')
      .eq('user_id', userId)
      .gte('created_at', new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString());
    
    if (error) throw new Error(`Failed to get AI usage summary: ${error.message}`);
    
    const summary = (data || []).reduce((acc, item) => {
      if (!acc[item.model]) {
        acc[item.model] = { tokens: 0, cost: 0, requests: 0 };
      }
      acc[item.model].tokens += item.tokens_used;
      acc[item.model].cost += item.cost;
      acc[item.model].requests += 1;
      return acc;
    }, {} as Record<string, { tokens: number; cost: number; requests: number }>);
    
    return summary;
  }
}

// API Key service
export class APIKeyService {
  static async createAPIKey(apiKeyData: InsertTables<'api_keys'>) {
    const { data, error } = await supabaseAdmin
      .from('api_keys')
      .insert(apiKeyData)
      .select()
      .single();
    
    if (error) throw new Error(`Failed to create API key: ${error.message}`);
    return data;
  }

  static async getAPIKeysByUserId(userId: string) {
    const { data, error } = await supabaseAdmin
      .from('api_keys')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });
    
    if (error) throw new Error(`Failed to get API keys: ${error.message}`);
    return data || [];
  }

  static async validateAPIKey(keyHash: string) {
    const { data, error } = await supabaseAdmin
      .from('api_keys')
      .select('*')
      .eq('key_hash', keyHash)
      .eq('is_active', true)
      .single();
    
    if (error && error.code !== 'PGRST116') throw new Error(`Failed to validate API key: ${error.message}`);
    
    if (data && data.expires_at && new Date(data.expires_at) < new Date()) {
      return null; // Key is expired
    }
    
    return data;
  }

  static async updateAPIKeyLastUsed(keyId: string) {
    const { error } = await supabaseAdmin
      .from('api_keys')
      .update({ last_used_at: new Date().toISOString() })
      .eq('id', keyId);
    
    if (error) throw new Error(`Failed to update API key last used: ${error.message}`);
  }

  static async revokeAPIKey(keyId: string) {
    const { error } = await supabaseAdmin
      .from('api_keys')
      .update({ is_active: false })
      .eq('id', keyId);
    
    if (error) throw new Error(`Failed to revoke API key: ${error.message}`);
  }
}

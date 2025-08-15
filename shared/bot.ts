export interface BotStatus {
  isOnline: boolean;
  whatsappConnected: boolean;
  aiEnabled: boolean;
  messageProcessing: boolean;
  uptime: string;
  lastCheck: string;
}

export interface User {
  id: number;
  phone: string;
  name: string;
  messages: number;
  lastActive: string;
  status: "active" | "idle" | "blocked";
  aiEnabled: boolean;
}

export interface ChatHistory {
  id: number;
  phone: string;
  name: string;
  lastMessage: string;
  timestamp: Date;
  messageCount: number;
}

export interface Message {
  id: number;
  chatId: number;
  sender: "user" | "bot";
  message: string;
  timestamp: Date;
}

export interface AnalyticsData {
  totalMessages: number;
  activeUsers: number;
  avgResponseTime: string;
  successRate: string;
  weeklyData: Array<{
    name: string;
    messages: number;
    responses: number;
  }>;
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  message?: string;
}

export interface BotSettings {
  botName: string;
  messageLimit: string;
  aiEnabled: boolean;
  autoReply: boolean;
  blockSpam: boolean;
  notificationsEnabled: boolean;
  responseDelay: string;
  workingHours: string;
  language: string;
  welcomeMessage: string;
  blockMessage: string;
}

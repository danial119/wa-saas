import { apiCall, apiGet, apiPost, apiPut, apiDelete } from "./api";

export interface WhatsAppConnection {
  id: string;
  phone: string;
  status: "connecting" | "connected" | "disconnected" | "error";
  qrCode?: string;
  lastSeen?: Date;
  battery?: number;
  pushname?: string;
}

export interface Contact {
  id: string;
  name: string;
  phone: string;
  profilePic?: string;
  lastSeen?: Date;
  labels?: string[];
  isBlocked?: boolean;
  isBusiness?: boolean;
}

export interface Message {
  id: string;
  chatId: string;
  fromMe: boolean;
  body: string;
  type: "text" | "image" | "video" | "audio" | "document";
  timestamp: Date;
  status: "pending" | "sent" | "delivered" | "read" | "failed";
  contact?: Contact;
  mediaUrl?: string;
  quotedMessage?: Message;
}

export interface ChatRoom {
  id: string;
  name: string;
  isGroup: boolean;
  participants?: Contact[];
  lastMessage?: Message;
  unreadCount: number;
  profilePic?: string;
  description?: string;
}

export interface BlastCampaign {
  id: string;
  name: string;
  message: string;
  mediaUrl?: string;
  mediaType?: "image" | "video" | "document";
  recipients: string[];
  scheduledAt?: Date;
  status: "draft" | "scheduled" | "sending" | "completed" | "failed";
  sentCount: number;
  deliveredCount: number;
  readCount: number;
  failedCount: number;
  createdAt: Date;
}

export interface Template {
  id: string;
  name: string;
  category: "greeting" | "away" | "promotion" | "reminder" | "custom";
  message: string;
  mediaUrl?: string;
  variables?: string[];
  isActive: boolean;
  usageCount: number;
  createdAt: Date;
}

export interface AutoReply {
  id: string;
  trigger: string;
  response: string;
  isActive: boolean;
  conditions?: {
    timeStart?: string;
    timeEnd?: string;
    days?: string[];
    keywords?: string[];
  };
  createdAt: Date;
}

export interface WebhookEvent {
  id: string;
  type: "message" | "status" | "connection" | "error";
  data: any;
  timestamp: Date;
  processed: boolean;
}

// WhatsApp Connection API
export const whatsappAPI = {
  // Connection Management
  async getConnection(): Promise<WhatsAppConnection | null> {
    const response = await apiGet("/api/whatsapp/connection");
    return response.ok ? await response.json() : null;
  },

  async initializeConnection(): Promise<{ qrCode: string }> {
    const response = await apiPost("/api/whatsapp/connect");
    if (!response.ok) throw new Error("Failed to initialize connection");
    return await response.json();
  },

  async disconnectWhatsApp(): Promise<void> {
    await apiPost("/api/whatsapp/disconnect");
  },

  async getQRCode(): Promise<{ qrCode: string } | null> {
    const response = await apiGet("/api/whatsapp/qr");
    return response.ok ? await response.json() : null;
  },

  // Contacts Management
  async getContacts(search?: string, labels?: string[]): Promise<Contact[]> {
    const params = new URLSearchParams();
    if (search) params.append("search", search);
    if (labels?.length) params.append("labels", labels.join(","));

    const response = await apiGet(`/api/whatsapp/contacts?${params}`);
    return response.ok ? await response.json() : [];
  },

  async getContact(phone: string): Promise<Contact | null> {
    const response = await apiGet(`/api/whatsapp/contacts/${phone}`);
    return response.ok ? await response.json() : null;
  },

  async updateContact(
    phone: string,
    updates: Partial<Contact>,
  ): Promise<Contact> {
    const response = await apiPut(`/api/whatsapp/contacts/${phone}`, updates);
    if (!response.ok) throw new Error("Failed to update contact");
    return await response.json();
  },

  async blockContact(phone: string): Promise<void> {
    await apiPost(`/api/whatsapp/contacts/${phone}/block`);
  },

  async unblockContact(phone: string): Promise<void> {
    await apiPost(`/api/whatsapp/contacts/${phone}/unblock`);
  },

  // Messaging
  async sendMessage(
    chatId: string,
    message: string,
    mediaUrl?: string,
  ): Promise<Message> {
    const response = await apiPost("/api/whatsapp/send", {
      chatId,
      message,
      mediaUrl,
    });
    if (!response.ok) throw new Error("Failed to send message");
    return await response.json();
  },

  async getChatRooms(limit = 50): Promise<ChatRoom[]> {
    const response = await apiGet(`/api/whatsapp/chats?limit=${limit}`);
    return response.ok ? await response.json() : [];
  },

  async getChatMessages(chatId: string, limit = 50): Promise<Message[]> {
    const response = await apiGet(
      `/api/whatsapp/chats/${chatId}/messages?limit=${limit}`,
    );
    return response.ok ? await response.json() : [];
  },

  async markAsRead(chatId: string): Promise<void> {
    await apiPost(`/api/whatsapp/chats/${chatId}/read`);
  },

  // Blast Campaigns
  async getBlastCampaigns(): Promise<BlastCampaign[]> {
    const response = await apiGet("/api/whatsapp/blasts");
    return response.ok ? await response.json() : [];
  },

  async createBlastCampaign(
    campaign: Omit<
      BlastCampaign,
      | "id"
      | "sentCount"
      | "deliveredCount"
      | "readCount"
      | "failedCount"
      | "createdAt"
    >,
  ): Promise<BlastCampaign> {
    const response = await apiPost("/api/whatsapp/blasts", campaign);
    if (!response.ok) throw new Error("Failed to create blast campaign");
    return await response.json();
  },

  async sendBlastCampaign(campaignId: string): Promise<void> {
    await apiPost(`/api/whatsapp/blasts/${campaignId}/send`);
  },

  async getBlastCampaign(campaignId: string): Promise<BlastCampaign | null> {
    const response = await apiGet(`/api/whatsapp/blasts/${campaignId}`);
    return response.ok ? await response.json() : null;
  },

  async deleteBlastCampaign(campaignId: string): Promise<void> {
    await apiDelete(`/api/whatsapp/blasts/${campaignId}`);
  },

  // Templates
  async getTemplates(): Promise<Template[]> {
    try {
      const response = await apiGet("/api/whatsapp/templates");
      if (response.ok) {
        const text = await response.text();
        // Check if response is HTML (404 page)
        if (text.startsWith("<!")) {
          throw new Error("API endpoint not available");
        }
        return JSON.parse(text);
      }
      throw new Error("API call failed");
    } catch (error) {
      console.warn("Templates API not available, using mock data");
      // Return mock data
      return [
        {
          id: "1",
          name: "Welcome Message",
          category: "greeting",
          message: "Welcome to our service! How can we help you today?",
          variables: [],
          isActive: true,
          usageCount: 45,
          createdAt: new Date(),
        },
        {
          id: "2",
          name: "Away Message",
          category: "away",
          message:
            "Thanks for your message. We're currently away but will respond soon!",
          variables: [],
          isActive: true,
          usageCount: 23,
          createdAt: new Date(),
        },
      ];
    }
  },

  async createTemplate(
    template: Omit<Template, "id" | "usageCount" | "createdAt">,
  ): Promise<Template> {
    const response = await apiPost("/api/whatsapp/templates", template);
    if (!response.ok) throw new Error("Failed to create template");
    return await response.json();
  },

  async updateTemplate(
    templateId: string,
    updates: Partial<Template>,
  ): Promise<Template> {
    const response = await apiPut(
      `/api/whatsapp/templates/${templateId}`,
      updates,
    );
    if (!response.ok) throw new Error("Failed to update template");
    return await response.json();
  },

  async deleteTemplate(templateId: string): Promise<void> {
    await apiDelete(`/api/whatsapp/templates/${templateId}`);
  },

  // Auto Replies
  async getAutoReplies(): Promise<AutoReply[]> {
    try {
      const response = await apiGet("/api/whatsapp/auto-replies");
      if (response.ok) {
        const text = await response.text();
        if (text.startsWith("<!")) {
          throw new Error("API endpoint not available");
        }
        return JSON.parse(text);
      }
      throw new Error("API call failed");
    } catch (error) {
      console.warn("Auto replies API not available, using mock data");
      return [
        {
          id: "1",
          trigger: "hello",
          response: "Hi there! Welcome to our service. How can I help you?",
          isActive: true,
          conditions: {
            timeStart: "09:00",
            timeEnd: "18:00",
            days: ["monday", "tuesday", "wednesday", "thursday", "friday"],
            keywords: ["help", "support"],
          },
          createdAt: new Date(),
        },
        {
          id: "2",
          trigger: "price",
          response:
            "Our pricing starts at RM29/month. Would you like to know more?",
          isActive: true,
          conditions: {},
          createdAt: new Date(),
        },
      ];
    }
  },

  async createAutoReply(
    autoReply: Omit<AutoReply, "id" | "createdAt">,
  ): Promise<AutoReply> {
    const response = await apiPost("/api/whatsapp/auto-replies", autoReply);
    if (!response.ok) throw new Error("Failed to create auto reply");
    return await response.json();
  },

  async updateAutoReply(
    replyId: string,
    updates: Partial<AutoReply>,
  ): Promise<AutoReply> {
    const response = await apiPut(
      `/api/whatsapp/auto-replies/${replyId}`,
      updates,
    );
    if (!response.ok) throw new Error("Failed to update auto reply");
    return await response.json();
  },

  async deleteAutoReply(replyId: string): Promise<void> {
    await apiDelete(`/api/whatsapp/auto-replies/${replyId}`);
  },

  // Webhooks
  async getWebhookEvents(limit = 100): Promise<WebhookEvent[]> {
    try {
      const response = await apiGet(`/api/whatsapp/webhooks?limit=${limit}`);
      if (response.ok) {
        const text = await response.text();
        if (text.startsWith("<!")) {
          throw new Error("API endpoint not available");
        }
        return JSON.parse(text);
      }
      throw new Error("API call failed");
    } catch (error) {
      console.warn("Webhook events API not available, using mock data");
      return [
        {
          id: "1",
          type: "message",
          data: {
            from: "+60123456789",
            message: "Hello world",
            timestamp: new Date(),
          },
          timestamp: new Date(),
          processed: true,
        },
        {
          id: "2",
          type: "status",
          data: { messageId: "msg_123", status: "delivered" },
          timestamp: new Date(Date.now() - 30000),
          processed: false,
        },
        {
          id: "3",
          type: "connection",
          data: { status: "connected", device: "iPhone" },
          timestamp: new Date(Date.now() - 60000),
          processed: true,
        },
      ];
    }
  },

  async markWebhookProcessed(eventId: string): Promise<void> {
    await apiPost(`/api/whatsapp/webhooks/${eventId}/processed`);
  },
};

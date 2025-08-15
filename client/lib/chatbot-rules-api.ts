import { apiCall } from "./api";

export interface ChatbotRule {
  id: number;
  name: string;
  keywords: string[];
  next_bot: string | null;
  type: "text" | "image" | "video" | "button" | "audio" | "file";
  send_to: "whatsapp" | "webhook" | "email" | "sms";
  status: boolean;
  user_id: string;
  created_at: string;
  updated_at: string;
}

export interface CreateChatbotRuleRequest {
  name: string;
  keywords: string[];
  next_bot?: string;
  type: ChatbotRule["type"];
  send_to?: ChatbotRule["send_to"];
  status?: boolean;
}

export interface UpdateChatbotRuleRequest {
  name?: string;
  keywords?: string[];
  next_bot?: string;
  type?: ChatbotRule["type"];
  send_to?: ChatbotRule["send_to"];
  status?: boolean;
}

export const chatbotRulesApi = {
  // Get all chatbot rules
  async getRules(): Promise<ChatbotRule[]> {
    try {
      const response = await apiCall("/api/chatbot/rules");
      if (response && response.success) {
        return response.data || [];
      }
      // Fallback for direct array response (backward compatibility)
      if (Array.isArray(response)) {
        return response;
      }
      return [];
    } catch (error) {
      console.error("Failed to fetch chatbot rules:", error);
      // Return empty array on error to prevent UI breaking
      return [];
    }
  },

  // Get rule by ID
  async getRule(id: number): Promise<ChatbotRule> {
    try {
      const response = await apiCall(`/api/chatbot/rules/${id}`);
      if (response && response.success) {
        return response.data;
      }
      // Fallback for direct response (backward compatibility)
      return response;
    } catch (error) {
      console.error(`Failed to fetch chatbot rule ${id}:`, error);
      throw error;
    }
  },

  // Create new rule
  async createRule(rule: CreateChatbotRuleRequest): Promise<ChatbotRule> {
    try {
      const response = await apiCall("/api/chatbot/rules", {
        method: "POST",
        body: JSON.stringify(rule),
      });
      if (response && response.success) {
        return response.data;
      }
      // Fallback for direct response (backward compatibility)
      return response;
    } catch (error) {
      console.error("Failed to create chatbot rule:", error);
      throw error;
    }
  },

  // Update existing rule
  async updateRule(
    id: number,
    rule: UpdateChatbotRuleRequest,
  ): Promise<ChatbotRule> {
    try {
      const response = await apiCall(`/api/chatbot/rules/${id}`, {
        method: "PUT",
        body: JSON.stringify(rule),
      });
      if (response && response.success) {
        return response.data;
      }
      // Fallback for direct response (backward compatibility)
      return response;
    } catch (error) {
      console.error(`Failed to update chatbot rule ${id}:`, error);
      throw error;
    }
  },

  // Delete rule
  async deleteRule(id: number): Promise<void> {
    try {
      await apiCall(`/api/chatbot/rules/${id}`, {
        method: "DELETE",
      });
    } catch (error) {
      console.error(`Failed to delete chatbot rule ${id}:`, error);
      throw error;
    }
  },

  // Toggle rule status
  async toggleRuleStatus(id: number): Promise<ChatbotRule> {
    try {
      const response = await apiCall(`/api/chatbot/rules/${id}/status`, {
        method: "PATCH",
      });
      if (response && response.success) {
        return response.data;
      }
      // Fallback for direct response (backward compatibility)
      return response;
    } catch (error) {
      console.error(`Failed to toggle chatbot rule ${id} status:`, error);
      throw error;
    }
  },
};

// Type definitions for rule filters and search
export interface RuleFilters {
  search?: string;
  type?: ChatbotRule["type"];
  status?: boolean;
  send_to?: ChatbotRule["send_to"];
}

export interface PaginatedRulesResponse {
  rules: ChatbotRule[];
  total: number;
  page: number;
  totalPages: number;
}

// Client-side filtering and pagination utilities
export const filterRules = (
  rules: ChatbotRule[],
  filters: RuleFilters,
): ChatbotRule[] => {
  return rules.filter((rule) => {
    // Search filter
    if (filters.search) {
      const searchLower = filters.search.toLowerCase();
      const matchesName = rule.name.toLowerCase().includes(searchLower);
      const matchesKeywords = rule.keywords.some((keyword) =>
        keyword.toLowerCase().includes(searchLower),
      );
      if (!matchesName && !matchesKeywords) {
        return false;
      }
    }

    // Type filter
    if (filters.type && rule.type !== filters.type) {
      return false;
    }

    // Status filter
    if (filters.status !== undefined && rule.status !== filters.status) {
      return false;
    }

    // Send to filter
    if (filters.send_to && rule.send_to !== filters.send_to) {
      return false;
    }

    return true;
  });
};

export const paginateRules = (
  rules: ChatbotRule[],
  page: number,
  pageSize: number,
): PaginatedRulesResponse => {
  const total = rules.length;
  const totalPages = Math.ceil(total / pageSize);
  const startIndex = (page - 1) * pageSize;
  const endIndex = startIndex + pageSize;
  const paginatedRules = rules.slice(startIndex, endIndex);

  return {
    rules: paginatedRules,
    total,
    page,
    totalPages,
  };
};

// Rule validation utilities
export const validateRule = (rule: CreateChatbotRuleRequest): string[] => {
  const errors: string[] = [];

  if (!rule.name || rule.name.trim().length === 0) {
    errors.push("Rule name is required");
  }

  if (!rule.keywords || rule.keywords.length === 0) {
    errors.push("At least one keyword is required");
  }

  if (rule.keywords && rule.keywords.some((keyword) => !keyword.trim())) {
    errors.push("Keywords cannot be empty");
  }

  if (!rule.type) {
    errors.push("Rule type is required");
  }

  return errors;
};

// Constants for UI
export const RULE_TYPES: Array<{
  value: ChatbotRule["type"];
  label: string;
}> = [
  { value: "text", label: "Text" },
  { value: "image", label: "Image" },
  { value: "video", label: "Video" },
  { value: "button", label: "Button" },
  { value: "audio", label: "Audio" },
  { value: "file", label: "File" },
];

export const SEND_TO_OPTIONS: Array<{
  value: ChatbotRule["send_to"];
  label: string;
}> = [
  { value: "whatsapp", label: "WhatsApp" },
  { value: "webhook", label: "Webhook" },
  { value: "email", label: "Email" },
  { value: "sms", label: "SMS" },
];

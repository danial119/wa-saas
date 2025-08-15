import axios from 'axios';

export interface DeepSeekMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

export interface DeepSeekRequest {
  model: string;
  messages: DeepSeekMessage[];
  temperature?: number;
  max_tokens?: number;
  top_p?: number;
  frequency_penalty?: number;
  presence_penalty?: number;
  stream?: boolean;
}

export interface DeepSeekResponse {
  id: string;
  object: string;
  created: number;
  model: string;
  choices: {
    index: number;
    message: {
      role: string;
      content: string;
    };
    finish_reason: string;
  }[];
  usage: {
    prompt_tokens: number;
    completion_tokens: number;
    total_tokens: number;
  };
}

export class DeepSeekService {
  private apiKey: string;
  private baseUrl: string = 'https://api.deepseek.com/v1';

  constructor(apiKey: string) {
    this.apiKey = apiKey;
  }

  async createChatCompletion(request: DeepSeekRequest): Promise<{ success: boolean; data?: DeepSeekResponse; error?: string }> {
    try {
      const response = await axios.post(`${this.baseUrl}/chat/completions`, request, {
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
          'Content-Type': 'application/json',
        },
        timeout: 30000,
      });

      return {
        success: true,
        data: response.data,
      };
    } catch (error) {
      console.error('DeepSeek API error:', error);
      
      if (axios.isAxiosError(error)) {
        const statusCode = error.response?.status;
        const errorMessage = error.response?.data?.error?.message || error.message;
        
        switch (statusCode) {
          case 401:
            return { success: false, error: 'Invalid API key' };
          case 429:
            return { success: false, error: 'Rate limit exceeded. Please try again later.' };
          case 400:
            return { success: false, error: `Bad request: ${errorMessage}` };
          case 500:
            return { success: false, error: 'DeepSeek server error. Please try again later.' };
          default:
            return { success: false, error: `DeepSeek API error: ${errorMessage}` };
        }
      }

      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error occurred',
      };
    }
  }

  async generateWhatsAppResponse(
    userMessage: string,
    systemPrompt: string = 'Anda adalah AI assistant untuk WhatsApp business Malaysia. Jawab dalam Bahasa Malaysia yang sopan dan membantu.',
    options: {
      model?: string;
      temperature?: number;
      maxTokens?: number;
    } = {}
  ): Promise<{ success: boolean; response?: string; error?: string; usage?: any }> {
    const {
      model = 'deepseek-chat',
      temperature = 0.7,
      maxTokens = 2000,
    } = options;

    const request: DeepSeekRequest = {
      model,
      messages: [
        {
          role: 'system',
          content: systemPrompt,
        },
        {
          role: 'user',
          content: userMessage,
        },
      ],
      temperature,
      max_tokens: maxTokens,
    };

    const result = await this.createChatCompletion(request);

    if (!result.success) {
      return {
        success: false,
        error: result.error,
      };
    }

    const choice = result.data?.choices[0];
    if (!choice) {
      return {
        success: false,
        error: 'No response generated',
      };
    }

    return {
      success: true,
      response: choice.message.content,
      usage: result.data?.usage,
    };
  }

  async checkApiKeyValidity(): Promise<boolean> {
    try {
      const testRequest: DeepSeekRequest = {
        model: 'deepseek-chat',
        messages: [
          {
            role: 'user',
            content: 'Hello',
          },
        ],
        max_tokens: 10,
      };

      const result = await this.createChatCompletion(testRequest);
      return result.success;
    } catch (error) {
      return false;
    }
  }

  getAvailableModels() {
    return [
      {
        id: 'deepseek-chat',
        name: 'DeepSeek Chat',
        description: 'Advanced reasoning model dari DeepSeek',
        tokensLimit: 64000,
        provider: 'DeepSeek',
        costPer1kTokens: 0.14, // USD cents
      },
      {
        id: 'deepseek-coder',
        name: 'DeepSeek Coder',
        description: 'Specialized coding model untuk programming tasks',
        tokensLimit: 64000,
        provider: 'DeepSeek',
        costPer1kTokens: 0.14, // USD cents
      },
    ];
  }

  calculateCost(usage: { total_tokens: number }): number {
    // Cost calculation in USD cents per 1000 tokens
    const costPer1kTokens = 0.14;
    return (usage.total_tokens / 1000) * costPer1kTokens;
  }
}

// Initialize DeepSeek service with your API key
const deepSeekApiKey = process.env.DEEPSEEK_API_KEY || 'sk-2a455f522aeb4dd385a6777e125e724a';

if (!deepSeekApiKey) {
  console.warn('DeepSeek API key not found in environment variables');
}

export const deepSeekService = new DeepSeekService(deepSeekApiKey);

// Export configured service
export default deepSeekService;

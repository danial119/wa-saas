import { RequestHandler } from "express";
import { deepSeekService } from "../services/deepseek";

export const testDeepSeekConnection: RequestHandler = async (req, res) => {
  try {
    const isValid = await deepSeekService.checkApiKeyValidity();
    
    if (isValid) {
      res.json({
        success: true,
        message: "DeepSeek API connection successful",
        models: deepSeekService.getAvailableModels(),
      });
    } else {
      res.status(400).json({
        success: false,
        message: "DeepSeek API key is invalid or connection failed",
      });
    }
  } catch (error) {
    console.error("Error testing DeepSeek connection:", error);
    res.status(500).json({
      success: false,
      message: "Failed to test DeepSeek connection",
    });
  }
};

export const generateDeepSeekResponse: RequestHandler = async (req, res) => {
  try {
    const { message, systemPrompt, model, temperature, maxTokens } = req.body;

    if (!message) {
      return res.status(400).json({
        success: false,
        message: "Message is required",
      });
    }

    const result = await deepSeekService.generateWhatsAppResponse(
      message,
      systemPrompt,
      {
        model,
        temperature,
        maxTokens,
      }
    );

    if (!result.success) {
      return res.status(400).json({
        success: false,
        message: result.error,
      });
    }

    // Calculate cost in MYR (assuming 1 USD = 4.7 MYR)
    const costUSD = deepSeekService.calculateCost(result.usage || { total_tokens: 0 });
    const costMYR = costUSD * 4.7;

    res.json({
      success: true,
      data: {
        response: result.response,
        usage: result.usage,
        cost: {
          usd: costUSD,
          myr: costMYR,
        },
        model: model || 'deepseek-chat',
      },
    });
  } catch (error) {
    console.error("Error generating DeepSeek response:", error);
    res.status(500).json({
      success: false,
      message: "Failed to generate response",
    });
  }
};

export const getDeepSeekModels: RequestHandler = (req, res) => {
  try {
    const models = deepSeekService.getAvailableModels();
    
    res.json({
      success: true,
      data: models,
    });
  } catch (error) {
    console.error("Error getting DeepSeek models:", error);
    res.status(500).json({
      success: false,
      message: "Failed to get models",
    });
  }
};

export const processWhatsAppMessage: RequestHandler = async (req, res) => {
  try {
    const { from, message, chatHistory, botConfig } = req.body;

    if (!message || !from) {
      return res.status(400).json({
        success: false,
        message: "From and message are required",
      });
    }

    // Build context from chat history
    let contextMessages = '';
    if (chatHistory && chatHistory.length > 0) {
      contextMessages = chatHistory
        .slice(-5) // Last 5 messages for context
        .map((msg: any) => `${msg.from}: ${msg.message}`)
        .join('\n');
    }

    // Build system prompt
    const systemPrompt = `
${botConfig?.systemPrompt || 'Anda adalah AI assistant untuk WhatsApp business Malaysia. Jawab dalam Bahasa Malaysia yang sopan dan membantu.'}

Konteks perbualan sebelum ini:
${contextMessages}

Jawab pelanggan dengan:
- Bahasa Malaysia yang sopan dan profesional
- Maklumat yang tepat dan berguna
- Tone yang sesuai dengan perniagaan
- Jika tidak pasti, minta klarifikasi
`.trim();

    const result = await deepSeekService.generateWhatsAppResponse(
      message,
      systemPrompt,
      {
        model: botConfig?.model || 'deepseek-chat',
        temperature: botConfig?.temperature || 0.7,
        maxTokens: botConfig?.maxTokens || 2000,
      }
    );

    if (!result.success) {
      return res.status(400).json({
        success: false,
        message: result.error,
      });
    }

    res.json({
      success: true,
      data: {
        to: from,
        response: result.response,
        usage: result.usage,
        model: botConfig?.model || 'deepseek-chat',
        timestamp: new Date().toISOString(),
      },
    });
  } catch (error) {
    console.error("Error processing WhatsApp message:", error);
    res.status(500).json({
      success: false,
      message: "Failed to process message",
    });
  }
};

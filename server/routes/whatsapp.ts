import { RequestHandler } from "express";
// Using Baileys WhatsApp service
import { whatsappBot } from "../services/whatsapp";
// For development/testing, you can uncomment this line and comment out the real import:
// import { mockWhatsappBot as whatsappBot } from "../services/mock-whatsapp";

export const initializeBot: RequestHandler = async (_req, res) => {
  try {
    console.log("Initializing WhatsApp bot...");
    await whatsappBot.initialize();
    res.setHeader("Content-Type", "application/json");
    res.json({
      success: true,
      message: "WhatsApp bot initialization started",
    });
  } catch (error) {
    console.error("Error initializing bot:", error);
    res.setHeader("Content-Type", "application/json");
    res.status(500).json({
      success: false,
      message: "Failed to initialize WhatsApp bot",
      error: error instanceof Error ? error.message : "Unknown error",
    });
  }
};

export const getBotStatus: RequestHandler = (_req, res) => {
  try {
    const status = whatsappBot.getStatus();
    res.setHeader("Content-Type", "application/json");
    res.json({
      success: true,
      data: status,
    });
  } catch (error) {
    console.error("Error getting bot status:", error);
    res.setHeader("Content-Type", "application/json");
    res.status(500).json({
      success: false,
      message: "Failed to get bot status",
      error: error instanceof Error ? error.message : "Unknown error",
    });
  }
};

export const getQRCode: RequestHandler = (_req, res) => {
  try {
    const status = whatsappBot.getStatus();
    res.json({
      success: true,
      data: {
        qrCode: status.qrCode,
        isConnected: status.isConnected,
        isReady: status.isReady,
      },
    });
  } catch (error) {
    console.error("Error getting QR code:", error);
    res.status(500).json({
      success: false,
      message: "Failed to get QR code",
    });
  }
};

export const sendMessage: RequestHandler = async (req, res) => {
  try {
    const { to, message } = req.body;

    if (!to || !message) {
      return res.status(400).json({
        success: false,
        message: "Phone number and message are required",
      });
    }

    await whatsappBot.sendMessage(to, message);

    res.json({
      success: true,
      message: "Message sent successfully",
    });
  } catch (error) {
    console.error("Error sending message:", error);
    res.status(500).json({
      success: false,
      message: "Failed to send message",
      error: error instanceof Error ? error.message : "Unknown error",
    });
  }
};

export const getMessageHistory: RequestHandler = (_req, res) => {
  try {
    const history = whatsappBot.getMessageHistory();
    res.json({
      success: true,
      data: history,
    });
  } catch (error) {
    console.error("Error getting message history:", error);
    res.status(500).json({
      success: false,
      message: "Failed to get message history",
    });
  }
};

export const getChats: RequestHandler = async (_req, res) => {
  try {
    const chats = await whatsappBot.getChats();
    res.json({
      success: true,
      data: chats,
    });
  } catch (error) {
    console.error("Error getting chats:", error);
    res.status(500).json({
      success: false,
      message: "Failed to get chats",
    });
  }
};

export const restartBot: RequestHandler = async (_req, res) => {
  try {
    await whatsappBot.restart();
    res.json({
      success: true,
      message: "WhatsApp bot restarted successfully",
    });
  } catch (error) {
    console.error("Error restarting bot:", error);
    res.status(500).json({
      success: false,
      message: "Failed to restart bot",
      error: error instanceof Error ? error.message : "Unknown error",
    });
  }
};

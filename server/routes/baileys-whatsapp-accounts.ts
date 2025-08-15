import { RequestHandler } from "express";
import makeWASocket, {
  DisconnectReason,
  WASocket,
  useMultiFileAuthState,
  ConnectionState,
  proto,
} from '@whiskeysockets/baileys';
import QRCode from 'qrcode';
import path from 'path';
import fs from 'fs';
import { Boom } from '@hapi/boom';
import P from 'pino';

// In-memory storage for sessions (replace with database in production)
interface BaileysWhatsAppAccount {
  id: string;
  userId: string;
  phoneNumber: string;
  name: string;
  profilePicture?: string;
  status: "connecting" | "connected" | "disconnected" | "error";
  connectionType: "qr" | "meta";
  metaToken?: string;
  sessionPath: string;
  createdAt: Date;
  lastActive?: Date;
  isActive: boolean;
  connectionState?: ConnectionState;
}

// Store active WhatsApp sockets
const activeSockets = new Map<string, WASocket>();
const whatsappAccounts = new Map<string, BaileysWhatsAppAccount>();
const qrCodes = new Map<string, string>();

// Create sessions directory
const sessionsDir = path.join(process.cwd(), "baileys-sessions");
if (!fs.existsSync(sessionsDir)) {
  fs.mkdirSync(sessionsDir, { recursive: true });
}

// Get all WhatsApp accounts for a user
export const getWhatsAppAccounts: RequestHandler = async (req, res) => {
  try {
    const userId = (req as any).user.userId;

    const userAccounts = Array.from(whatsappAccounts.values())
      .filter((account) => account.userId === userId)
      .map((account) => ({
        ...account,
        // Don't expose sensitive data like metaToken
        metaToken: account.metaToken ? "***" : undefined,
      }));

    res.json({
      success: true,
      data: userAccounts,
    });
  } catch (error) {
    console.error("Error getting WhatsApp accounts:", error);
    res.status(500).json({
      success: false,
      message: "Failed to get WhatsApp accounts",
    });
  }
};

// Initiate QR code connection using Baileys
export const initiateQRConnection: RequestHandler = async (req, res) => {
  try {
    const userId = (req as any).user.userId;
    const { accountName } = req.body;

    // Check user limits (basic users: 3 accounts, admin: unlimited)
    const userRole = (req as any).user.role;
    const userAccountCount = Array.from(whatsappAccounts.values()).filter(
      (account) => account.userId === userId && account.isActive,
    ).length;

    if (userRole !== "admin" && userAccountCount >= 3) {
      return res.status(400).json({
        success: false,
        message:
          "You have reached the maximum limit of 3 WhatsApp accounts. Upgrade to connect more accounts.",
      });
    }

    const accountId = `${userId}_${Date.now()}`;
    const sessionPath = path.join(sessionsDir, accountId);

    // Create account record
    const account: BaileysWhatsAppAccount = {
      id: accountId,
      userId,
      phoneNumber: "",
      name: accountName || "WhatsApp Account",
      status: "connecting",
      connectionType: "qr",
      sessionPath,
      createdAt: new Date(),
      isActive: true,
    };

    whatsappAccounts.set(accountId, account);

    try {
      // Create auth directory
      if (!fs.existsSync(sessionPath)) {
        fs.mkdirSync(sessionPath, { recursive: true });
      }

      const { state, saveCreds } = await useMultiFileAuthState(sessionPath);
      
      // Create logger with minimal output
      const logger = P({ level: 'error' });
      
      const socket = makeWASocket({
        auth: state,
        printQRInTerminal: false,
        logger,
        browser: ['MYBott', 'Chrome', '1.0.0'],
        generateHighQualityLinkPreview: true,
        syncFullHistory: false,
        downloadHistory: false,
        markOnlineOnConnect: true,
        defaultQueryTimeoutMs: 60000,
        retryRequestDelayMs: 250,
      });

      // Store socket
      activeSockets.set(accountId, socket);

      // Handle connection updates
      socket.ev.on('connection.update', async (update) => {
        const { connection, lastDisconnect, qr } = update;
        
        console.log(`Connection update for ${accountId}:`, { connection });

        if (qr) {
          try {
            const qrCodeDataURL = await QRCode.toDataURL(qr, {
              width: 400,
              margin: 2,
              color: {
                dark: '#000000',
                light: '#FFFFFF',
              },
            });
            qrCodes.set(accountId, qrCodeDataURL);
            console.log(`QR Code generated for account ${accountId}`);
          } catch (error) {
            console.error('Error generating QR code:', error);
          }
        }

        const account = whatsappAccounts.get(accountId);
        if (!account) return;

        if (connection === 'close') {
          const shouldReconnect = (lastDisconnect?.error as Boom)?.output?.statusCode !== DisconnectReason.loggedOut;
          
          account.status = "disconnected";
          account.connectionState = connection;
          whatsappAccounts.set(accountId, account);
          
          console.log(`Connection closed for ${accountId}:`, lastDisconnect?.error, ', reconnecting:', shouldReconnect);
          
          activeSockets.delete(accountId);
          qrCodes.delete(accountId);
          
          if (shouldReconnect) {
            // Auto-reconnect after delay
            setTimeout(() => {
              console.log(`Auto-reconnecting account ${accountId}`);
              // This would trigger reconnection logic
            }, 5000);
          }
        } else if (connection === 'open') {
          console.log(`WhatsApp connection opened for ${accountId}`);
          
          account.status = "connected";
          account.lastActive = new Date();
          account.connectionState = connection;
          
          // Get client info
          if (socket.user) {
            account.phoneNumber = socket.user.id.split(':')[0];
            account.name = socket.user.name || socket.user.verifiedName || account.name;
          }
          
          whatsappAccounts.set(accountId, account);
          qrCodes.delete(accountId); // Remove QR code when connected
        } else if (connection === 'connecting') {
          console.log(`Connecting to WhatsApp for ${accountId}...`);
          account.status = "connecting";
          account.connectionState = connection;
          whatsappAccounts.set(accountId, account);
        }
      });

      // Handle credentials update
      socket.ev.on('creds.update', saveCreds);

      // Handle incoming messages
      socket.ev.on('messages.upsert', async ({ messages, type }) => {
        if (type !== 'notify') return;

        for (const message of messages) {
          if (!message.message || message.key.fromMe) continue;
          
          console.log(`Message received on account ${accountId}:`, message.key.remoteJid);
          
          // Update last activity
          const account = whatsappAccounts.get(accountId);
          if (account) {
            account.lastActive = new Date();
            whatsappAccounts.set(accountId, account);
          }
        }
      });

      res.json({
        success: true,
        data: {
          accountId,
          message: "Baileys WhatsApp connection initiated. Please check /api/whatsapp/qr/{accountId} for the QR code.",
        },
      });
    } catch (initError: any) {
      console.error("Baileys WhatsApp client initialization failed:", initError);

      // Clean up on failed initialization
      activeSockets.delete(accountId);
      whatsappAccounts.delete(accountId);

      return res.status(400).json({
        success: false,
        message: "Gagal memulakan Baileys WhatsApp client",
        error: initError.message,
        suggestion: "Please try again or contact support"
      });
    }
  } catch (error) {
    console.error("Error initiating Baileys QR connection:", error);
    res.status(500).json({
      success: false,
      message: "Failed to initiate WhatsApp connection with Baileys",
    });
  }
};

// Get QR code for an account
export const getQRCode: RequestHandler = async (req, res) => {
  try {
    const { accountId } = req.params;
    const userId = (req as any).user.userId;

    // Verify account belongs to user
    const account = whatsappAccounts.get(accountId);
    if (!account || account.userId !== userId) {
      return res.status(404).json({
        success: false,
        message: "Account not found",
      });
    }

    const qrCode = qrCodes.get(accountId);
    if (!qrCode) {
      return res.status(404).json({
        success: false,
        message: "QR code not available. Please try reconnecting.",
        accountStatus: account.status,
      });
    }

    res.json({
      success: true,
      data: {
        qrCode,
        accountId,
        status: account.status,
        connectionState: account.connectionState,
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

// Connect via Meta WhatsApp Business API (unchanged)
export const connectMetaAPI: RequestHandler = async (req, res) => {
  try {
    const userId = (req as any).user.userId;
    const { phoneNumber, accessToken, accountName } = req.body;

    if (!phoneNumber || !accessToken) {
      return res.status(400).json({
        success: false,
        message: "Phone number and access token are required",
      });
    }

    // Check user limits
    const userRole = (req as any).user.role;
    const userAccountCount = Array.from(whatsappAccounts.values()).filter(
      (account) => account.userId === userId && account.isActive,
    ).length;

    if (userRole !== "admin" && userAccountCount >= 3) {
      return res.status(400).json({
        success: false,
        message:
          "You have reached the maximum limit of 3 WhatsApp accounts. Upgrade to connect more accounts.",
      });
    }

    const accountId = `meta_${userId}_${Date.now()}`;

    const account: BaileysWhatsAppAccount = {
      id: accountId,
      userId,
      phoneNumber,
      name: accountName || `WhatsApp Business (${phoneNumber})`,
      status: "connected",
      connectionType: "meta",
      metaToken: accessToken,
      sessionPath: "",
      createdAt: new Date(),
      lastActive: new Date(),
      isActive: true,
    };

    whatsappAccounts.set(accountId, account);

    res.json({
      success: true,
      data: {
        accountId,
        message: "WhatsApp Business API connected successfully",
      },
    });
  } catch (error) {
    console.error("Error connecting Meta API:", error);
    res.status(500).json({
      success: false,
      message: "Failed to connect WhatsApp Business API",
    });
  }
};

// Disconnect WhatsApp account
export const disconnectAccount: RequestHandler = async (req, res) => {
  try {
    const { accountId } = req.params;
    const userId = (req as any).user.userId;

    const account = whatsappAccounts.get(accountId);
    if (!account || account.userId !== userId) {
      return res.status(404).json({
        success: false,
        message: "Account not found",
      });
    }

    // Disconnect Baileys socket if it exists
    const socket = activeSockets.get(accountId);
    if (socket) {
      try {
        await socket.logout();
        socket.end();
      } catch (error) {
        console.error("Error disconnecting socket:", error);
      }
      activeSockets.delete(accountId);
    }

    // Update account status
    account.status = "disconnected";
    account.isActive = false;
    whatsappAccounts.set(accountId, account);

    // Clean up QR code
    qrCodes.delete(accountId);

    res.json({
      success: true,
      message: "WhatsApp account disconnected successfully",
    });
  } catch (error) {
    console.error("Error disconnecting account:", error);
    res.status(500).json({
      success: false,
      message: "Failed to disconnect account",
    });
  }
};

// Delete WhatsApp account
export const deleteAccount: RequestHandler = async (req, res) => {
  try {
    const { accountId } = req.params;
    const userId = (req as any).user.userId;

    const account = whatsappAccounts.get(accountId);
    if (!account || account.userId !== userId) {
      return res.status(404).json({
        success: false,
        message: "Account not found",
      });
    }

    // Disconnect socket first
    const socket = activeSockets.get(accountId);
    if (socket) {
      try {
        await socket.logout();
        socket.end();
      } catch (error) {
        console.error("Error destroying socket:", error);
      }
      activeSockets.delete(accountId);
    }

    // Clean up session files
    if (account.sessionPath && fs.existsSync(account.sessionPath)) {
      try {
        fs.rmSync(account.sessionPath, { recursive: true, force: true });
      } catch (error) {
        console.error("Error cleaning up session files:", error);
      }
    }

    // Remove from storage
    whatsappAccounts.delete(accountId);
    qrCodes.delete(accountId);

    res.json({
      success: true,
      message: "WhatsApp account deleted successfully",
    });
  } catch (error) {
    console.error("Error deleting account:", error);
    res.status(500).json({
      success: false,
      message: "Failed to delete account",
    });
  }
};

// Get account status
export const getAccountStatus: RequestHandler = async (req, res) => {
  try {
    const { accountId } = req.params;
    const userId = (req as any).user.userId;

    const account = whatsappAccounts.get(accountId);
    if (!account || account.userId !== userId) {
      return res.status(404).json({
        success: false,
        message: "Account not found",
      });
    }

    // Check if socket is actually connected
    const socket = activeSockets.get(accountId);
    let actualStatus = account.status;

    if (account.connectionType === "qr" && socket) {
      try {
        // Check socket state (Baileys doesn't have getState method like whatsapp-web.js)
        // We rely on the connection state from events
        if (account.connectionState === 'open') {
          actualStatus = "connected";
        } else if (account.connectionState === 'close') {
          actualStatus = "disconnected";
        } else if (account.connectionState === 'connecting') {
          actualStatus = "connecting";
        }
      } catch (error) {
        actualStatus = "disconnected";
      }
    }

    // Update status if different
    if (actualStatus !== account.status) {
      account.status = actualStatus;
      whatsappAccounts.set(accountId, account);
    }

    res.json({
      success: true,
      data: {
        ...account,
        metaToken: account.metaToken ? "***" : undefined,
      },
    });
  } catch (error) {
    console.error("Error getting account status:", error);
    res.status(500).json({
      success: false,
      message: "Failed to get account status",
    });
  }
};

// Send test message
export const sendTestMessage: RequestHandler = async (req, res) => {
  try {
    const { accountId } = req.params;
    const { phoneNumber, message } = req.body;
    const userId = (req as any).user.userId;

    const account = whatsappAccounts.get(accountId);
    if (!account || account.userId !== userId) {
      return res.status(404).json({
        success: false,
        message: "Account not found",
      });
    }

    if (account.status !== "connected") {
      return res.status(400).json({
        success: false,
        message: "Account is not connected",
      });
    }

    if (account.connectionType === "qr") {
      const socket = activeSockets.get(accountId);
      if (!socket) {
        return res.status(400).json({
          success: false,
          message: "WhatsApp socket not available",
        });
      }

      // Format phone number for Baileys
      const jid = phoneNumber.includes("@") 
        ? phoneNumber 
        : `${phoneNumber.replace(/\+/g, "")}@s.whatsapp.net`;

      await socket.sendMessage(jid, { 
        text: message || "Test message from MYBott (Baileys)" 
      });

      // Update last activity
      account.lastActive = new Date();
      whatsappAccounts.set(accountId, account);

      res.json({
        success: true,
        message: "Test message sent successfully via Baileys",
      });
    } else {
      // Meta API implementation would go here
      res.json({
        success: true,
        message: "Test message sent via Meta API (not implemented in demo)",
      });
    }
  } catch (error) {
    console.error("Error sending test message:", error);
    res.status(500).json({
      success: false,
      message: "Failed to send test message",
      error: error instanceof Error ? error.message : String(error),
    });
  }
};

// Get chats for an account
export const getAccountChats: RequestHandler = async (req, res) => {
  try {
    const { accountId } = req.params;
    const userId = (req as any).user.userId;

    const account = whatsappAccounts.get(accountId);
    if (!account || account.userId !== userId) {
      return res.status(404).json({
        success: false,
        message: "Account not found",
      });
    }

    if (account.status !== "connected") {
      return res.status(400).json({
        success: false,
        message: "Account is not connected",
        data: [],
      });
    }

    const socket = activeSockets.get(accountId);
    if (!socket) {
      return res.status(400).json({
        success: false,
        message: "WhatsApp socket not available",
        data: [],
      });
    }

    try {
      const chats = await socket.getOrderedChats('desc');
      
      const formattedChats = chats.slice(0, 50).map((chat) => ({
        id: chat.id,
        name: chat.name || chat.id.split('@')[0],
        isGroup: chat.id.includes('@g.us'),
        unreadCount: chat.unreadCount || 0,
        lastMessage: chat.lastMessage,
        timestamp: chat.conversationTimestamp,
      }));

      res.json({
        success: true,
        data: formattedChats,
      });
    } catch (error) {
      console.error("Error getting chats:", error);
      res.json({
        success: true,
        data: [],
        message: "No chats available or error fetching chats",
      });
    }
  } catch (error) {
    console.error("Error getting account chats:", error);
    res.status(500).json({
      success: false,
      message: "Failed to get account chats",
      data: [],
    });
  }
};

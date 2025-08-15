import makeWASocket, {
  DisconnectReason,
  WASocket,
  useMultiFileAuthState,
  WAMessageKey,
  isJidBroadcast,
  jidNormalizedUser,
  downloadMediaMessage,
  delay,
  BaileysEventMap,
  ConnectionState,
  proto,
} from '@whiskeysockets/baileys';
import QRCode from 'qrcode';
import path from 'path';
import fs from 'fs';
import { Boom } from '@hapi/boom';
import P from 'pino';

export interface BaileysWhatsAppStatus {
  isConnected: boolean;
  isReady: boolean;
  qrCode: string | null;
  clientInfo: any;
  lastActivity: Date;
  connectionState?: ConnectionState;
}

class BaileysWhatsAppBot {
  private socket: WASocket | null = null;
  private authDir: string;
  private status: BaileysWhatsAppStatus = {
    isConnected: false,
    isReady: false,
    qrCode: null,
    clientInfo: null,
    lastActivity: new Date(),
  };
  private messageCount: { [key: string]: number } = {};
  private messageHistory: Array<{
    from: string;
    body: string;
    timestamp: Date;
    isFromMe: boolean;
  }> = [];

  constructor(sessionId: string = 'default') {
    this.authDir = path.join(process.cwd(), 'baileys-sessions', sessionId);
    
    // Create auth directory if it doesn't exist
    if (!fs.existsSync(this.authDir)) {
      fs.mkdirSync(this.authDir, { recursive: true });
    }
  }

  async initialize() {
    try {
      const { state, saveCreds } = await useMultiFileAuthState(this.authDir);
      
      // Create logger with minimal output
      const logger = P({ level: 'warn' });
      
      this.socket = makeWASocket({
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

      this.setupEventHandlers(saveCreds);
      
      console.log('Baileys WhatsApp client initialized');
    } catch (error) {
      console.error('Error initializing Baileys WhatsApp client:', error);
      throw error;
    }
  }

  private setupEventHandlers(saveCreds: () => Promise<void>) {
    if (!this.socket) return;

    // Handle connection updates
    this.socket.ev.on('connection.update', async (update) => {
      const { connection, lastDisconnect, qr } = update;
      
      console.log('Connection update:', { connection, lastDisconnect: lastDisconnect?.error });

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
          this.status.qrCode = qrCodeDataURL;
          console.log('QR Code generated');
        } catch (error) {
          console.error('Error generating QR code:', error);
          this.status.qrCode = null;
        }
      }

      if (connection === 'close') {
        const shouldReconnect = (lastDisconnect?.error as Boom)?.output?.statusCode !== DisconnectReason.loggedOut;
        
        this.status.isConnected = false;
        this.status.isReady = false;
        this.status.qrCode = null;
        
        console.log('Connection closed due to:', lastDisconnect?.error, ', reconnecting:', shouldReconnect);
        
        if (shouldReconnect) {
          // Reconnect after a delay
          setTimeout(() => {
            this.initialize();
          }, 5000);
        }
      } else if (connection === 'open') {
        console.log('WhatsApp connection opened');
        this.status.isConnected = true;
        this.status.isReady = true;
        this.status.qrCode = null;
        this.status.lastActivity = new Date();
        
        // Get client info
        if (this.socket?.user) {
          this.status.clientInfo = {
            id: this.socket.user.id,
            name: this.socket.user.name || this.socket.user.verifiedName,
            number: this.socket.user.id.split(':')[0],
          };
        }
      } else if (connection === 'connecting') {
        console.log('Connecting to WhatsApp...');
        this.status.isConnected = false;
        this.status.isReady = false;
      }
      
      this.status.connectionState = connection;
    });

    // Handle credentials update
    this.socket.ev.on('creds.update', saveCreds);

    // Handle incoming messages
    this.socket.ev.on('messages.upsert', async ({ messages, type }) => {
      if (type !== 'notify') return;

      for (const message of messages) {
        if (!message.message) continue;
        
        await this.handleIncomingMessage(message);
      }
    });

    // Handle message reactions, deletions etc.
    this.socket.ev.on('messages.update', (updates) => {
      for (const update of updates) {
        console.log('Message update:', update);
      }
    });
  }

  private async handleIncomingMessage(message: proto.IWebMessageInfo) {
    try {
      const fromJid = message.key.remoteJid;
      const fromNumber = fromJid?.includes('@') ? fromJid.split('@')[0] : fromJid;
      const isFromMe = message.key.fromMe;
      
      if (!fromNumber || isFromMe) return;

      // Extract message text
      let messageText = '';
      if (message.message?.conversation) {
        messageText = message.message.conversation;
      } else if (message.message?.extendedTextMessage?.text) {
        messageText = message.message.extendedTextMessage.text;
      } else if (message.message?.imageMessage?.caption) {
        messageText = message.message.imageMessage.caption;
      } else if (message.message?.videoMessage?.caption) {
        messageText = message.message.videoMessage.caption;
      }

      if (!messageText) return;

      console.log(`Message from ${fromNumber}: ${messageText}`);

      // Update message count
      this.messageCount[fromNumber] = (this.messageCount[fromNumber] || 0) + 1;

      // Store message history
      this.messageHistory.push({
        from: fromNumber,
        body: messageText,
        timestamp: new Date(),
        isFromMe: false,
      });

      // Update last activity
      this.status.lastActivity = new Date();

      // Auto-reply logic
      if (messageText.toLowerCase().includes('hello') || messageText.toLowerCase().includes('hi')) {
        await this.sendMessage(fromNumber, 'Selamat datang! Saya adalah bot automatik. Bagaimana saya boleh membantu anda?');
      }
    } catch (error) {
      console.error('Error handling incoming message:', error);
    }
  }

  async sendMessage(to: string, message: string) {
    if (!this.socket || !this.status.isReady) {
      throw new Error('WhatsApp client is not ready');
    }

    try {
      // Format JID
      const jid = to.includes('@') ? to : `${to}@s.whatsapp.net`;
      
      await this.socket.sendMessage(jid, { text: message });

      // Store in message history
      this.messageHistory.push({
        from: to,
        body: message,
        timestamp: new Date(),
        isFromMe: true,
      });

      this.status.lastActivity = new Date();
      
      console.log(`Message sent to ${to}: ${message}`);
    } catch (error) {
      console.error('Error sending message:', error);
      throw error;
    }
  }

  async sendImage(to: string, imagePath: string, caption?: string) {
    if (!this.socket || !this.status.isReady) {
      throw new Error('WhatsApp client is not ready');
    }

    try {
      const jid = to.includes('@') ? to : `${to}@s.whatsapp.net`;
      
      await this.socket.sendMessage(jid, {
        image: { url: imagePath },
        caption: caption,
      });

      this.status.lastActivity = new Date();
    } catch (error) {
      console.error('Error sending image:', error);
      throw error;
    }
  }

  async sendDocument(to: string, documentPath: string, fileName?: string) {
    if (!this.socket || !this.status.isReady) {
      throw new Error('WhatsApp client is not ready');
    }

    try {
      const jid = to.includes('@') ? to : `${to}@s.whatsapp.net`;
      
      await this.socket.sendMessage(jid, {
        document: { url: documentPath },
        fileName: fileName || 'document.pdf',
        mimetype: 'application/pdf',
      });

      this.status.lastActivity = new Date();
    } catch (error) {
      console.error('Error sending document:', error);
      throw error;
    }
  }

  getStatus(): BaileysWhatsAppStatus {
    return { ...this.status };
  }

  getMessageCount() {
    return { ...this.messageCount };
  }

  getMessageHistory() {
    return [...this.messageHistory];
  }

  async getChats() {
    if (!this.socket || !this.status.isReady) {
      return [];
    }

    try {
      const chats = await this.socket.getOrderedChats('desc');
      
      return chats.slice(0, 50).map((chat) => ({
        id: chat.id,
        name: chat.name || chat.id.split('@')[0],
        isGroup: chat.id.includes('@g.us'),
        unreadCount: chat.unreadCount || 0,
        lastMessage: chat.lastMessage,
        timestamp: chat.conversationTimestamp,
      }));
    } catch (error) {
      console.error('Error getting chats:', error);
      return [];
    }
  }

  async getUserInfo(jid: string) {
    if (!this.socket || !this.status.isReady) {
      return null;
    }

    try {
      const [result] = await this.socket.onWhatsApp(jid);
      return result;
    } catch (error) {
      console.error('Error getting user info:', error);
      return null;
    }
  }

  async getGroups() {
    if (!this.socket || !this.status.isReady) {
      return [];
    }

    try {
      const groups = await this.socket.groupFetchAllParticipating();
      
      return Object.values(groups).map((group) => ({
        id: group.id,
        subject: group.subject,
        participants: group.participants.length,
        desc: group.desc,
        creation: group.creation,
        owner: group.owner,
      }));
    } catch (error) {
      console.error('Error getting groups:', error);
      return [];
    }
  }

  async logout() {
    if (this.socket) {
      try {
        await this.socket.logout();
        this.socket = null;
        this.status = {
          isConnected: false,
          isReady: false,
          qrCode: null,
          clientInfo: null,
          lastActivity: new Date(),
        };
      } catch (error) {
        console.error('Error logging out:', error);
      }
    }
  }

  async restart() {
    await this.logout();
    await delay(2000);
    await this.initialize();
  }

  async destroy() {
    await this.logout();
    
    // Clean up auth directory
    try {
      if (fs.existsSync(this.authDir)) {
        fs.rmSync(this.authDir, { recursive: true, force: true });
      }
    } catch (error) {
      console.error('Error cleaning up auth directory:', error);
    }
  }
}

export const baileysWhatsAppBot = new BaileysWhatsAppBot();

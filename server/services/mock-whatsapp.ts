export interface WhatsAppBotStatus {
  isConnected: boolean;
  isReady: boolean;
  qrCode: string | null;
  clientInfo: any;
  lastActivity: Date;
}

class MockWhatsAppBot {
  private status: WhatsAppBotStatus = {
    isConnected: false,
    isReady: false,
    qrCode: null,
    clientInfo: null,
    lastActivity: new Date(),
  };

  private isInitialized = false;
  private initializationTimeout: NodeJS.Timeout | null = null;

  async initialize() {
    console.log("Mock WhatsApp bot initialization started");
    this.isInitialized = true;

    // Simulate QR code generation
    this.status.qrCode =
      "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==";
    this.status.isConnected = false;
    this.status.isReady = false;
    this.status.lastActivity = new Date();

    // Simulate successful connection after 10 seconds
    this.initializationTimeout = setTimeout(() => {
      this.status.isConnected = true;
      this.status.isReady = true;
      this.status.qrCode = null;
      this.status.lastActivity = new Date();
      console.log("Mock WhatsApp bot connected successfully");
    }, 10000);

    return Promise.resolve();
  }

  async sendMessage(to: string, message: string) {
    if (!this.status.isReady) {
      throw new Error("WhatsApp client is not ready");
    }

    console.log(`Mock sending message to ${to}: ${message}`);
    this.status.lastActivity = new Date();
    return Promise.resolve();
  }

  getStatus(): WhatsAppBotStatus {
    return { ...this.status };
  }

  getMessageCount() {
    return {
      "+60123456789": 145,
      "+60987654321": 89,
      "+60112233445": 67,
    };
  }

  getMessageHistory() {
    return [
      {
        from: "+60123456789",
        body: "Hello, this is a test message",
        timestamp: new Date(),
        isFromMe: false,
      },
      {
        from: "+60123456789",
        body: "Thank you for using our bot!",
        timestamp: new Date(),
        isFromMe: true,
      },
    ];
  }

  async getChats() {
    if (!this.status.isReady) {
      return [];
    }

    return [
      {
        id: "60123456789@c.us",
        name: "Ahmad Ali",
        isGroup: false,
        unreadCount: 0,
        lastMessage: {
          body: "Hello there!",
          timestamp: new Date(),
        },
      },
    ];
  }

  async restart() {
    console.log("Restarting mock WhatsApp bot");

    if (this.initializationTimeout) {
      clearTimeout(this.initializationTimeout);
    }

    this.status = {
      isConnected: false,
      isReady: false,
      qrCode: null,
      clientInfo: null,
      lastActivity: new Date(),
    };

    this.isInitialized = false;
    await this.initialize();
  }
}

export const mockWhatsappBot = new MockWhatsAppBot();

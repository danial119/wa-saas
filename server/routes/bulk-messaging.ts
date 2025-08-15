import { RequestHandler } from "express";
import multer from "multer";
import csv from "csv-parser";
import fs from "fs";
import path from "path";
import xlsx from "xlsx";

// In-memory storage for bulk messaging (replace with database in production)
interface BulkMessage {
  id: string;
  userId: string;
  campaignName: string;
  message: string;
  mediaType?: "image" | "video" | "document";
  mediaUrl?: string;
  whatsappAccountId: string;
  contacts: Contact[];
  status: "pending" | "processing" | "completed" | "failed";
  progress: {
    total: number;
    sent: number;
    failed: number;
    pending: number;
  };
  delayBetweenMessages: number; // in seconds
  createdAt: Date;
  startedAt?: Date;
  completedAt?: Date;
  logs: MessageLog[];
}

interface Contact {
  name: string;
  phoneNumber: string;
  personalizedMessage?: string;
}

interface MessageLog {
  id: string;
  contactName: string;
  phoneNumber: string;
  personalizedMessage: string;
  status: "pending" | "sent" | "failed";
  sentAt?: Date;
  error?: string;
  retryCount: number;
}

// Storage
const bulkMessages = new Map<string, BulkMessage>();
const activeJobs = new Map<string, NodeJS.Timeout>();

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = path.join(process.cwd(), "uploads", "bulk-messaging");
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueName = `${Date.now()}-${Math.round(Math.random() * 1e9)}-${file.originalname}`;
    cb(null, uniqueName);
  },
});

const upload = multer({
  storage,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB limit
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = [
      "text/csv",
      "application/vnd.ms-excel",
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "image/jpeg",
      "image/png",
      "image/gif",
      "video/mp4",
      "video/avi",
      "application/pdf",
      "application/msword",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    ];

    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error("Invalid file type"));
    }
  },
});

// Utility function to parse CSV/Excel files
const parseContactsFile = async (
  filePath: string,
  fileType: string,
): Promise<Contact[]> => {
  const contacts: Contact[] = [];

  if (fileType === "csv") {
    return new Promise((resolve, reject) => {
      const results: Contact[] = [];
      fs.createReadStream(filePath)
        .pipe(csv())
        .on("data", (data) => {
          // Support common column names
          const name = data.name || data.Name || data.NAMA || data.nama || "";
          const phone =
            data.phone ||
            data.Phone ||
            data.TELEFON ||
            data.telefon ||
            data.number ||
            data.Number ||
            "";

          if (phone) {
            results.push({
              name: name || "Unknown",
              phoneNumber: phone.toString().trim(),
            });
          }
        })
        .on("end", () => resolve(results))
        .on("error", reject);
    });
  } else if (fileType === "excel") {
    const workbook = xlsx.readFile(filePath);
    const sheetName = workbook.SheetNames[0];
    const worksheet = workbook.Sheets[sheetName];
    const jsonData = xlsx.utils.sheet_to_json(worksheet);

    jsonData.forEach((row: any) => {
      const name = row.name || row.Name || row.NAMA || row.nama || "";
      const phone =
        row.phone ||
        row.Phone ||
        row.TELEFON ||
        row.telefon ||
        row.number ||
        row.Number ||
        "";

      if (phone) {
        contacts.push({
          name: name || "Unknown",
          phoneNumber: phone.toString().trim(),
        });
      }
    });
  }

  return contacts;
};

// Utility function to personalize message
const personalizeMessage = (template: string, contact: Contact): string => {
  let personalizedMessage = template;

  // Replace common placeholders
  personalizedMessage = personalizedMessage.replace(/{{nama}}/gi, contact.name);
  personalizedMessage = personalizedMessage.replace(/{{name}}/gi, contact.name);
  personalizedMessage = personalizedMessage.replace(
    /{{telefon}}/gi,
    contact.phoneNumber,
  );
  personalizedMessage = personalizedMessage.replace(
    /{{phone}}/gi,
    contact.phoneNumber,
  );
  personalizedMessage = personalizedMessage.replace(
    /{{tarikh}}/gi,
    new Date().toLocaleDateString("ms-MY"),
  );
  personalizedMessage = personalizedMessage.replace(
    /{{date}}/gi,
    new Date().toLocaleDateString(),
  );
  personalizedMessage = personalizedMessage.replace(
    /{{masa}}/gi,
    new Date().toLocaleTimeString("ms-MY"),
  );
  personalizedMessage = personalizedMessage.replace(
    /{{time}}/gi,
    new Date().toLocaleTimeString(),
  );

  return personalizedMessage;
};

// Create bulk message campaign
export const createBulkCampaign: RequestHandler = async (req, res) => {
  try {
    const userId = (req as any).user.userId;
    const {
      campaignName,
      message,
      whatsappAccountId,
      delayBetweenMessages = 5,
    } = req.body;

    if (!campaignName || !message || !whatsappAccountId) {
      return res.status(400).json({
        success: false,
        message: "Campaign name, message, and WhatsApp account are required",
      });
    }

    const campaignId = `bulk_${userId}_${Date.now()}`;

    const campaign: BulkMessage = {
      id: campaignId,
      userId,
      campaignName,
      message,
      whatsappAccountId,
      contacts: [],
      status: "pending",
      progress: {
        total: 0,
        sent: 0,
        failed: 0,
        pending: 0,
      },
      delayBetweenMessages: Math.max(delayBetweenMessages, 3), // Minimum 3 seconds
      createdAt: new Date(),
      logs: [],
    };

    bulkMessages.set(campaignId, campaign);

    res.json({
      success: true,
      data: {
        campaignId,
        message: "Bulk campaign created successfully",
      },
    });
  } catch (error) {
    console.error("Error creating bulk campaign:", error);
    res.status(500).json({
      success: false,
      message: "Failed to create bulk campaign",
    });
  }
};

// Upload contacts file
export const uploadContacts = [
  upload.single("contactsFile"),
  async (req: any, res: any) => {
    try {
      const userId = req.user.userId;
      const { campaignId } = req.body;

      if (!req.file) {
        return res.status(400).json({
          success: false,
          message: "No file uploaded",
        });
      }

      if (!campaignId) {
        return res.status(400).json({
          success: false,
          message: "Campaign ID is required",
        });
      }

      const campaign = bulkMessages.get(campaignId);
      if (!campaign || campaign.userId !== userId) {
        return res.status(404).json({
          success: false,
          message: "Campaign not found",
        });
      }

      const fileExtension = path.extname(req.file.originalname).toLowerCase();
      const fileType = fileExtension === ".csv" ? "csv" : "excel";

      try {
        const contacts = await parseContactsFile(req.file.path, fileType);

        // Personalize messages for each contact
        const contactsWithMessages = contacts.map((contact) => ({
          ...contact,
          personalizedMessage: personalizeMessage(campaign.message, contact),
        }));

        campaign.contacts = contactsWithMessages;
        campaign.progress.total = contactsWithMessages.length;
        campaign.progress.pending = contactsWithMessages.length;

        bulkMessages.set(campaignId, campaign);

        // Clean up uploaded file
        fs.unlinkSync(req.file.path);

        res.json({
          success: true,
          data: {
            totalContacts: contactsWithMessages.length,
            contacts: contactsWithMessages.slice(0, 5), // Preview first 5
          },
        });
      } catch (parseError) {
        console.error("Error parsing contacts file:", parseError);
        fs.unlinkSync(req.file.path);

        res.status(400).json({
          success: false,
          message: "Failed to parse contacts file. Please check the format.",
        });
      }
    } catch (error) {
      console.error("Error uploading contacts:", error);
      res.status(500).json({
        success: false,
        message: "Failed to upload contacts",
      });
    }
  },
];

// Upload media file
export const uploadMedia = [
  upload.single("mediaFile"),
  async (req: any, res: any) => {
    try {
      const userId = req.user.userId;
      const { campaignId, mediaType } = req.body;

      if (!req.file) {
        return res.status(400).json({
          success: false,
          message: "No media file uploaded",
        });
      }

      const campaign = bulkMessages.get(campaignId);
      if (!campaign || campaign.userId !== userId) {
        return res.status(404).json({
          success: false,
          message: "Campaign not found",
        });
      }

      campaign.mediaType = mediaType;
      campaign.mediaUrl = `/uploads/bulk-messaging/${path.basename(req.file.path)}`;

      bulkMessages.set(campaignId, campaign);

      res.json({
        success: true,
        data: {
          mediaUrl: campaign.mediaUrl,
          mediaType: campaign.mediaType,
        },
      });
    } catch (error) {
      console.error("Error uploading media:", error);
      res.status(500).json({
        success: false,
        message: "Failed to upload media",
      });
    }
  },
];

// Start bulk message campaign
export const startBulkCampaign: RequestHandler = async (req, res) => {
  try {
    const userId = (req as any).user.userId;
    const { campaignId } = req.params;

    const campaign = bulkMessages.get(campaignId);
    if (!campaign || campaign.userId !== userId) {
      return res.status(404).json({
        success: false,
        message: "Campaign not found",
      });
    }

    if (campaign.contacts.length === 0) {
      return res.status(400).json({
        success: false,
        message: "No contacts uploaded",
      });
    }

    if (campaign.status === "processing") {
      return res.status(400).json({
        success: false,
        message: "Campaign is already running",
      });
    }

    // Check user limits (basic users: 50 messages per day)
    const userRole = (req as any).user.role;
    if (userRole !== "admin") {
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      const todaysCampaigns = Array.from(bulkMessages.values()).filter(
        (c) => c.userId === userId && c.createdAt >= today,
      );

      const totalMessagesToday = todaysCampaigns.reduce(
        (sum, c) => sum + c.progress.sent,
        0,
      );

      if (totalMessagesToday + campaign.contacts.length > 50) {
        return res.status(400).json({
          success: false,
          message:
            "Daily message limit exceeded. Regular users can send up to 50 messages per day.",
        });
      }
    }

    campaign.status = "processing";
    campaign.startedAt = new Date();

    // Create message logs
    campaign.logs = campaign.contacts.map((contact, index) => ({
      id: `${campaignId}_${index}`,
      contactName: contact.name,
      phoneNumber: contact.phoneNumber,
      personalizedMessage: contact.personalizedMessage || campaign.message,
      status: "pending",
      retryCount: 0,
    }));

    bulkMessages.set(campaignId, campaign);

    // Start processing messages
    processBulkMessages(campaignId);

    res.json({
      success: true,
      message: "Bulk campaign started successfully",
    });
  } catch (error) {
    console.error("Error starting bulk campaign:", error);
    res.status(500).json({
      success: false,
      message: "Failed to start bulk campaign",
    });
  }
};

// Process bulk messages with delay
const processBulkMessages = async (campaignId: string) => {
  const campaign = bulkMessages.get(campaignId);
  if (!campaign) return;

  let messageIndex = 0;
  const processNextMessage = async () => {
    if (messageIndex >= campaign.logs.length) {
      // Campaign completed
      campaign.status = "completed";
      campaign.completedAt = new Date();
      bulkMessages.set(campaignId, campaign);
      activeJobs.delete(campaignId);
      return;
    }

    const messageLog = campaign.logs[messageIndex];

    try {
      // Simulate sending message (replace with actual WhatsApp API call)
      const success = await sendWhatsAppMessage(
        campaign.whatsappAccountId,
        messageLog.phoneNumber,
        messageLog.personalizedMessage,
        campaign.mediaUrl,
        campaign.mediaType,
      );

      if (success) {
        messageLog.status = "sent";
        messageLog.sentAt = new Date();
        campaign.progress.sent++;
        campaign.progress.pending--;
      } else {
        throw new Error("Failed to send message");
      }
    } catch (error) {
      messageLog.status = "failed";
      messageLog.error =
        error instanceof Error ? error.message : "Unknown error";
      campaign.progress.failed++;
      campaign.progress.pending--;
    }

    bulkMessages.set(campaignId, campaign);
    messageIndex++;

    // Schedule next message with delay
    const timeout = setTimeout(
      processNextMessage,
      campaign.delayBetweenMessages * 1000,
    );
    activeJobs.set(campaignId, timeout);
  };

  // Start processing
  processNextMessage();
};

// Mock function to send WhatsApp message (replace with actual implementation)
const sendWhatsAppMessage = async (
  accountId: string,
  phoneNumber: string,
  message: string,
  mediaUrl?: string,
  mediaType?: string,
): Promise<boolean> => {
  // This is a mock implementation
  // In production, integrate with your WhatsApp account system
  return new Promise((resolve) => {
    // Simulate 90% success rate
    setTimeout(() => {
      resolve(Math.random() > 0.1);
    }, 1000);
  });
};

// Get bulk campaigns
export const getBulkCampaigns: RequestHandler = async (req, res) => {
  try {
    const userId = (req as any).user.userId;

    const userCampaigns = Array.from(bulkMessages.values())
      .filter((campaign) => campaign.userId === userId)
      .map((campaign) => ({
        ...campaign,
        logs: campaign.logs.slice(0, 5), // Only return first 5 logs for overview
      }))
      .sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
      );

    res.json({
      success: true,
      data: userCampaigns,
    });
  } catch (error) {
    console.error("Error getting bulk campaigns:", error);
    res.status(500).json({
      success: false,
      message: "Failed to get bulk campaigns",
    });
  }
};

// Get campaign details
export const getCampaignDetails: RequestHandler = async (req, res) => {
  try {
    const userId = (req as any).user.userId;
    const { campaignId } = req.params;

    const campaign = bulkMessages.get(campaignId);
    if (!campaign || campaign.userId !== userId) {
      return res.status(404).json({
        success: false,
        message: "Campaign not found",
      });
    }

    res.json({
      success: true,
      data: campaign,
    });
  } catch (error) {
    console.error("Error getting campaign details:", error);
    res.status(500).json({
      success: false,
      message: "Failed to get campaign details",
    });
  }
};

// Stop/cancel campaign
export const stopBulkCampaign: RequestHandler = async (req, res) => {
  try {
    const userId = (req as any).user.userId;
    const { campaignId } = req.params;

    const campaign = bulkMessages.get(campaignId);
    if (!campaign || campaign.userId !== userId) {
      return res.status(404).json({
        success: false,
        message: "Campaign not found",
      });
    }

    // Stop the active job
    const activeJob = activeJobs.get(campaignId);
    if (activeJob) {
      clearTimeout(activeJob);
      activeJobs.delete(campaignId);
    }

    campaign.status = "failed";
    campaign.completedAt = new Date();
    bulkMessages.set(campaignId, campaign);

    res.json({
      success: true,
      message: "Campaign stopped successfully",
    });
  } catch (error) {
    console.error("Error stopping campaign:", error);
    res.status(500).json({
      success: false,
      message: "Failed to stop campaign",
    });
  }
};

// Delete campaign
export const deleteBulkCampaign: RequestHandler = async (req, res) => {
  try {
    const userId = (req as any).user.userId;
    const { campaignId } = req.params;

    const campaign = bulkMessages.get(campaignId);
    if (!campaign || campaign.userId !== userId) {
      return res.status(404).json({
        success: false,
        message: "Campaign not found",
      });
    }

    // Stop active job if running
    const activeJob = activeJobs.get(campaignId);
    if (activeJob) {
      clearTimeout(activeJob);
      activeJobs.delete(campaignId);
    }

    // Clean up media file if exists
    if (campaign.mediaUrl) {
      const mediaPath = path.join(
        process.cwd(),
        "uploads",
        "bulk-messaging",
        path.basename(campaign.mediaUrl),
      );
      if (fs.existsSync(mediaPath)) {
        fs.unlinkSync(mediaPath);
      }
    }

    bulkMessages.delete(campaignId);

    res.json({
      success: true,
      message: "Campaign deleted successfully",
    });
  } catch (error) {
    console.error("Error deleting campaign:", error);
    res.status(500).json({
      success: false,
      message: "Failed to delete campaign",
    });
  }
};

// Get preview of personalized message
export const getMessagePreview: RequestHandler = async (req, res) => {
  try {
    const {
      message,
      sampleName = "Ahmad",
      samplePhone = "+60123456789",
    } = req.body;

    if (!message) {
      return res.status(400).json({
        success: false,
        message: "Message template is required",
      });
    }

    const sampleContact: Contact = {
      name: sampleName,
      phoneNumber: samplePhone,
    };

    const personalizedMessage = personalizeMessage(message, sampleContact);

    res.json({
      success: true,
      data: {
        originalMessage: message,
        personalizedMessage,
        sampleContact,
        availableVariables: [
          "{{nama}} / {{name}} - Contact name",
          "{{telefon}} / {{phone}} - Phone number",
          "{{tarikh}} / {{date}} - Current date",
          "{{masa}} / {{time}} - Current time",
        ],
      },
    });
  } catch (error) {
    console.error("Error getting message preview:", error);
    res.status(500).json({
      success: false,
      message: "Failed to get message preview",
    });
  }
};

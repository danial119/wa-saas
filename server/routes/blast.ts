import { RequestHandler } from "express";

// Mock blast campaign data
const blastCampaigns = [
  {
    id: 1,
    name: "Monthly Newsletter",
    message:
      "🎉 Terima kasih kerana menjadi pelanggan setia kami! Dapatkan diskaun 20% untuk pembelian bulan ini dengan kod LOYAL20. Tawaran terhad sehingga 31 Januari 2024.",
    recipients: 1250,
    sent: 1240,
    delivered: 1198,
    read: 956,
    failed: 52,
    status: "completed",
    scheduledAt: "2024-01-15T09:00:00Z",
    completedAt: "2024-01-15T09:45:00Z",
    type: "broadcast",
    createdBy: "admin",
    createdAt: "2024-01-14T15:30:00Z",
  },
  {
    id: 2,
    name: "Product Launch Announcement",
    message:
      "🚀 Produk baru telah tiba! Jangan lepaskan peluang untuk menjadi antara yang pertama mencuba produk revolusioner kami. Dapatkan 30% diskaun early bird!",
    recipients: 890,
    sent: 0,
    delivered: 0,
    read: 0,
    failed: 0,
    status: "scheduled",
    scheduledAt: "2024-01-20T10:00:00Z",
    completedAt: null,
    type: "promotional",
    createdBy: "admin",
    createdAt: "2024-01-18T11:20:00Z",
  },
  {
    id: 3,
    name: "Customer Survey",
    message:
      "📋 Bantulah kami meningkatkan perkhidmatan dengan menjawab survey ringkas ini. Masa mengambil hanya 2 minit dan anda berpeluang memenangi voucher RM100!",
    recipients: 500,
    sent: 500,
    delivered: 485,
    read: 324,
    failed: 15,
    status: "completed",
    scheduledAt: "2024-01-10T14:00:00Z",
    completedAt: "2024-01-10T14:15:00Z",
    type: "survey",
    createdBy: "admin",
    createdAt: "2024-01-09T10:00:00Z",
  },
];

// Mock message templates
const messageTemplates = [
  {
    id: 1,
    name: "Welcome Message",
    content:
      "🎉 Selamat datang ke {business_name}! Kami gembira anda bergabung dengan kami. Dapatkan diskaun 10% untuk pembelian pertama dengan kod WELCOME10.",
    category: "welcome",
    variables: ["business_name"],
    createdAt: "2024-01-01T00:00:00Z",
  },
  {
    id: 2,
    name: "Promotional Offer",
    content:
      "💥 Diskaun istimewa {discount}% untuk anda! Gunakan kod: {code}. Tawaran terhad sehingga {expiry_date}. Jangan lepaskan peluang ini!",
    category: "promotion",
    variables: ["discount", "code", "expiry_date"],
    createdAt: "2024-01-01T00:00:00Z",
  },
  {
    id: 3,
    name: "Event Reminder",
    content:
      "📅 Jangan lupa! Event {event_name} akan bermula pada {date} jam {time}. Lokasi: {venue}. Kami tidak sabar untuk bertemu dengan anda!",
    category: "reminder",
    variables: ["event_name", "date", "time", "venue"],
    createdAt: "2024-01-01T00:00:00Z",
  },
  {
    id: 4,
    name: "Order Confirmation",
    content:
      "✅ Pesanan #{order_id} telah diterima! Jumlah: RM{amount}. Anggaran penghantaran: {delivery_date}. Terima kasih atas pembelian anda!",
    category: "order",
    variables: ["order_id", "amount", "delivery_date"],
    createdAt: "2024-01-01T00:00:00Z",
  },
  {
    id: 5,
    name: "Appointment Reminder",
    content:
      "⏰ Peringatan: Anda mempunyai temujanji pada {date} jam {time}. Lokasi: {location}. Sila confirm kehadiran anda.",
    category: "appointment",
    variables: ["date", "time", "location"],
    createdAt: "2024-01-01T00:00:00Z",
  },
];

// Mock blast analytics
const blastAnalytics = {
  totalCampaigns: 24,
  totalMessagesSent: 15847,
  totalRecipients: 2640,
  successRate: 96.5,
  averageReadRate: 68.2,
  topPerformingCampaign: "Monthly Newsletter",
  recentActivity: [
    {
      action: "Campaign completed",
      campaign: "Monthly Newsletter",
      timestamp: "2024-01-15T09:45:00Z",
      status: "success",
    },
    {
      action: "Campaign scheduled",
      campaign: "Product Launch",
      timestamp: "2024-01-18T11:20:00Z",
      status: "info",
    },
    {
      action: "Template created",
      campaign: "Welcome Message v2",
      timestamp: "2024-01-17T14:30:00Z",
      status: "info",
    },
  ],
};

export const getBlastCampaigns: RequestHandler = (_req, res) => {
  try {
    res.json({
      success: true,
      data: blastCampaigns,
    });
  } catch (error) {
    console.error("Error getting blast campaigns:", error);
    res.status(500).json({
      success: false,
      message: "Failed to get blast campaigns",
    });
  }
};

export const createBlastCampaign: RequestHandler = (req, res) => {
  try {
    const { name, message, recipientType, scheduledAt, type } = req.body;

    if (!name || !message) {
      return res.status(400).json({
        success: false,
        message: "Campaign name and message are required",
      });
    }

    // Calculate recipients based on type
    let recipientCount = 0;
    switch (recipientType) {
      case "all":
        recipientCount = 1234;
        break;
      case "active":
        recipientCount = 890;
        break;
      case "inactive":
        recipientCount = 344;
        break;
      default:
        recipientCount = 100; // Custom list
    }

    const newCampaign = {
      id: blastCampaigns.length + 1,
      name,
      message,
      recipients: recipientCount,
      sent: 0,
      delivered: 0,
      read: 0,
      failed: 0,
      status: scheduledAt ? "scheduled" : "draft",
      scheduledAt: scheduledAt || null,
      completedAt: null,
      type: type || "broadcast",
      createdBy: "admin", // In production, get from JWT
      createdAt: new Date().toISOString(),
    };

    blastCampaigns.unshift(newCampaign);

    res.json({
      success: true,
      message: "Campaign created successfully",
      data: newCampaign,
    });
  } catch (error) {
    console.error("Error creating blast campaign:", error);
    res.status(500).json({
      success: false,
      message: "Failed to create campaign",
    });
  }
};

export const updateBlastCampaign: RequestHandler = (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;

    const campaignIndex = blastCampaigns.findIndex(
      (c) => c.id === parseInt(id),
    );

    if (campaignIndex === -1) {
      return res.status(404).json({
        success: false,
        message: "Campaign not found",
      });
    }

    blastCampaigns[campaignIndex] = {
      ...blastCampaigns[campaignIndex],
      ...updates,
    };

    res.json({
      success: true,
      message: "Campaign updated successfully",
      data: blastCampaigns[campaignIndex],
    });
  } catch (error) {
    console.error("Error updating blast campaign:", error);
    res.status(500).json({
      success: false,
      message: "Failed to update campaign",
    });
  }
};

export const deleteBlastCampaign: RequestHandler = (req, res) => {
  try {
    const { id } = req.params;
    const campaignIndex = blastCampaigns.findIndex(
      (c) => c.id === parseInt(id),
    );

    if (campaignIndex === -1) {
      return res.status(404).json({
        success: false,
        message: "Campaign not found",
      });
    }

    const deletedCampaign = blastCampaigns.splice(campaignIndex, 1)[0];

    res.json({
      success: true,
      message: "Campaign deleted successfully",
      data: deletedCampaign,
    });
  } catch (error) {
    console.error("Error deleting blast campaign:", error);
    res.status(500).json({
      success: false,
      message: "Failed to delete campaign",
    });
  }
};

export const sendBlastCampaign: RequestHandler = async (req, res) => {
  try {
    const { id } = req.params;
    const campaign = blastCampaigns.find((c) => c.id === parseInt(id));

    if (!campaign) {
      return res.status(404).json({
        success: false,
        message: "Campaign not found",
      });
    }

    if (campaign.status === "completed") {
      return res.status(400).json({
        success: false,
        message: "Campaign already completed",
      });
    }

    // Update campaign status to sending
    campaign.status = "sending";

    // Simulate sending process
    setTimeout(() => {
      // Simulate completion with some delivery statistics
      campaign.status = "completed";
      campaign.sent = campaign.recipients;
      campaign.delivered = Math.floor(campaign.recipients * 0.96); // 96% delivery rate
      campaign.read = Math.floor(campaign.delivered * 0.68); // 68% read rate
      campaign.failed = campaign.recipients - campaign.delivered;
      campaign.completedAt = new Date().toISOString();
    }, 5000); // 5 seconds delay to simulate sending

    res.json({
      success: true,
      message: "Campaign sending initiated",
      data: campaign,
    });
  } catch (error) {
    console.error("Error sending blast campaign:", error);
    res.status(500).json({
      success: false,
      message: "Failed to send campaign",
    });
  }
};

export const getMessageTemplates: RequestHandler = (_req, res) => {
  try {
    res.json({
      success: true,
      data: messageTemplates,
    });
  } catch (error) {
    console.error("Error getting message templates:", error);
    res.status(500).json({
      success: false,
      message: "Failed to get message templates",
    });
  }
};

export const createMessageTemplate: RequestHandler = (req, res) => {
  try {
    const { name, content, category, variables } = req.body;

    if (!name || !content) {
      return res.status(400).json({
        success: false,
        message: "Template name and content are required",
      });
    }

    const newTemplate = {
      id: messageTemplates.length + 1,
      name,
      content,
      category: category || "general",
      variables: variables || [],
      createdAt: new Date().toISOString(),
    };

    messageTemplates.push(newTemplate);

    res.json({
      success: true,
      message: "Template created successfully",
      data: newTemplate,
    });
  } catch (error) {
    console.error("Error creating message template:", error);
    res.status(500).json({
      success: false,
      message: "Failed to create template",
    });
  }
};

export const getBlastAnalytics: RequestHandler = (_req, res) => {
  try {
    res.json({
      success: true,
      data: blastAnalytics,
    });
  } catch (error) {
    console.error("Error getting blast analytics:", error);
    res.status(500).json({
      success: false,
      message: "Failed to get blast analytics",
    });
  }
};

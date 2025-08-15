import { RequestHandler } from "express";

// Mock data for bot status
const botStatus = {
  isOnline: true,
  whatsappConnected: true,
  aiEnabled: true,
  messageProcessing: true,
  uptime: "7 days, 14 hours, 32 minutes",
  lastCheck: new Date().toISOString(),
};

// Mock users data
const users = [
  {
    id: 1,
    phone: "+60123456789",
    name: "Ahmad Ali",
    messages: 145,
    lastActive: "2 minutes ago",
    status: "active",
    aiEnabled: true,
  },
  {
    id: 2,
    phone: "+60987654321",
    name: "Siti Nurhaliza",
    messages: 89,
    lastActive: "5 minutes ago",
    status: "active",
    aiEnabled: true,
  },
  {
    id: 3,
    phone: "+60112233445",
    name: "Rahman Ibrahim",
    messages: 67,
    lastActive: "15 minutes ago",
    status: "idle",
    aiEnabled: false,
  },
  {
    id: 4,
    phone: "+60556677889",
    name: "Fatimah Zahra",
    messages: 234,
    lastActive: "1 hour ago",
    status: "active",
    aiEnabled: true,
  },
  {
    id: 5,
    phone: "+60334455667",
    name: "Muhammad Hafiz",
    messages: 45,
    lastActive: "2 hours ago",
    status: "blocked",
    aiEnabled: false,
  },
];

// Mock chat history
const chatHistory = [
  {
    id: 1,
    phone: "+60123456789",
    name: "Ahmad Ali",
    lastMessage: "Terima kasih atas bantuan anda!",
    timestamp: new Date(2024, 0, 15, 14, 30),
    messageCount: 12,
  },
  {
    id: 2,
    phone: "+60987654321",
    name: "Siti Nurhaliza",
    lastMessage: "Boleh tolong saya dengan maklumat produk?",
    timestamp: new Date(2024, 0, 15, 13, 45),
    messageCount: 8,
  },
];

// Mock analytics data
const analyticsData = {
  totalMessages: 12847,
  activeUsers: 1234,
  avgResponseTime: "1.2s",
  successRate: "98.5%",
  weeklyData: [
    { name: "Mon", messages: 120, responses: 98 },
    { name: "Tue", messages: 156, responses: 134 },
    { name: "Wed", messages: 189, responses: 167 },
    { name: "Thu", messages: 234, responses: 201 },
    { name: "Fri", messages: 278, responses: 245 },
    { name: "Sat", messages: 198, responses: 176 },
    { name: "Sun", messages: 145, responses: 128 },
  ],
};

export const getBotStatus: RequestHandler = (_req, res) => {
  res.json({
    success: true,
    data: {
      ...botStatus,
      lastCheck: new Date().toISOString(),
    },
  });
};

export const getUsers: RequestHandler = (_req, res) => {
  res.json({
    success: true,
    data: users,
  });
};

export const getChatHistory: RequestHandler = (_req, res) => {
  res.json({
    success: true,
    data: chatHistory,
  });
};

export const getAnalytics: RequestHandler = (_req, res) => {
  res.json({
    success: true,
    data: analyticsData,
  });
};

export const toggleAI: RequestHandler = (req, res) => {
  const { userId, enabled } = req.body;

  const user = users.find((u) => u.id === userId);
  if (user) {
    user.aiEnabled = enabled;
    res.json({
      success: true,
      message: `AI ${enabled ? "enabled" : "disabled"} for user ${user.name}`,
    });
  } else {
    res.status(404).json({
      success: false,
      message: "User not found",
    });
  }
};

export const blockUser: RequestHandler = (req, res) => {
  const { phone } = req.body;

  const user = users.find((u) => u.phone === phone);
  if (user) {
    user.status = "blocked";
    res.json({
      success: true,
      message: `User ${user.name} has been blocked`,
    });
  } else {
    res.status(404).json({
      success: false,
      message: "User not found",
    });
  }
};

export const unblockUser: RequestHandler = (req, res) => {
  const { phone } = req.body;

  const user = users.find((u) => u.phone === phone);
  if (user) {
    user.status = "active";
    res.json({
      success: true,
      message: `User ${user.name} has been unblocked`,
    });
  } else {
    res.status(404).json({
      success: false,
      message: "User not found",
    });
  }
};

import express from "express";
import cors from "cors";
import { handleDemo } from "./routes/demo";
import {
  getBotStatus,
  getUsers,
  getChatHistory,
  getAnalytics,
  toggleAI,
  blockUser,
  unblockUser,
} from "./routes/bot";
import {
  initializeBot,
  getBotStatus as getWhatsAppStatus,
  getQRCode,
  sendMessage,
  getMessageHistory,
  getChats,
  restartBot,
} from "./routes/whatsapp";
import { login, register, me, logout, authenticateToken, changePassword, forgotPassword } from "./routes/auth";
import {
  getBlastCampaigns,
  createBlastCampaign,
  updateBlastCampaign,
  deleteBlastCampaign,
  sendBlastCampaign,
  getMessageTemplates,
  createMessageTemplate,
  getBlastAnalytics,
} from "./routes/blast";
import {
  getWhatsAppAccounts,
  initiateQRConnection,
  getQRCode as getAccountQRCode,
  connectMetaAPI,
  disconnectAccount,
  deleteAccount,
  getAccountStatus,
  sendTestMessage,
} from "./routes/whatsapp-accounts";
import {
  getPlans,
  getCurrentSubscription,
  subscribe,
  upgradeSubscription,
  cancelSubscription,
  getUsage,
  trackUsage,
  getBillingHistory,
} from "./routes/subscription";
import {
  createBulkCampaign,
  uploadContacts,
  uploadMedia,
  startBulkCampaign,
  getBulkCampaigns,
  getCampaignDetails,
  stopBulkCampaign,
  deleteBulkCampaign,
  getMessagePreview,
} from "./routes/bulk-messaging";
import {
  getApiKeys,
  createApiKey,
  updateApiKey,
  deleteApiKey,
  getApiUsage,
  regenerateApiKey,
  validateApiKey,
  requirePermission,
} from "./routes/apiKeys";
import chatbotRulesRouter from "./routes/chatbot-rules";
import fileRoutes from "./routes/files-local";
import flowRoutes from "./routes/flows";
import flowExecutionRoutes from "./routes/flow-execution";
import {
  createPayment,
  paymentCallback,
  getPaymentStatus,
  getBillTransactions,
} from "./routes/payment";
import {
  testDeepSeekConnection,
  generateDeepSeekResponse,
  getDeepSeekModels,
  processWhatsAppMessage,
} from "./routes/deepseek";

export function createServer() {
  const app = express();

  // Middleware
  app.use(cors());
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  // Serve uploaded files statically
  app.use('/uploads', express.static('uploads'));

  // Example API routes
  app.get("/api/ping", (_req, res) => {
    res.json({ message: "Hello from Express server v2!" });
  });

  app.get("/api/demo", handleDemo);

  // Authentication routes (public)
  app.post("/api/auth/login", login);
  app.post("/api/auth/register", register);
  app.post("/api/auth/logout", logout);
  app.get("/api/auth/me", me);
  app.post("/api/auth/change-password", authenticateToken, changePassword);
  app.post("/api/auth/forgot-password", forgotPassword);

  // Bot management API routes (mock data) - protected
  app.get("/api/bot/status", authenticateToken, getBotStatus);
  app.get("/api/bot/users", authenticateToken, getUsers);
  app.get("/api/bot/chat-history", authenticateToken, getChatHistory);
  app.get("/api/bot/analytics", authenticateToken, getAnalytics);
  app.post("/api/bot/toggle-ai", authenticateToken, toggleAI);
  app.post("/api/bot/block-user", authenticateToken, blockUser);
  app.post("/api/bot/unblock-user", authenticateToken, unblockUser);

  // WhatsApp integration routes (real functionality) - protected
  app.post("/api/whatsapp/initialize", authenticateToken, initializeBot);
  app.get("/api/whatsapp/status", authenticateToken, getWhatsAppStatus);
  app.get("/api/whatsapp/qr", authenticateToken, getQRCode);
  app.post("/api/whatsapp/send-message", authenticateToken, sendMessage);
  app.get("/api/whatsapp/messages", authenticateToken, getMessageHistory);
  app.get("/api/whatsapp/chats", authenticateToken, getChats);
  app.post("/api/whatsapp/restart", authenticateToken, restartBot);

  // Blast management routes - protected
  app.get("/api/blast/campaigns", authenticateToken, getBlastCampaigns);
  app.post("/api/blast/campaigns", authenticateToken, createBlastCampaign);
  app.put("/api/blast/campaigns/:id", authenticateToken, updateBlastCampaign);
  app.delete(
    "/api/blast/campaigns/:id",
    authenticateToken,
    deleteBlastCampaign,
  );
  app.post(
    "/api/blast/campaigns/:id/send",
    authenticateToken,
    sendBlastCampaign,
  );
  app.get("/api/blast/templates", authenticateToken, getMessageTemplates);
  app.post("/api/blast/templates", authenticateToken, createMessageTemplate);
  app.get("/api/blast/analytics", authenticateToken, getBlastAnalytics);

  // Subscription management routes - protected
  app.get("/api/subscription/plans", getPlans);
  app.get(
    "/api/subscription/current",
    authenticateToken,
    getCurrentSubscription,
  );
  app.post("/api/subscription/subscribe", authenticateToken, subscribe);
  app.put("/api/subscription/upgrade", authenticateToken, upgradeSubscription);
  app.post("/api/subscription/cancel", authenticateToken, cancelSubscription);
  app.get("/api/subscription/usage", authenticateToken, getUsage);
  app.post("/api/subscription/track-usage", authenticateToken, trackUsage);
  app.get("/api/subscription/billing", authenticateToken, getBillingHistory);

  // API key management routes - protected
  app.get("/api/keys", authenticateToken, getApiKeys);
  app.post("/api/keys", authenticateToken, createApiKey);
  app.put("/api/keys/:keyId", authenticateToken, updateApiKey);
  app.delete("/api/keys/:keyId", authenticateToken, deleteApiKey);
  app.get("/api/keys/:keyId/usage", authenticateToken, getApiUsage);
  app.post("/api/keys/:keyId/regenerate", authenticateToken, regenerateApiKey);

  // Public API endpoints (for external integration) - requires API key
  app.post(
    "/api/public/send-message",
    validateApiKey,
    requirePermission("messages:send"),
  );
  app.get(
    "/api/public/contacts",
    validateApiKey,
    requirePermission("contacts:read"),
  );
  app.post(
    "/api/public/broadcast",
    validateApiKey,
    requirePermission("broadcasts:send"),
  );

  // WhatsApp Account Management routes - protected
  app.get("/api/whatsapp/accounts", authenticateToken, getWhatsAppAccounts);
  app.post("/api/whatsapp/connect/qr", authenticateToken, initiateQRConnection);
  app.get("/api/whatsapp/qr/:accountId", authenticateToken, getAccountQRCode);
  app.post("/api/whatsapp/connect/meta", authenticateToken, connectMetaAPI);
  app.post(
    "/api/whatsapp/disconnect/:accountId",
    authenticateToken,
    disconnectAccount,
  );
  app.delete(
    "/api/whatsapp/accounts/:accountId",
    authenticateToken,
    deleteAccount,
  );
  app.get(
    "/api/whatsapp/status/:accountId",
    authenticateToken,
    getAccountStatus,
  );
  app.post("/api/whatsapp/test/:accountId", authenticateToken, sendTestMessage);

  // Bulk Messaging routes - protected
  app.post("/api/bulk/campaigns", authenticateToken, createBulkCampaign);
  app.post("/api/bulk/upload-contacts", authenticateToken, uploadContacts);
  app.post("/api/bulk/upload-media", authenticateToken, uploadMedia);
  app.post(
    "/api/bulk/campaigns/:campaignId/start",
    authenticateToken,
    startBulkCampaign,
  );
  app.get("/api/bulk/campaigns", authenticateToken, getBulkCampaigns);
  app.get(
    "/api/bulk/campaigns/:campaignId",
    authenticateToken,
    getCampaignDetails,
  );
  app.post(
    "/api/bulk/campaigns/:campaignId/stop",
    authenticateToken,
    stopBulkCampaign,
  );
  app.delete(
    "/api/bulk/campaigns/:campaignId",
    authenticateToken,
    deleteBulkCampaign,
  );
  app.post("/api/bulk/preview", authenticateToken, getMessagePreview);

  // Chatbot Rules Management routes - protected
  app.use("/api/chatbot/rules", authenticateToken, chatbotRulesRouter);

  // File Management routes - protected
  app.use("/api/files", authenticateToken, fileRoutes);

  // Flow Management routes - protected
  app.use("/api/flows", authenticateToken, flowRoutes);

  // Flow Execution routes - protected
  app.use("/api/flow-execution", authenticateToken, flowExecutionRoutes);

  // Payment routes (ToyyibPay integration) - protected
  app.post("/api/payment/create", authenticateToken, createPayment);
  app.post("/api/payment/callback", paymentCallback); // No auth for callback
  app.get("/api/payment/status/:referenceNo", authenticateToken, getPaymentStatus);
  app.get("/api/payment/transactions/:billCode", authenticateToken, getBillTransactions);

  // DeepSeek AI routes - protected
  app.get("/api/deepseek/test", authenticateToken, testDeepSeekConnection);
  app.post("/api/deepseek/generate", authenticateToken, generateDeepSeekResponse);
  app.get("/api/deepseek/models", authenticateToken, getDeepSeekModels);
  app.post("/api/deepseek/whatsapp", authenticateToken, processWhatsAppMessage);

  return app;
}

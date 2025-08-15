import { Router } from "express";
import { User } from "../models/User";

const router = Router();

// In-memory storage for now (replace with database later)
let chatbotRules: any[] = [];
let nextRuleId = 1;

// Get all chatbot rules for authenticated user
router.get("/", async (req, res) => {
  try {
    const userId = req.user?.userId;
    if (!userId) {
      return res.status(401).json({ error: "Unauthorized" });
    }

    const userRules = chatbotRules.filter((rule) => rule.user_id === userId);
    res.json({ success: true, data: userRules });
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch chatbot rules" });
  }
});

// Create new chatbot rule
router.post("/", async (req, res) => {
  try {
    const userId = req.user?.userId;
    if (!userId) {
      return res.status(401).json({ error: "Unauthorized" });
    }

    const { name, keywords, next_bot, type, send_to, status = true } = req.body;

    if (!name || !keywords || !type) {
      return res
        .status(400)
        .json({ error: "Name, keywords, and type are required" });
    }

    const newRule = {
      id: nextRuleId++,
      name,
      keywords: Array.isArray(keywords) ? keywords : [keywords],
      next_bot: next_bot || null,
      type,
      send_to: send_to || "whatsapp",
      status,
      user_id: userId,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    chatbotRules.push(newRule);
    res.status(201).json({ success: true, data: newRule });
  } catch (error) {
    res.status(500).json({ error: "Failed to create chatbot rule" });
  }
});

// Update chatbot rule
router.put("/:id", async (req, res) => {
  try {
    const userId = req.user?.userId;
    const ruleId = parseInt(req.params.id);

    if (!userId) {
      return res.status(401).json({ error: "Unauthorized" });
    }

    const ruleIndex = chatbotRules.findIndex(
      (rule) => rule.id === ruleId && rule.user_id === userId,
    );

    if (ruleIndex === -1) {
      return res.status(404).json({ error: "Rule not found" });
    }

    const { name, keywords, next_bot, type, send_to, status } = req.body;

    chatbotRules[ruleIndex] = {
      ...chatbotRules[ruleIndex],
      name: name !== undefined ? name : chatbotRules[ruleIndex].name,
      keywords:
        keywords !== undefined
          ? Array.isArray(keywords)
            ? keywords
            : [keywords]
          : chatbotRules[ruleIndex].keywords,
      next_bot:
        next_bot !== undefined ? next_bot : chatbotRules[ruleIndex].next_bot,
      type: type !== undefined ? type : chatbotRules[ruleIndex].type,
      send_to:
        send_to !== undefined ? send_to : chatbotRules[ruleIndex].send_to,
      status: status !== undefined ? status : chatbotRules[ruleIndex].status,
      updated_at: new Date().toISOString(),
    };

    res.json({ success: true, data: chatbotRules[ruleIndex] });
  } catch (error) {
    res.status(500).json({ error: "Failed to update chatbot rule" });
  }
});

// Delete chatbot rule
router.delete("/:id", async (req, res) => {
  try {
    const userId = req.user?.userId;
    const ruleId = parseInt(req.params.id);

    if (!userId) {
      return res.status(401).json({ error: "Unauthorized" });
    }

    const ruleIndex = chatbotRules.findIndex(
      (rule) => rule.id === ruleId && rule.user_id === userId,
    );

    if (ruleIndex === -1) {
      return res.status(404).json({ error: "Rule not found" });
    }

    chatbotRules.splice(ruleIndex, 1);
    res.json({ message: "Rule deleted successfully" });
  } catch (error) {
    res.status(500).json({ error: "Failed to delete chatbot rule" });
  }
});

// Toggle rule status
router.patch("/:id/status", async (req, res) => {
  try {
    const userId = req.user?.userId;
    const ruleId = parseInt(req.params.id);

    if (!userId) {
      return res.status(401).json({ error: "Unauthorized" });
    }

    const ruleIndex = chatbotRules.findIndex(
      (rule) => rule.id === ruleId && rule.user_id === userId,
    );

    if (ruleIndex === -1) {
      return res.status(404).json({ error: "Rule not found" });
    }

    chatbotRules[ruleIndex].status = !chatbotRules[ruleIndex].status;
    chatbotRules[ruleIndex].updated_at = new Date().toISOString();

    res.json({ success: true, data: chatbotRules[ruleIndex] });
  } catch (error) {
    res.status(500).json({ error: "Failed to toggle rule status" });
  }
});

// Get rule by ID
router.get("/:id", async (req, res) => {
  try {
    const userId = req.user?.userId;
    const ruleId = parseInt(req.params.id);

    if (!userId) {
      return res.status(401).json({ error: "Unauthorized" });
    }

    const rule = chatbotRules.find(
      (rule) => rule.id === ruleId && rule.user_id === userId,
    );

    if (!rule) {
      return res.status(404).json({ error: "Rule not found" });
    }

    res.json({ success: true, data: rule });
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch chatbot rule" });
  }
});

export default router;

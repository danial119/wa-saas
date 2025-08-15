import { RequestHandler } from "express";
import crypto from "crypto";

// Mock API keys storage
const apiKeys = new Map();
const apiUsage = new Map();

interface ApiKey {
  id: string;
  userId: string;
  name: string;
  key: string;
  hashedKey: string;
  permissions: string[];
  isActive: boolean;
  lastUsed: Date | null;
  expiresAt: Date | null;
  createdAt: Date;
  usage: {
    requests: number;
    lastReset: Date;
    dailyLimit: number;
  };
}

const generateApiKey = (): string => {
  return "wab_" + crypto.randomBytes(32).toString("hex");
};

const hashApiKey = (key: string): string => {
  return crypto.createHash("sha256").update(key).digest("hex");
};

export const getApiKeys: RequestHandler = (req, res) => {
  try {
    const userId = (req as any).user.userId;

    const userKeys = Array.from(apiKeys.values()).filter(
      (key: ApiKey) => key.userId === userId,
    );

    // Remove sensitive key data from response
    const safeKeys = userKeys.map((key: ApiKey) => ({
      id: key.id,
      name: key.name,
      permissions: key.permissions,
      isActive: key.isActive,
      lastUsed: key.lastUsed,
      expiresAt: key.expiresAt,
      createdAt: key.createdAt,
      usage: key.usage,
      keyPreview: key.key.substring(0, 12) + "...",
    }));

    res.json({
      success: true,
      data: safeKeys,
    });
  } catch (error) {
    console.error("Error getting API keys:", error);
    res.status(500).json({
      success: false,
      message: "Failed to get API keys",
    });
  }
};

export const createApiKey: RequestHandler = (req, res) => {
  try {
    const userId = (req as any).user.userId;
    const { name, permissions, expiresIn } = req.body;

    if (!name || !permissions || !Array.isArray(permissions)) {
      return res.status(400).json({
        success: false,
        message: "Name and permissions are required",
      });
    }

    const validPermissions = [
      "messages:send",
      "messages:receive",
      "broadcasts:send",
      "contacts:read",
      "contacts:write",
      "analytics:read",
    ];

    const invalidPermissions = permissions.filter(
      (p) => !validPermissions.includes(p),
    );
    if (invalidPermissions.length > 0) {
      return res.status(400).json({
        success: false,
        message: `Invalid permissions: ${invalidPermissions.join(", ")}`,
      });
    }

    // Check if user already has too many keys
    const userKeys = Array.from(apiKeys.values()).filter(
      (key: ApiKey) => key.userId === userId,
    );
    if (userKeys.length >= 5) {
      return res.status(400).json({
        success: false,
        message: "Maximum of 5 API keys allowed per user",
      });
    }

    const apiKey = generateApiKey();
    const hashedKey = hashApiKey(apiKey);

    let expiresAt = null;
    if (expiresIn) {
      expiresAt = new Date();
      expiresAt.setDate(expiresAt.getDate() + parseInt(expiresIn));
    }

    const keyData: ApiKey = {
      id: crypto.randomUUID(),
      userId,
      name,
      key: apiKey,
      hashedKey,
      permissions,
      isActive: true,
      lastUsed: null,
      expiresAt,
      createdAt: new Date(),
      usage: {
        requests: 0,
        lastReset: new Date(),
        dailyLimit: 1000, // Default daily limit
      },
    };

    apiKeys.set(keyData.id, keyData);

    // Return the key only once (in creation response)
    res.json({
      success: true,
      message: "API key created successfully",
      data: {
        id: keyData.id,
        name: keyData.name,
        key: apiKey, // Only shown once!
        permissions: keyData.permissions,
        expiresAt: keyData.expiresAt,
        usage: keyData.usage,
      },
      warning:
        "This is the only time the API key will be shown. Please save it securely.",
    });
  } catch (error) {
    console.error("Error creating API key:", error);
    res.status(500).json({
      success: false,
      message: "Failed to create API key",
    });
  }
};

export const updateApiKey: RequestHandler = (req, res) => {
  try {
    const userId = (req as any).user.userId;
    const { keyId } = req.params;
    const { name, permissions, isActive } = req.body;

    const apiKey = apiKeys.get(keyId);
    if (!apiKey || apiKey.userId !== userId) {
      return res.status(404).json({
        success: false,
        message: "API key not found",
      });
    }

    if (name) apiKey.name = name;
    if (permissions) apiKey.permissions = permissions;
    if (typeof isActive === "boolean") apiKey.isActive = isActive;

    apiKeys.set(keyId, apiKey);

    res.json({
      success: true,
      message: "API key updated successfully",
      data: {
        id: apiKey.id,
        name: apiKey.name,
        permissions: apiKey.permissions,
        isActive: apiKey.isActive,
      },
    });
  } catch (error) {
    console.error("Error updating API key:", error);
    res.status(500).json({
      success: false,
      message: "Failed to update API key",
    });
  }
};

export const deleteApiKey: RequestHandler = (req, res) => {
  try {
    const userId = (req as any).user.userId;
    const { keyId } = req.params;

    const apiKey = apiKeys.get(keyId);
    if (!apiKey || apiKey.userId !== userId) {
      return res.status(404).json({
        success: false,
        message: "API key not found",
      });
    }

    apiKeys.delete(keyId);

    res.json({
      success: true,
      message: "API key deleted successfully",
    });
  } catch (error) {
    console.error("Error deleting API key:", error);
    res.status(500).json({
      success: false,
      message: "Failed to delete API key",
    });
  }
};

export const getApiUsage: RequestHandler = (req, res) => {
  try {
    const userId = (req as any).user.userId;
    const { keyId } = req.params;

    const apiKey = apiKeys.get(keyId);
    if (!apiKey || apiKey.userId !== userId) {
      return res.status(404).json({
        success: false,
        message: "API key not found",
      });
    }

    // Mock usage statistics
    const usageStats = {
      today: apiKey.usage.requests,
      yesterday: Math.floor(Math.random() * 500),
      thisWeek: Math.floor(Math.random() * 3000),
      thisMonth: Math.floor(Math.random() * 10000),
      dailyLimit: apiKey.usage.dailyLimit,
      recentRequests: [
        {
          timestamp: new Date(Date.now() - 5 * 60 * 1000),
          endpoint: "/api/whatsapp/send-message",
          status: 200,
          responseTime: 245,
        },
        {
          timestamp: new Date(Date.now() - 15 * 60 * 1000),
          endpoint: "/api/whatsapp/contacts",
          status: 200,
          responseTime: 156,
        },
        {
          timestamp: new Date(Date.now() - 30 * 60 * 1000),
          endpoint: "/api/whatsapp/send-broadcast",
          status: 200,
          responseTime: 1200,
        },
      ],
    };

    res.json({
      success: true,
      data: usageStats,
    });
  } catch (error) {
    console.error("Error getting API usage:", error);
    res.status(500).json({
      success: false,
      message: "Failed to get API usage",
    });
  }
};

// Middleware to validate API keys
export const validateApiKey: RequestHandler = (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        success: false,
        message: "API key required",
      });
    }

    const providedKey = authHeader.substring(7);
    const hashedProvidedKey = hashApiKey(providedKey);

    // Find matching API key
    let matchingKey: ApiKey | null = null;
    for (const key of apiKeys.values()) {
      if (key.hashedKey === hashedProvidedKey) {
        matchingKey = key;
        break;
      }
    }

    if (!matchingKey) {
      return res.status(401).json({
        success: false,
        message: "Invalid API key",
      });
    }

    if (!matchingKey.isActive) {
      return res.status(401).json({
        success: false,
        message: "API key is inactive",
      });
    }

    if (matchingKey.expiresAt && matchingKey.expiresAt < new Date()) {
      return res.status(401).json({
        success: false,
        message: "API key has expired",
      });
    }

    // Check rate limits
    const today = new Date().toDateString();
    const lastResetDate = matchingKey.usage.lastReset.toDateString();

    if (today !== lastResetDate) {
      // Reset daily usage
      matchingKey.usage.requests = 0;
      matchingKey.usage.lastReset = new Date();
    }

    if (matchingKey.usage.requests >= matchingKey.usage.dailyLimit) {
      return res.status(429).json({
        success: false,
        message: "Daily API limit exceeded",
        limit: matchingKey.usage.dailyLimit,
        reset: new Date(Date.now() + 24 * 60 * 60 * 1000),
      });
    }

    // Update usage
    matchingKey.usage.requests++;
    matchingKey.lastUsed = new Date();
    apiKeys.set(matchingKey.id, matchingKey);

    // Add user info to request
    (req as any).apiKey = matchingKey;
    (req as any).user = { userId: matchingKey.userId };

    next();
  } catch (error) {
    console.error("Error validating API key:", error);
    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

// Check specific permission
export const requirePermission = (permission: string): RequestHandler => {
  return (req, res, next) => {
    const apiKey = (req as any).apiKey;

    if (!apiKey || !apiKey.permissions.includes(permission)) {
      return res.status(403).json({
        success: false,
        message: `Permission '${permission}' required`,
      });
    }

    next();
  };
};

export const regenerateApiKey: RequestHandler = (req, res) => {
  try {
    const userId = (req as any).user.userId;
    const { keyId } = req.params;

    const existingKey = apiKeys.get(keyId);
    if (!existingKey || existingKey.userId !== userId) {
      return res.status(404).json({
        success: false,
        message: "API key not found",
      });
    }

    const newApiKey = generateApiKey();
    const newHashedKey = hashApiKey(newApiKey);

    existingKey.key = newApiKey;
    existingKey.hashedKey = newHashedKey;
    existingKey.usage.requests = 0;
    existingKey.usage.lastReset = new Date();

    apiKeys.set(keyId, existingKey);

    res.json({
      success: true,
      message: "API key regenerated successfully",
      data: {
        id: existingKey.id,
        name: existingKey.name,
        key: newApiKey, // Only shown once!
      },
      warning:
        "This is the only time the new API key will be shown. Please save it securely.",
    });
  } catch (error) {
    console.error("Error regenerating API key:", error);
    res.status(500).json({
      success: false,
      message: "Failed to regenerate API key",
    });
  }
};

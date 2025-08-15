import { RequestHandler } from "express";

interface SubscriptionPlan {
  id: string;
  name: string;
  price: number;
  currency: string;
  interval: string;
  trialDays?: number;
  features: {
    maxMessages: number;
    aiCalls: number;
    broadcasts: number;
    contacts: number;
    aiEnabled: boolean;
    apiAccess: boolean;
    priority: number;
  };
}

// Subscription plans configuration
const subscriptionPlans: Record<string, SubscriptionPlan> = {
  free: {
    id: "free",
    name: "Free",
    price: 0,
    currency: "MYR",
    interval: "month",
    features: {
      maxMessages: 100,
      aiCalls: 50,
      broadcasts: 2,
      contacts: 100,
      aiEnabled: false,
      apiAccess: false,
      priority: 1,
    },
  },
  trial: {
    id: "trial",
    name: "Trial 11 Days",
    price: 0,
    currency: "MYR",
    interval: "trial",
    trialDays: 11,
    features: {
      maxMessages: 500,
      aiCalls: 200,
      broadcasts: 5,
      contacts: 500,
      aiEnabled: true,
      apiAccess: true,
      priority: 1.5,
    },
  },
  starter: {
    id: "starter",
    name: "Starter",
    price: 65,
    currency: "MYR",
    interval: "month",
    features: {
      maxMessages: 1000,
      aiCalls: 500,
      broadcasts: 10,
      contacts: 1000,
      aiEnabled: true,
      apiAccess: false,
      priority: 2,
    },
  },
  professional: {
    id: "professional",
    name: "Professional",
    price: 85,
    currency: "MYR",
    interval: "month",
    features: {
      maxMessages: 10000,
      aiCalls: 5000,
      broadcasts: 100,
      contacts: 10000,
      aiEnabled: true,
      apiAccess: true,
      priority: 3,
    },
  },
  enterprise: {
    id: "enterprise",
    name: "Enterprise",
    price: 150,
    currency: "MYR",
    interval: "month",
    features: {
      maxMessages: -1, // unlimited
      aiCalls: -1,
      broadcasts: -1,
      contacts: -1,
      aiEnabled: true,
      apiAccess: true,
      priority: 4,
    },
  },
};

// Mock user subscriptions
const userSubscriptions = new Map();

// Mock usage tracking
const userUsage = new Map();

export const getPlans: RequestHandler = (_req, res) => {
  try {
    res.json({
      success: true,
      data: Object.values(subscriptionPlans),
    });
  } catch (error) {
    console.error("Error getting plans:", error);
    res.status(500).json({
      success: false,
      message: "Failed to get subscription plans",
    });
  }
};

export const getCurrentSubscription: RequestHandler = (req, res) => {
  try {
    const userId = (req as any).user.userId;

    const subscription = userSubscriptions.get(userId) || {
      plan: "free",
      status: "active",
      currentPeriodStart: new Date(),
      currentPeriodEnd: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
      isTrial: false,
      usage: userUsage.get(userId) || {
        messagesThisMonth: 0,
        aiCallsThisMonth: 0,
        broadcastsSent: 0,
        contactsCount: 0,
        lastReset: new Date(),
      },
    };

    const planDetails =
      subscriptionPlans[subscription.plan as keyof typeof subscriptionPlans];

    res.json({
      success: true,
      data: {
        ...subscription,
        planDetails,
      },
    });
  } catch (error) {
    console.error("Error getting subscription:", error);
    res.status(500).json({
      success: false,
      message: "Failed to get subscription",
    });
  }
};

export const subscribe: RequestHandler = async (req, res) => {
  try {
    const userId = (req as any).user.userId;
    const { planId, billingInterval = 'monthly', paymentReferenceNo } = req.body;

    if (!subscriptionPlans[planId as keyof typeof subscriptionPlans]) {
      return res.status(400).json({
        success: false,
        message: "Invalid plan selected",
      });
    }

    const selectedPlan = subscriptionPlans[planId as keyof typeof subscriptionPlans];

    // For free and trial plans, no payment required
    if (selectedPlan.price === 0) {
      const periodDays = selectedPlan.interval === "trial" ? selectedPlan.trialDays || 11 : 30;

      const subscription = {
        id: `sub_${Date.now()}`,
        userId,
        plan: planId,
        status: "active",
        currentPeriodStart: new Date(),
        currentPeriodEnd: new Date(Date.now() + periodDays * 24 * 60 * 60 * 1000),
        billingInterval,
        customerId: `cus_${userId}`,
        createdAt: new Date(),
        isTrial: selectedPlan.interval === "trial",
      };

      userSubscriptions.set(userId, subscription);

      // Reset usage for new subscription
      userUsage.set(userId, {
        messagesThisMonth: 0,
        aiCallsThisMonth: 0,
        broadcastsSent: 0,
        contactsCount: 0,
        lastReset: new Date(),
      });

      return res.json({
        success: true,
        message: "Subscription created successfully",
        data: { subscription },
      });
    }

    // For paid plans, payment must be completed first
    if (!paymentReferenceNo) {
      return res.status(400).json({
        success: false,
        message: "Payment reference number is required for paid plans",
      });
    }

    // In production, verify payment status from database
    // For now, we'll assume payment was successful if reference is provided
    const periodDays = billingInterval === 'yearly' ? 365 : 30;

    const subscription = {
      id: `sub_${Date.now()}`,
      userId,
      plan: planId,
      status: "active",
      currentPeriodStart: new Date(),
      currentPeriodEnd: new Date(Date.now() + periodDays * 24 * 60 * 60 * 1000),
      billingInterval,
      paymentReferenceNo,
      customerId: `cus_${userId}`,
      createdAt: new Date(),
      isTrial: false,
    };

    userSubscriptions.set(userId, subscription);

    // Reset usage for new subscription
    userUsage.set(userId, {
      messagesThisMonth: 0,
      aiCallsThisMonth: 0,
      broadcastsSent: 0,
      contactsCount: 0,
      lastReset: new Date(),
    });

    res.json({
      success: true,
      message: "Subscription created successfully",
      data: { subscription },
    });
  } catch (error) {
    console.error("Error creating subscription:", error);
    res.status(500).json({
      success: false,
      message: "Failed to create subscription",
    });
  }
};

export const upgradeSubscription: RequestHandler = async (req, res) => {
  try {
    const userId = (req as any).user.userId;
    const { planId, paymentReferenceNo } = req.body;

    const currentSubscription = userSubscriptions.get(userId);
    if (!currentSubscription) {
      return res.status(404).json({
        success: false,
        message: "No active subscription found",
      });
    }

    const newPlan = subscriptionPlans[planId as keyof typeof subscriptionPlans];
    const currentPlan =
      subscriptionPlans[
        currentSubscription.plan as keyof typeof subscriptionPlans
      ];

    if (!newPlan) {
      return res.status(400).json({
        success: false,
        message: "Invalid plan selected",
      });
    }

    if (newPlan.features.priority <= currentPlan.features.priority) {
      return res.status(400).json({
        success: false,
        message: "Cannot downgrade or select same plan",
      });
    }

    // For paid upgrades, payment reference is required
    if (newPlan.price > 0 && !paymentReferenceNo) {
      return res.status(400).json({
        success: false,
        message: "Payment reference number is required for paid plan upgrades",
      });
    }

    // Calculate prorated amount
    const daysRemaining = Math.ceil(
      (currentSubscription.currentPeriodEnd.getTime() - Date.now()) /
        (24 * 60 * 60 * 1000),
    );
    const proratedAmount = Math.round(
      ((newPlan.price - currentPlan.price) * daysRemaining) / 30,
    );

    // Update subscription
    currentSubscription.plan = planId;
    currentSubscription.updatedAt = new Date();
    if (paymentReferenceNo) {
      currentSubscription.paymentReferenceNo = paymentReferenceNo;
    }

    userSubscriptions.set(userId, currentSubscription);

    res.json({
      success: true,
      message: "Subscription upgraded successfully",
      data: {
        subscription: currentSubscription,
        proratedAmount,
      },
    });
  } catch (error) {
    console.error("Error upgrading subscription:", error);
    res.status(500).json({
      success: false,
      message: "Failed to upgrade subscription",
    });
  }
};

export const cancelSubscription: RequestHandler = async (req, res) => {
  try {
    const userId = (req as any).user.userId;
    const { reason } = req.body;

    const subscription = userSubscriptions.get(userId);
    if (!subscription) {
      return res.status(404).json({
        success: false,
        message: "No active subscription found",
      });
    }

    // Cancel at period end (don't immediately revoke access)
    subscription.status = "canceled";
    subscription.canceledAt = new Date();
    subscription.cancelReason = reason;

    userSubscriptions.set(userId, subscription);

    res.json({
      success: true,
      message:
        "Subscription canceled successfully. Access will continue until period end.",
      data: subscription,
    });
  } catch (error) {
    console.error("Error canceling subscription:", error);
    res.status(500).json({
      success: false,
      message: "Failed to cancel subscription",
    });
  }
};

export const getUsage: RequestHandler = (req, res) => {
  try {
    const userId = (req as any).user.userId;

    const usage = userUsage.get(userId) || {
      messagesThisMonth: 0,
      aiCallsThisMonth: 0,
      broadcastsSent: 0,
      contactsCount: 0,
      lastReset: new Date(),
    };

    const subscription = userSubscriptions.get(userId) || { plan: "free" };
    const planLimits =
      subscriptionPlans[subscription.plan as keyof typeof subscriptionPlans]
        .features;

    const usageWithLimits = {
      messages: {
        used: usage.messagesThisMonth,
        limit: planLimits.maxMessages,
        percentage:
          planLimits.maxMessages === -1
            ? 0
            : Math.round(
                (usage.messagesThisMonth / planLimits.maxMessages) * 100,
              ),
      },
      aiCalls: {
        used: usage.aiCallsThisMonth,
        limit: planLimits.aiCalls,
        percentage:
          planLimits.aiCalls === -1
            ? 0
            : Math.round((usage.aiCallsThisMonth / planLimits.aiCalls) * 100),
      },
      broadcasts: {
        used: usage.broadcastsSent,
        limit: planLimits.broadcasts,
        percentage:
          planLimits.broadcasts === -1
            ? 0
            : Math.round((usage.broadcastsSent / planLimits.broadcasts) * 100),
      },
      contacts: {
        used: usage.contactsCount,
        limit: planLimits.contacts,
        percentage:
          planLimits.contacts === -1
            ? 0
            : Math.round((usage.contactsCount / planLimits.contacts) * 100),
      },
    };

    res.json({
      success: true,
      data: usageWithLimits,
    });
  } catch (error) {
    console.error("Error getting usage:", error);
    res.status(500).json({
      success: false,
      message: "Failed to get usage statistics",
    });
  }
};

export const trackUsage: RequestHandler = async (req, res) => {
  try {
    const userId = (req as any).user.userId;
    const { type, amount = 1 } = req.body;

    let usage = userUsage.get(userId) || {
      messagesThisMonth: 0,
      aiCallsThisMonth: 0,
      broadcastsSent: 0,
      contactsCount: 0,
      lastReset: new Date(),
    };

    // Reset usage if new month
    const now = new Date();
    const lastReset = new Date(usage.lastReset);
    if (
      now.getMonth() !== lastReset.getMonth() ||
      now.getFullYear() !== lastReset.getFullYear()
    ) {
      usage = {
        messagesThisMonth: 0,
        aiCallsThisMonth: 0,
        broadcastsSent: 0,
        contactsCount: 0,
        lastReset: now,
      };
    }

    // Update usage
    switch (type) {
      case "message":
        usage.messagesThisMonth += amount;
        break;
      case "aiCall":
        usage.aiCallsThisMonth += amount;
        break;
      case "broadcast":
        usage.broadcastsSent += amount;
        break;
      case "contact":
        usage.contactsCount = Math.max(usage.contactsCount, amount);
        break;
      default:
        return res.status(400).json({
          success: false,
          message: "Invalid usage type",
        });
    }

    userUsage.set(userId, usage);

    // Check limits
    const subscription = userSubscriptions.get(userId) || { plan: "free" };
    const limits =
      subscriptionPlans[subscription.plan as keyof typeof subscriptionPlans]
        .features;

    const exceedsLimit =
      (limits.maxMessages !== -1 &&
        usage.messagesThisMonth > limits.maxMessages) ||
      (limits.aiCalls !== -1 && usage.aiCallsThisMonth > limits.aiCalls) ||
      (limits.broadcasts !== -1 && usage.broadcastsSent > limits.broadcasts) ||
      (limits.contacts !== -1 && usage.contactsCount > limits.contacts);

    res.json({
      success: true,
      data: {
        usage,
        exceedsLimit,
        upgradeRequired: exceedsLimit,
      },
    });
  } catch (error) {
    console.error("Error tracking usage:", error);
    res.status(500).json({
      success: false,
      message: "Failed to track usage",
    });
  }
};

export const getBillingHistory: RequestHandler = (req, res) => {
  try {
    const userId = (req as any).user.userId;

    // Get user subscription to show relevant billing history
    const subscription = userSubscriptions.get(userId);

    // Mock billing history with ToyyibPay integration context
    const billingHistory = [
      {
        id: "inv_001",
        date: "2024-01-01",
        amount: 299,
        currency: "MYR",
        status: "paid",
        plan: "Professional",
        paymentMethod: "ToyyibPay",
        transactionId: "TYP_12345",
        downloadUrl: "/api/billing/invoice/inv_001/download",
      },
      {
        id: "inv_002",
        date: "2023-12-01",
        amount: 99,
        currency: "MYR",
        status: "paid",
        plan: "Starter",
        paymentMethod: "ToyyibPay",
        transactionId: "TYP_12344",
        downloadUrl: "/api/billing/invoice/inv_002/download",
      },
    ];

    res.json({
      success: true,
      data: billingHistory,
    });
  } catch (error) {
    console.error("Error getting billing history:", error);
    res.status(500).json({
      success: false,
      message: "Failed to get billing history",
    });
  }
};

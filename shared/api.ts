/**
 * Shared code between client and server
 * Useful to share types between client and server
 * and/or small pure JS functions that can be used on both client and server
 */

/**
 * Example response type for /api/demo
 */
export interface DemoResponse {
  message: string;
}

/**
 * ToyyibPay Payment Types
 */
export interface PaymentCreateRequest {
  planId: string;
  amount: number;
  billingInterval: 'monthly' | 'yearly';
}

export interface PaymentCreateResponse {
  success: boolean;
  data?: {
    paymentUrl: string;
    billCode: string;
    referenceNo: string;
    amount: number;
    originalAmount: number;
    discount: number;
  };
  message?: string;
  error?: string;
}

export interface PaymentStatusResponse {
  success: boolean;
  data?: {
    status: 'pending' | 'completed' | 'failed';
    planId: string;
    amount: number;
    createdAt: string;
    completedAt?: string;
  };
  message?: string;
}

/**
 * Subscription Types
 */
export interface SubscriptionPlan {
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

export interface Subscription {
  id: string;
  userId: string;
  plan: string;
  status: 'active' | 'canceled' | 'expired';
  currentPeriodStart: string;
  currentPeriodEnd: string;
  billingInterval?: 'monthly' | 'yearly';
  paymentReferenceNo?: string;
  customerId: string;
  createdAt: string;
  isTrial: boolean;
}

export interface BillingHistoryItem {
  id: string;
  date: string;
  amount: number;
  currency: string;
  status: 'paid' | 'pending' | 'failed';
  plan: string;
  paymentMethod?: string;
  transactionId?: string;
  downloadUrl?: string;
}

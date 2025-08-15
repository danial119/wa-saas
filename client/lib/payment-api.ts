import { PaymentCreateRequest, PaymentCreateResponse, PaymentStatusResponse } from '@shared/api';

const API_BASE = '/api/payment';

export class PaymentAPI {
  private static getAuthHeaders() {
    const token = localStorage.getItem('token');
    return {
      'Content-Type': 'application/json',
      ...(token && { 'Authorization': `Bearer ${token}` }),
    };
  }

  /**
   * Create a new payment with ToyyibPay
   */
  static async createPayment(data: PaymentCreateRequest): Promise<PaymentCreateResponse> {
    const response = await fetch(`${API_BASE}/create`, {
      method: 'POST',
      headers: this.getAuthHeaders(),
      body: JSON.stringify(data),
    });

    return response.json();
  }

  /**
   * Check payment status by reference number
   */
  static async getPaymentStatus(referenceNo: string): Promise<PaymentStatusResponse> {
    const response = await fetch(`${API_BASE}/status/${referenceNo}`, {
      method: 'GET',
      headers: this.getAuthHeaders(),
    });

    return response.json();
  }

  /**
   * Get bill transactions from ToyyibPay
   */
  static async getBillTransactions(billCode: string) {
    const response = await fetch(`${API_BASE}/transactions/${billCode}`, {
      method: 'GET',
      headers: this.getAuthHeaders(),
    });

    return response.json();
  }

  /**
   * Subscribe to a plan (for free plans or after payment)
   */
  static async subscribe(planId: string, billingInterval: 'monthly' | 'yearly' = 'monthly', paymentReferenceNo?: string) {
    const response = await fetch('/api/subscription/subscribe', {
      method: 'POST',
      headers: this.getAuthHeaders(),
      body: JSON.stringify({
        planId,
        billingInterval,
        paymentReferenceNo,
      }),
    });

    return response.json();
  }

  /**
   * Upgrade subscription (requires payment for paid plans)
   */
  static async upgradeSubscription(planId: string, paymentReferenceNo?: string) {
    const response = await fetch('/api/subscription/upgrade', {
      method: 'PUT',
      headers: this.getAuthHeaders(),
      body: JSON.stringify({
        planId,
        paymentReferenceNo,
      }),
    });

    return response.json();
  }
}

/**
 * Helper function to format Malaysian Ringgit currency
 */
export function formatMYR(amount: number): string {
  return new Intl.NumberFormat('ms-MY', {
    style: 'currency',
    currency: 'MYR',
  }).format(amount);
}

/**
 * Calculate discounted price for yearly billing
 */
export function calculateYearlyPrice(monthlyPrice: number, discountPercent: number = 20): number {
  const yearlyPrice = monthlyPrice * 12;
  const discount = yearlyPrice * (discountPercent / 100);
  return yearlyPrice - discount;
}

/**
 * Calculate savings from yearly billing
 */
export function calculateYearlySavings(monthlyPrice: number, discountPercent: number = 20): number {
  const yearlyPrice = monthlyPrice * 12;
  return yearlyPrice * (discountPercent / 100);
}

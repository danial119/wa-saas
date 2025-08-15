import axios from 'axios';

export interface ToyyibPayConfig {
  userSecretKey: string;
  categoryCode: string;
  sandboxMode: boolean;
}

export interface CreateBillRequest {
  billName: string;
  billDescription: string;
  billAmount: number;
  billReturnUrl: string;
  billCallbackUrl: string;
  billExternalReferenceNo: string;
  billTo: string;
  billEmail: string;
  billPhone?: string;
  billSplitPayment?: number;
  billSplitPaymentArgs?: string;
  billPaymentChannel?: string;
  billDisplayMerchant?: number;
  billContentEmail?: string;
}

export interface CreateBillResponse {
  BillCode: string;
  BillName: string;
  BillAmount: string;
  BillTo: string;
  BillEmail: string;
  BillPhone: string;
  BillDescription: string;
  BillStatus: string;
  BillExternalReferenceNo: string;
  BillCreatedDate: string;
  BillUpdatedDate: string;
  BillPaymentStatus: string;
}

export interface BillTransaction {
  billCode: string;
  billpaymentStatus: string;
  billpaymentAmount: string;
  billpaymentInvoiceNo: string;
  billpaymentDate: string;
  billExternalReferenceNo: string;
  billpaymentSettlement: string;
  billTo: string;
  billEmail: string;
  billPhone: string;
}

export class ToyyibPayService {
  private config: ToyyibPayConfig;
  private baseUrl: string;

  constructor(config: ToyyibPayConfig) {
    this.config = config;
    this.baseUrl = config.sandboxMode 
      ? 'https://dev.toyyibpay.com'
      : 'https://toyyibpay.com';
  }

  async createBill(billData: CreateBillRequest): Promise<{ success: boolean; data?: CreateBillResponse; error?: string; paymentUrl?: string }> {
    try {
      const requestData = {
        userSecretKey: this.config.userSecretKey,
        categoryCode: this.config.categoryCode,
        billName: billData.billName,
        billDescription: billData.billDescription,
        billPriceSetting: 1,
        billPayorInfo: 1,
        billAmount: (billData.billAmount * 100).toString(), // Convert to cents
        billReturnUrl: billData.billReturnUrl,
        billCallbackUrl: billData.billCallbackUrl,
        billExternalReferenceNo: billData.billExternalReferenceNo,
        billTo: billData.billTo,
        billEmail: billData.billEmail,
        billPhone: billData.billPhone || '',
        billSplitPayment: billData.billSplitPayment || 0,
        billSplitPaymentArgs: billData.billSplitPaymentArgs || '',
        billPaymentChannel: billData.billPaymentChannel || '0',
        billDisplayMerchant: billData.billDisplayMerchant || 1,
        billContentEmail: billData.billContentEmail || 'Thank you for your payment!'
      };

      const response = await axios.post(`${this.baseUrl}/index.php/api/createBill`, requestData, {
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded'
        },
        timeout: 30000
      });

      if (response.data && response.data[0]) {
        const billData = response.data[0];
        const paymentUrl = `${this.baseUrl}/${billData.BillCode}`;
        
        return {
          success: true,
          data: billData,
          paymentUrl
        };
      } else {
        return {
          success: false,
          error: 'Invalid response format from ToyyibPay'
        };
      }
    } catch (error) {
      console.error('ToyyibPay createBill error:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error occurred'
      };
    }
  }

  async getBillTransactions(billCode: string): Promise<{ success: boolean; data?: BillTransaction[]; error?: string }> {
    try {
      const requestData = {
        billCode,
        userSecretKey: this.config.userSecretKey
      };

      const response = await axios.post(`${this.baseUrl}/index.php/api/getBillTransactions`, requestData, {
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded'
        },
        timeout: 30000
      });

      return {
        success: true,
        data: response.data || []
      };
    } catch (error) {
      console.error('ToyyibPay getBillTransactions error:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error occurred'
      };
    }
  }

  async runBill(billCode: string): Promise<{ success: boolean; data?: any; error?: string }> {
    try {
      const requestData = {
        billCode,
        userSecretKey: this.config.userSecretKey
      };

      const response = await axios.post(`${this.baseUrl}/index.php/api/runBill`, requestData, {
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded'
        },
        timeout: 30000
      });

      return {
        success: true,
        data: response.data
      };
    } catch (error) {
      console.error('ToyyibPay runBill error:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error occurred'
      };
    }
  }

  generatePaymentUrl(billCode: string): string {
    return `${this.baseUrl}/${billCode}`;
  }

  validateCallback(callbackData: any): boolean {
    // Basic validation - in production, you might want to add signature verification
    return !!(
      callbackData.billCode &&
      callbackData.billpaymentStatus &&
      callbackData.billExternalReferenceNo
    );
  }

  isPaymentSuccessful(paymentStatus: string): boolean {
    return paymentStatus === '1' || paymentStatus.toLowerCase() === 'successful';
  }
}

// Initialize ToyyibPay service
const toyyibPayConfig: ToyyibPayConfig = {
  userSecretKey: process.env.TOYYIBPAY_SECRET_KEY || '',
  categoryCode: process.env.TOYYIBPAY_CATEGORY_CODE || '',
  sandboxMode: process.env.NODE_ENV !== 'production'
};

export const toyyibPayService = new ToyyibPayService(toyyibPayConfig);

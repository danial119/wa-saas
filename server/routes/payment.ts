import { RequestHandler } from "express";
import { toyyibPayService } from "../services/toyyibpay";

// Store pending payments (in production, use a database)
const pendingPayments = new Map();

export const createPayment: RequestHandler = async (req, res) => {
  try {
    const userId = (req as any).user.userId;
    const userEmail = (req as any).user.email;
    const userName = (req as any).user.name || 'Customer';
    const { planId, amount, billingInterval = 'monthly' } = req.body;

    if (!planId || !amount) {
      return res.status(400).json({
        success: false,
        message: "Plan ID and amount are required"
      });
    }

    // Generate unique reference number
    const referenceNo = `SUB_${userId}_${planId}_${Date.now()}`;
    
    // Store payment details for callback processing
    pendingPayments.set(referenceNo, {
      userId,
      planId,
      amount,
      billingInterval,
      status: 'pending',
      createdAt: new Date()
    });

    // Calculate actual amount (ToyyibPay discount for yearly billing)
    const finalAmount = billingInterval === 'yearly' ? amount * 0.8 : amount;

    // Create bill with ToyyibPay
    const billResult = await toyyibPayService.createBill({
      billName: `WhatsApp SaaS - ${planId.charAt(0).toUpperCase() + planId.slice(1)} Plan`,
      billDescription: `${billingInterval === 'yearly' ? 'Yearly' : 'Monthly'} subscription for ${planId} plan`,
      billAmount: finalAmount,
      billReturnUrl: `${process.env.FRONTEND_URL || 'http://localhost:8080'}/billing?payment=success`,
      billCallbackUrl: `${process.env.BACKEND_URL || 'http://localhost:8080'}/api/payment/callback`,
      billExternalReferenceNo: referenceNo,
      billTo: userName,
      billEmail: userEmail,
      billPhone: (req as any).user.phone || ''
    });

    if (!billResult.success) {
      return res.status(500).json({
        success: false,
        message: "Failed to create payment",
        error: billResult.error
      });
    }

    res.json({
      success: true,
      data: {
        paymentUrl: billResult.paymentUrl,
        billCode: billResult.data?.BillCode,
        referenceNo,
        amount: finalAmount,
        originalAmount: amount,
        discount: billingInterval === 'yearly' ? 20 : 0
      }
    });

  } catch (error) {
    console.error('Error creating payment:', error);
    res.status(500).json({
      success: false,
      message: "Failed to create payment"
    });
  }
};

export const paymentCallback: RequestHandler = async (req, res) => {
  try {
    const callbackData = req.body;
    
    console.log('ToyyibPay callback received:', callbackData);

    // Validate callback data
    if (!toyyibPayService.validateCallback(callbackData)) {
      console.error('Invalid callback data:', callbackData);
      return res.status(400).json({
        success: false,
        message: "Invalid callback data"
      });
    }

    const { billExternalReferenceNo, billpaymentStatus, billCode, billpaymentInvoiceNo } = callbackData;

    // Get pending payment details
    const paymentDetails = pendingPayments.get(billExternalReferenceNo);
    if (!paymentDetails) {
      console.error('Payment details not found for reference:', billExternalReferenceNo);
      return res.status(404).json({
        success: false,
        message: "Payment details not found"
      });
    }

    // Check if payment was successful
    const isSuccessful = toyyibPayService.isPaymentSuccessful(billpaymentStatus);

    if (isSuccessful) {
      // Update payment status
      paymentDetails.status = 'completed';
      paymentDetails.billCode = billCode;
      paymentDetails.invoiceNo = billpaymentInvoiceNo;
      paymentDetails.completedAt = new Date();
      
      pendingPayments.set(billExternalReferenceNo, paymentDetails);

      // Here you would typically:
      // 1. Update user subscription in database
      // 2. Send confirmation email
      // 3. Trigger any webhooks or notifications
      
      console.log(`Payment successful for user ${paymentDetails.userId}, plan: ${paymentDetails.planId}`);
    } else {
      paymentDetails.status = 'failed';
      paymentDetails.failureReason = billpaymentStatus;
      pendingPayments.set(billExternalReferenceNo, paymentDetails);
      
      console.log(`Payment failed for user ${paymentDetails.userId}: ${billpaymentStatus}`);
    }

    res.json({
      success: true,
      message: "Callback processed successfully"
    });

  } catch (error) {
    console.error('Error processing payment callback:', error);
    res.status(500).json({
      success: false,
      message: "Failed to process callback"
    });
  }
};

export const getPaymentStatus: RequestHandler = async (req, res) => {
  try {
    const { referenceNo } = req.params;
    
    const paymentDetails = pendingPayments.get(referenceNo);
    if (!paymentDetails) {
      return res.status(404).json({
        success: false,
        message: "Payment not found"
      });
    }

    res.json({
      success: true,
      data: {
        status: paymentDetails.status,
        planId: paymentDetails.planId,
        amount: paymentDetails.amount,
        createdAt: paymentDetails.createdAt,
        completedAt: paymentDetails.completedAt
      }
    });

  } catch (error) {
    console.error('Error getting payment status:', error);
    res.status(500).json({
      success: false,
      message: "Failed to get payment status"
    });
  }
};

export const getBillTransactions: RequestHandler = async (req, res) => {
  try {
    const { billCode } = req.params;
    
    const result = await toyyibPayService.getBillTransactions(billCode);
    
    if (!result.success) {
      return res.status(500).json({
        success: false,
        message: "Failed to get bill transactions",
        error: result.error
      });
    }

    res.json({
      success: true,
      data: result.data
    });

  } catch (error) {
    console.error('Error getting bill transactions:', error);
    res.status(500).json({
      success: false,
      message: "Failed to get bill transactions"
    });
  }
};

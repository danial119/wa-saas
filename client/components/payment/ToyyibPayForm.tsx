import { useState } from 'react';
import { Button } from '../ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Badge } from '../ui/badge';
import { Loader2, CreditCard, Shield, CheckCircle } from 'lucide-react';
import { Switch } from '../ui/switch';
import { Label } from '../ui/label';

interface SubscriptionPlan {
  id: string;
  name: string;
  price: number;
  currency: string;
  interval: string;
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

interface ToyyibPayFormProps {
  plan: SubscriptionPlan;
  onPaymentInitiated?: () => void;
  onPaymentSuccess?: (data: any) => void;
  onPaymentError?: (error: string) => void;
}

export function ToyyibPayForm({
  plan,
  onPaymentInitiated,
  onPaymentSuccess,
  onPaymentError,
}: ToyyibPayFormProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [isYearly, setIsYearly] = useState(false);
  const [paymentStatus, setPaymentStatus] = useState<'idle' | 'processing' | 'success' | 'error'>('idle');

  const calculateAmount = () => {
    if (plan.price === 0) return 0;
    return isYearly ? plan.price * 12 * 0.8 : plan.price; // 20% discount for yearly
  };

  const calculateSavings = () => {
    if (!isYearly || plan.price === 0) return 0;
    return plan.price * 12 * 0.2;
  };

  const handlePayment = async () => {
    if (plan.price === 0) {
      // Handle free plan directly
      try {
        setIsLoading(true);
        onPaymentInitiated?.();

        const response = await fetch('/api/subscription/subscribe', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${localStorage.getItem('token')}`,
          },
          body: JSON.stringify({
            planId: plan.id,
            billingInterval: 'monthly',
          }),
        });

        const data = await response.json();

        if (data.success) {
          setPaymentStatus('success');
          onPaymentSuccess?.(data);
        } else {
          setPaymentStatus('error');
          onPaymentError?.(data.message || 'Failed to activate plan');
        }
      } catch (error) {
        setPaymentStatus('error');
        onPaymentError?.(error instanceof Error ? error.message : 'An error occurred');
      } finally {
        setIsLoading(false);
      }
      return;
    }

    try {
      setIsLoading(true);
      setPaymentStatus('processing');
      onPaymentInitiated?.();

      // Create payment with ToyyibPay
      const response = await fetch('/api/payment/create', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
        body: JSON.stringify({
          planId: plan.id,
          amount: calculateAmount(),
          billingInterval: isYearly ? 'yearly' : 'monthly',
        }),
      });

      const data = await response.json();

      if (data.success && data.data.paymentUrl) {
        // Redirect to ToyyibPay payment page
        window.location.href = data.data.paymentUrl;
      } else {
        setPaymentStatus('error');
        onPaymentError?.(data.message || 'Failed to create payment');
      }
    } catch (error) {
      setPaymentStatus('error');
      onPaymentError?.(error instanceof Error ? error.message : 'An error occurred');
    } finally {
      setIsLoading(false);
    }
  };

  const formatPrice = (amount: number) => {
    return new Intl.NumberFormat('ms-MY', {
      style: 'currency',
      currency: 'MYR',
    }).format(amount);
  };

  return (
    <Card className="w-full max-w-md mx-auto">
      <CardHeader className="text-center">
        <CardTitle className="flex items-center gap-2 justify-center">
          <CreditCard className="w-5 h-5" />
          {plan.name} Plan
        </CardTitle>
        <CardDescription>
          {plan.price === 0 ? 'Activate your free plan' : 'Secure payment with ToyyibPay'}
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-6">
        {/* Plan Features */}
        <div className="space-y-3">
          <h4 className="font-medium text-sm text-muted-foreground">Plan Features:</h4>
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span>Messages per month</span>
              <span className="font-medium">
                {plan.features.maxMessages === -1 ? 'Unlimited' : plan.features.maxMessages.toLocaleString()}
              </span>
            </div>
            <div className="flex justify-between text-sm">
              <span>AI Calls</span>
              <span className="font-medium">
                {plan.features.aiCalls === -1 ? 'Unlimited' : plan.features.aiCalls.toLocaleString()}
              </span>
            </div>
            <div className="flex justify-between text-sm">
              <span>Broadcasts</span>
              <span className="font-medium">
                {plan.features.broadcasts === -1 ? 'Unlimited' : plan.features.broadcasts.toLocaleString()}
              </span>
            </div>
            <div className="flex justify-between text-sm">
              <span>AI Features</span>
              <span className="flex items-center gap-1">
                {plan.features.aiEnabled ? (
                  <>
                    <CheckCircle className="w-3 h-3 text-green-500" />
                    <span className="text-green-600">Enabled</span>
                  </>
                ) : (
                  <span className="text-muted-foreground">Disabled</span>
                )}
              </span>
            </div>
            <div className="flex justify-between text-sm">
              <span>API Access</span>
              <span className="flex items-center gap-1">
                {plan.features.apiAccess ? (
                  <>
                    <CheckCircle className="w-3 h-3 text-green-500" />
                    <span className="text-green-600">Included</span>
                  </>
                ) : (
                  <span className="text-muted-foreground">Not included</span>
                )}
              </span>
            </div>
          </div>
        </div>

        {/* Billing Toggle for Paid Plans */}
        {plan.price > 0 && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <Label htmlFor="yearly-billing" className="text-sm font-medium">
                Yearly Billing
              </Label>
              <div className="flex items-center gap-2">
                <Switch
                  id="yearly-billing"
                  checked={isYearly}
                  onCheckedChange={setIsYearly}
                />
                {isYearly && (
                  <Badge variant="secondary" className="text-xs">
                    Save 20%
                  </Badge>
                )}
              </div>
            </div>
            
            {isYearly && (
              <div className="text-xs text-green-600 bg-green-50 p-2 rounded">
                💡 You'll save {formatPrice(calculateSavings())} with yearly billing!
              </div>
            )}
          </div>
        )}

        {/* Pricing Display */}
        <div className="text-center py-4 border rounded-lg bg-muted/50">
          {plan.price === 0 ? (
            <div>
              <p className="text-2xl font-bold">FREE</p>
              <p className="text-sm text-muted-foreground">
                {plan.id === 'trial' ? `${plan.interval === 'trial' ? '7 Days Trial' : 'Forever'}` : 'Forever'}
              </p>
            </div>
          ) : (
            <div>
              <p className="text-2xl font-bold text-primary">
                {formatPrice(calculateAmount())}
              </p>
              <p className="text-sm text-muted-foreground">
                {isYearly ? 'per year' : 'per month'}
              </p>
              {isYearly && (
                <p className="text-xs text-green-600 mt-1">
                  {formatPrice(plan.price)}/month when paid yearly
                </p>
              )}
            </div>
          )}
        </div>

        {/* Payment Button */}
        <Button
          onClick={handlePayment}
          disabled={isLoading}
          className="w-full"
          size="lg"
        >
          {isLoading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
          {plan.price === 0 
            ? 'Activate Plan' 
            : `Pay with ToyyibPay`
          }
        </Button>

        {/* Security Notice */}
        {plan.price > 0 && (
          <div className="flex items-center gap-2 text-xs text-muted-foreground justify-center">
            <Shield className="w-4 h-4" />
            <span>Secure payment powered by ToyyibPay</span>
          </div>
        )}

        {/* Payment Status */}
        {paymentStatus === 'success' && (
          <div className="text-center text-sm text-green-600 bg-green-50 p-3 rounded-lg">
            ✅ Plan activated successfully!
          </div>
        )}

        {paymentStatus === 'error' && (
          <div className="text-center text-sm text-red-600 bg-red-50 p-3 rounded-lg">
            ❌ Payment failed. Please try again.
          </div>
        )}

        {paymentStatus === 'processing' && (
          <div className="text-center text-sm text-blue-600 bg-blue-50 p-3 rounded-lg">
            🔄 Redirecting to payment page...
          </div>
        )}
      </CardContent>
    </Card>
  );
}

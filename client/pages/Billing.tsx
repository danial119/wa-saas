import React, { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  CreditCard,
  Download,
  TrendingUp,
  Users,
  MessageSquare,
  Send,
  Crown,
  Check,
  AlertCircle,
} from "lucide-react";
import { ToyyibPayForm } from "@/components/payment/ToyyibPayForm";
import { useToast } from "@/hooks/use-toast";

const plans = [
  {
    id: "trial",
    name: "Trial 7 Days",
    price: 0,
    period: "7 days",
    description: "Try all features risk-free",
    features: [
      "500 messages",
      "200 AI calls",
      "5 broadcasts",
      "500 contacts",
      "AI features enabled",
      "API access",
    ],
    popular: false,
    trial: true,
  },
  {
    id: "starter",
    name: "Lite",
    price: 65,
    period: "month",
    description: "Perfect for small businesses",
    features: [
      "1,000 messages/month",
      "500 AI calls",
      "10 broadcasts",
      "1,000 contacts",
      "Email support",
    ],
    popular: false,
  },
  {
    id: "professional",
    name: "Premium",
    price: 85,
    period: "month",
    description: "Ideal for growing companies",
    features: [
      "10,000 messages/month",
      "5,000 AI calls",
      "100 broadcasts",
      "10,000 contacts",
      "API access",
      "Priority support",
    ],
    popular: true,
  },
  {
    id: "enterprise",
    name: "Advance",
    price: 150,
    period: "month",
    description: "For large organizations",
    features: [
      "Unlimited messages",
      "Unlimited AI calls",
      "Unlimited broadcasts",
      "Unlimited contacts",
      "Custom integrations",
      "Dedicated support",
    ],
    popular: false,
  },
];

const mockCurrentPlan = {
  id: "starter",
  name: "Lite",
  status: "active",
  currentPeriodEnd: "2024-02-15",
  usage: {
    messages: { used: 456, limit: 1000 },
    aiCalls: { used: 234, limit: 500 },
    broadcasts: { used: 3, limit: 10 },
    contacts: { used: 267, limit: 1000 },
  },
};

const mockBillingHistory = [
  {
    id: "inv_001",
    date: "2024-01-15",
    amount: 65,
    status: "paid",
    plan: "Lite",
  },
  {
    id: "inv_002",
    date: "2023-12-15",
    amount: 65,
    status: "paid",
    plan: "Lite",
  },
  {
    id: "inv_003",
    date: "2023-11-15",
    amount: 65,
    status: "paid",
    plan: "Lite",
  },
];

export default function Billing() {
  const [selectedPlan, setSelectedPlan] = useState<string | null>(null);
  const [isUpgradeDialogOpen, setIsUpgradeDialogOpen] = useState(false);
  const [paymentStatus, setPaymentStatus] = useState<'idle' | 'processing' | 'success' | 'error'>('idle');
  const { toast } = useToast();

  // Check for payment success/error from URL params
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const payment = urlParams.get('payment');

    if (payment === 'success') {
      toast({
        title: "Payment Successful!",
        description: "Your subscription has been updated successfully.",
      });
      // Clear URL params
      window.history.replaceState({}, document.title, window.location.pathname);
    } else if (payment === 'error') {
      toast({
        title: "Payment Failed",
        description: "There was an issue processing your payment. Please try again.",
        variant: "destructive",
      });
      // Clear URL params
      window.history.replaceState({}, document.title, window.location.pathname);
    }
  }, [toast]);

  const getUsagePercentage = (used: number, limit: number) => {
    if (limit === -1) return 0; // Unlimited
    return Math.round((used / limit) * 100);
  };

  const getUsageColor = (percentage: number) => {
    if (percentage >= 90) return "text-red-500";
    if (percentage >= 70) return "text-yellow-500";
    return "text-green-500";
  };

  const handleUpgrade = (planId: string) => {
    setSelectedPlan(planId);
    setIsUpgradeDialogOpen(true);
  };

  const handlePaymentInitiated = () => {
    setPaymentStatus('processing');
    toast({
      title: "Payment Processing",
      description: "Redirecting to payment gateway...",
    });
  };

  const handlePaymentSuccess = (data: any) => {
    setPaymentStatus('success');
    setIsUpgradeDialogOpen(false);
    toast({
      title: "Payment Successful!",
      description: "Your subscription has been updated successfully.",
    });
    // Optionally refresh subscription data here
  };

  const handlePaymentError = (error: string) => {
    setPaymentStatus('error');
    toast({
      title: "Payment Failed",
      description: error,
      variant: "destructive",
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">
            Billing & Subscription
          </h2>
          <p className="text-muted-foreground">
            Manage your subscription and view billing history
          </p>
        </div>
      </div>

      {/* Current Plan */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Crown className="h-5 w-5 text-yellow-500" />
            Current Plan
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <h3 className="text-2xl font-bold">{mockCurrentPlan.name}</h3>
                <Badge
                  variant={
                    mockCurrentPlan.status === "active"
                      ? "default"
                      : "secondary"
                  }
                >
                  {mockCurrentPlan.status}
                </Badge>
              </div>
              <p className="text-muted-foreground">
                Next billing date: {mockCurrentPlan.currentPeriodEnd}
              </p>
            </div>
            <div className="flex gap-2">
              <Button
                variant="outline"
                onClick={() => handleUpgrade("premium")}
              >
                Upgrade Plan
              </Button>
              <Button variant="outline">
                <CreditCard className="h-4 w-4 mr-2" />
                Update Payment
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Usage Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <MessageSquare className="h-5 w-5 text-blue-500" />
                <span className="font-medium">Messages</span>
              </div>
              <span
                className={`text-sm font-medium ${getUsageColor(
                  getUsagePercentage(
                    mockCurrentPlan.usage.messages.used,
                    mockCurrentPlan.usage.messages.limit,
                  ),
                )}`}
              >
                {getUsagePercentage(
                  mockCurrentPlan.usage.messages.used,
                  mockCurrentPlan.usage.messages.limit,
                )}
                %
              </span>
            </div>
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>{mockCurrentPlan.usage.messages.used}</span>
                <span className="text-muted-foreground">
                  / {mockCurrentPlan.usage.messages.limit.toLocaleString()}
                </span>
              </div>
              <Progress
                value={getUsagePercentage(
                  mockCurrentPlan.usage.messages.used,
                  mockCurrentPlan.usage.messages.limit,
                )}
                className="h-2"
              />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5 text-green-500" />
                <span className="font-medium">AI Calls</span>
              </div>
              <span
                className={`text-sm font-medium ${getUsageColor(
                  getUsagePercentage(
                    mockCurrentPlan.usage.aiCalls.used,
                    mockCurrentPlan.usage.aiCalls.limit,
                  ),
                )}`}
              >
                {getUsagePercentage(
                  mockCurrentPlan.usage.aiCalls.used,
                  mockCurrentPlan.usage.aiCalls.limit,
                )}
                %
              </span>
            </div>
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>{mockCurrentPlan.usage.aiCalls.used}</span>
                <span className="text-muted-foreground">
                  / {mockCurrentPlan.usage.aiCalls.limit.toLocaleString()}
                </span>
              </div>
              <Progress
                value={getUsagePercentage(
                  mockCurrentPlan.usage.aiCalls.used,
                  mockCurrentPlan.usage.aiCalls.limit,
                )}
                className="h-2"
              />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Send className="h-5 w-5 text-purple-500" />
                <span className="font-medium">Broadcasts</span>
              </div>
              <span
                className={`text-sm font-medium ${getUsageColor(
                  getUsagePercentage(
                    mockCurrentPlan.usage.broadcasts.used,
                    mockCurrentPlan.usage.broadcasts.limit,
                  ),
                )}`}
              >
                {getUsagePercentage(
                  mockCurrentPlan.usage.broadcasts.used,
                  mockCurrentPlan.usage.broadcasts.limit,
                )}
                %
              </span>
            </div>
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>{mockCurrentPlan.usage.broadcasts.used}</span>
                <span className="text-muted-foreground">
                  / {mockCurrentPlan.usage.broadcasts.limit}
                </span>
              </div>
              <Progress
                value={getUsagePercentage(
                  mockCurrentPlan.usage.broadcasts.used,
                  mockCurrentPlan.usage.broadcasts.limit,
                )}
                className="h-2"
              />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Users className="h-5 w-5 text-orange-500" />
                <span className="font-medium">Contacts</span>
              </div>
              <span
                className={`text-sm font-medium ${getUsageColor(
                  getUsagePercentage(
                    mockCurrentPlan.usage.contacts.used,
                    mockCurrentPlan.usage.contacts.limit,
                  ),
                )}`}
              >
                {getUsagePercentage(
                  mockCurrentPlan.usage.contacts.used,
                  mockCurrentPlan.usage.contacts.limit,
                )}
                %
              </span>
            </div>
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>{mockCurrentPlan.usage.contacts.used}</span>
                <span className="text-muted-foreground">
                  / {mockCurrentPlan.usage.contacts.limit.toLocaleString()}
                </span>
              </div>
              <Progress
                value={getUsagePercentage(
                  mockCurrentPlan.usage.contacts.used,
                  mockCurrentPlan.usage.contacts.limit,
                )}
                className="h-2"
              />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Available Plans */}
      <Card>
        <CardHeader>
          <CardTitle>Available Plans</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {plans.map((plan) => (
              <Card
                key={plan.id}
                className={`relative ${
                  plan.popular
                    ? "border-primary shadow-lg"
                    : plan.trial
                      ? "border-green-500 shadow-md bg-green-50/50"
                      : "border-border"
                }`}
              >
                {plan.popular && (
                  <Badge className="absolute -top-3 left-1/2 transform -translate-x-1/2">
                    Most Popular
                  </Badge>
                )}
                {plan.trial && (
                  <Badge className="absolute -top-3 left-1/2 transform -translate-x-1/2 bg-green-600">
                    Free Trial
                  </Badge>
                )}
                <CardHeader className="text-center">
                  <CardTitle className="text-xl">{plan.name}</CardTitle>
                  <div className="space-y-2">
                    <div className="text-3xl font-bold">
                      {plan.trial ? "FREE" : `RM${plan.price}`}
                      <span className="text-lg text-muted-foreground">
                        /{plan.period}
                      </span>
                    </div>
                    <p className="text-muted-foreground text-sm">
                      {plan.description}
                    </p>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <ul className="space-y-2">
                    {plan.features.map((feature, index) => (
                      <li key={index} className="flex items-center gap-2">
                        <Check className="w-4 h-4 text-primary" />
                        <span className="text-sm">{feature}</span>
                      </li>
                    ))}
                  </ul>
                  <Button
                    className="w-full"
                    variant={
                      plan.id === mockCurrentPlan.id ? "outline" : "default"
                    }
                    disabled={plan.id === mockCurrentPlan.id}
                    onClick={() => handleUpgrade(plan.id)}
                  >
                    {plan.id === mockCurrentPlan.id
                      ? "Current Plan"
                      : plan.trial
                        ? "Start Free Trial"
                        : "Upgrade to " + plan.name}
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Billing History */}
      <Card>
        <CardHeader>
          <CardTitle>Billing History</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Date</TableHead>
                <TableHead>Plan</TableHead>
                <TableHead>Amount</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {mockBillingHistory.map((invoice) => (
                <TableRow key={invoice.id}>
                  <TableCell>{invoice.date}</TableCell>
                  <TableCell>{invoice.plan}</TableCell>
                  <TableCell>RM{invoice.amount}</TableCell>
                  <TableCell>
                    <Badge
                      variant={
                        invoice.status === "paid" ? "default" : "destructive"
                      }
                    >
                      {invoice.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <Button variant="ghost" size="sm">
                      <Download className="h-4 w-4 mr-2" />
                      Download
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Upgrade Dialog with ToyyibPay Integration */}
      <Dialog open={isUpgradeDialogOpen} onOpenChange={setIsUpgradeDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <CreditCard className="w-5 h-5" />
              {selectedPlan && plans.find((p) => p.id === selectedPlan)?.price === 0
                ? 'Activate Plan'
                : 'Upgrade Subscription'
              }
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-6">
            {selectedPlan && (
              <>
                <div className="p-4 border rounded-lg bg-muted/50">
                  <h3 className="font-semibold mb-2">
                    {plans.find((p) => p.id === selectedPlan)?.price === 0
                      ? `Activating ${plans.find((p) => p.id === selectedPlan)?.name} Plan`
                      : `Upgrading to ${plans.find((p) => p.id === selectedPlan)?.name} Plan`
                    }
                  </h3>
                  {plans.find((p) => p.id === selectedPlan)?.price === 0 ? (
                    <p className="text-sm text-muted-foreground mb-4">
                      {plans.find((p) => p.id === selectedPlan)?.trial
                        ? 'Start your free trial and explore all features risk-free.'
                        : 'Activate your free plan and start using the basic features.'
                      }
                    </p>
                  ) : (
                    <>
                      <p className="text-sm text-muted-foreground mb-4">
                        Secure payment powered by ToyyibPay. You will be charged based on your selected billing cycle.
                      </p>
                      <div className="flex items-center gap-2 text-sm">
                        <AlertCircle className="h-4 w-4 text-blue-500" />
                        <span>
                          Your new plan will be effective immediately after payment confirmation.
                        </span>
                      </div>
                    </>
                  )}
                </div>

                <ToyyibPayForm
                  plan={{
                    id: selectedPlan,
                    name: plans.find((p) => p.id === selectedPlan)?.name || '',
                    price: plans.find((p) => p.id === selectedPlan)?.price || 0,
                    currency: 'MYR',
                    interval: plans.find((p) => p.id === selectedPlan)?.period || 'month',
                    features: {
                      maxMessages: selectedPlan === 'starter' ? 1000 :
                                  selectedPlan === 'professional' ? 10000 :
                                  selectedPlan === 'enterprise' ? -1 :
                                  selectedPlan === 'trial' ? 500 : 100,
                      aiCalls: selectedPlan === 'starter' ? 500 :
                              selectedPlan === 'professional' ? 5000 :
                              selectedPlan === 'enterprise' ? -1 :
                              selectedPlan === 'trial' ? 200 : 50,
                      broadcasts: selectedPlan === 'starter' ? 10 :
                                 selectedPlan === 'professional' ? 100 :
                                 selectedPlan === 'enterprise' ? -1 :
                                 selectedPlan === 'trial' ? 5 : 2,
                      contacts: selectedPlan === 'starter' ? 1000 :
                               selectedPlan === 'professional' ? 10000 :
                               selectedPlan === 'enterprise' ? -1 :
                               selectedPlan === 'trial' ? 500 : 100,
                      aiEnabled: selectedPlan !== 'free',
                      apiAccess: selectedPlan === 'professional' || selectedPlan === 'enterprise' || selectedPlan === 'trial',
                      priority: selectedPlan === 'starter' ? 2 :
                               selectedPlan === 'professional' ? 3 :
                               selectedPlan === 'enterprise' ? 4 :
                               selectedPlan === 'trial' ? 1.5 : 1,
                    },
                  }}
                  onPaymentInitiated={handlePaymentInitiated}
                  onPaymentSuccess={handlePaymentSuccess}
                  onPaymentError={handlePaymentError}
                />
              </>
            )}

            <div className="flex gap-2 justify-end pt-4 border-t">
              <Button
                variant="outline"
                onClick={() => {
                  setIsUpgradeDialogOpen(false);
                  setPaymentStatus('idle');
                }}
                disabled={paymentStatus === 'processing'}
              >
                Cancel
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

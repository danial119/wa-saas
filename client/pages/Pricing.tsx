import React, { useState } from "react";
import { Link } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Check,
  Star,
  MessageSquare,
  Bot,
  Smartphone,
  Zap,
  Shield,
  Crown,
  ArrowRight,
} from "lucide-react";

const pricingPlans = [
  {
    id: "trial",
    name: "Free Trial",
    price: 0,
    period: "7 days",
    description: "No credit card required",
    features: [
      "Auto-reply messages",
      "1 WhatsApp number",
      "100 messages",
      "Basic support",
      "Dashboard access",
    ],
    buttonText: "Start Free Trial",
    buttonStyle: "outline",
    badge: null,
    icon: <Star className="h-6 w-6" />,
    color: "gray",
  },
  {
    id: "basic",
    name: "Basic Plan",
    price: 65,
    period: "month",
    description: "Perfect for small businesses",
    features: [
      "Auto-reply messages",
      "1 WhatsApp number",
      "1,000 messages/month",
      "Email support",
      "Basic analytics",
      "Template manager",
    ],
    buttonText: "Subscribe Now",
    buttonStyle: "default",
    badge: null,
    icon: <MessageSquare className="h-6 w-6" />,
    color: "blue",
  },
  {
    id: "professional",
    name: "Premium Plan",
    price: 85,
    period: "month",
    description: "Most popular for growing businesses",
    features: [
      "All Basic features",
      "3 WhatsApp numbers",
      "AI chatbot powered by GPT-4",
      "5,000 messages/month",
      "Broadcast campaigns",
      "Advanced analytics",
      "Priority support",
      "API webhooks",
    ],
    buttonText: "Subscribe Now",
    buttonStyle: "primary",
    badge: "Most Popular",
    icon: <Bot className="h-6 w-6" />,
    color: "green",
  },
  {
    id: "enterprise",
    name: "Advance Plan",
    price: 150,
    period: "month",
    description: "For large businesses and agencies",
    features: [
      "All Premium features",
      "Unlimited WhatsApp numbers",
      "Advanced AI features",
      "Unlimited messages",
      "Full API access",
      "Custom integrations",
      "24/7 priority support",
      "White-label options",
      "Dedicated account manager",
    ],
    buttonText: "Contact Sales",
    buttonStyle: "default",
    badge: "Advance",
    icon: <Crown className="h-6 w-6" />,
    color: "purple",
  },
];

const getColorClasses = (color: string, isPrimary = false) => {
  const colorMap = {
    gray: {
      card: "border-gray-200 hover:border-gray-300",
      icon: "text-gray-600 bg-gray-100",
      badge: "bg-gray-100 text-gray-800",
      button: isPrimary
        ? "bg-gray-600 hover:bg-gray-700 text-white"
        : "border-gray-300 text-gray-700 hover:bg-gray-50",
    },
    blue: {
      card: "border-blue-200 hover:border-blue-300",
      icon: "text-blue-600 bg-blue-100",
      badge: "bg-blue-100 text-blue-800",
      button: isPrimary
        ? "bg-blue-600 hover:bg-blue-700 text-white"
        : "border-blue-300 text-blue-700 hover:bg-blue-50",
    },
    green: {
      card: "border-green-200 hover:border-green-300 ring-2 ring-green-100",
      icon: "text-green-600 bg-green-100",
      badge: "bg-green-100 text-green-800",
      button: isPrimary
        ? "bg-green-600 hover:bg-green-700 text-white"
        : "border-green-300 text-green-700 hover:bg-green-50",
    },
    purple: {
      card: "border-purple-200 hover:border-purple-300",
      icon: "text-purple-600 bg-purple-100",
      badge: "bg-purple-100 text-purple-800",
      button: isPrimary
        ? "bg-purple-600 hover:bg-purple-700 text-white"
        : "border-purple-300 text-purple-700 hover:bg-purple-50",
    },
  };
  return colorMap[color as keyof typeof colorMap] || colorMap.gray;
};

export default function Pricing() {
  const [billingCycle, setBillingCycle] = useState<"monthly" | "yearly">(
    "monthly",
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-white py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        {/* Header Section */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            Choose Your Perfect Plan
          </h1>
          <p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto">
            Scale your WhatsApp business automation with our flexible pricing
            plans. Start with our free trial and upgrade as you grow.
          </p>

          {/* Billing Toggle */}
          <div className="flex items-center justify-center space-x-4 mb-8">
            <span
              className={`text-sm font-medium ${billingCycle === "monthly" ? "text-gray-900" : "text-gray-500"}`}
            >
              Monthly
            </span>
            <button
              onClick={() =>
                setBillingCycle(
                  billingCycle === "monthly" ? "yearly" : "monthly",
                )
              }
              className="relative inline-flex h-6 w-11 items-center rounded-full bg-gray-200 transition-colors focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2"
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                  billingCycle === "yearly" ? "translate-x-6" : "translate-x-1"
                }`}
              />
            </button>
            <span
              className={`text-sm font-medium ${billingCycle === "yearly" ? "text-gray-900" : "text-gray-500"}`}
            >
              Yearly
            </span>
            {billingCycle === "yearly" && (
              <Badge className="bg-green-100 text-green-800 ml-2">
                Save 20%
              </Badge>
            )}
          </div>
        </div>

        {/* Pricing Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6 mb-16">
          {pricingPlans.map((plan) => {
            const colors = getColorClasses(
              plan.color,
              plan.buttonStyle === "primary",
            );
            const price =
              billingCycle === "yearly" && plan.price > 0
                ? Math.round(plan.price * 0.8)
                : plan.price;

            return (
              <Card
                key={plan.id}
                className={`relative transition-all duration-300 hover:shadow-xl transform hover:-translate-y-1 ${colors.card} ${
                  plan.badge === "Most Popular" ? "scale-105" : ""
                }`}
              >
                {plan.badge && (
                  <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
                    <Badge className={colors.badge}>{plan.badge}</Badge>
                  </div>
                )}

                <CardHeader className="text-center pb-4">
                  <div
                    className={`w-12 h-12 ${colors.icon} rounded-lg flex items-center justify-center mx-auto mb-4`}
                  >
                    {plan.icon}
                  </div>
                  <CardTitle className="text-xl font-semibold text-gray-900">
                    {plan.name}
                  </CardTitle>
                  <div className="mt-4">
                    <span className="text-4xl font-bold text-gray-900">
                      RM{price}
                    </span>
                    <span className="text-gray-600">/{plan.period}</span>
                  </div>
                  <p className="text-sm text-gray-600 mt-2">
                    {plan.description}
                  </p>
                </CardHeader>

                <CardContent className="pt-0">
                  <ul className="space-y-3 mb-6">
                    {plan.features.map((feature, index) => (
                      <li key={index} className="flex items-center">
                        <Check className="h-4 w-4 text-green-500 mr-3 flex-shrink-0" />
                        <span className="text-sm text-gray-700">{feature}</span>
                      </li>
                    ))}
                  </ul>

                  <Button
                    className={`w-full ${
                      plan.buttonStyle === "primary"
                        ? colors.button
                        : plan.buttonStyle === "outline"
                          ? `border ${colors.button}`
                          : colors.button
                    }`}
                    variant={
                      plan.buttonStyle === "outline" ? "outline" : "default"
                    }
                  >
                    {plan.buttonText}
                    <ArrowRight className="h-4 w-4 ml-2" />
                  </Button>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* FAQ Section */}
        <div className="max-w-3xl mx-auto">
          <h2 className="text-2xl font-bold text-gray-900 text-center mb-8">
            Frequently Asked Questions
          </h2>
          <div className="space-y-4">
            {[
              {
                q: "Can I switch plans anytime?",
                a: "Yes, you can upgrade or downgrade your plan at any time. Changes will be reflected in your next billing cycle.",
              },
              {
                q: "What happens after my free trial?",
                a: "After your 7-day trial, you can choose to upgrade to any paid plan or your account will be paused until you subscribe.",
              },
              {
                q: "Do you offer refunds?",
                a: "We offer a 30-day money-back guarantee for all paid plans. Contact our support team for assistance.",
              },
              {
                q: "Can I add more WhatsApp numbers?",
                a: "Yes, you can add additional WhatsApp numbers based on your plan limits or upgrade to a higher tier.",
              },
            ].map((faq, index) => (
              <Card key={index} className="border border-gray-200">
                <CardContent className="p-6">
                  <h3 className="font-semibold text-gray-900 mb-2">{faq.q}</h3>
                  <p className="text-gray-600">{faq.a}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* CTA Section */}
        <div className="text-center mt-16 py-12 bg-gradient-to-r from-green-600 to-blue-600 rounded-2xl text-white">
          <h2 className="text-3xl font-bold mb-4">
            Ready to automate your WhatsApp business?
          </h2>
          <p className="text-xl opacity-90 mb-8 max-w-2xl mx-auto">
            Join thousands of businesses already using WasapObot to scale their
            customer communication.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button
              size="lg"
              className="bg-white text-green-600 hover:bg-gray-100"
            >
              Start Free Trial
            </Button>
            <Button
              size="lg"
              variant="outline"
              className="border-white text-white hover:bg-white hover:text-green-600"
            >
              Schedule Demo
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

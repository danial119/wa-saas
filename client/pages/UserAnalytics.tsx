import React, { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import {
  MessageSquare,
  Bot,
  Send,
  Smartphone,
  Calendar,
  TrendingUp,
  TrendingDown,
  Activity,
  Users,
  Clock,
  Zap,
} from "lucide-react";

interface AnalyticsData {
  whatsappMessages: {
    sent: number;
    limit: number;
    percentage: number;
  };
  aiConversations: {
    count: number;
    growth: number;
    isPositive: boolean;
  };
  broadcastCampaigns: {
    sent: number;
    total: number;
  };
  whatsappNumbers: {
    connected: number;
    limit: number;
  };
  trialDays: {
    remaining: number;
    total: number;
    isTrialUser: boolean;
  };
  currentPlan: {
    name: string;
    type: "trial" | "basic" | "premium" | "advance";
  };
}

const mockAnalyticsData: AnalyticsData = {
  whatsappMessages: {
    sent: 750,
    limit: 1000,
    percentage: 75,
  },
  aiConversations: {
    count: 245,
    growth: 12.5,
    isPositive: true,
  },
  broadcastCampaigns: {
    sent: 8,
    total: 12,
  },
  whatsappNumbers: {
    connected: 2,
    limit: 3,
  },
  trialDays: {
    remaining: 2,
    total: 4,
    isTrialUser: true,
  },
  currentPlan: {
    name: "Free Trial",
    type: "trial",
  },
};

const getPlanColor = (planType: string) => {
  const colorMap = {
    trial: "bg-blue-100 text-blue-800",
    basic: "bg-green-100 text-green-800",
    premium: "bg-purple-100 text-purple-800",
    advance: "bg-yellow-100 text-yellow-800",
  };
  return colorMap[planType as keyof typeof colorMap] || colorMap.trial;
};

const getProgressColor = (percentage: number) => {
  if (percentage >= 90) return "bg-red-500";
  if (percentage >= 75) return "bg-yellow-500";
  if (percentage >= 50) return "bg-blue-500";
  return "bg-green-500";
};

export default function UserAnalytics() {
  const [data, setData] = useState<AnalyticsData>(mockAnalyticsData);
  const [isDarkMode, setIsDarkMode] = useState(false);

  useEffect(() => {
    // Simulate real-time data updates
    const interval = setInterval(() => {
      setData((prev) => ({
        ...prev,
        aiConversations: {
          ...prev.aiConversations,
          count: prev.aiConversations.count + Math.floor(Math.random() * 3),
        },
      }));
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  const themeClasses = isDarkMode
    ? "bg-gray-900 text-white"
    : "bg-gradient-to-br from-gray-50 to-white text-gray-900";

  const cardClasses = isDarkMode
    ? "bg-gray-800 border-gray-700 text-white"
    : "bg-white border-gray-200 text-gray-900";

  return (
    <div className={`min-h-screen py-8 px-4 sm:px-6 lg:px-8 ${themeClasses}`}>
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold mb-2">Analytics Dashboard</h1>
            <p
              className={`text-lg ${isDarkMode ? "text-gray-400" : "text-gray-600"}`}
            >
              Monitor your WhatsApp automation performance
            </p>
          </div>
          <div className="flex items-center space-x-4 mt-4 sm:mt-0">
            <Badge className={getPlanColor(data.currentPlan.type)}>
              {data.currentPlan.name}
            </Badge>
            <button
              onClick={() => setIsDarkMode(!isDarkMode)}
              className={`p-2 rounded-lg transition-colors ${
                isDarkMode
                  ? "bg-gray-700 hover:bg-gray-600"
                  : "bg-gray-100 hover:bg-gray-200"
              }`}
            >
              {isDarkMode ? "🌞" : "����"}
            </button>
          </div>
        </div>

        {/* Main Analytics Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
          {/* WhatsApp Messages Card */}
          <Card className={`${cardClasses} hover:shadow-lg transition-shadow`}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                WhatsApp Messages
              </CardTitle>
              <MessageSquare className="h-4 w-4 text-blue-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold mb-2">
                {data.whatsappMessages.sent.toLocaleString()}
              </div>
              <p
                className={`text-xs ${isDarkMode ? "text-gray-400" : "text-gray-600"} mb-3`}
              >
                of {data.whatsappMessages.limit.toLocaleString()} messages used
              </p>
              <div className="w-full bg-gray-200 rounded-full h-2 mb-2">
                <div
                  className={`h-2 rounded-full transition-all duration-300 ${getProgressColor(data.whatsappMessages.percentage)}`}
                  style={{ width: `${data.whatsappMessages.percentage}%` }}
                ></div>
              </div>
              <p
                className={`text-xs ${isDarkMode ? "text-gray-400" : "text-gray-600"}`}
              >
                {data.whatsappMessages.percentage}% of limit used
              </p>
            </CardContent>
          </Card>

          {/* AI Conversations Card */}
          <Card className={`${cardClasses} hover:shadow-lg transition-shadow`}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                AI Conversations
              </CardTitle>
              <Bot className="h-4 w-4 text-purple-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold mb-2">
                {data.aiConversations.count.toLocaleString()}
              </div>
              <div className="flex items-center">
                {data.aiConversations.isPositive ? (
                  <TrendingUp className="h-4 w-4 text-green-600 mr-1" />
                ) : (
                  <TrendingDown className="h-4 w-4 text-red-600 mr-1" />
                )}
                <p
                  className={`text-xs ${
                    data.aiConversations.isPositive
                      ? "text-green-600"
                      : "text-red-600"
                  }`}
                >
                  {data.aiConversations.isPositive ? "+" : ""}
                  {data.aiConversations.growth}% from last month
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Broadcast Campaigns Card */}
          <Card className={`${cardClasses} hover:shadow-lg transition-shadow`}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                Broadcast Campaigns
              </CardTitle>
              <Send className="h-4 w-4 text-green-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold mb-2">
                {data.broadcastCampaigns.sent}
              </div>
              <p
                className={`text-xs ${isDarkMode ? "text-gray-400" : "text-gray-600"} mb-3`}
              >
                campaigns sent this month
              </p>
              <div className="flex items-center">
                <Activity className="h-4 w-4 text-blue-600 mr-1" />
                <p
                  className={`text-xs ${isDarkMode ? "text-gray-400" : "text-gray-600"}`}
                >
                  {data.broadcastCampaigns.total} total campaigns
                </p>
              </div>
            </CardContent>
          </Card>

          {/* WhatsApp Numbers Card */}
          <Card className={`${cardClasses} hover:shadow-lg transition-shadow`}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                WhatsApp Numbers
              </CardTitle>
              <Smartphone className="h-4 w-4 text-orange-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold mb-2">
                {data.whatsappNumbers.connected}
              </div>
              <p
                className={`text-xs ${isDarkMode ? "text-gray-400" : "text-gray-600"} mb-3`}
              >
                of {data.whatsappNumbers.limit} numbers connected
              </p>
              <div className="flex items-center">
                <Users className="h-4 w-4 text-green-600 mr-1" />
                <p
                  className={`text-xs ${isDarkMode ? "text-gray-400" : "text-gray-600"}`}
                >
                  All numbers active
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Trial Days Remaining Card (Conditional) */}
          {data.trialDays.isTrialUser && (
            <Card
              className={`${cardClasses} hover:shadow-lg transition-shadow col-span-1 md:col-span-2`}
            >
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">
                  Trial Days Remaining
                </CardTitle>
                <Calendar className="h-4 w-4 text-red-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold mb-2 text-red-600">
                  {data.trialDays.remaining} days
                </div>
                <p
                  className={`text-xs ${isDarkMode ? "text-gray-400" : "text-gray-600"} mb-3`}
                >
                  of {data.trialDays.total} day trial remaining
                </p>
                <div className="w-full bg-gray-200 rounded-full h-2 mb-3">
                  <div
                    className="bg-red-500 h-2 rounded-full transition-all duration-300"
                    style={{
                      width: `${((data.trialDays.total - data.trialDays.remaining) / data.trialDays.total) * 100}%`,
                    }}
                  ></div>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center">
                    <Clock className="h-4 w-4 text-orange-600 mr-1" />
                    <p
                      className={`text-xs ${isDarkMode ? "text-gray-400" : "text-gray-600"}`}
                    >
                      Upgrade to continue
                    </p>
                  </div>
                  <button className="text-xs bg-blue-600 hover:bg-blue-700 text-white px-3 py-1 rounded-full transition-colors">
                    Upgrade Now
                  </button>
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card
            className={`${cardClasses} hover:shadow-lg transition-shadow cursor-pointer`}
          >
            <CardContent className="p-6 text-center">
              <Zap className="h-8 w-8 text-blue-600 mx-auto mb-3" />
              <h3 className="font-semibold mb-2">Create Campaign</h3>
              <p
                className={`text-sm ${isDarkMode ? "text-gray-400" : "text-gray-600"}`}
              >
                Launch a new broadcast campaign
              </p>
            </CardContent>
          </Card>

          <Card
            className={`${cardClasses} hover:shadow-lg transition-shadow cursor-pointer`}
          >
            <CardContent className="p-6 text-center">
              <Bot className="h-8 w-8 text-purple-600 mx-auto mb-3" />
              <h3 className="font-semibold mb-2">AI Settings</h3>
              <p
                className={`text-sm ${isDarkMode ? "text-gray-400" : "text-gray-600"}`}
              >
                Configure your AI chatbot
              </p>
            </CardContent>
          </Card>

          <Card
            className={`${cardClasses} hover:shadow-lg transition-shadow cursor-pointer`}
          >
            <CardContent className="p-6 text-center">
              <Activity className="h-8 w-8 text-green-600 mx-auto mb-3" />
              <h3 className="font-semibold mb-2">View Reports</h3>
              <p
                className={`text-sm ${isDarkMode ? "text-gray-400" : "text-gray-600"}`}
              >
                Detailed analytics and insights
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

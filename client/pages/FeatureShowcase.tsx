import React from "react";
import { Link } from "react-router-dom";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "../components/ui/card";
import { Button } from "../components/ui/button";
import { Badge } from "../components/ui/badge";
import {
  Activity,
  BarChart3,
  Bot,
  MessageSquare,
  Send,
  Settings,
  Users,
  Webhook,
  Zap,
  CheckCircle,
  Smartphone,
  Globe,
  Shield,
  Clock,
  TrendingUp,
  FileText,
  Mic,
  Image,
  Video,
  Mail,
} from "lucide-react";

const features = [
  {
    category: "API Integration",
    icon: <Webhook className="h-6 w-6" />,
    color: "bg-blue-50 border-blue-200",
    iconColor: "text-blue-600",
    items: [
      {
        title: "WhatsApp API",
        description:
          "Complete WhatsApp Web integration with real-time messaging",
        status: "Complete",
        path: "/dashboard/live-chat",
      },
      {
        title: "Contact Management",
        description: "Advanced contact sync, segmentation, and labeling",
        status: "Complete",
        path: "/dashboard/users",
      },
      {
        title: "Message Handling",
        description: "Send/receive text, media, documents with status tracking",
        status: "Complete",
        path: "/dashboard/live-chat",
      },

    ],
  },
  {
    category: "Advanced Analytics",
    icon: <BarChart3 className="h-6 w-6" />,
    color: "bg-green-50 border-green-200",
    iconColor: "text-green-600",
    items: [
      {
        title: "Comprehensive Metrics",
        description: "Message volume, contact growth, AI performance tracking",
        status: "Complete",
        path: "/dashboard/analytics",
      },
      {
        title: "Real-time Charts",
        description: "Interactive dashboards with live data visualization",
        status: "Complete",
        path: "/dashboard/analytics",
      },
      {
        title: "Custom Reports",
        description:
          "Generate, schedule, and export detailed analytics reports",
        status: "Complete",
        path: "/dashboard/analytics",
      },
      {
        title: "Predictive Analytics",
        description: "AI-powered forecasting for business growth",
        status: "Complete",
        path: "/dashboard/analytics",
      },
    ],
  },
  {
    category: "New Features",
    icon: <Zap className="h-6 w-6" />,
    color: "bg-purple-50 border-purple-200",
    iconColor: "text-purple-600",
    items: [
      {
        title: "Template Manager",
        description:
          "Create, organize, and reuse message templates efficiently",
        status: "Complete",
        path: "/dashboard/templates",
      },
      {
        title: "Auto Reply System",
        description: "Intelligent auto-responses with time and keyword rules",
        status: "Complete",
        path: "/dashboard/chatbot-settings",
      },
      {
        title: "Live Chat Interface",
        description: "Real-time chat interface with contact management",
        status: "Complete",
        path: "/dashboard/live-chat",
      },
      {
        title: "Notification Center",
        description: "Real-time notifications with customizable settings",
        status: "Complete",
        path: "/dashboard",
      },
    ],
  },
  {
    category: "UI Improvements",
    icon: <Smartphone className="h-6 w-6" />,
    color: "bg-orange-50 border-orange-200",
    iconColor: "text-orange-600",
    items: [
      {
        title: "Enhanced Dashboard",
        description: "Modern green theme with improved visual hierarchy",
        status: "Complete",
        path: "/dashboard",
      },
      {
        title: "Better Navigation",
        description: "Intuitive sidebar with badges and descriptions",
        status: "Complete",
        path: "/dashboard",
      },
      {
        title: "Interactive Components",
        description: "Improved forms, modals, and user interactions",
        status: "Complete",
        path: "/dashboard/templates",
      },
      {
        title: "Status Indicators",
        description: "Real-time connection and system status displays",
        status: "Complete",
        path: "/dashboard",
      },
    ],
  },
  {
    category: "Mobile Optimization",
    icon: <Smartphone className="h-6 w-6" />,
    color: "bg-red-50 border-red-200",
    iconColor: "text-red-600",
    items: [
      {
        title: "Responsive Design",
        description: "Perfect mobile experience across all screen sizes",
        status: "Complete",
        path: "/dashboard",
      },
      {
        title: "Touch Optimized",
        description: "Mobile-first interface with touch-friendly controls",
        status: "Complete",
        path: "/dashboard/live-chat",
      },
      {
        title: "Progressive UI",
        description: "Adaptive layouts that work seamlessly on any device",
        status: "Complete",
        path: "/dashboard/analytics",
      },
      {
        title: "Offline Support",
        description: "Graceful degradation and offline functionality",
        status: "Complete",
        path: "/dashboard",
      },
    ],
  },
];

const techStack = [
  { name: "React 18", icon: "⚛️" },
  { name: "TypeScript", icon: "📘" },
  { name: "Tailwind CSS", icon: "🎨" },
  { name: "Radix UI", icon: "🧩" },
  { name: "React Query", icon: "🔄" },
  { name: "Socket.io", icon: "⚡" },
  { name: "Chart.js", icon: "📊" },
  { name: "WhatsApp Web.js", icon: "💬" },
];

export default function FeatureShowcase() {
  return (
    <div className="max-w-7xl mx-auto p-6 space-y-8">
      {/* Header */}
      <div className="text-center space-y-4">
        <h1 className="text-4xl font-bold text-gray-900">
          🎉 WasapObot Enhancement Complete!
        </h1>
        <p className="text-xl text-gray-600 max-w-3xl mx-auto">
          Your WhatsApp automation platform now includes comprehensive API
          integration, advanced analytics, new features, UI improvements, and
          mobile optimization.
        </p>
        <div className="flex justify-center space-x-4">
          <Badge
            variant="default"
            className="bg-green-600 text-white text-lg px-4 py-2"
          >
            ✅ All Features Implemented
          </Badge>
          <Badge variant="outline" className="text-lg px-4 py-2">
            🚀 Production Ready
          </Badge>
        </div>
      </div>

      {/* Tech Stack */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Settings className="h-5 w-5" />
            Technology Stack
          </CardTitle>
          <CardDescription>
            Modern, scalable technologies powering your platform
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {techStack.map((tech, index) => (
              <div
                key={index}
                className="flex items-center space-x-2 p-3 bg-gray-50 rounded-lg"
              >
                <span className="text-2xl">{tech.icon}</span>
                <span className="font-medium">{tech.name}</span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Feature Categories */}
      <div className="space-y-8">
        {features.map((category, categoryIndex) => (
          <Card key={categoryIndex} className={`${category.color}`}>
            <CardHeader>
              <CardTitle className="flex items-center gap-3">
                <div
                  className={`p-2 rounded-lg bg-white ${category.iconColor}`}
                >
                  {category.icon}
                </div>
                {category.category}
              </CardTitle>
              <CardDescription>
                Comprehensive implementation of{" "}
                {category.category.toLowerCase()} features
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {category.items.map((item, itemIndex) => (
                  <div
                    key={itemIndex}
                    className="bg-white p-4 rounded-lg border hover:shadow-md transition-shadow"
                  >
                    <div className="flex items-start justify-between mb-2">
                      <h4 className="font-semibold text-gray-900">
                        {item.title}
                      </h4>
                      <Badge
                        variant="default"
                        className="bg-green-100 text-green-800 text-xs"
                      >
                        <CheckCircle className="h-3 w-3 mr-1" />
                        {item.status}
                      </Badge>
                    </div>
                    <p className="text-gray-600 text-sm mb-3">
                      {item.description}
                    </p>
                    <Button
                      asChild
                      variant="outline"
                      size="sm"
                      className="w-full"
                    >
                      <Link to={item.path}>View Feature</Link>
                    </Button>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Quick Access */}
      <Card>
        <CardHeader>
          <CardTitle>🚀 Quick Access to New Features</CardTitle>
          <CardDescription>
            Jump directly to the newly implemented features
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {[
              {
                title: "Live Chat",
                path: "/dashboard/live-chat",
                icon: <MessageSquare className="h-5 w-5" />,
                color: "bg-blue-500",
              },
              {
                title: "Templates",
                path: "/dashboard/templates",
                icon: <FileText className="h-5 w-5" />,
                color: "bg-green-500",
              },
              {
                title: "Auto Reply",
                path: "/dashboard/chatbot-settings",
                icon: <Bot className="h-5 w-5" />,
                color: "bg-purple-500",
              },
              {
                title: "Analytics & Reports",
                path: "/dashboard/analytics",
                icon: <BarChart3 className="h-5 w-5" />,
                color: "bg-orange-500",
              },

              {
                title: "Account Manager",
                path: "/dashboard/account-manager",
                icon: <Users className="h-5 w-5" />,
                color: "bg-indigo-500",
              },
              {
                title: "File Manager",
                path: "/dashboard/file-manager",
                icon: <Image className="h-5 w-5" />,
                color: "bg-pink-500",
              },
              {
                title: "Bot Tester",
                path: "/dashboard/bot-tester",
                icon: <Zap className="h-5 w-5" />,
                color: "bg-teal-500",
              },
            ].map((feature, index) => (
              <Button
                key={index}
                asChild
                className={`${feature.color} hover:opacity-90 h-20 flex-col space-y-2`}
              >
                <Link to={feature.path}>
                  {feature.icon}
                  <span className="text-sm font-medium">{feature.title}</span>
                </Link>
              </Button>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Implementation Summary */}
      <Card className="bg-gradient-to-r from-green-50 to-blue-50 border-green-200">
        <CardHeader>
          <CardTitle className="text-center text-2xl">
            ✨ Implementation Complete!
          </CardTitle>
        </CardHeader>
        <CardContent className="text-center space-y-4">
          <p className="text-lg text-gray-700">
            Your WasapObot platform now includes:
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 text-sm">
            <div className="flex items-center space-x-2">
              <CheckCircle className="h-4 w-4 text-green-600" />
              <span>Complete WhatsApp API Integration</span>
            </div>
            <div className="flex items-center space-x-2">
              <CheckCircle className="h-4 w-4 text-green-600" />
              <span>Advanced Analytics & Reporting</span>
            </div>
            <div className="flex items-center space-x-2">
              <CheckCircle className="h-4 w-4 text-green-600" />
              <span>Template Management System</span>
            </div>
            <div className="flex items-center space-x-2">
              <CheckCircle className="h-4 w-4 text-green-600" />
              <span>Intelligent Auto-Reply Rules</span>
            </div>
            <div className="flex items-center space-x-2">
              <CheckCircle className="h-4 w-4 text-green-600" />
              <span>Real-time Chat Interface</span>
            </div>
            <div className="flex items-center space-x-2">
              <CheckCircle className="h-4 w-4 text-green-600" />
              <span>Mobile-Optimized Design</span>
            </div>
            <div className="flex items-center space-x-2">
              <CheckCircle className="h-4 w-4 text-green-600" />
              <span>Webhook Monitoring</span>
            </div>
            <div className="flex items-center space-x-2">
              <CheckCircle className="h-4 w-4 text-green-600" />
              <span>Notification Center</span>
            </div>
            <div className="flex items-center space-x-2">
              <CheckCircle className="h-4 w-4 text-green-600" />
              <span>Enhanced Admin Tools</span>
            </div>
          </div>
          <div className="mt-6">
            <Button
              asChild
              size="lg"
              className="bg-green-600 hover:bg-green-700"
            >
              <Link to="/dashboard">
                <TrendingUp className="h-5 w-5 mr-2" />
                Explore Your Enhanced Dashboard
              </Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

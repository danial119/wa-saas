import "./global.css";

import React from "react";

// Suppress React defaultProps warnings from third-party libraries in development
if (process.env.NODE_ENV === "development") {
  const originalWarn = console.warn;
  console.warn = (...args) => {
    const message = args[0];
    if (
      typeof message === "string" &&
      message.includes("Support for defaultProps will be removed")
    ) {
      return; // Suppress defaultProps warnings
    }
    originalWarn.apply(console, args);
  };
}

// Enhanced ResizeObserver error suppression (common with React Flow and modal components)
const originalError = console.error;
const originalWarn = console.warn;

// Comprehensive error detection for ResizeObserver
const isResizeObserverError = (message: any): boolean => {
  if (typeof message === "string") {
    return (
      message.includes("ResizeObserver loop completed with undelivered notifications") ||
      message.includes("ResizeObserver loop limit exceeded") ||
      message.includes("Loop limit exceeded") ||
      (message.includes("ResizeObserver") && message.includes("loop")) ||
      (message.includes("ResizeObserver") && message.includes("undelivered"))
    );
  }

  // Handle Error objects
  if (message instanceof Error) {
    return (
      message.message.includes("ResizeObserver loop completed with undelivered notifications") ||
      message.message.includes("ResizeObserver loop limit exceeded") ||
      message.message.includes("Loop limit exceeded") ||
      (message.message.includes("ResizeObserver") && message.message.includes("loop")) ||
      (message.message.includes("ResizeObserver") && message.message.includes("undelivered"))
    );
  }

  return false;
};

// Override console methods to suppress ResizeObserver errors
console.error = (...args) => {
  const message = args[0];
  if (isResizeObserverError(message)) {
    return; // Suppress ResizeObserver errors
  }
  originalError.apply(console, args);
};

console.warn = (...args) => {
  const message = args[0];
  if (isResizeObserverError(message)) {
    return; // Suppress ResizeObserver warnings
  }
  originalWarn.apply(console, args);
};

// Enhanced global error handler with capture phase
window.addEventListener('error', (e) => {
  if (isResizeObserverError(e.message) || isResizeObserverError(e.error)) {
    e.preventDefault();
    e.stopImmediatePropagation();
    return false;
  }
}, true);

// Handle unhandled promise rejections
window.addEventListener('unhandledrejection', (e) => {
  if (isResizeObserverError(e.reason)) {
    e.preventDefault();
    return false;
  }
});

// Monkey patch ResizeObserver to prevent loops at the source
(function() {
  const OriginalResizeObserver = window.ResizeObserver;

  if (OriginalResizeObserver) {
    window.ResizeObserver = class extends OriginalResizeObserver {
      constructor(callback: ResizeObserverCallback) {
        const wrappedCallback: ResizeObserverCallback = (entries, observer) => {
          try {
            // Use requestAnimationFrame to prevent blocking and loops
            requestAnimationFrame(() => {
              try {
                callback(entries, observer);
              } catch (error) {
                // Silently catch ResizeObserver callback errors
                if (!isResizeObserverError(error)) {
                  throw error;
                }
              }
            });
          } catch (error) {
            // Silently catch ResizeObserver errors during setup
            if (!isResizeObserverError(error)) {
              throw error;
            }
          }
        };

        super(wrappedCallback);
      }
    };
  }
})();

import { Toaster } from "@/components/ui/toaster";
import { createRoot } from "react-dom/client";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "@/contexts/AuthContext";
import ProtectedRoute from "@/components/auth/ProtectedRoute";
import Landing from "./pages/Landing";
import LandingPage from "./pages/LandingPage";
import Index from "./pages/Index";

import Login from "./pages/Login";
import NewLogin from "./pages/NewLogin";
import SignUp from "./pages/SignUp";
import NotFound from "./pages/NotFound";
import Layout from "@/components/layout/Layout";
import Users from "./pages/Users";
import ChatHistory from "./pages/ChatHistory";
import Settings from "./pages/Settings";
import BotStatus from "./pages/BotStatus";
import Analytics from "./pages/Analytics";
import Blast from "./pages/Blast";
import Billing from "./pages/Billing";
import FileManager from "./pages/FileManager";
import TemplateManager from "./pages/TemplateManager";

import LiveChat from "./pages/LiveChat";
import FeatureShowcase from "./pages/FeatureShowcase";

import WhatsAppAccountManager from "./pages/WhatsAppAccountManager";
import BulkMessaging from "./pages/BulkMessaging";
import ChatbotSettings from "./pages/ChatbotSettings";
import FlowBuilder from "./pages/FlowBuilder";
import DraggableDemo from "./pages/DraggableDemo";
import Pricing from "./pages/Pricing";
import UserAnalytics from "./pages/UserAnalytics";
import BroadcastTemplates from "./pages/BroadcastTemplates";
import OnboardingTutorial from "./pages/OnboardingTutorial";
import ErrorBoundary from "./components/ErrorBoundary";
import ChatbotSetupGuide from "./components/chatbot/ChatbotSetupGuide";
import TemplateDesigner from "./pages/TemplateDesigner";
import EnhancedFlowBuilder from "./pages/EnhancedFlowBuilder";
import AdvancedFlowBuilder from "./pages/AdvancedFlowBuilder";

const queryClient = new QueryClient();

const App = () => {
  return (
    <ErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <AuthProvider>
          <TooltipProvider>
            <BrowserRouter>
              <Toaster />
              <Sonner />
              <Routes>
                {/* Public Routes */}
                <Route path="/" element={<LandingPage />} />
                <Route path="/landing-old" element={<Landing />} />
                <Route path="/login" element={<NewLogin />} />
                <Route path="/login-old" element={<Login />} />
                <Route path="/signup" element={<SignUp />} />

                {/* Protected Routes */}
                <Route
                  path="/dashboard"
                  element={
                    <ProtectedRoute>
                      <ErrorBoundary>
                        <Index />
                      </ErrorBoundary>
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/dashboard/bot-status"
                  element={
                    <ProtectedRoute>
                      <Layout>
                        <BotStatus />
                      </Layout>
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/dashboard/users"
                  element={
                    <ProtectedRoute>
                      <Layout>
                        <Users />
                      </Layout>
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/dashboard/chat-history"
                  element={
                    <ProtectedRoute>
                      <Layout>
                        <ChatHistory />
                      </Layout>
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/dashboard/analytics"
                  element={
                    <ProtectedRoute>
                      <Layout>
                        <Analytics />
                      </Layout>
                    </ProtectedRoute>
                  }
                />
                {/* Redirect old advanced-analytics route */}
                <Route
                  path="/dashboard/advanced-analytics"
                  element={<Navigate to="/dashboard/analytics" replace />}
                />
                {/* Redirect removed webhook-monitor route */}
                <Route
                  path="/dashboard/webhook-monitor"
                  element={<Navigate to="/dashboard/analytics" replace />}
                />
                <Route
                  path="/dashboard/blast"
                  element={
                    <ProtectedRoute>
                      <Layout>
                        <Blast />
                      </Layout>
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/dashboard/billing"
                  element={
                    <ProtectedRoute>
                      <Layout>
                        <Billing />
                      </Layout>
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/dashboard/settings"
                  element={
                    <ProtectedRoute>
                      <Layout>
                        <Settings />
                      </Layout>
                    </ProtectedRoute>
                  }
                />

                <Route
                  path="/dashboard/whatsapp-accounts"
                  element={
                    <ProtectedRoute>
                      <Layout>
                        <WhatsAppAccountManager />
                      </Layout>
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/dashboard/bulk-messaging"
                  element={
                    <ProtectedRoute>
                      <Layout>
                        <BulkMessaging />
                      </Layout>
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/dashboard/template-designer"
                  element={
                    <ProtectedRoute>
                      <Layout>
                        <TemplateDesigner />
                      </Layout>
                    </ProtectedRoute>
                  }
                />
                {/* Redirects for TemplateDesigner */}
                <Route
                  path="/TemplateDesigner"
                  element={<Navigate to="/dashboard/template-designer" replace />}
                />
                <Route
                  path="/template-designer"
                  element={<Navigate to="/dashboard/template-designer" replace />}
                />
                <Route
                  path="/dashboard/TemplateDesigner"
                  element={<Navigate to="/dashboard/template-designer" replace />}
                />
                <Route
                  path="/templatedesigner"
                  element={<Navigate to="/dashboard/template-designer" replace />}
                />
                <Route
                  path="/dashboard/chatbot"
                  element={
                    <ProtectedRoute>
                      <Layout>
                        <ChatbotSettings />
                      </Layout>
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/dashboard/chatbot-settings"
                  element={
                    <ProtectedRoute>
                      <ChatbotSettings />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/dashboard/flow-builder"
                  element={
                    <ProtectedRoute>
                      <FlowBuilder />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/dashboard/enhanced-flow-builder"
                  element={
                    <ProtectedRoute>
                      <EnhancedFlowBuilder />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/dashboard/advanced-flow-builder"
                  element={
                    <ProtectedRoute>
                      <AdvancedFlowBuilder />
                    </ProtectedRoute>
                  }
                />
                {/* Redirects for EnhancedFlowBuilder */}
                <Route
                  path="/EnhancedFlowBuilder"
                  element={<Navigate to="/dashboard/enhanced-flow-builder" replace />}
                />
                <Route
                  path="/dashboard/EnhancedFlowBuilder"
                  element={<Navigate to="/dashboard/enhanced-flow-builder" replace />}
                />
                <Route
                  path="/enhanced-flow-builder"
                  element={<Navigate to="/dashboard/enhanced-flow-builder" replace />}
                />
                <Route
                  path="/enhancedflowbuilder"
                  element={<Navigate to="/dashboard/enhanced-flow-builder" replace />}
                />
                <Route
                  path="/dashboard/draggable-demo"
                  element={
                    <ProtectedRoute>
                      <DraggableDemo />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/dashboard/chatbot-setup-guide"
                  element={
                    <ProtectedRoute>
                      <Layout>
                        <ChatbotSetupGuide />
                      </Layout>
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/dashboard/file-manager"
                  element={
                    <ProtectedRoute>
                      <Layout>
                        <FileManager />
                      </Layout>
                    </ProtectedRoute>
                  }
                />


                <Route
                  path="/dashboard/templates"
                  element={
                    <ProtectedRoute>
                      <Layout>
                        <TemplateManager />
                      </Layout>
                    </ProtectedRoute>
                  }
                />

                <Route
                  path="/dashboard/live-chat"
                  element={
                    <ProtectedRoute>
                      <Layout>
                        <LiveChat />
                      </Layout>
                    </ProtectedRoute>
                  }
                />

                <Route
                  path="/dashboard/feature-showcase"
                  element={
                    <ProtectedRoute>
                      <Layout>
                        <FeatureShowcase />
                      </Layout>
                    </ProtectedRoute>
                  }
                />

                <Route path="/pricing" element={<Pricing />} />
                <Route
                  path="/dashboard/user-analytics"
                  element={
                    <ProtectedRoute>
                      <Layout>
                        <UserAnalytics />
                      </Layout>
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/dashboard/broadcast-templates"
                  element={
                    <ProtectedRoute>
                      <Layout>
                        <BroadcastTemplates />
                      </Layout>
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/dashboard/messages"
                  element={
                    <ProtectedRoute>
                      <Layout>
                        <ChatHistory />
                      </Layout>
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/dashboard/campaigns"
                  element={
                    <ProtectedRoute>
                      <Layout>
                        <BroadcastTemplates />
                      </Layout>
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/dashboard/broadcast"
                  element={
                    <ProtectedRoute>
                      <Layout>
                        <Blast />
                      </Layout>
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/dashboard/contacts"
                  element={
                    <ProtectedRoute>
                      <Layout>
                        <Users />
                      </Layout>
                    </ProtectedRoute>
                  }
                />

                <Route
                  path="/dashboard/reports"
                  element={
                    <ProtectedRoute>
                      <Layout>
                        <Analytics />
                      </Layout>
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/dashboard/help"
                  element={
                    <ProtectedRoute>
                      <Layout>
                        <FeatureShowcase />
                      </Layout>
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/onboarding"
                  element={
                    <ProtectedRoute>
                      <OnboardingTutorial />
                    </ProtectedRoute>
                  }
                />

                {/* Catch-all route */}
                <Route
                  path="*"
                  element={
                    <ProtectedRoute>
                      <Layout>
                        <NotFound />
                      </Layout>
                    </ProtectedRoute>
                  }
                />
              </Routes>
            </BrowserRouter>
          </TooltipProvider>
        </AuthProvider>
      </QueryClientProvider>
    </ErrorBoundary>
  );
};

createRoot(document.getElementById("root")!).render(<App />);

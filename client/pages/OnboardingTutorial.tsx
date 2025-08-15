import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import {
  CheckCircle,
  Circle,
  QrCode,
  Bot,
  Send,
  BarChart3,
  PlayCircle,
  ExternalLink,
  ArrowRight,
  ArrowLeft,
  Smartphone,
  MessageSquare,
  Target,
  TrendingUp,
  Clock,
  Users,
} from "lucide-react";

interface TutorialStep {
  id: number;
  title: string;
  icon: React.ReactNode;
  description: string;
  detailedContent: string;
  videoUrl?: string;
  imageUrl?: string;
  actionButton?: {
    text: string;
    action: () => void;
    variant?: "primary" | "secondary";
  };
  estimatedTime: string;
  difficulty: "easy" | "medium" | "advanced";
  completed: boolean;
}

const tutorialSteps: TutorialStep[] = [
  {
    id: 1,
    title: "Scan WhatsApp QR to connect your number",
    icon: <QrCode className="h-6 w-6" />,
    description: "Connect your WhatsApp Business number to start automation",
    detailedContent: `To get started with WasapObot, you'll need to connect your WhatsApp Business number. This process is secure and takes just a few minutes.

**What you'll need:**
• Your smartphone with WhatsApp installed
• Access to your WhatsApp Business account
• Stable internet connection

**Step-by-step process:**
1. Navigate to the 'WhatsApp Accounts' section in your dashboard
2. Click 'Connect New Account' 
3. A QR code will appear on your screen
4. Open WhatsApp on your phone and go to Settings > Linked Devices
5. Tap 'Link a Device' and scan the QR code
6. Your account will be connected and ready for automation

**Important Notes:**
• Keep your phone connected to the internet for the session to remain active
• You can connect multiple WhatsApp numbers based on your plan
• The connection is secure and encrypted`,
    videoUrl: "https://www.youtube.com/embed/dQw4w9WgXcQ",
    imageUrl: "/api/placeholder/600/300",
    actionButton: {
      text: "Connect WhatsApp Now",
      action: () => console.log("Navigate to WhatsApp connection"),
      variant: "primary",
    },
    estimatedTime: "3-5 minutes",
    difficulty: "easy",
    completed: false,
  },
  {
    id: 2,
    title: "Set chatbot auto-reply rules",
    icon: <Bot className="h-6 w-6" />,
    description:
      "Create intelligent auto-reply rules to handle customer inquiries automatically",
    detailedContent: `Set up smart auto-reply rules to provide instant responses to your customers 24/7. Our AI-powered chatbot can handle common inquiries and escalate complex ones.

**Key Features:**
• Keyword-based triggers
• AI-powered responses using GPT-4
• Time-based rules (business hours)
• Conditional logic flows
• Multi-language support

**Setting Up Rules:**
1. Go to 'Chatbot Settings' in your dashboard
2. Click 'Add New Rule' to create your first automation
3. Define trigger keywords (e.g., "hello", "price", "support")
4. Set up your response message or enable AI mode
5. Configure when the rule should be active
6. Test your rule with the built-in simulator

**Best Practices:**
• Start with common customer questions
• Use friendly, conversational language
• Set up fallback responses for unrecognized queries
• Regularly review and update your rules based on customer interactions
• Use variables to personalize responses ({{name}}, {{time}}, etc.)

**Advanced Options:**
• Connect to external APIs for dynamic responses
• Set up multi-step conversations
• Create different rule sets for different time periods
• Integrate with your CRM or support system`,
    videoUrl: "https://www.youtube.com/embed/dQw4w9WgXcQ",
    imageUrl: "/api/placeholder/600/300",
    actionButton: {
      text: "Create Auto-Reply Rules",
      action: () => console.log("Navigate to chatbot settings"),
      variant: "primary",
    },
    estimatedTime: "10-15 minutes",
    difficulty: "medium",
    completed: false,
  },
  {
    id: 3,
    title: "Create your first broadcast campaign",
    icon: <Send className="h-6 w-6" />,
    description:
      "Launch targeted broadcast campaigns to engage with your customers effectively",
    detailedContent: `Broadcast campaigns help you reach multiple customers simultaneously with personalized messages. Perfect for promotions, announcements, and follow-ups.

**Campaign Types:**
• Promotional offers and discounts
• Product announcements
��� Event notifications
• Customer follow-ups
• Educational content

**Creating Your Campaign:**
1. Navigate to 'Bulk WhatsApp' in your dashboard
2. Click 'Create New Campaign'
3. Upload your contact list (CSV/Excel format)
4. Choose or create a message template
5. Personalize messages with variables
6. Schedule your campaign or send immediately
7. Monitor delivery and engagement in real-time

**Message Personalization:**
Use variables to make your messages more engaging:
• {{name}} - Customer's name
• {{company}} - Company name
• {{date}} - Current date
• {{time}} - Current time
• Custom variables from your contact list

**Best Practices:**
• Segment your audience for targeted messaging
• Test your message with a small group first
• Respect customer preferences and opt-out requests
• Monitor delivery rates and engagement metrics
• Follow WhatsApp Business Policy guidelines

**Compliance & Ethics:**
• Only message customers who have opted in
• Provide clear opt-out instructions
• Respect local regulations (GDPR, etc.)
• Maintain professional communication standards`,
    videoUrl: "https://www.youtube.com/embed/dQw4w9WgXcQ",
    imageUrl: "/api/placeholder/600/300",
    actionButton: {
      text: "Create Broadcast Campaign",
      action: () => console.log("Navigate to bulk messaging"),
      variant: "primary",
    },
    estimatedTime: "8-12 minutes",
    difficulty: "medium",
    completed: false,
  },
  {
    id: 4,
    title: "Track results in Analytics Dashboard",
    icon: <BarChart3 className="h-6 w-6" />,
    description:
      "Monitor your WhatsApp automation performance with detailed analytics and insights",
    detailedContent: `Get comprehensive insights into your WhatsApp automation performance. Track message delivery, engagement rates, and ROI to optimize your strategy.

**Key Metrics to Monitor:**
• Message delivery rates
• Response times and engagement
• Campaign performance analytics
• Customer interaction patterns
• AI chatbot effectiveness
• Revenue attribution

**Dashboard Features:**
• Real-time performance metrics
• Interactive charts and graphs
• Exportable reports (CSV, PDF)
• Custom date range analysis
• Comparative performance tracking
• Automated insights and recommendations

**Understanding Your Data:**
1. **Message Analytics**: Track sent, delivered, read, and replied messages
2. **Campaign Performance**: Monitor open rates, click-through rates, and conversions
3. **Customer Insights**: Understand customer behavior and preferences
4. **AI Performance**: Review chatbot accuracy and customer satisfaction
5. **ROI Tracking**: Measure revenue generated from WhatsApp automation

**Optimization Tips:**
• Identify peak engagement times for better scheduling
• A/B test different message formats and templates
• Analyze which keywords trigger the most responses
• Monitor customer satisfaction scores
• Track conversion funnels from messages to sales

**Regular Reporting:**
• Set up weekly performance reviews
• Create monthly stakeholder reports
• Track progress against your KPIs
• Identify trends and growth opportunities
• Plan strategic improvements based on data

**Advanced Analytics:**
• Customer journey mapping
• Predictive analytics for customer behavior
• Integration with Google Analytics
• Custom event tracking
• API access for external reporting tools`,
    videoUrl: "https://www.youtube.com/embed/dQw4w9WgXcQ",
    imageUrl: "/api/placeholder/600/300",
    actionButton: {
      text: "View Analytics Dashboard",
      action: () => console.log("Navigate to analytics"),
      variant: "primary",
    },
    estimatedTime: "5-8 minutes",
    difficulty: "easy",
    completed: false,
  },
];

const difficultyColors = {
  easy: "bg-green-100 text-green-800",
  medium: "bg-yellow-100 text-yellow-800",
  advanced: "bg-red-100 text-red-800",
};

export default function OnboardingTutorial() {
  const [currentStep, setCurrentStep] = useState(1);
  const [steps, setSteps] = useState(tutorialSteps);
  const [completedSteps, setCompletedSteps] = useState<number[]>([]);

  const totalSteps = steps.length;
  const completedCount = completedSteps.length;
  const progressPercentage = (completedCount / totalSteps) * 100;

  const markStepCompleted = (stepId: number) => {
    if (!completedSteps.includes(stepId)) {
      setCompletedSteps([...completedSteps, stepId]);
      setSteps(
        steps.map((step) =>
          step.id === stepId ? { ...step, completed: true } : step,
        ),
      );
    }
  };

  const nextStep = () => {
    if (currentStep < totalSteps) {
      setCurrentStep(currentStep + 1);
    }
  };

  const prevStep = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const goToStep = (stepNumber: number) => {
    setCurrentStep(stepNumber);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            Welcome to WasapObot! 🚀
          </h1>
          <p className="text-xl text-gray-600 mb-6">
            Let's get you started with WhatsApp automation in just 4 easy steps
          </p>

          {/* Progress Overview */}
          <div className="max-w-md mx-auto">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-gray-700">
                Progress
              </span>
              <span className="text-sm font-medium text-gray-700">
                {completedCount}/{totalSteps} steps completed
              </span>
            </div>
            <Progress value={progressPercentage} className="h-2" />
            {completedCount === totalSteps && (
              <div className="mt-4 p-4 bg-green-50 border border-green-200 rounded-lg">
                <div className="flex items-center">
                  <CheckCircle className="h-5 w-5 text-green-600 mr-2" />
                  <span className="text-green-800 font-medium">
                    Congratulations! You've completed the onboarding tutorial.
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Step Navigation */}
        <div className="flex justify-center mb-8">
          <div className="flex items-center space-x-4">
            {steps.map((step, index) => (
              <button
                key={step.id}
                onClick={() => goToStep(step.id)}
                className={`flex items-center justify-center w-12 h-12 rounded-full border-2 transition-all ${
                  step.completed
                    ? "bg-green-100 border-green-500 text-green-600"
                    : currentStep === step.id
                      ? "bg-blue-100 border-blue-500 text-blue-600"
                      : "bg-gray-100 border-gray-300 text-gray-500"
                }`}
              >
                {step.completed ? (
                  <CheckCircle className="h-6 w-6" />
                ) : (
                  <span className="font-semibold">{step.id}</span>
                )}
              </button>
            ))}
          </div>
        </div>

        {/* Current Step Display */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Step Content */}
          <div className="lg:col-span-2">
            <Card className="shadow-lg">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="p-2 bg-blue-100 rounded-lg">
                      {steps[currentStep - 1]?.icon}
                    </div>
                    <div>
                      <CardTitle className="text-xl">
                        Step {currentStep}: {steps[currentStep - 1]?.title}
                      </CardTitle>
                      <p className="text-gray-600 mt-1">
                        {steps[currentStep - 1]?.description}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Badge
                      className={
                        difficultyColors[steps[currentStep - 1]?.difficulty]
                      }
                    >
                      {steps[currentStep - 1]?.difficulty}
                    </Badge>
                    <div className="flex items-center text-sm text-gray-500">
                      <Clock className="h-4 w-4 mr-1" />
                      {steps[currentStep - 1]?.estimatedTime}
                    </div>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                {/* Video/Image Placeholder */}
                <div className="mb-6">
                  <div className="aspect-video bg-gray-100 rounded-lg flex items-center justify-center border-2 border-dashed border-gray-300">
                    <div className="text-center">
                      <PlayCircle className="h-12 w-12 text-gray-400 mx-auto mb-2" />
                      <p className="text-gray-500">
                        Video Tutorial Coming Soon
                      </p>
                      <p className="text-sm text-gray-400">
                        Step-by-step visual guide
                      </p>
                    </div>
                  </div>
                </div>

                {/* Detailed Content */}
                <div className="prose max-w-none">
                  <div className="whitespace-pre-line text-gray-700 leading-relaxed">
                    {steps[currentStep - 1]?.detailedContent}
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex justify-between items-center mt-8 pt-6 border-t">
                  <Button
                    variant="outline"
                    onClick={prevStep}
                    disabled={currentStep === 1}
                  >
                    <ArrowLeft className="h-4 w-4 mr-2" />
                    Previous
                  </Button>

                  <div className="flex space-x-3">
                    {steps[currentStep - 1]?.actionButton && (
                      <Button
                        onClick={steps[currentStep - 1]?.actionButton?.action}
                        className="bg-green-600 hover:bg-green-700"
                      >
                        {steps[currentStep - 1]?.actionButton?.text}
                        <ExternalLink className="h-4 w-4 ml-2" />
                      </Button>
                    )}

                    <Button
                      onClick={() => markStepCompleted(currentStep)}
                      variant={
                        completedSteps.includes(currentStep)
                          ? "secondary"
                          : "default"
                      }
                      disabled={completedSteps.includes(currentStep)}
                    >
                      {completedSteps.includes(currentStep) ? (
                        <>
                          <CheckCircle className="h-4 w-4 mr-2" />
                          Completed
                        </>
                      ) : (
                        "Mark as Complete"
                      )}
                    </Button>

                    <Button
                      onClick={nextStep}
                      disabled={currentStep === totalSteps}
                    >
                      Next
                      <ArrowRight className="h-4 w-4 ml-2" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* All Steps Overview */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Tutorial Overview</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {steps.map((step) => (
                    <button
                      key={step.id}
                      onClick={() => goToStep(step.id)}
                      className={`w-full p-3 rounded-lg border text-left transition-all ${
                        currentStep === step.id
                          ? "border-blue-500 bg-blue-50"
                          : step.completed
                            ? "border-green-200 bg-green-50"
                            : "border-gray-200 hover:border-gray-300 hover:bg-gray-50"
                      }`}
                    >
                      <div className="flex items-center">
                        <div className="mr-3">
                          {step.completed ? (
                            <CheckCircle className="h-5 w-5 text-green-600" />
                          ) : currentStep === step.id ? (
                            <div className="w-5 h-5 rounded-full bg-blue-600 flex items-center justify-center">
                              <span className="text-white text-xs font-bold">
                                {step.id}
                              </span>
                            </div>
                          ) : (
                            <Circle className="h-5 w-5 text-gray-400" />
                          )}
                        </div>
                        <div className="flex-1">
                          <p className="font-medium text-sm">{step.title}</p>
                          <p className="text-xs text-gray-500 mt-1">
                            {step.estimatedTime}
                          </p>
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Quick Stats */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Your Progress</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center">
                    <TrendingUp className="h-5 w-5 text-green-600 mr-2" />
                    <div>
                      <p className="font-medium">
                        {completedCount} of {totalSteps} completed
                      </p>
                      <p className="text-sm text-gray-500">
                        {Math.round(progressPercentage)}% progress
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center">
                    <Clock className="h-5 w-5 text-blue-600 mr-2" />
                    <div>
                      <p className="font-medium">~30 minutes total</p>
                      <p className="text-sm text-gray-500">
                        Estimated completion time
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center">
                    <Target className="h-5 w-5 text-purple-600 mr-2" />
                    <div>
                      <p className="font-medium">Ready to automate</p>
                      <p className="text-sm text-gray-500">
                        Your WhatsApp business
                      </p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Help & Support */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Need Help?</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <Button variant="outline" className="w-full justify-start">
                    <MessageSquare className="h-4 w-4 mr-2" />
                    Live Chat Support
                  </Button>
                  <Button variant="outline" className="w-full justify-start">
                    <PlayCircle className="h-4 w-4 mr-2" />
                    Video Tutorials
                  </Button>
                  <Button variant="outline" className="w-full justify-start">
                    <Users className="h-4 w-4 mr-2" />
                    Community Forum
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}

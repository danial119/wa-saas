import React, { useState } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import {
  Alert,
  AlertDescription,
} from "@/components/ui/alert";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import {
  Bot,
  MessageSquare,
  Settings,
  Zap,
  CheckCircle,
  Clock,
  ArrowRight,
  Play,
  Smartphone,
  Brain,
  Star,
  Users,
  Globe,
  Lightbulb,
  Target,
  Heart,
  Coffee,
  Info,
  ExternalLink,
  Copy,
} from "lucide-react";
import { toast } from "sonner";
import { Link } from "react-router-dom";

interface SetupStep {
  id: string;
  title: string;
  description: string;
  icon: React.ElementType;
  status: "pending" | "in-progress" | "completed";
  estimatedTime: string;
  route?: string;
}

const setupSteps: SetupStep[] = [
  {
    id: "whatsapp",
    title: "1. Sambung WhatsApp API",
    description: "Sambung akaun WhatsApp anda terlebih dahulu",
    icon: Smartphone,
    status: "pending",
    estimatedTime: "5-10 minit",
    route: "/dashboard/whatsapp-accounts"
  },
  {
    id: "ai-settings",
    title: "2. Setup AI Settings",
    description: "Konfigurasi AI model dan API key",
    icon: Brain,
    status: "pending", 
    estimatedTime: "3-5 minit",
    route: "/dashboard/ai-settings"
  },
  {
    id: "chatbot-rules",
    title: "3. Buat Chatbot Rules",
    description: "Setup rules dan auto-reply patterns",
    icon: MessageSquare,
    status: "pending",
    estimatedTime: "10-15 minit",
    route: "/dashboard/chatbot-settings"
  },
  {
    id: "test",
    title: "4. Test Chatbot",
    description: "Uji fungsi chatbot dengan mesej test",
    icon: Play,
    status: "pending",
    estimatedTime: "2-3 minit"
  }
];

const chatbotFeatures = [
  {
    icon: Zap,
    title: "Auto Reply Pintar",
    description: "Respond automatically ke mesej customer dengan AI",
    examples: ["Greeting messages", "FAQ responses", "Business hours info"]
  },
  {
    icon: Brain,
    title: "AI-Powered Responses", 
    description: "Guna AI untuk generate jawapan yang natural",
    examples: ["Customer support", "Product inquiries", "Appointment booking"]
  },
  {
    icon: Target,
    title: "Smart Routing",
    description: "Route mesej ke department yang betul",
    examples: ["Sales team", "Support team", "Manager escalation"]
  },
  {
    icon: Users,
    title: "Customer Management",
    description: "Track dan manage customer interactions",
    examples: ["Contact history", "Preference tracking", "Follow-up reminders"]
  }
];

const exampleRules = [
  {
    trigger: "hello, hi, hai",
    response: "Selamat datang! Saya chatbot untuk membantu anda. Bagaimana saya boleh membantu hari ini?",
    category: "Greeting"
  },
  {
    trigger: "price, harga, berapa",
    response: "Untuk maklumat harga terkini, sila layari website kami atau hubungi sales team di +60123456789",
    category: "Pricing"
  },
  {
    trigger: "business hours, operating hours",
    response: "Waktu operasi kami: Isnin-Jumaat 9AM-6PM, Sabtu 9AM-1PM. Ahad tutup.",
    category: "Business Info"
  },
  {
    trigger: "support, help, tolong",
    response: "Saya akan hubungkan anda dengan team support kami. Sila tunggu sebentar...",
    category: "Support"
  }
];

export default function ChatbotSetupGuide() {
  const [activeStep, setActiveStep] = useState("whatsapp");
  const [completedSteps, setCompletedSteps] = useState<string[]>([]);

  const handleStepComplete = (stepId: string) => {
    if (!completedSteps.includes(stepId)) {
      setCompletedSteps([...completedSteps, stepId]);
      toast.success("Step completed! 🎉");
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast.success("Copied to clipboard!");
  };

  const getStepStatus = (stepId: string): "pending" | "in-progress" | "completed" => {
    if (completedSteps.includes(stepId)) return "completed";
    if (stepId === activeStep) return "in-progress";
    return "pending";
  };

  const progressPercentage = (completedSteps.length / setupSteps.length) * 100;

  return (
    <div className="space-y-6">
      {/* Header dengan Progress */}
      <div className="text-center space-y-4">
        <div className="flex items-center justify-center gap-3">
          <div className="p-3 bg-green-100 rounded-full">
            <Bot className="w-8 h-8 text-green-600" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">
              🤖 Panduan Setup Chatbot
            </h1>
            <p className="text-gray-600 mt-1">
              Setup chatbot WhatsApp dalam 4 langkah mudah
            </p>
          </div>
        </div>
        
        {/* Progress Bar */}
        <div className="max-w-md mx-auto">
          <div className="flex justify-between text-sm text-gray-600 mb-2">
            <span>Progress</span>
            <span>{completedSteps.length}/{setupSteps.length} completed</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-3">
            <div 
              className="h-3 bg-gradient-to-r from-green-500 to-green-600 rounded-full transition-all duration-500"
              style={{ width: `${progressPercentage}%` }}
            />
          </div>
        </div>
      </div>

      <Tabs value={activeStep} onValueChange={setActiveStep} className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          {setupSteps.map((step) => (
            <TabsTrigger 
              key={step.id} 
              value={step.id}
              className="relative data-[state=active]:bg-green-100 data-[state=active]:text-green-700"
            >
              <div className="flex items-center gap-2">
                {getStepStatus(step.id) === "completed" ? (
                  <CheckCircle className="w-4 h-4 text-green-600" />
                ) : getStepStatus(step.id) === "in-progress" ? (
                  <Clock className="w-4 h-4 text-blue-600" />
                ) : (
                  <step.icon className="w-4 h-4" />
                )}
                <span className="hidden sm:inline">Step {step.id === "whatsapp" ? "1" : step.id === "ai-settings" ? "2" : step.id === "chatbot-rules" ? "3" : "4"}</span>
              </div>
            </TabsTrigger>
          ))}
        </TabsList>

        {/* Step 1: WhatsApp Connection */}
        <TabsContent value="whatsapp" className="space-y-6">
          <Card>
            <CardHeader>
              <div className="flex items-center gap-3">
                <Smartphone className="w-8 h-8 text-blue-600" />
                <div>
                  <CardTitle className="text-xl">Step 1: Sambung WhatsApp API</CardTitle>
                  <CardDescription>
                    Kena sambung WhatsApp dulu sebelum boleh guna chatbot
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <Alert>
                <Info className="h-4 w-4" />
                <AlertDescription>
                  <strong>Penting:</strong> Chatbot hanya akan berfungsi selepas WhatsApp API disambung dan aktif.
                </AlertDescription>
              </Alert>

              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-3">
                  <h4 className="font-medium">Pilihan API:</h4>
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 p-3 border rounded-lg">
                      <Star className="w-4 h-4 text-yellow-500" />
                      <div>
                        <p className="font-medium">Meta Business API</p>
                        <p className="text-sm text-gray-600">Disyorkan untuk cloud/production</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 p-3 border rounded-lg opacity-75">
                      <Globe className="w-4 h-4 text-gray-500" />
                      <div>
                        <p className="font-medium">WhatsApp Web API</p>
                        <p className="text-sm text-gray-600">Mungkin tidak support dalam cloud</p>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="space-y-3">
                  <h4 className="font-medium">Langkah Setup:</h4>
                  <ol className="text-sm space-y-2">
                    <li className="flex items-start gap-2">
                      <span className="bg-blue-500 text-white w-5 h-5 rounded-full flex items-center justify-center text-xs">1</span>
                      <span>Pergi ke WhatsApp Management</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="bg-blue-500 text-white w-5 h-5 rounded-full flex items-center justify-center text-xs">2</span>
                      <span>Pilih "Meta Business API"</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="bg-blue-500 text-white w-5 h-5 rounded-full flex items-center justify-center text-xs">3</span>
                      <span>Masukkan credentials dan sambung</span>
                    </li>
                  </ol>
                </div>
              </div>

              <div className="flex gap-3">
                <Button asChild className="bg-blue-600 hover:bg-blue-700">
                  <Link to="/dashboard/whatsapp-accounts">
                    <Smartphone className="w-4 h-4 mr-2" />
                    Setup WhatsApp API
                  </Link>
                </Button>
                <Button 
                  variant="outline" 
                  onClick={() => handleStepComplete("whatsapp")}
                >
                  Mark as Completed
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Step 2: AI Settings */}
        <TabsContent value="ai-settings" className="space-y-6">
          <Card>
            <CardHeader>
              <div className="flex items-center gap-3">
                <Brain className="w-8 h-8 text-purple-600" />
                <div>
                  <CardTitle className="text-xl">Step 2: Setup AI Settings</CardTitle>
                  <CardDescription>
                    Konfigurasi AI model dan API key untuk chatbot pintar
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <Alert>
                <Lightbulb className="h-4 w-4" />
                <AlertDescription>
                  AI akan membantu chatbot generate jawapan yang lebih natural dan pintar.
                </AlertDescription>
              </Alert>

              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-3">
                  <h4 className="font-medium">Yang Perlu Setup:</h4>
                  <ul className="space-y-2 text-sm">
                    <li className="flex items-center gap-2">
                      <CheckCircle className="w-4 h-4 text-green-500" />
                      <span>Enable AI Status</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle className="w-4 h-4 text-green-500" />
                      <span>Masukkan AI API Key</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle className="w-4 h-4 text-green-500" />
                      <span>Pilih AI Model (DeepSeek/OpenAI)</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle className="w-4 h-4 text-green-500" />
                      <span>Set Temperature & Context</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle className="w-4 h-4 text-green-500" />
                      <span>Enable Auto Reply</span>
                    </li>
                  </ul>
                </div>

                <div className="space-y-3">
                  <h4 className="font-medium">Recommended Settings:</h4>
                  <div className="bg-gray-50 p-3 rounded-lg text-sm space-y-2">
                    <p><strong>Model:</strong> DeepSeek Chat (Cost effective)</p>
                    <p><strong>Temperature:</strong> 0.6 (Balanced responses)</p>
                    <p><strong>Context Length:</strong> 12 messages</p>
                    <p><strong>Max Tokens:</strong> 2000</p>
                    <p><strong>Auto Reply:</strong> Enabled</p>
                  </div>
                </div>
              </div>

              <div className="flex gap-3">
                <Button asChild className="bg-purple-600 hover:bg-purple-700">
                  <Link to="/dashboard/ai-settings">
                    <Brain className="w-4 h-4 mr-2" />
                    Configure AI Settings
                  </Link>
                </Button>
                <Button 
                  variant="outline" 
                  onClick={() => handleStepComplete("ai-settings")}
                >
                  Mark as Completed
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Step 3: Chatbot Rules */}
        <TabsContent value="chatbot-rules" className="space-y-6">
          <Card>
            <CardHeader>
              <div className="flex items-center gap-3">
                <MessageSquare className="w-8 h-8 text-green-600" />
                <div>
                  <CardTitle className="text-xl">Step 3: Buat Chatbot Rules</CardTitle>
                  <CardDescription>
                    Setup rules dan patterns untuk auto-reply yang pintar
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <Alert>
                <Target className="h-4 w-4" />
                <AlertDescription>
                  Rules menentukan bagaimana chatbot respond kepada mesej tertentu. Start dengan rules basic dulu.
                </AlertDescription>
              </Alert>

              <div className="space-y-4">
                <h4 className="font-medium">Contoh Rules Yang Perlu Ada:</h4>
                
                <Accordion type="single" collapsible className="w-full">
                  {exampleRules.map((rule, index) => (
                    <AccordionItem key={index} value={`rule-${index}`}>
                      <AccordionTrigger className="text-left">
                        <div className="flex items-center gap-3">
                          <Badge variant="outline">{rule.category}</Badge>
                          <span>Trigger: "{rule.trigger.split(',')[0]}..."</span>
                        </div>
                      </AccordionTrigger>
                      <AccordionContent>
                        <div className="space-y-3 p-3 bg-gray-50 rounded-lg">
                          <div>
                            <p className="text-sm font-medium text-gray-700">Trigger Keywords:</p>
                            <div className="flex items-center gap-2 mt-1">
                              <code className="bg-white px-2 py-1 rounded text-sm">{rule.trigger}</code>
                              <Button 
                                size="sm" 
                                variant="ghost"
                                onClick={() => copyToClipboard(rule.trigger)}
                              >
                                <Copy className="w-3 h-3" />
                              </Button>
                            </div>
                          </div>
                          <div>
                            <p className="text-sm font-medium text-gray-700">Response:</p>
                            <div className="flex items-start gap-2 mt-1">
                              <p className="bg-white p-2 rounded text-sm flex-1">{rule.response}</p>
                              <Button 
                                size="sm" 
                                variant="ghost"
                                onClick={() => copyToClipboard(rule.response)}
                              >
                                <Copy className="w-3 h-3" />
                              </Button>
                            </div>
                          </div>
                        </div>
                      </AccordionContent>
                    </AccordionItem>
                  ))}
                </Accordion>
              </div>

              <div className="flex gap-3">
                <Button asChild className="bg-green-600 hover:bg-green-700">
                  <Link to="/dashboard/chatbot-settings">
                    <MessageSquare className="w-4 h-4 mr-2" />
                    Setup Chatbot Rules
                  </Link>
                </Button>
                <Button 
                  variant="outline" 
                  onClick={() => handleStepComplete("chatbot-rules")}
                >
                  Mark as Completed
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Step 4: Test */}
        <TabsContent value="test" className="space-y-6">
          <Card>
            <CardHeader>
              <div className="flex items-center gap-3">
                <Play className="w-8 h-8 text-orange-600" />
                <div>
                  <CardTitle className="text-xl">Step 4: Test Chatbot</CardTitle>
                  <CardDescription>
                    Uji chatbot untuk pastikan semua berfungsi dengan baik
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <Alert>
                <Heart className="h-4 w-4" />
                <AlertDescription>
                  Hantar mesej test ke WhatsApp number anda untuk tengok chatbot respond!
                </AlertDescription>
              </Alert>

              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-3">
                  <h4 className="font-medium">Test Messages Yang Boleh Cuba:</h4>
                  <div className="space-y-2">
                    {["Hello", "What is your price?", "I need help", "Business hours?"].map((msg, index) => (
                      <div key={index} className="flex items-center justify-between p-2 border rounded">
                        <code className="text-sm">{msg}</code>
                        <Button 
                          size="sm" 
                          variant="ghost"
                          onClick={() => copyToClipboard(msg)}
                        >
                          <Copy className="w-3 h-3" />
                        </Button>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="space-y-3">
                  <h4 className="font-medium">Yang Perlu Check:</h4>
                  <ul className="space-y-2 text-sm">
                    <li className="flex items-center gap-2">
                      <CheckCircle className="w-4 h-4 text-green-500" />
                      <span>Chatbot respond dalam masa yang wajar</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle className="w-4 h-4 text-green-500" />
                      <span>Response sesuai dengan rules yang dibuat</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle className="w-4 h-4 text-green-500" />
                      <span>AI generate jawapan yang natural</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle className="w-4 h-4 text-green-500" />
                      <span>No error messages dalam logs</span>
                    </li>
                  </ul>
                </div>
              </div>

              <div className="bg-green-50 p-4 rounded-lg">
                <div className="flex items-center gap-2 mb-2">
                  <Coffee className="w-4 h-4 text-green-600" />
                  <h4 className="font-medium text-green-800">Tahniah! 🎉</h4>
                </div>
                <p className="text-green-700 text-sm">
                  Selepas complete semua 4 steps, chatbot WhatsApp anda siap untuk digunakan! 
                  Customer boleh chat dengan business anda dan dapat auto-reply yang pintar.
                </p>
              </div>

              <div className="flex gap-3">
                <Button asChild className="bg-orange-600 hover:bg-orange-700">
                  <Link to="/dashboard/whatsapp-accounts">
                    <Play className="w-4 w-4 mr-2" />
                    Test Chatbot Now
                  </Link>
                </Button>
                <Button 
                  variant="outline" 
                  onClick={() => handleStepComplete("test")}
                >
                  Mark as Completed
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Chatbot Features Overview */}
      <Card>
        <CardHeader>
          <CardTitle>🌟 Apa Yang Chatbot Boleh Buat?</CardTitle>
          <CardDescription>
            Features utama yang akan anda dapat selepas setup chatbot
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid md:grid-cols-2 gap-4">
            {chatbotFeatures.map((feature, index) => (
              <div key={index} className="p-4 border rounded-lg space-y-2">
                <div className="flex items-center gap-3">
                  <feature.icon className="w-6 h-6 text-blue-600" />
                  <h4 className="font-medium">{feature.title}</h4>
                </div>
                <p className="text-sm text-gray-600">{feature.description}</p>
                <div className="space-y-1">
                  {feature.examples.map((example, idx) => (
                    <Badge key={idx} variant="secondary" className="mr-1 text-xs">
                      {example}
                    </Badge>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Next Steps */}
      {completedSteps.length === setupSteps.length && (
        <Card className="bg-gradient-to-r from-green-50 to-blue-50 border-green-200">
          <CardContent className="pt-6">
            <div className="text-center space-y-4">
              <div className="flex items-center justify-center gap-2">
                <CheckCircle className="w-8 h-8 text-green-600" />
                <h3 className="text-xl font-bold text-green-800">Setup Complete! 🎉</h3>
              </div>
              <p className="text-green-700">
                Chatbot WhatsApp anda sudah siap! Sekarang boleh mula terima dan respond mesej customer secara automatik.
              </p>
              <div className="flex gap-3 justify-center">
                <Button asChild>
                  <Link to="/dashboard">
                    <ArrowRight className="w-4 h-4 mr-2" />
                    Back to Dashboard
                  </Link>
                </Button>
                <Button variant="outline" asChild>
                  <Link to="/dashboard/analytics">
                    View Analytics
                  </Link>
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

import React, { useState, useEffect } from "react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "../components/ui/card";
import { Button } from "../components/ui/button";
import { Badge } from "../components/ui/badge";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../components/ui/select";
import { RadioGroup, RadioGroupItem } from "../components/ui/radio-group";
import { Slider } from "../components/ui/slider";
import { Switch } from "../components/ui/switch";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "../components/ui/dialog";
import { ScrollArea } from "../components/ui/scroll-area";
import {
  Bot,
  Eye,
  EyeOff,
  Info,
  History,
  Trash2,
  Settings,
  Zap,
  MessageSquare,
  Brain,
  Clock,
  Activity,
  AlertCircle,
  CheckCircle,
  Save,
  RotateCcw,
} from "lucide-react";

interface AISettings {
  status: "enable" | "disable";
  apiKey: string;
  temperature: number;
  model: string;
  contextLength: number;
  maxTokens: number;
  systemPrompt: string;
  autoReply: boolean;
  learningMode: boolean;
}

interface AIUsage {
  tokensUsed: number;
  tokensLimit: number;
  requestsToday: number;
  responseTime: number;
}

interface AIHistory {
  id: string;
  timestamp: Date;
  query: string;
  response: string;
  model: string;
  tokens: number;
}

const aiModels = [
  {
    id: "gpt-4o-mini",
    name: "GPT-4o Mini",
    description: "Fast and efficient for most tasks",
    tokensLimit: 225000,
    provider: "OpenAI",
  },
  {
    id: "gpt-4o",
    name: "GPT-4o",
    description: "Most capable model for complex tasks",
    tokensLimit: 150000,
    provider: "OpenAI",
  },
  {
    id: "gpt-4.1",
    name: "GPT-4.1",
    description: "Latest ChatGPT model with enhanced capabilities",
    tokensLimit: 128000,
    provider: "OpenAI",
  },
  {
    id: "gpt-4.1-mini",
    name: "GPT-4.1 Mini",
    description: "Optimized version of GPT-4.1 for faster responses",
    tokensLimit: 256000,
    provider: "OpenAI",
  },
  {
    id: "gpt-4.1-nano",
    name: "GPT-4.1 Nano",
    description: "Ultra-fast lightweight model for simple tasks",
    tokensLimit: 500000,
    provider: "OpenAI",
  },
  {
    id: "gpt-4-turbo",
    name: "GPT-4 Turbo",
    description: "High-performance model with enhanced speed",
    tokensLimit: 180000,
    provider: "OpenAI",
  },
  {
    id: "gpt-3.5-turbo",
    name: "GPT-3.5 Turbo",
    description: "Great balance of speed and capability",
    tokensLimit: 300000,
    provider: "OpenAI",
  },
  {
    id: "claude-3-opus",
    name: "Claude 3 Opus",
    description: "Most powerful Claude model for complex reasoning",
    tokensLimit: 200000,
    provider: "Anthropic",
  },
  {
    id: "claude-3-sonnet",
    name: "Claude 3 Sonnet",
    description: "Balanced Claude model for most use cases",
    tokensLimit: 200000,
    provider: "Anthropic",
  },
  {
    id: "claude-3-haiku",
    name: "Claude 3 Haiku",
    description: "Fastest Claude model for quick responses",
    tokensLimit: 200000,
    provider: "Anthropic",
  },
  {
    id: "deepseek-chat",
    name: "DeepSeek Chat",
    description: "Advanced reasoning model dari DeepSeek",
    tokensLimit: 64000,
    provider: "DeepSeek",
  },
  {
    id: "deepseek-coder",
    name: "DeepSeek Coder",
    description: "Specialized coding model untuk programming tasks",
    tokensLimit: 64000,
    provider: "DeepSeek",
  },
];

export default function AISettings() {
  const [settings, setSettings] = useState<AISettings>({
    status: "disable",
    apiKey: "",
    temperature: 0.6,
    model: "gpt-4o-mini",
    contextLength: 12,
    maxTokens: 2000,
    systemPrompt:
      "You are a helpful WhatsApp assistant. Respond in a friendly and professional manner.",
    autoReply: true,
    learningMode: false,
  });

  const [showApiKey, setShowApiKey] = useState(false);
  const [usage, setUsage] = useState<AIUsage>({
    tokensUsed: 175000,
    tokensLimit: 225000,
    requestsToday: 245,
    responseTime: 1.2,
  });
  const [history, setHistory] = useState<AIHistory[]>([]);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);

  useEffect(() => {
    loadAIHistory();
  }, []);

  const loadAIHistory = () => {
    // Mock AI history data
    const mockHistory: AIHistory[] = [
      {
        id: "1",
        timestamp: new Date(Date.now() - 300000),
        query: "Bagaimana cara untuk reset password?",
        response:
          "Untuk reset password, sila ikut langkah-langkah berikut: 1. Klik 'Lupa Password' di halaman login...",
        model: "gpt-4o-mini",
        tokens: 156,
      },
      {
        id: "2",
        timestamp: new Date(Date.now() - 600000),
        query: "Apa itu WhatsApp Business API?",
        response:
          "WhatsApp Business API adalah platform yang membenarkan perniagaan untuk berkomunikasi dengan pelanggan...",
        model: "gpt-4o-mini",
        tokens: 234,
      },
      {
        id: "3",
        timestamp: new Date(Date.now() - 900000),
        query: "Berapa harga subscription?",
        response:
          "Kami menawarkan beberapa pakej subscription: Basic (RM29/bulan), Pro (RM85/bulan), Premium (RM150/bulan)...",
        model: "gpt-4o-mini",
        tokens: 189,
      },
    ];
    setHistory(mockHistory);
  };

  const handleSettingChange = (key: keyof AISettings, value: any) => {
    setSettings((prev) => ({ ...prev, [key]: value }));
    setHasUnsavedChanges(true);
  };

  const handleSaveSettings = async () => {
    setIsSaving(true);
    try {
      // Simulate API call
      await new Promise((resolve) => setTimeout(resolve, 1000));
      setHasUnsavedChanges(false);
      console.log("AI Settings saved:", settings);
    } catch (error) {
      console.error("Failed to save settings:", error);
    } finally {
      setIsSaving(false);
    }
  };

  const handleResetSettings = () => {
    setSettings({
      status: "disable",
      apiKey: "",
      temperature: 0.6,
      model: "gpt-4o-mini",
      contextLength: 12,
      maxTokens: 2000,
      systemPrompt:
        "You are a helpful WhatsApp assistant. Respond in a friendly and professional manner.",
      autoReply: true,
      learningMode: false,
    });
    setHasUnsavedChanges(true);
  };

  const handleClearHistory = async () => {
    if (confirm("Adakah anda pasti mahu memadamkan semua sejarah AI?")) {
      setHistory([]);
      console.log("AI History cleared");
    }
  };

  const selectedModel = aiModels.find((model) => model.id === settings.model);
  const usagePercentage = (usage.tokensUsed / usage.tokensLimit) * 100;

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="p-2 bg-green-100 rounded-lg">
            <Bot className="h-6 w-6 text-green-600" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">AI Settings</h1>
            <p className="text-gray-600">
              Konfigurasi tetapan AI untuk chatbot anda
            </p>
          </div>
        </div>
        <div className="flex items-center space-x-2">
          {hasUnsavedChanges && (
            <Badge
              variant="outline"
              className="text-orange-600 border-orange-200"
            >
              <AlertCircle className="h-3 w-3 mr-1" />
              Perubahan belum disimpan
            </Badge>
          )}
          <Button
            variant="outline"
            onClick={handleResetSettings}
            disabled={isSaving}
          >
            <RotateCcw className="h-4 w-4 mr-2" />
            Reset
          </Button>
          <Button
            onClick={handleSaveSettings}
            disabled={isSaving}
            className="bg-green-600 hover:bg-green-700"
          >
            {isSaving ? (
              <>
                <Activity className="h-4 w-4 mr-2 animate-spin" />
                Menyimpan...
              </>
            ) : (
              <>
                <Save className="h-4 w-4 mr-2" />
                Simpan
              </>
            )}
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Settings */}
        <div className="lg:col-span-2 space-y-6">
          {/* Status */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Status</CardTitle>
              <CardDescription>
                Aktifkan atau nyahaktifkan fungsi AI chatbot
              </CardDescription>
            </CardHeader>
            <CardContent>
              <RadioGroup
                value={settings.status}
                onValueChange={(value) => handleSettingChange("status", value)}
                className="flex space-x-6"
              >
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="enable" id="enable" />
                  <Label htmlFor="enable">Enable</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="disable" id="disable" />
                  <Label htmlFor="disable">Disable</Label>
                </div>
              </RadioGroup>
            </CardContent>
          </Card>

          {/* API Key */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <span>AI API Key</span>
                <Info className="h-4 w-4 text-blue-500" />
              </CardTitle>
              <CardDescription>
                Masukkan API key untuk menggunakan perkhidmatan AI
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="relative">
                <Input
                  type={showApiKey ? "text" : "password"}
                  placeholder="Insert your credential"
                  value={settings.apiKey}
                  onChange={(e) =>
                    handleSettingChange("apiKey", e.target.value)
                  }
                  className="pr-12"
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="absolute right-2 top-1/2 transform -translate-y-1/2"
                  onClick={() => setShowApiKey(!showApiKey)}
                >
                  {showApiKey ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* AI Temperature */}
          <Card>
            <CardHeader>
              <CardTitle>AI Temperature</CardTitle>
              <CardDescription>Controls response style</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label>Temperature</Label>
                  <span className="text-sm font-medium">
                    {settings.temperature}
                  </span>
                </div>
                <Slider
                  value={[settings.temperature]}
                  onValueChange={(value) =>
                    handleSettingChange("temperature", value[0])
                  }
                  max={1}
                  min={0}
                  step={0.1}
                  className="w-full"
                />
              </div>
              <div className="text-xs text-gray-500 space-y-1">
                <p>
                  Lower values (e.g., 0.2) keep replies accurate and on-task,
                  ideal for customer support
                </p>
                <p>
                  Higher values (e.g., 0.8) make replies more creative but might
                  go off-topic, suitable for casual chats
                </p>
              </div>
            </CardContent>
          </Card>

          {/* AI Model */}
          <Card>
            <CardHeader>
              <CardTitle>AI Model</CardTitle>
              <CardDescription>
                Pilih model AI yang sesuai untuk keperluan anda
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Select
                value={settings.model}
                onValueChange={(value) => handleSettingChange("model", value)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {aiModels.map((model) => (
                    <SelectItem key={model.id} value={model.id}>
                      <div className="flex items-center space-x-2">
                        <Brain className="h-4 w-4" />
                        <div className="flex-1">
                          <div className="flex items-center space-x-2">
                            <div className="font-medium">{model.name}</div>
                            <Badge
                              variant="outline"
                              className={`text-xs ${
                                model.provider === "OpenAI"
                                  ? "border-green-200 text-green-700"
                                  : "border-purple-200 text-purple-700"
                              }`}
                            >
                              {model.provider}
                            </Badge>
                          </div>
                          <div className="text-xs text-gray-500">
                            {model.description}
                          </div>
                        </div>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {selectedModel && (
                <div className="mt-2 p-3 bg-gray-50 rounded-lg">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs font-medium text-gray-700">
                      {selectedModel.provider} Model
                    </span>
                    <Badge variant="secondary" className="text-xs">
                      {selectedModel.tokensLimit.toLocaleString()} tokens
                    </Badge>
                  </div>
                  <p className="text-xs text-gray-500">
                    {selectedModel.description}
                  </p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* AI Context Length */}
          <Card>
            <CardHeader>
              <CardTitle>AI Context Length</CardTitle>
              <CardDescription>
                Bilangan maksimum mesej terdahulu untuk diproses oleh AI
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label>Context Length</Label>
                  <span className="text-sm font-medium">
                    {settings.contextLength}
                  </span>
                </div>
                <Slider
                  value={[settings.contextLength]}
                  onValueChange={(value) =>
                    handleSettingChange("contextLength", value[0])
                  }
                  max={128}
                  min={1}
                  step={1}
                  className="w-full"
                />
              </div>
              <div className="text-xs text-gray-500">
                <p>
                  This is the maximum number of recent messages to be sent to
                  the AI for processing
                </p>
                <p>The maximum allowed value is 128</p>
              </div>
            </CardContent>
          </Card>

          {/* Advanced Settings */}
          <Card>
            <CardHeader>
              <CardTitle>Advanced Settings</CardTitle>
              <CardDescription>
                Tetapan lanjutan untuk AI chatbot
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="maxTokens">Max Tokens</Label>
                <Input
                  id="maxTokens"
                  type="number"
                  value={settings.maxTokens}
                  onChange={(e) =>
                    handleSettingChange("maxTokens", parseInt(e.target.value))
                  }
                  min={100}
                  max={4000}
                />
                <p className="text-xs text-gray-500">
                  Maksimum bilangan token untuk setiap respons AI
                </p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="systemPrompt">System Prompt</Label>
                <textarea
                  id="systemPrompt"
                  value={settings.systemPrompt}
                  onChange={(e) =>
                    handleSettingChange("systemPrompt", e.target.value)
                  }
                  className="w-full p-3 border border-gray-200 rounded-lg resize-none"
                  rows={3}
                  placeholder="Arahan sistem untuk AI..."
                />
                <p className="text-xs text-gray-500">
                  Arahan asas yang akan diberikan kepada AI untuk setiap
                  perbualan
                </p>
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <Label htmlFor="autoReply">Auto Reply</Label>
                  <p className="text-xs text-gray-500">
                    Aktifkan balasan automatik AI
                  </p>
                </div>
                <Switch
                  id="autoReply"
                  checked={settings.autoReply}
                  onCheckedChange={(checked) =>
                    handleSettingChange("autoReply", checked)
                  }
                />
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <Label htmlFor="learningMode">Learning Mode</Label>
                  <p className="text-xs text-gray-500">
                    Benarkan AI belajar dari perbualan
                  </p>
                </div>
                <Switch
                  id="learningMode"
                  checked={settings.learningMode}
                  onCheckedChange={(checked) =>
                    handleSettingChange("learningMode", checked)
                  }
                />
              </div>
            </CardContent>
          </Card>

          {/* Actions */}
          <Card>
            <CardHeader>
              <CardTitle>Actions</CardTitle>
              <CardDescription>
                Tindakan yang berkaitan dengan AI
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex space-x-4">
                <Dialog open={isHistoryOpen} onOpenChange={setIsHistoryOpen}>
                  <DialogTrigger asChild>
                    <Button variant="outline" className="flex-1">
                      <History className="h-4 w-4 mr-2" />
                      View History
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="max-w-4xl max-h-[80vh]">
                    <DialogHeader>
                      <DialogTitle>AI Conversation History</DialogTitle>
                    </DialogHeader>
                    <ScrollArea className="h-[60vh]">
                      <div className="space-y-4">
                        {history.map((item) => (
                          <div key={item.id} className="border rounded-lg p-4">
                            <div className="flex items-center justify-between mb-2">
                              <div className="flex items-center space-x-2">
                                <Badge variant="outline">{item.model}</Badge>
                                <span className="text-xs text-gray-500">
                                  {item.tokens} tokens
                                </span>
                              </div>
                              <span className="text-xs text-gray-500">
                                {item.timestamp.toLocaleString()}
                              </span>
                            </div>
                            <div className="space-y-2">
                              <div>
                                <p className="text-sm font-medium text-blue-600">
                                  Query:
                                </p>
                                <p className="text-sm">{item.query}</p>
                              </div>
                              <div>
                                <p className="text-sm font-medium text-green-600">
                                  Response:
                                </p>
                                <p className="text-sm">{item.response}</p>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </ScrollArea>
                  </DialogContent>
                </Dialog>

                <Button
                  variant="outline"
                  onClick={handleClearHistory}
                  className="flex-1 text-red-600 border-red-200 hover:bg-red-50"
                >
                  <Trash2 className="h-4 w-4 mr-2" />
                  Clear AI History
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Usage Stats */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Usage Statistics</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium">Token Usage</span>
                  <span className="text-xs text-gray-500">
                    {usage.tokensUsed.toLocaleString()} /{" "}
                    {usage.tokensLimit.toLocaleString()}
                  </span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className={`h-2 rounded-full ${
                      usagePercentage > 80
                        ? "bg-red-500"
                        : usagePercentage > 60
                          ? "bg-yellow-500"
                          : "bg-green-500"
                    }`}
                    style={{ width: `${usagePercentage}%` }}
                  />
                </div>
                <p className="text-xs text-gray-500 mt-1">
                  {(100 - usagePercentage).toFixed(1)}% remaining
                </p>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Requests Today</span>
                <span className="text-sm">{usage.requestsToday}</span>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Avg Response Time</span>
                <span className="text-sm">{usage.responseTime}s</span>
              </div>
            </CardContent>
          </Card>

          {/* Status */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">System Status</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm">AI Service</span>
                <div className="flex items-center space-x-2">
                  <div className="h-2 w-2 bg-green-500 rounded-full"></div>
                  <span className="text-xs text-green-600">Online</span>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-sm">API Connection</span>
                <div className="flex items-center space-x-2">
                  <div
                    className={`h-2 w-2 rounded-full ${
                      settings.apiKey ? "bg-green-500" : "bg-red-500"
                    }`}
                  ></div>
                  <span
                    className={`text-xs ${
                      settings.apiKey ? "text-green-600" : "text-red-600"
                    }`}
                  >
                    {settings.apiKey ? "Connected" : "Not Connected"}
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-sm">Auto Reply</span>
                <div className="flex items-center space-x-2">
                  <div
                    className={`h-2 w-2 rounded-full ${
                      settings.autoReply && settings.status === "enable"
                        ? "bg-green-500"
                        : "bg-gray-400"
                    }`}
                  ></div>
                  <span
                    className={`text-xs ${
                      settings.autoReply && settings.status === "enable"
                        ? "text-green-600"
                        : "text-gray-500"
                    }`}
                  >
                    {settings.autoReply && settings.status === "enable"
                      ? "Active"
                      : "Inactive"}
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Quick Actions */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Quick Actions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <Button
                variant="outline"
                size="sm"
                className="w-full justify-start"
              >
                <MessageSquare className="h-4 w-4 mr-2" />
                Test AI Response
              </Button>
              <Button
                variant="outline"
                size="sm"
                className="w-full justify-start"
              >
                <Activity className="h-4 w-4 mr-2" />
                View Analytics
              </Button>
              <Button
                variant="outline"
                size="sm"
                className="w-full justify-start"
              >
                <Settings className="h-4 w-4 mr-2" />
                Advanced Config
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

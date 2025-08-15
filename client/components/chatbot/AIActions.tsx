import React, { useState, useEffect } from "react";
import {
  Zap,
  Brain,
  MessageCircle,
  FileText,
  Calendar,
  Mail,
  Bot,
  Eye,
  EyeOff,
  Info,
  History,
  Trash2,
  Settings,
  Activity,
  AlertCircle,
  CheckCircle,
  Save,
  RotateCcw,
  Play,
  Pause,
  UserCheck,
  Bell,
  Shield,
} from "lucide-react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "../ui/card";
import { Button } from "../ui/button";
import { Badge } from "../ui/badge";
import { Input } from "../ui/input";
import { Label } from "../ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../ui/select";
import { RadioGroup, RadioGroupItem } from "../ui/radio-group";
import { Slider } from "../ui/slider";
import { Switch } from "../ui/switch";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "../ui/dialog";
import { ScrollArea } from "../ui/scroll-area";
import { Textarea } from "../ui/textarea";

interface AIActionsProps {
  searchQuery: string;
}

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
  botPaused: boolean;
  pauseKeyword: string;
  resumeKeyword: string;
  humanTakeoverEnabled: boolean;
  takeoverKeywords: string[];
  agentNotifications: {
    method: "whatsapp_number" | "group_id" | "all";
    agentList: string[];
    notifyMessage: string;
    userMessage: string;
  };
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

const AIActions: React.FC<AIActionsProps> = ({ searchQuery }) => {
  const [settings, setSettings] = useState<AISettings>({
    status: "disable",
    apiKey: "",
    temperature: 0.6,
    model: "gpt-4o-mini",
    contextLength: 12,
    maxTokens: 2000,
    systemPrompt:
      "Anda adalah AI chatbot mewakili syarikat [NAMA SYARIKAT]. Tugas anda adalah menjawab semua soalan berkaitan perniagaan, produk, dan perkhidmatan.\n\nSekiranya anda menerima soalan yang:\n1. Tidak berkaitan dengan perniagaan,\n2. Tidak pasti jawapannya,\n3. Terlalu kompleks atau sensitif,\n4. Berkaitan dengan aduan serius, pembayaran, atau permintaan luar kebiasaan,\n\nMaka, sila jawab seperti berikut:\n\"Mohon tunggu sebentar, kami sedang menghubungkan anda dengan agen manusia untuk bantuan lanjut. 🙏\"\n\nKemudian, hantar **isyarat 'human_takeover = true'** ke sistem untuk:\n- Mematikan chatbot buat sementara waktu,\n- Hantar notifikasi kepada agen WhatsApp.",
    autoReply: true,
    learningMode: false,
    botPaused: false,
    pauseKeyword: "pause bot",
    resumeKeyword: "resume bot",
    humanTakeoverEnabled: true,
    takeoverKeywords: [
      "refund",
      "bayar",
      "salah produk",
      "komplain",
      "aduan",
      "human agent",
      "agen manusia",
    ],
    agentNotifications: {
      method: "whatsapp_number",
      agentList: ["+60123456780", "+60123456781"],
      notifyMessage:
        '[ALERT - HUMAN TAKEOVER]\nPelanggan memerlukan bantuan manusia.\n\n➡️ Nombor pelanggan: {customer_number}\n🧾 Mesej terakhir: "{last_message}"\n\nSila ambil tindakan segera.',
      userMessage:
        "Untuk memberikan perkhidmatan terbaik, kami sedang menghubungkan anda dengan agen manusia. Sila tunggu sebentar. Terima kasih atas kesabaran anda 🙏",
    },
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
  const [newKeyword, setNewKeyword] = useState("");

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
        "Anda adalah AI chatbot mewakili syarikat [NAMA SYARIKAT]. Tugas anda adalah menjawab semua soalan berkaitan perniagaan, produk, dan perkhidmatan.",
      autoReply: true,
      learningMode: false,
      botPaused: false,
      pauseKeyword: "pause bot",
      resumeKeyword: "resume bot",
      humanTakeoverEnabled: true,
      takeoverKeywords: [
        "refund",
        "bayar",
        "salah produk",
        "komplain",
        "aduan",
      ],
      agentNotifications: {
        method: "whatsapp_number",
        agentList: ["+60123456780"],
        notifyMessage:
          "[ALERT - HUMAN TAKEOVER]\nPelanggan memerlukan bantuan manusia.",
        userMessage:
          "Kami sedang menghubungkan anda dengan agen manusia. Sila tunggu sebentar. 🙏",
      },
    });
    setHasUnsavedChanges(true);
  };

  const handleClearHistory = async () => {
    if (confirm("Adakah anda pasti mahu memadamkan semua sejarah AI?")) {
      setHistory([]);
      console.log("AI History cleared");
    }
  };

  const addTakeoverKeyword = () => {
    if (
      newKeyword.trim() &&
      !settings.takeoverKeywords.includes(newKeyword.trim())
    ) {
      handleSettingChange("takeoverKeywords", [
        ...settings.takeoverKeywords,
        newKeyword.trim(),
      ]);
      setNewKeyword("");
    }
  };

  const removeTakeoverKeyword = (keyword: string) => {
    handleSettingChange(
      "takeoverKeywords",
      settings.takeoverKeywords.filter((k) => k !== keyword),
    );
  };

  const selectedModel = aiModels.find((model) => model.id === settings.model);
  const usagePercentage = (usage.tokensUsed / usage.tokensLimit) * 100;

  const aiActions = [
    {
      id: 1,
      name: "Smart FAQ Response",
      description: "Automatically answer frequently asked questions using AI",
      icon: MessageCircle,
      status: "active",
      triggers: ["faq", "help", "question"],
    },
    {
      id: 2,
      name: "Document Analysis",
      description: "Analyze uploaded documents and provide summaries",
      icon: FileText,
      status: "inactive",
      triggers: ["document", "pdf", "analyze"],
    },
    {
      id: 3,
      name: "Appointment Booking",
      description: "AI-powered appointment scheduling and management",
      icon: Calendar,
      status: "active",
      triggers: ["appointment", "booking", "schedule"],
    },
    {
      id: 4,
      name: "Email Generation",
      description: "Generate professional emails based on user requests",
      icon: Mail,
      status: "inactive",
      triggers: ["email", "send", "compose"],
    },
    {
      id: 5,
      name: "Human Takeover",
      description:
        "Automatically transfer chat to human agent when AI cannot handle complex queries",
      icon: UserCheck,
      status: settings.humanTakeoverEnabled ? "active" : "inactive",
      triggers: settings.takeoverKeywords,
    },
  ];

  return (
    <div className="p-3 sm:p-6 space-y-6 sm:space-y-8">
      {/* Header with Save Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center space-x-3">
          <div className="p-2 bg-green-100 rounded-lg">
            <Bot className="h-5 w-5 sm:h-6 sm:w-6 text-green-600" />
          </div>
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-gray-900">
              AI Settings & Actions
            </h1>
            <p className="text-sm sm:text-base text-gray-600">
              Konfigurasi tetapan AI dan tindakan automatik untuk chatbot anda
            </p>
          </div>
        </div>
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-2">
          {hasUnsavedChanges && (
            <Badge
              variant="outline"
              className="text-orange-600 border-orange-200 text-xs sm:text-sm w-full sm:w-auto"
            >
              <AlertCircle className="h-3 w-3 mr-1" />
              <span className="hidden sm:inline">Perubahan belum disimpan</span>
              <span className="sm:hidden">Belum disimpan</span>
            </Badge>
          )}
          <div className="flex gap-2 w-full sm:w-auto">
            <Button
              variant="outline"
              onClick={handleResetSettings}
              disabled={isSaving}
              className="flex-1 sm:flex-none text-xs sm:text-sm"
            >
              <RotateCcw className="h-3 w-3 sm:h-4 sm:w-4 mr-1 sm:mr-2" />
              Reset
            </Button>
            <Button
              onClick={handleSaveSettings}
              disabled={isSaving}
              className="bg-green-600 hover:bg-green-700 flex-1 sm:flex-none text-xs sm:text-sm"
            >
              {isSaving ? (
                <>
                  <Activity className="h-3 w-3 sm:h-4 sm:w-4 mr-1 sm:mr-2 animate-spin" />
                  <span className="hidden sm:inline">Menyimpan...</span>
                  <span className="sm:hidden">Saving...</span>
                </>
              ) : (
                <>
                  <Save className="h-3 w-3 sm:h-4 sm:w-4 mr-1 sm:mr-2" />
                  Simpan
                </>
              )}
            </Button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6">
        {/* Main Settings */}
        <div className="lg:col-span-2 space-y-4 sm:space-y-6">
          {/* AI Status & Bot Control */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Settings className="h-5 w-5" />
                <span>AI Status & Bot Control</span>
              </CardTitle>
              <CardDescription>
                Kawalan utama untuk status AI dan bot
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4 sm:space-y-6 p-4 sm:p-6">
              <div>
                <Label className="text-sm sm:text-base font-medium">AI Status</Label>
                <RadioGroup
                  value={settings.status}
                  onValueChange={(value) =>
                    handleSettingChange("status", value)
                  }
                  className="flex flex-col sm:flex-row space-y-2 sm:space-y-0 sm:space-x-6 mt-3"
                >
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="enable" id="enable" />
                    <Label htmlFor="enable" className="text-sm sm:text-base">Enable</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="disable" id="disable" />
                    <Label htmlFor="disable" className="text-sm sm:text-base">Disable</Label>
                  </div>
                </RadioGroup>
              </div>

              <div className="border-t pt-4">
                <Label className="text-sm sm:text-base font-medium">
                  Bot Pause Control
                </Label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 mt-3">
                  <div>
                    <Label htmlFor="pauseKeyword" className="text-sm">Pause Keyword</Label>
                    <Input
                      id="pauseKeyword"
                      value={settings.pauseKeyword}
                      onChange={(e) =>
                        handleSettingChange("pauseKeyword", e.target.value)
                      }
                      placeholder="pause bot"
                      className="text-sm"
                    />
                  </div>
                  <div>
                    <Label htmlFor="resumeKeyword" className="text-sm">Resume Keyword</Label>
                    <Input
                      id="resumeKeyword"
                      value={settings.resumeKeyword}
                      onChange={(e) =>
                        handleSettingChange("resumeKeyword", e.target.value)
                      }
                      placeholder="resume bot"
                      className="text-sm"
                    />
                  </div>
                </div>
                <div className="flex items-center justify-between mt-4">
                  <div>
                    <Label>Bot Status</Label>
                    <p className="text-xs text-gray-500">Current bot status</p>
                  </div>
                  <div className="flex items-center space-x-2">
                    {settings.botPaused ? (
                      <>
                        <Pause className="h-4 w-4 text-red-500" />
                        <Badge variant="destructive">Paused</Badge>
                      </>
                    ) : (
                      <>
                        <Play className="h-4 w-4 text-green-500" />
                        <Badge className="bg-green-100 text-green-800">
                          Active
                        </Badge>
                      </>
                    )}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Basic AI Settings */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Bot className="h-5 w-5 text-purple-600" />
                <span>Basic AI Settings</span>
              </CardTitle>
              <CardDescription>
                Tetapan asas untuk personaliti dan konteks AI chatbot
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div>
                <Label className="text-base font-medium">AI Personality</Label>
                <Select defaultValue="friendly">
                  <SelectTrigger className="mt-2">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="friendly">Friendly and Helpful</SelectItem>
                    <SelectItem value="professional">Professional</SelectItem>
                    <SelectItem value="casual">Casual</SelectItem>
                    <SelectItem value="technical">Technical</SelectItem>
                  </SelectContent>
                </Select>
                <p className="text-xs text-gray-500 mt-1">
                  Pilih personaliti yang sesuai untuk chatbot anda
                </p>
              </div>

              <div>
                <Label htmlFor="aiContext" className="text-base font-medium">
                  AI Context
                </Label>
                <Textarea
                  id="aiContext"
                  rows={4}
                  placeholder="Contoh: Kami adalah syarikat teknologi yang menyediakan perkhidmatan WhatsApp automation untuk perniagaan di Malaysia..."
                  className="mt-2"
                />
                <p className="text-xs text-gray-500 mt-1">
                  Berikan konteks tentang perniagaan atau perkhidmatan anda untuk membantu AI memberikan respons yang lebih tepat
                </p>
              </div>

              <div>
                <Label className="text-base font-medium">Business Hours Context</Label>
                <Textarea
                  rows={2}
                  placeholder="Waktu operasi kami: Isnin - Jumaat (9AM - 6PM), Sabtu (9AM - 1PM)"
                  className="mt-2"
                />
                <p className="text-xs text-gray-500 mt-1">
                  Informasi waktu operasi untuk AI rujuk semasa menjawab pertanyaan pelanggan
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Human Takeover Settings */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <UserCheck className="h-5 w-5" />
                <span>Human Takeover Settings</span>
              </CardTitle>
              <CardDescription>
                🎯 Konfigurasi Human Takeover untuk situasi kompleks
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4 sm:space-y-6 p-4 sm:p-6">
              <div className="flex items-start sm:items-center justify-between gap-4">
                <div className="flex-1">
                  <Label className="text-sm sm:text-base">Enable Human Takeover</Label>
                  <p className="text-xs text-gray-500 mt-1">
                    Aktifkan pemindahan automatik kepada agen manusia
                  </p>
                </div>
                <Switch
                  checked={settings.humanTakeoverEnabled}
                  onCheckedChange={(checked) =>
                    handleSettingChange("humanTakeoverEnabled", checked)
                  }
                />
              </div>

              {settings.humanTakeoverEnabled && (
                <>
                  <div className="border-t pt-4">
                    <Label className="text-sm sm:text-base font-medium">
                      Trigger Keywords
                    </Label>
                    <div className="flex flex-wrap gap-2 mt-3 mb-3">
                      {settings.takeoverKeywords.map((keyword, index) => (
                        <Badge
                          key={index}
                          variant="secondary"
                          className="flex items-center space-x-1 text-xs"
                        >
                          <span>{keyword}</span>
                          <button
                            onClick={() => removeTakeoverKeyword(keyword)}
                            className="ml-1 hover:text-red-600"
                          >
                            ×
                          </button>
                        </Badge>
                      ))}
                    </div>
                    <div className="flex flex-col sm:flex-row gap-2">
                      <Input
                        value={newKeyword}
                        onChange={(e) => setNewKeyword(e.target.value)}
                        placeholder="Add keyword (e.g., refund, bayar, aduan)"
                        onKeyPress={(e) =>
                          e.key === "Enter" && addTakeoverKeyword()
                        }
                        className="text-sm flex-1"
                      />
                      <Button onClick={addTakeoverKeyword} size="sm" className="w-full sm:w-auto text-xs">
                        Add
                      </Button>
                    </div>
                  </div>

                  <div className="border-t pt-4">
                    <Label className="text-sm sm:text-base font-medium">
                      Agent Notifications
                    </Label>
                    <div className="space-y-3 sm:space-y-4 mt-3">
                      <div>
                        <Label className="text-sm">Notification Method</Label>
                        <Select
                          value={settings.agentNotifications.method}
                          onValueChange={(value) =>
                            handleSettingChange("agentNotifications", {
                              ...settings.agentNotifications,
                              method: value as
                                | "whatsapp_number"
                                | "group_id"
                                | "all",
                            })
                          }
                        >
                          <SelectTrigger className="text-sm">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="whatsapp_number">
                              WhatsApp Number
                            </SelectItem>
                            <SelectItem value="group_id">Group ID</SelectItem>
                            <SelectItem value="all">All Methods</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      <div>
                        <Label className="text-sm">Agent List (Comma separated)</Label>
                        <Input
                          value={settings.agentNotifications.agentList.join(
                            ", ",
                          )}
                          onChange={(e) =>
                            handleSettingChange("agentNotifications", {
                              ...settings.agentNotifications,
                              agentList: e.target.value
                                .split(", ")
                                .filter(Boolean),
                            })
                          }
                          placeholder="+60123456780, +60123456781"
                          className="text-sm"
                        />
                      </div>

                      <div>
                        <Label className="text-sm">Message to Agent</Label>
                        <Textarea
                          value={settings.agentNotifications.notifyMessage}
                          onChange={(e) =>
                            handleSettingChange("agentNotifications", {
                              ...settings.agentNotifications,
                              notifyMessage: e.target.value,
                            })
                          }
                          rows={3}
                          placeholder="[ALERT - HUMAN TAKEOVER]\nPelanggan memerlukan bantuan manusia..."
                          className="text-sm"
                        />
                      </div>

                      <div>
                        <Label className="text-sm">Message to Customer</Label>
                        <Textarea
                          value={settings.agentNotifications.userMessage}
                          onChange={(e) =>
                            handleSettingChange("agentNotifications", {
                              ...settings.agentNotifications,
                              userMessage: e.target.value,
                            })
                          }
                          rows={2}
                          placeholder="Kami sedang menghubungkan anda dengan agen manusia..."
                          className="text-sm"
                        />
                      </div>
                    </div>
                  </div>
                </>
              )}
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
                <Textarea
                  id="systemPrompt"
                  value={settings.systemPrompt}
                  onChange={(e) =>
                    handleSettingChange("systemPrompt", e.target.value)
                  }
                  rows={6}
                  placeholder="Arahan sistem untuk AI..."
                />
                <p className="text-xs text-gray-500">
                  Arahan asas yang akan diberikan kepada AI untuk setiap
                  perbualan. Includes Human Takeover instructions.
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

          {/* AI Actions */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Brain className="h-5 w-5 text-purple-600" />
                <span>AI Actions</span>
              </CardTitle>
              <CardDescription>
                Configure AI-powered actions that your chatbot can perform
                automatically
              </CardDescription>
            </CardHeader>
            <CardContent className="p-4 sm:p-6">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 sm:gap-4">
                {aiActions.map((action) => {
                  const Icon = action.icon;
                  return (
                    <div
                      key={action.id}
                      className="border border-gray-200 rounded-lg p-3 sm:p-4 hover:shadow-md transition-shadow"
                    >
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex items-start space-x-2 sm:space-x-3 flex-1 min-w-0">
                          <div className="p-1.5 sm:p-2 bg-purple-100 rounded-lg flex-shrink-0">
                            <Icon className="h-4 w-4 sm:h-5 sm:w-5 text-purple-600" />
                          </div>
                          <div className="min-w-0 flex-1">
                            <h3 className="font-semibold text-gray-900 text-sm sm:text-base">
                              {action.name}
                            </h3>
                            <p className="text-xs text-gray-600">
                              {action.description}
                            </p>
                          </div>
                        </div>
                        <Badge
                          variant={
                            action.status === "active" ? "default" : "secondary"
                          }
                          className={`text-xs flex-shrink-0 ml-2 ${
                            action.status === "active"
                              ? "bg-green-100 text-green-800"
                              : ""
                          }`}
                        >
                          {action.status}
                        </Badge>
                      </div>

                      <div className="mb-3">
                        <h4 className="text-xs font-medium text-gray-700 mb-2">
                          Trigger Keywords:
                        </h4>
                        <div className="flex flex-wrap gap-1">
                          {action.triggers.slice(0, 3).map((trigger, index) => (
                            <span
                              key={index}
                              className="px-2 py-1 text-xs bg-blue-100 text-blue-800 rounded-full"
                            >
                              {trigger}
                            </span>
                          ))}
                          {action.triggers.length > 3 && (
                            <span className="px-2 py-1 text-xs bg-gray-100 text-gray-600 rounded-full">
                              +{action.triggers.length - 3} more
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center justify-between">
                        <button className="text-xs text-blue-600 hover:text-blue-800 font-medium">
                          Configure
                        </button>
                        <Switch
                          checked={action.status === "active"}
                          onCheckedChange={(checked) => {
                            if (action.id === 5) {
                              handleSettingChange(
                                "humanTakeoverEnabled",
                                checked,
                              );
                            }
                          }}
                          disabled={action.id !== 5}
                        />
                      </div>
                    </div>
                  );
                })}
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
            <CardContent className="p-4 sm:p-6">
              <div className="flex flex-col sm:flex-row gap-3 sm:space-x-4 sm:gap-0">
                <Dialog open={isHistoryOpen} onOpenChange={setIsHistoryOpen}>
                  <DialogTrigger asChild>
                    <Button variant="outline" className="flex-1 text-xs sm:text-sm">
                      <History className="h-3 w-3 sm:h-4 sm:w-4 mr-2" />
                      View History
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="max-w-[95vw] sm:max-w-4xl max-h-[80vh]">
                    <DialogHeader>
                      <DialogTitle className="text-base sm:text-lg">AI Conversation History</DialogTitle>
                    </DialogHeader>
                    <ScrollArea className="h-[60vh]">
                      <div className="space-y-3 sm:space-y-4">
                        {history.map((item) => (
                          <div key={item.id} className="border rounded-lg p-3 sm:p-4">
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-2 gap-2">
                              <div className="flex items-center space-x-2">
                                <Badge variant="outline" className="text-xs">{item.model}</Badge>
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
                                <p className="text-xs sm:text-sm font-medium text-blue-600">
                                  Query:
                                </p>
                                <p className="text-xs sm:text-sm">{item.query}</p>
                              </div>
                              <div>
                                <p className="text-xs sm:text-sm font-medium text-green-600">
                                  Response:
                                </p>
                                <p className="text-xs sm:text-sm">{item.response}</p>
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
                  className="flex-1 text-red-600 border-red-200 hover:bg-red-50 text-xs sm:text-sm"
                >
                  <Trash2 className="h-3 w-3 sm:h-4 sm:w-4 mr-2" />
                  <span className="hidden sm:inline">Clear AI History</span>
                  <span className="sm:hidden">Clear History</span>
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-4 sm:space-y-6">
          {/* Usage Stats */}
          <Card>
            <CardHeader className="p-4 sm:p-6">
              <CardTitle className="text-base sm:text-lg">Usage Statistics</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 sm:space-y-4 p-4 sm:p-6">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs sm:text-sm font-medium">Token Usage</span>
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
                <span className="text-xs sm:text-sm font-medium">Requests Today</span>
                <span className="text-xs sm:text-sm">{usage.requestsToday}</span>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-xs sm:text-sm font-medium">Avg Response Time</span>
                <span className="text-xs sm:text-sm">{usage.responseTime}s</span>
              </div>
            </CardContent>
          </Card>

          {/* Status */}
          <Card>
            <CardHeader className="p-4 sm:p-6">
              <CardTitle className="text-base sm:text-lg">System Status</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 p-4 sm:p-6">
              <div className="flex items-center justify-between">
                <span className="text-xs sm:text-sm">AI Service</span>
                <div className="flex items-center space-x-2">
                  <div className="h-2 w-2 bg-green-500 rounded-full"></div>
                  <span className="text-xs text-green-600">Online</span>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-xs sm:text-sm">API Connection</span>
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
                <span className="text-xs sm:text-sm">Auto Reply</span>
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

              <div className="flex items-center justify-between">
                <span className="text-xs sm:text-sm">Human Takeover</span>
                <div className="flex items-center space-x-2">
                  <div
                    className={`h-2 w-2 rounded-full ${
                      settings.humanTakeoverEnabled
                        ? "bg-green-500"
                        : "bg-gray-400"
                    }`}
                  ></div>
                  <span
                    className={`text-xs ${
                      settings.humanTakeoverEnabled
                        ? "text-green-600"
                        : "text-gray-500"
                    }`}
                  >
                    {settings.humanTakeoverEnabled ? "Enabled" : "Disabled"}
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Quick Actions */}
          <Card>
            <CardHeader className="p-4 sm:p-6">
              <CardTitle className="text-base sm:text-lg">Quick Actions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 p-4 sm:p-6">
              <Button
                variant="outline"
                size="sm"
                className="w-full justify-start text-xs sm:text-sm"
              >
                <MessageCircle className="h-3 w-3 sm:h-4 sm:w-4 mr-2" />
                Test AI Response
              </Button>
              <Button
                variant="outline"
                size="sm"
                className="w-full justify-start text-xs sm:text-sm"
              >
                <Activity className="h-3 w-3 sm:h-4 sm:w-4 mr-2" />
                View Analytics
              </Button>
              <Button
                variant="outline"
                size="sm"
                className="w-full justify-start text-xs sm:text-sm"
                onClick={() =>
                  setSettings((prev) => ({
                    ...prev,
                    botPaused: !prev.botPaused,
                  }))
                }
              >
                {settings.botPaused ? (
                  <>
                    <Play className="h-3 w-3 sm:h-4 sm:w-4 mr-2" />
                    Resume Bot
                  </>
                ) : (
                  <>
                    <Pause className="h-3 w-3 sm:h-4 sm:w-4 mr-2" />
                    Pause Bot
                  </>
                )}
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default AIActions;

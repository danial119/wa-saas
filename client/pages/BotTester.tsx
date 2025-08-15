import React, { useState } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import {
  Bot,
  Send,
  MessageSquare,
  Settings,
  Play,
  Pause,
  RotateCcw,
  CheckCircle,
  AlertCircle,
  Clock,
  User,
  Zap,
} from "lucide-react";
import { toast } from "sonner";

interface Message {
  id: number;
  text: string;
  sender: "user" | "bot";
  timestamp: string;
  status?: "sent" | "delivered" | "failed";
}

export default function BotTester() {
  const [isConnected, setIsConnected] = useState(true);
  const [isTesting, setIsTesting] = useState(false);
  const [testMessage, setTestMessage] = useState("");
  const [selectedContact, setSelectedContact] = useState("+60123456789");
  const [testType, setTestType] = useState("manual");
  const [autoReplyEnabled, setAutoReplyEnabled] = useState(true);
  const [webhookUrl, setWebhookUrl] = useState("https://wasapobot.my/webhook");

  const [messages, setMessages] = useState<Message[]>([
    {
      id: 1,
      text: "Halo, saya nak tanya tentang produk anda",
      sender: "user",
      timestamp: "14:30",
      status: "delivered",
    },
    {
      id: 2,
      text: "Selamat datang! Terima kasih kerana menghubungi kami. Saya adalah bot automatik yang sedia membantu anda. Boleh beritahu saya produk apa yang anda cari?",
      sender: "bot",
      timestamp: "14:30",
      status: "delivered",
    },
    {
      id: 3,
      text: "Saya berminat dengan pakej Pro",
      sender: "user",
      timestamp: "14:32",
      status: "delivered",
    },
  ]);

  const [testScenarios] = useState([
    {
      id: 1,
      name: "Pertanyaan Produk",
      description: "Uji respons untuk pertanyaan produk",
      messages: [
        "Apa produk yang ada?",
        "Boleh bagi harga?",
        "Ada diskaun tak?",
      ],
    },
    {
      id: 2,
      name: "Sokongan Teknikal",
      description: "Uji respons untuk masalah teknikal",
      messages: [
        "Bot saya tak berfungsi",
        "Macam mana nak setup?",
        "Ada error message",
      ],
    },
    {
      id: 3,
      name: "Maklumat Umum",
      description: "Uji respons untuk maklumat am",
      messages: [
        "Apa itu WasapObot?",
        "Macam mana cara daftar?",
        "Berapa harga langganan?",
      ],
    },
  ]);

  const [webhookLogs] = useState([
    {
      id: 1,
      timestamp: "2024-12-14 14:35:22",
      method: "POST",
      url: "/webhook/message",
      status: 200,
      response: "Message processed successfully",
    },
    {
      id: 2,
      timestamp: "2024-12-14 14:33:15",
      method: "POST",
      url: "/webhook/status",
      status: 200,
      response: "Status updated",
    },
    {
      id: 3,
      timestamp: "2024-12-14 14:30:45",
      method: "POST",
      url: "/webhook/message",
      status: 500,
      response: "Internal server error",
    },
  ]);

  const handleSendMessage = async () => {
    if (!testMessage.trim()) {
      toast.error("Sila masukkan mesej");
      return;
    }

    const userMessage: Message = {
      id: messages.length + 1,
      text: testMessage,
      sender: "user",
      timestamp: new Date().toLocaleTimeString("en-US", {
        hour12: false,
        hour: "2-digit",
        minute: "2-digit",
      }),
      status: "sent",
    };

    setMessages([...messages, userMessage]);
    setTestMessage("");
    setIsTesting(true);

    // Simulate bot processing
    setTimeout(() => {
      const botResponse: Message = {
        id: messages.length + 2,
        text: generateBotResponse(testMessage),
        sender: "bot",
        timestamp: new Date().toLocaleTimeString("en-US", {
          hour12: false,
          hour: "2-digit",
          minute: "2-digit",
        }),
        status: "delivered",
      };

      setMessages((prev) => [...prev, botResponse]);
      setIsTesting(false);
    }, 2000);
  };

  const generateBotResponse = (input: string): string => {
    const responses = [
      "Terima kasih atas pertanyaan anda. Saya sedang memproses maklumat yang diperlukan...",
      "Saya faham keperluan anda. Biar saya bantu anda dengan maklumat yang tepat.",
      "Itu soalan yang bagus! Berdasarkan sistem kami, berikut adalah jawapannya...",
      "Saya telah memeriksa data kami dan dapat memberikan maklumat berikut...",
    ];

    return responses[Math.floor(Math.random() * responses.length)];
  };

  const runScenarioTest = async (scenario: any) => {
    setIsTesting(true);
    toast.info(`Menjalankan ujian: ${scenario.name}`);

    for (let i = 0; i < scenario.messages.length; i++) {
      const message = scenario.messages[i];

      // Add user message
      const userMessage: Message = {
        id: messages.length + i * 2 + 1,
        text: message,
        sender: "user",
        timestamp: new Date().toLocaleTimeString("en-US", {
          hour12: false,
          hour: "2-digit",
          minute: "2-digit",
        }),
        status: "sent",
      };

      setMessages((prev) => [...prev, userMessage]);

      // Wait and add bot response
      await new Promise((resolve) => setTimeout(resolve, 1500));

      const botResponse: Message = {
        id: messages.length + i * 2 + 2,
        text: generateBotResponse(message),
        sender: "bot",
        timestamp: new Date().toLocaleTimeString("en-US", {
          hour12: false,
          hour: "2-digit",
          minute: "2-digit",
        }),
        status: "delivered",
      };

      setMessages((prev) => [...prev, botResponse]);

      await new Promise((resolve) => setTimeout(resolve, 1000));
    }

    setIsTesting(false);
    toast.success(`Ujian ${scenario.name} selesai`);
  };

  const clearChat = () => {
    setMessages([]);
    toast.info("Chat history cleared");
  };

  const testWebhook = async () => {
    toast.info("Testing webhook connection...");

    // Simulate webhook test
    setTimeout(() => {
      toast.success("Webhook test successful");
    }, 2000);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">WasapBot Tester</h2>
          <p className="text-muted-foreground">
            Uji dan debug sistem AI chatbot WhatsApp
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant={isConnected ? "default" : "destructive"}>
            {isConnected ? "Connected" : "Disconnected"}
          </Badge>
          <Button variant="outline" onClick={testWebhook}>
            Test Webhook
          </Button>
        </div>
      </div>

      <Tabs defaultValue="chat" className="space-y-6">
        <TabsList>
          <TabsTrigger value="chat" className="flex items-center gap-2">
            <MessageSquare className="h-4 w-4" />
            Chat Simulator
          </TabsTrigger>
          <TabsTrigger value="scenarios" className="flex items-center gap-2">
            <Play className="h-4 w-4" />
            Test Scenarios
          </TabsTrigger>
          <TabsTrigger value="webhook" className="flex items-center gap-2">
            <Zap className="h-4 w-4" />
            Webhook Logs
          </TabsTrigger>
          <TabsTrigger value="settings" className="flex items-center gap-2">
            <Settings className="h-4 w-4" />
            Test Settings
          </TabsTrigger>
        </TabsList>

        <TabsContent value="chat">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2">
              <Card>
                <CardHeader>
                  <div className="flex justify-between items-center">
                    <CardTitle>Chat Simulator</CardTitle>
                    <div className="flex gap-2">
                      <Button size="sm" variant="outline" onClick={clearChat}>
                        <RotateCcw className="h-4 w-4 mr-1" />
                        Clear
                      </Button>
                    </div>
                  </div>
                  <CardDescription>
                    Simulasi perbualan dengan AI chatbot
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {/* Chat Area */}
                    <ScrollArea className="h-96 w-full border rounded-md p-4">
                      <div className="space-y-4">
                        {messages.map((message) => (
                          <div
                            key={message.id}
                            className={`flex ${
                              message.sender === "user"
                                ? "justify-end"
                                : "justify-start"
                            }`}
                          >
                            <div
                              className={`max-w-xs lg:max-w-md px-4 py-2 rounded-lg ${
                                message.sender === "user"
                                  ? "bg-primary text-primary-foreground"
                                  : "bg-muted text-muted-foreground"
                              }`}
                            >
                              <div className="flex items-center gap-2 mb-1">
                                {message.sender === "user" ? (
                                  <User className="h-3 w-3" />
                                ) : (
                                  <Bot className="h-3 w-3" />
                                )}
                                <span className="text-xs font-medium">
                                  {message.sender === "user"
                                    ? "User"
                                    : "WasapObot"}
                                </span>
                                <span className="text-xs opacity-70">
                                  {message.timestamp}
                                </span>
                              </div>
                              <p className="text-sm">{message.text}</p>
                              {message.status && (
                                <div className="flex justify-end mt-1">
                                  {message.status === "delivered" && (
                                    <CheckCircle className="h-3 w-3 text-green-500" />
                                  )}
                                  {message.status === "sent" && (
                                    <Clock className="h-3 w-3 text-yellow-500" />
                                  )}
                                  {message.status === "failed" && (
                                    <AlertCircle className="h-3 w-3 text-red-500" />
                                  )}
                                </div>
                              )}
                            </div>
                          </div>
                        ))}
                        {isTesting && (
                          <div className="flex justify-start">
                            <div className="bg-muted text-muted-foreground px-4 py-2 rounded-lg">
                              <div className="flex items-center gap-2">
                                <Bot className="h-3 w-3" />
                                <span className="text-xs">
                                  WasapObot is typing...
                                </span>
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    </ScrollArea>

                    {/* Message Input */}
                    <div className="flex gap-2">
                      <Input
                        placeholder="Taip mesej untuk diuji..."
                        value={testMessage}
                        onChange={(e) => setTestMessage(e.target.value)}
                        onKeyPress={(e) =>
                          e.key === "Enter" && handleSendMessage()
                        }
                        disabled={isTesting}
                      />
                      <Button
                        onClick={handleSendMessage}
                        disabled={isTesting || !testMessage.trim()}
                      >
                        <Send className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            <div>
              <Card>
                <CardHeader>
                  <CardTitle>Test Controls</CardTitle>
                  <CardDescription>Kawalan untuk ujian chatbot</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <Label>Test Contact</Label>
                    <Select
                      value={selectedContact}
                      onValueChange={setSelectedContact}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="+60123456789">
                          +60123456789
                        </SelectItem>
                        <SelectItem value="+60198765432">
                          +60198765432
                        </SelectItem>
                        <SelectItem value="+60167890123">
                          +60167890123
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="flex items-center justify-between">
                    <Label>Auto Reply</Label>
                    <Switch
                      checked={autoReplyEnabled}
                      onCheckedChange={setAutoReplyEnabled}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label>Test Type</Label>
                    <Select value={testType} onValueChange={setTestType}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="manual">Manual Test</SelectItem>
                        <SelectItem value="automated">
                          Automated Test
                        </SelectItem>
                        <SelectItem value="load">Load Test</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="pt-4 border-t">
                    <h4 className="font-medium mb-2">Quick Actions</h4>
                    <div className="space-y-2">
                      <Button
                        variant="outline"
                        className="w-full justify-start"
                        size="sm"
                      >
                        Test Welcome Message
                      </Button>
                      <Button
                        variant="outline"
                        className="w-full justify-start"
                        size="sm"
                      >
                        Test Error Handling
                      </Button>
                      <Button
                        variant="outline"
                        className="w-full justify-start"
                        size="sm"
                      >
                        Test Handoff to Human
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="scenarios">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {testScenarios.map((scenario) => (
              <Card key={scenario.id}>
                <CardHeader>
                  <CardTitle className="text-lg">{scenario.name}</CardTitle>
                  <CardDescription>{scenario.description}</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div>
                      <Label className="text-sm font-medium">
                        Test Messages:
                      </Label>
                      <ul className="mt-1 space-y-1">
                        {scenario.messages.map((msg, index) => (
                          <li
                            key={index}
                            className="text-sm text-muted-foreground"
                          >
                            • {msg}
                          </li>
                        ))}
                      </ul>
                    </div>
                    <Button
                      className="w-full"
                      onClick={() => runScenarioTest(scenario)}
                      disabled={isTesting}
                    >
                      <Play className="h-4 w-4 mr-2" />
                      Run Test
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="webhook">
          <Card>
            <CardHeader>
              <CardTitle>Webhook Activity Logs</CardTitle>
              <CardDescription>
                Monitor webhook requests and responses
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {webhookLogs.map((log) => (
                  <div key={log.id} className="border rounded-lg p-4">
                    <div className="flex justify-between items-start mb-2">
                      <div className="flex items-center gap-2">
                        <Badge
                          variant={
                            log.status === 200 ? "default" : "destructive"
                          }
                        >
                          {log.method}
                        </Badge>
                        <span className="font-mono text-sm">{log.url}</span>
                      </div>
                      <div className="text-right">
                        <Badge
                          variant={
                            log.status === 200 ? "default" : "destructive"
                          }
                        >
                          {log.status}
                        </Badge>
                        <p className="text-xs text-muted-foreground mt-1">
                          {log.timestamp}
                        </p>
                      </div>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      {log.response}
                    </p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="settings">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Test Environment</CardTitle>
                <CardDescription>
                  Konfigurasi persekitaran ujian
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="webhook-url">Webhook URL</Label>
                  <Input
                    id="webhook-url"
                    value={webhookUrl}
                    onChange={(e) => setWebhookUrl(e.target.value)}
                    placeholder="https://wasapobot.my/webhook"
                  />
                </div>

                <div className="flex items-center justify-between">
                  <Label>Debug Mode</Label>
                  <Switch defaultChecked />
                </div>

                <div className="flex items-center justify-between">
                  <Label>Log All Messages</Label>
                  <Switch defaultChecked />
                </div>

                <div className="flex items-center justify-between">
                  <Label>Simulate Delays</Label>
                  <Switch />
                </div>

                <Button className="w-full">Save Settings</Button>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>System Status</CardTitle>
                <CardDescription>Status sistem dan diagnosa</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span>Bot Service</span>
                    <Badge className="bg-green-100 text-green-800">
                      Online
                    </Badge>
                  </div>
                  <div className="flex justify-between items-center">
                    <span>WhatsApp API</span>
                    <Badge className="bg-green-100 text-green-800">
                      Connected
                    </Badge>
                  </div>
                  <div className="flex justify-between items-center">
                    <span>Database</span>
                    <Badge className="bg-green-100 text-green-800">
                      Healthy
                    </Badge>
                  </div>
                  <div className="flex justify-between items-center">
                    <span>AI Model</span>
                    <Badge className="bg-green-100 text-green-800">Ready</Badge>
                  </div>
                  <div className="flex justify-between items-center">
                    <span>Webhook</span>
                    <Badge variant="outline">Testing</Badge>
                  </div>
                </div>

                <div className="pt-4 border-t">
                  <h4 className="font-medium mb-2">Performance</h4>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span>Response Time</span>
                      <span>1.2s avg</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Success Rate</span>
                      <span>98.5%</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Uptime</span>
                      <span>99.9%</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}

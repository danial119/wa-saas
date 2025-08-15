import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { Label } from "../ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../ui/select";
import { Badge } from "../ui/badge";
import { Alert, AlertDescription } from "../ui/alert";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../ui/tabs";
import { 
  Key, 
  Brain, 
  CheckCircle, 
  AlertCircle, 
  Copy, 
  Eye, 
  EyeOff,
  Zap,
  DollarSign,
  Clock
} from "lucide-react";

export function AISetupGuide() {
  const [apiKey, setApiKey] = useState("sk-2a455f522aeb4dd385a6777e125e724a");
  const [selectedModel, setSelectedModel] = useState("deepseek-chat");
  const [showApiKey, setShowApiKey] = useState(false);
  const [isConnected, setIsConnected] = useState(false);

  const aiModels = [
    {
      id: "deepseek-chat",
      name: "DeepSeek Chat",
      description: "Terbaik untuk customer service",
      cost: "RM0.60 per 1000 mesej",
      speed: "Pantas (1-2 saat)",
      language: "Bagus untuk Bahasa Malaysia",
      recommended: true,
    },
    {
      id: "deepseek-coder", 
      name: "DeepSeek Coder",
      description: "Untuk support teknikal/IT",
      cost: "RM0.60 per 1000 mesej",
      speed: "Pantas (1-2 saat)",
      language: "Technical support",
      recommended: false,
    },
    {
      id: "gpt-4o-mini",
      name: "GPT-4o Mini",
      description: "OpenAI model (mahal sikit)",
      cost: "RM6.00 per 1000 mesej",
      speed: "Sederhana (2-3 saat)",
      language: "Excellent semua bahasa",
      recommended: false,
    }
  ];

  const testConnection = async () => {
    try {
      // Simulate API test
      const response = await fetch('/api/deepseek/test', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      
      if (response.ok) {
        setIsConnected(true);
      }
    } catch (error) {
      console.error('Connection test failed:', error);
    }
  };

  const copyApiKey = () => {
    navigator.clipboard.writeText(apiKey);
  };

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h2 className="text-2xl font-bold mb-2">🤖 Setup AI untuk WhatsApp Bot</h2>
        <p className="text-muted-foreground">
          Ikut langkah mudah ni untuk activate AI responses
        </p>
      </div>

      <Tabs defaultValue="api-key" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="api-key">1. API Key</TabsTrigger>
          <TabsTrigger value="model">2. Pilih Model</TabsTrigger>
          <TabsTrigger value="test">3. Test</TabsTrigger>
        </TabsList>

        {/* Tab 1: API Key Setup */}
        <TabsContent value="api-key" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Key className="w-5 h-5" />
                API Key Setup
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <Alert>
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>
                  <strong>Good news!</strong> API key anda dah setup: <code>sk-2a45...24a</code>
                </AlertDescription>
              </Alert>

              <div className="space-y-2">
                <Label htmlFor="api-key">DeepSeek API Key</Label>
                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <Input
                      id="api-key"
                      type={showApiKey ? "text" : "password"}
                      value={apiKey}
                      onChange={(e) => setApiKey(e.target.value)}
                      placeholder="sk-xxxxxxxxxxxxxxxxx"
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="absolute right-0 top-0 h-full px-3"
                      onClick={() => setShowApiKey(!showApiKey)}
                    >
                      {showApiKey ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </Button>
                  </div>
                  <Button variant="outline" size="icon" onClick={copyApiKey}>
                    <Copy className="h-4 w-4" />
                  </Button>
                </div>
                <p className="text-sm text-muted-foreground">
                  API key ni macam password untuk guna AI. Dah ada dalam sistem.
                </p>
              </div>

              <div className="bg-green-50 p-4 rounded-lg">
                <h4 className="font-medium text-green-800 mb-2">✅ Apa yang API Key buat:</h4>
                <ul className="text-sm text-green-700 space-y-1">
                  <li>• Membolehkan bot jawab soalan pelanggan secara auto</li>
                  <li>• AI faham Bahasa Malaysia dan English</li>
                  <li>• Jawapan berdasarkan context business anda</li>
                  <li>• Boleh handle 1000+ pelanggan serentak</li>
                </ul>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Tab 2: Model Selection */}
        <TabsContent value="model" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Brain className="w-5 h-5" />
                Pilih AI Model
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>AI Model untuk WhatsApp Bot</Label>
                <Select value={selectedModel} onValueChange={setSelectedModel}>
                  <SelectTrigger>
                    <SelectValue placeholder="Pilih AI model" />
                  </SelectTrigger>
                  <SelectContent>
                    {aiModels.map((model) => (
                      <SelectItem key={model.id} value={model.id}>
                        <div className="flex items-center gap-2">
                          {model.name}
                          {model.recommended && (
                            <Badge variant="secondary" className="text-xs">Recommended</Badge>
                          )}
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Model Details */}
              <div className="grid gap-4">
                {aiModels.map((model) => (
                  <Card 
                    key={model.id} 
                    className={`${selectedModel === model.id ? 'ring-2 ring-primary' : ''} cursor-pointer`}
                    onClick={() => setSelectedModel(model.id)}
                  >
                    <CardContent className="p-4">
                      <div className="flex justify-between items-start mb-2">
                        <div>
                          <h4 className="font-medium flex items-center gap-2">
                            {model.name}
                            {model.recommended && (
                              <Badge className="bg-green-100 text-green-800">Best Choice</Badge>
                            )}
                          </h4>
                          <p className="text-sm text-muted-foreground">{model.description}</p>
                        </div>
                      </div>
                      
                      <div className="grid grid-cols-3 gap-4 mt-3 text-sm">
                        <div className="flex items-center gap-1">
                          <DollarSign className="w-4 h-4 text-green-600" />
                          <span>{model.cost}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <Clock className="w-4 h-4 text-blue-600" />
                          <span>{model.speed}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <Zap className="w-4 h-4 text-purple-600" />
                          <span>{model.language}</span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>

              <Alert>
                <Brain className="h-4 w-4" />
                <AlertDescription>
                  <strong>Recommendation:</strong> Guna DeepSeek Chat untuk mula. 
                  Murah dan power untuk customer service Malaysia!
                </AlertDescription>
              </Alert>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Tab 3: Test Connection */}
        <TabsContent value="test" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CheckCircle className="w-5 h-5" />
                Test AI Connection
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="text-center space-y-4">
                <Button 
                  onClick={testConnection}
                  className="w-full"
                  size="lg"
                >
                  <Zap className="w-4 h-4 mr-2" />
                  Test AI Connection
                </Button>

                {isConnected && (
                  <Alert>
                    <CheckCircle className="h-4 w-4" />
                    <AlertDescription>
                      🎉 <strong>Berjaya!</strong> AI dah ready untuk jawab pelanggan WhatsApp anda!
                    </AlertDescription>
                  </Alert>
                )}
              </div>

              <div className="bg-blue-50 p-4 rounded-lg">
                <h4 className="font-medium text-blue-800 mb-2">🚀 Lepas ni apa?</h4>
                <ol className="text-sm text-blue-700 space-y-2">
                  <li>1. Pergi ke <strong>WhatsApp Settings</strong> untuk connect phone</li>
                  <li>2. Set system prompt dalam <strong>Chatbot Rules</strong></li>
                  <li>3. Test dengan customer atau dalam <strong>Bot Tester</strong></li>
                  <li>4. AI akan auto reply semua mesej WhatsApp!</li>
                </ol>
              </div>

              <div className="border rounded-lg p-4">
                <h4 className="font-medium mb-2">💡 Contoh Penggunaan:</h4>
                <div className="space-y-2 text-sm">
                  <div className="flex">
                    <span className="text-muted-foreground w-20">Pelanggan:</span>
                    <span>"Berapa harga produk A?"</span>
                  </div>
                  <div className="flex">
                    <span className="text-muted-foreground w-20">AI Bot:</span>
                    <span>"Produk A harga RM50. Ada diskaun 10% untuk pembelian hari ini!"</span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

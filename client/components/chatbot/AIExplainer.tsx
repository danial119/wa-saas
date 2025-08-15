import React, { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "../ui/dialog";
import { Button } from "../ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";
import { Badge } from "../ui/badge";
import { Alert, AlertDescription } from "../ui/alert";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../ui/tabs";
import { 
  HelpCircle, 
  Key, 
  Brain, 
  MessageSquare, 
  DollarSign, 
  Zap, 
  CheckCircle, 
  AlertCircle,
  ArrowRight,
  Users,
  Phone,
  Bot
} from "lucide-react";

export function AIExplainer() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm" className="text-blue-600 border-blue-300">
          <HelpCircle className="w-4 h-4 mr-1" />
          AI API Key & Model - Macam Mana Guna?
        </Button>
      </DialogTrigger>
      
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-xl">
            🤖 AI API Key & Model - Panduan Mudah
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Quick Status */}
          <Alert className="border-green-200 bg-green-50">
            <CheckCircle className="h-4 w-4 text-green-600" />
            <AlertDescription>
              <strong className="text-green-800">Good News!</strong> 
              <span className="text-green-700"> AI anda dah setup dan ready untuk customer WhatsApp! ✅</span>
            </AlertDescription>
          </Alert>

          <Tabs defaultValue="what" className="w-full">
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="what">Apa Itu?</TabsTrigger>
              <TabsTrigger value="how">Macam Mana?</TabsTrigger>
              <TabsTrigger value="current">Setup Semasa</TabsTrigger>
              <TabsTrigger value="cost">Kos & Savings</TabsTrigger>
            </TabsList>

            {/* Tab 1: What is API Key & Model */}
            <TabsContent value="what" className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-lg">
                      <Key className="w-5 h-5 text-blue-600" />
                      API Key
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      <p className="text-sm text-muted-foreground">
                        API Key macam <strong>password</strong> untuk guna AI service.
                      </p>
                      <div className="bg-blue-50 p-3 rounded">
                        <p className="text-sm text-blue-800">
                          <strong>Analogi:</strong> Macam kad member untuk masuk gym. 
                          Tanpa kad, tak boleh guna equipment!
                        </p>
                      </div>
                      <div className="text-sm">
                        <strong>Format:</strong> <code className="bg-gray-100 px-1">sk-xxxxxxx</code>
                        <br />
                        <strong>Anda punya:</strong> <code className="bg-green-100 px-1 text-green-800">sk-2a45...724a ✅</code>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-lg">
                      <Brain className="w-5 h-5 text-purple-600" />
                      AI Model
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      <p className="text-sm text-muted-foreground">
                        AI Model adalah <strong>"otak"</strong> yang jawab pelanggan anda.
                      </p>
                      <div className="bg-purple-50 p-3 rounded">
                        <p className="text-sm text-purple-800">
                          <strong>Analogi:</strong> Macam hire staff yang pandai berbeza-beza. 
                          Ada yang pandai BM, ada yang pandai technical!
                        </p>
                      </div>
                      <div className="text-sm">
                        <strong>Anda guna:</strong> <span className="text-green-600">DeepSeek Chat</span>
                        <br />
                        <strong>Kelebihan:</strong> Pandai BM + Murah + Pantas ⚡
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            {/* Tab 2: How it works */}
            <TabsContent value="how" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle>🔄 Process Flow - Macam Mana Berfungsi</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {/* Step by step flow */}
                    <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 bg-blue-600 text-white rounded-full flex items-center justify-center text-sm font-bold">1</div>
                        <div>
                          <div className="font-medium">Pelanggan WhatsApp</div>
                          <div className="text-sm text-muted-foreground">Hantar mesej: "Berapa harga produk A?"</div>
                        </div>
                      </div>
                      <ArrowRight className="w-5 h-5 text-gray-400" />
                    </div>

                    <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 bg-green-600 text-white rounded-full flex items-center justify-center text-sm font-bold">2</div>
                        <div>
                          <div className="font-medium">Your WhatsApp Bot</div>
                          <div className="text-sm text-muted-foreground">Terima mesej dan hantar ke AI</div>
                        </div>
                      </div>
                      <ArrowRight className="w-5 h-5 text-gray-400" />
                    </div>

                    <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 bg-purple-600 text-white rounded-full flex items-center justify-center text-sm font-bold">3</div>
                        <div>
                          <div className="font-medium">DeepSeek AI (guna API Key)</div>
                          <div className="text-sm text-muted-foreground">Generate jawapan yang smart dan relevan</div>
                        </div>
                      </div>
                      <ArrowRight className="w-5 h-5 text-gray-400" />
                    </div>

                    <div className="flex items-center justify-between p-4 bg-green-50 rounded-lg border border-green-200">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 bg-green-600 text-white rounded-full flex items-center justify-center text-sm font-bold">4</div>
                        <div>
                          <div className="font-medium text-green-800">Pelanggan Dapat Jawapan</div>
                          <div className="text-sm text-green-700">"Produk A harga RM50. Ada diskaun 10% hari ni!"</div>
                        </div>
                      </div>
                      <CheckCircle className="w-5 h-5 text-green-600" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Tab 3: Current Setup */}
            <TabsContent value="current" className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Card className="border-green-200 bg-green-50">
                  <CardContent className="p-4">
                    <div className="flex items-center gap-2 mb-2">
                      <Key className="w-4 h-4 text-green-600" />
                      <span className="font-medium text-green-800">API Key Status</span>
                    </div>
                    <div className="text-sm">
                      <div className="text-green-700">✅ Active & Working</div>
                      <div className="text-gray-600 mt-1">sk-2a45...724a</div>
                    </div>
                  </CardContent>
                </Card>

                <Card className="border-blue-200 bg-blue-50">
                  <CardContent className="p-4">
                    <div className="flex items-center gap-2 mb-2">
                      <Brain className="w-4 h-4 text-blue-600" />
                      <span className="font-medium text-blue-800">AI Model</span>
                    </div>
                    <div className="text-sm">
                      <div className="text-blue-700">✅ DeepSeek Chat</div>
                      <div className="text-gray-600 mt-1">Best for Malaysia 🇲🇾</div>
                    </div>
                  </CardContent>
                </Card>

                <Card className="border-purple-200 bg-purple-50">
                  <CardContent className="p-4">
                    <div className="flex items-center gap-2 mb-2">
                      <Zap className="w-4 h-4 text-purple-600" />
                      <span className="font-medium text-purple-800">Performance</span>
                    </div>
                    <div className="text-sm">
                      <div className="text-purple-700">✅ Fast & Accurate</div>
                      <div className="text-gray-600 mt-1">1-2 saat response</div>
                    </div>
                  </CardContent>
                </Card>
              </div>

              <Alert>
                <CheckCircle className="h-4 w-4" />
                <AlertDescription>
                  <strong>Setup Complete!</strong> AI anda dah ready untuk handle customer WhatsApp. 
                  Boleh terus guna atau tukar model jika perlu.
                </AlertDescription>
              </Alert>
            </TabsContent>

            {/* Tab 4: Cost & Savings */}
            <TabsContent value="cost" className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Card className="border-green-200 bg-green-50">
                  <CardHeader>
                    <CardTitle className="text-green-800">💰 Current Cost (DeepSeek)</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      <div className="text-2xl font-bold text-green-700">RM0.60</div>
                      <div className="text-sm text-green-600">per 1,000 mesej</div>
                      <div className="text-xs text-gray-600">
                        Example: 10,000 pelanggan/bulan = RM6 sahaja!
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card className="border-red-200 bg-red-50">
                  <CardHeader>
                    <CardTitle className="text-red-800">💸 If Using GPT-4</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      <div className="text-2xl font-bold text-red-700">RM6.00</div>
                      <div className="text-sm text-red-600">per 1,000 mesej</div>
                      <div className="text-xs text-gray-600">
                        Example: 10,000 pelanggan/bulan = RM60!
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>

              <Card className="border-blue-200 bg-blue-50">
                <CardHeader>
                  <CardTitle className="text-blue-800">🎉 Your Savings dengan DeepSeek</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-3 gap-4 text-center">
                    <div>
                      <div className="text-2xl font-bold text-blue-700">10x</div>
                      <div className="text-sm text-blue-600">Lebih Murah</div>
                    </div>
                    <div>
                      <div className="text-2xl font-bold text-blue-700">90%</div>
                      <div className="text-sm text-blue-600">Cost Savings</div>
                    </div>
                    <div>
                      <div className="text-2xl font-bold text-blue-700">RM540</div>
                      <div className="text-sm text-blue-600">Jimat/tahun</div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>

          {/* Action Buttons */}
          <div className="flex gap-2 pt-4 border-t">
            <Button 
              onClick={() => setIsOpen(false)}
              className="flex-1"
            >
              <CheckCircle className="w-4 h-4 mr-2" />
              Faham! Setup AI Saya Dah Ready
            </Button>
            <Button 
              variant="outline"
              onClick={() => window.open('/dashboard', '_blank')}
            >
              <Bot className="w-4 h-4 mr-2" />
              Test AI Sekarang
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

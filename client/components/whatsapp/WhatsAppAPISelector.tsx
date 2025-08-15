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
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import {
  QrCode,
  Cloud,
  Smartphone,
  Check,
  X,
  Star,
  AlertCircle,
  ExternalLink,
  Info,
  Zap,
  Shield,
  Users,
  MessageSquare,
  Globe,
  Settings,
} from "lucide-react";
import { toast } from "sonner";

interface APIOption {
  id: "web" | "business";
  name: string;
  description: string;
  pros: string[];
  cons: string[];
  pricing: string;
  setup: string;
  recommended: boolean;
  features: string[];
}

const apiOptions: APIOption[] = [
  {
    id: "web",
    name: "WhatsApp Web API",
    description: "Menggunakan WhatsApp Web melalui browser automation (QR Code)",
    pros: [
      "Percuma sepenuhnya",
      "Setup mudah dengan QR code",
      "Boleh guna dengan personal WhatsApp",
      "Tiada had mesej harian",
      "Support semua jenis media"
    ],
    cons: [
      "Bergantung pada telefon yang perlu online",
      "Boleh diblock oleh WhatsApp jika spam",
      "Kurang stable untuk volume tinggi",
      "Tiada webhook resmi",
      "Memerlukan browser dependencies (mungkin tidak tersedia di cloud)"
    ],
    pricing: "PERCUMA",
    setup: "5 minit",
    recommended: false, // Changed due to cloud environment limitations
    features: [
      "Unlimited messaging",
      "Media support", 
      "Group messaging",
      "Contact management",
      "Auto-reply",
      "Broadcast lists"
    ]
  },
  {
    id: "business",
    name: "Meta Business API",
    description: "WhatsApp Business API rasmi dari Meta untuk bisnes",
    pros: [
      "API rasmi dan stable",
      "Support webhook",
      "Tiada dependency telefon",
      "Boleh scale untuk volume tinggi",
      "Template messaging",
      "Analytics lengkap"
    ],
    cons: [
      "Bayar per mesej (0.5-2 sen per mesej)",
      "Setup kompleks",
      "Perlu verification bisnes",
      "Perlu dedicated phone number"
    ],
    pricing: "RM0.02 - RM0.10 per mesej",
    setup: "2-7 hari (verification)",
    recommended: true, // Better for cloud/production environments
    features: [
      "Template messaging",
      "Webhook support",
      "Business verification",
      "Analytics dashboard",
      "24/7 messaging",
      "No phone dependency"
    ]
  }
];

interface WhatsAppAPISelectorProps {
  onSelectAPI?: (apiType: "web" | "business") => void;
  currentAPI?: "web" | "business" | null;
}

export default function WhatsAppAPISelector({ 
  onSelectAPI, 
  currentAPI 
}: WhatsAppAPISelectorProps) {
  const [selectedAPI, setSelectedAPI] = useState<"web" | "business" | null>(currentAPI || null);
  const [showSetupDialog, setShowSetupDialog] = useState(false);
  const [setupAPI, setSetupAPI] = useState<"web" | "business" | null>(null);

  const handleSelectAPI = (apiType: "web" | "business") => {
    setSelectedAPI(apiType);
    setSetupAPI(apiType);
    setShowSetupDialog(true);
  };

  const handleConfirmSetup = () => {
    if (setupAPI) {
      onSelectAPI?.(setupAPI);
      toast.success(`${setupAPI === "web" ? "WhatsApp Web API" : "Meta Business API"} dipilih!`);
      setShowSetupDialog(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="text-center space-y-2">
        <h2 className="text-2xl font-bold">Pilih WhatsApp API</h2>
        <p className="text-muted-foreground">
          Pilih cara untuk menyambung sistem anda dengan WhatsApp
        </p>
      </div>

      {/* Current Selection */}
      {currentAPI && (
        <Card className="border-green-200 bg-green-50">
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-green-500 rounded-full flex items-center justify-center">
                <Check className="w-5 h-5 text-white" />
              </div>
              <div>
                <p className="font-semibold text-green-900">
                  API Dipilih: {currentAPI === "web" ? "WhatsApp Web API" : "Meta Business API"}
                </p>
                <p className="text-sm text-green-700">
                  API ini sedang aktif untuk sistem anda
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* API Options Comparison */}
      <div className="grid md:grid-cols-2 gap-6">
        {apiOptions.map((option) => (
          <Card 
            key={option.id} 
            className={`relative transition-all duration-200 hover:shadow-lg ${
              option.recommended ? "border-green-500 shadow-md" : ""
            } ${
              selectedAPI === option.id ? "ring-2 ring-green-500" : ""
            }`}
          >
            {option.recommended && (
              <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
                <Badge className="bg-green-500 text-white px-3 py-1">
                  <Star className="w-3 h-3 mr-1" />
                  Disyorkan
                </Badge>
              </div>
            )}
            
            <CardHeader className="pb-4">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${
                    option.id === "web" ? "bg-green-100" : "bg-blue-100"
                  }`}>
                    {option.id === "web" ? (
                      <QrCode className={`w-6 h-6 ${option.id === "web" ? "text-green-600" : "text-blue-600"}`} />
                    ) : (
                      <Cloud className={`w-6 h-6 ${option.id === "web" ? "text-green-600" : "text-blue-600"}`} />
                    )}
                  </div>
                  <div>
                    <CardTitle className="text-lg">{option.name}</CardTitle>
                    <CardDescription className="text-sm">
                      {option.description}
                    </CardDescription>
                  </div>
                </div>
              </div>
              
              <div className="flex items-center gap-4 text-sm">
                <Badge variant="outline">{option.pricing}</Badge>
                <Badge variant="outline">Setup: {option.setup}</Badge>
              </div>
            </CardHeader>

            <CardContent className="space-y-4">
              {/* Features */}
              <div>
                <h4 className="font-medium mb-2 flex items-center gap-2">
                  <Zap className="w-4 h-4" />
                  Features
                </h4>
                <div className="grid grid-cols-2 gap-1 text-sm">
                  {option.features.map((feature, idx) => (
                    <div key={idx} className="flex items-center gap-1">
                      <Check className="w-3 h-3 text-green-500 flex-shrink-0" />
                      <span className="text-muted-foreground">{feature}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Pros */}
              <div>
                <h4 className="font-medium mb-2 text-green-700 flex items-center gap-2">
                  <Check className="w-4 h-4" />
                  Kelebihan
                </h4>
                <ul className="space-y-1 text-sm">
                  {option.pros.map((pro, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <Check className="w-3 h-3 text-green-500 mt-0.5 flex-shrink-0" />
                      <span className="text-muted-foreground">{pro}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Cons */}
              <div>
                <h4 className="font-medium mb-2 text-red-700 flex items-center gap-2">
                  <X className="w-4 h-4" />
                  Kelemahan
                </h4>
                <ul className="space-y-1 text-sm">
                  {option.cons.map((con, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <X className="w-3 h-3 text-red-500 mt-0.5 flex-shrink-0" />
                      <span className="text-muted-foreground">{con}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <Button 
                className="w-full" 
                variant={option.id === selectedAPI ? "default" : "outline"}
                onClick={() => handleSelectAPI(option.id)}
                disabled={currentAPI === option.id}
              >
                {currentAPI === option.id ? (
                  <>
                    <Check className="w-4 h-4 mr-2" />
                    Sedang Aktif
                  </>
                ) : selectedAPI === option.id ? (
                  "Dipilih"
                ) : (
                  `Pilih ${option.name}`
                )}
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Setup Instructions Dialog */}
      <Dialog open={showSetupDialog} onOpenChange={setShowSetupDialog}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              {setupAPI === "web" ? (
                <QrCode className="w-5 h-5 text-green-600" />
              ) : (
                <Cloud className="w-5 h-5 text-blue-600" />
              )}
              Setup {setupAPI === "web" ? "WhatsApp Web API" : "Meta Business API"}
            </DialogTitle>
            <DialogDescription>
              Ikuti langkah-langkah berikut untuk setup API yang dipilih
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4">
            {setupAPI === "web" ? (
              <div className="space-y-4">
                <div className="bg-green-50 p-4 rounded-lg">
                  <h4 className="font-medium text-green-900 mb-2 flex items-center gap-2">
                    <Info className="w-4 h-4" />
                    Persediaan Yang Diperlukan
                  </h4>
                  <ul className="space-y-1 text-sm text-green-800">
                    <li>• Telefon dengan WhatsApp installed</li>
                    <li>• Internet connection yang stable</li>
                    <li>• Browser yang support (Chrome/Firefox)</li>
                  </ul>
                </div>
                
                <div className="space-y-3">
                  <h4 className="font-medium">Langkah Setup:</h4>
                  <ol className="space-y-2 text-sm">
                    <li className="flex gap-3">
                      <span className="bg-green-500 text-white w-5 h-5 rounded-full flex items-center justify-center text-xs">1</span>
                      <span>Klik "Sambung WhatsApp" di dashboard</span>
                    </li>
                    <li className="flex gap-3">
                      <span className="bg-green-500 text-white w-5 h-5 rounded-full flex items-center justify-center text-xs">2</span>
                      <span>QR code akan muncul di screen</span>
                    </li>
                    <li className="flex gap-3">
                      <span className="bg-green-500 text-white w-5 h-5 rounded-full flex items-center justify-center text-xs">3</span>
                      <span>Buka WhatsApp di telefon → Settings → Linked Devices</span>
                    </li>
                    <li className="flex gap-3">
                      <span className="bg-green-500 text-white w-5 h-5 rounded-full flex items-center justify-center text-xs">4</span>
                      <span>Tekan "Link a Device" dan scan QR code</span>
                    </li>
                    <li className="flex gap-3">
                      <span className="bg-green-500 text-white w-5 h-5 rounded-full flex items-center justify-center text-xs">5</span>
                      <span>Tunggu connection berjaya</span>
                    </li>
                  </ol>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="bg-blue-50 p-4 rounded-lg">
                  <h4 className="font-medium text-blue-900 mb-2 flex items-center gap-2">
                    <AlertCircle className="w-4 h-4" />
                    Persediaan Yang Diperlukan
                  </h4>
                  <ul className="space-y-1 text-sm text-blue-800">
                    <li>• Facebook Business Account</li>
                    <li>• WhatsApp Business Number (dedicated)</li>
                    <li>• Business verification documents</li>
                    <li>• Access token dari Meta Developers</li>
                  </ul>
                </div>
                
                <div className="space-y-3">
                  <h4 className="font-medium">Langkah Setup:</h4>
                  <ol className="space-y-2 text-sm">
                    <li className="flex gap-3">
                      <span className="bg-blue-500 text-white w-5 h-5 rounded-full flex items-center justify-center text-xs">1</span>
                      <span>Daftar Facebook Business Account</span>
                    </li>
                    <li className="flex gap-3">
                      <span className="bg-blue-500 text-white w-5 h-5 rounded-full flex items-center justify-center text-xs">2</span>
                      <span>Apply untuk WhatsApp Business API</span>
                    </li>
                    <li className="flex gap-3">
                      <span className="bg-blue-500 text-white w-5 h-5 rounded-full flex items-center justify-center text-xs">3</span>
                      <span>Tunggu approval (2-7 hari)</span>
                    </li>
                    <li className="flex gap-3">
                      <span className="bg-blue-500 text-white w-5 h-5 rounded-full flex items-center justify-center text-xs">4</span>
                      <span>Setup webhook URL</span>
                    </li>
                    <li className="flex gap-3">
                      <span className="bg-blue-500 text-white w-5 h-5 rounded-full flex items-center justify-center text-xs">5</span>
                      <span>Configure access token di system</span>
                    </li>
                  </ol>
                </div>
                
                <div className="bg-yellow-50 p-4 rounded-lg">
                  <h4 className="font-medium text-yellow-900 mb-2">Nota Penting:</h4>
                  <p className="text-sm text-yellow-800">
                    Meta Business API memerlukan approval dan verification process yang boleh mengambil masa 2-7 hari. 
                    Pastikan business documents lengkap sebelum apply.
                  </p>
                </div>
              </div>
            )}
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setShowSetupDialog(false)}>
              Batal
            </Button>
            <Button onClick={handleConfirmSetup}>
              Ya, Pilih API Ini
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Environment Notice */}
      <Card className="bg-amber-50 border-amber-300">
        <CardContent className="pt-6">
          <div className="space-y-3">
            <h3 className="font-medium text-amber-900 flex items-center gap-2">
              <AlertCircle className="w-5 h-5 text-amber-600" />
              ⚠️ Kenapa QR Code Tak Keluar?
            </h3>
            <div className="text-sm text-amber-800 space-y-2">
              <p>
                <strong>Masalah:</strong> WhatsApp Web API memerlukan browser (Chromium) yang tidak tersedia dalam cloud environment ini.
              </p>
              <p>
                <strong>Penyelesaian:</strong> Gunakan <strong className="bg-amber-200 px-1 rounded">Meta Business API</strong> yang lebih sesuai untuk production.
              </p>
              <div className="bg-amber-100 p-3 rounded-lg mt-3">
                <p className="font-medium text-amber-900">✅ Meta Business API Benefits:</p>
                <ul className="list-disc list-inside text-xs mt-1 space-y-1">
                  <li>Tidak perlukan browser dependencies</li>
                  <li>Lebih stable untuk production</li>
                  <li>Support official WhatsApp Business features</li>
                  <li>Tiada masalah QR code dalam cloud</li>
                </ul>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Help Section */}
      <Card className="bg-gray-50">
        <CardContent className="pt-6">
          <div className="text-center space-y-3">
            <h3 className="font-medium">Perlu Bantuan Memilih?</h3>
            <p className="text-sm text-muted-foreground">
              Untuk environment cloud/production, kami sarankan menggunakan <strong>Meta Business API</strong>
              kerana ia lebih stable dan tidak bergantung pada browser.
            </p>
            <div className="flex justify-center gap-3">
              <Button variant="outline" size="sm">
                <ExternalLink className="w-4 h-4 mr-2" />
                Baca Panduan Lengkap
              </Button>
              <Button variant="outline" size="sm">
                <MessageSquare className="w-4 h-4 mr-2" />
                Hubungi Support
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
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
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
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
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import {
  Smartphone,
  Plus,
  QrCode,
  Cloud,
  Wifi,
  WifiOff,
  Trash2,
  Send,
  RefreshCw,
  Settings,
  AlertCircle,
  CheckCircle,
  Clock,
  X,
  Copy,
  Phone,
  Star,
  Info,
  ExternalLink,
  Bot,
} from "lucide-react";
import {
  whatsappAccountsAPI,
  WhatsAppAccount,
} from "@/lib/whatsapp-accounts-api";
import WhatsAppAPISelector from "@/components/whatsapp/WhatsAppAPISelector";

export default function WhatsAppAccountManager() {
  const [accounts, setAccounts] = useState<WhatsAppAccount[]>([]);
  const [loading, setLoading] = useState(true);
  const [isConnecting, setIsConnecting] = useState(false);
  const [selectedConnection, setSelectedConnection] = useState<"qr" | "meta">(
    "qr",
  );
  const [selectedAPI, setSelectedAPI] = useState<"web" | "business" | null>(null);
  const [showAPISelector, setShowAPISelector] = useState(false);

  // QR Connection states
  const [isQRDialogOpen, setIsQRDialogOpen] = useState(false);
  const [qrAccountName, setQrAccountName] = useState("");
  const [qrCode, setQrCode] = useState("");
  const [currentQRAccountId, setCurrentQRAccountId] = useState("");
  const [qrStatus, setQrStatus] = useState("");

  // Meta API states
  const [isMetaDialogOpen, setIsMetaDialogOpen] = useState(false);
  const [metaForm, setMetaForm] = useState({
    phoneNumber: "",
    accessToken: "",
    accountName: "",
  });

  // Test message states
  const [testDialogOpen, setTestDialogOpen] = useState(false);
  const [selectedAccountId, setSelectedAccountId] = useState("");
  const [testForm, setTestForm] = useState({
    phoneNumber: "",
    message: "Test message from WasapObot",
  });

  useEffect(() => {
    loadAccounts();
  }, []);

  const loadAccounts = async () => {
    try {
      const data = await whatsappAccountsAPI.getAccounts();
      setAccounts(data);
    } catch (error) {
      console.error("Error loading accounts:", error);
      toast.error("Failed to load WhatsApp accounts");
    } finally {
      setLoading(false);
    }
  };

  const handleQRConnection = async () => {
    if (!qrAccountName.trim()) {
      toast.error("Please enter an account name");
      return;
    }

    setIsConnecting(true);
    try {
      const result =
        await whatsappAccountsAPI.initiateQRConnection(qrAccountName);
      setCurrentQRAccountId(result.accountId);

      // Start polling for QR code
      pollForQRCode(result.accountId);

      toast.success("QR connection initiated. Please scan the QR code.");
    } catch (error: any) {
      console.error("Error initiating QR connection:", error);

      // Handle specific Puppeteer/browser issues
      if (error.message && (
        error.message.includes('Browser dependencies tidak tersedia') ||
        error.message.includes('WhatsApp Web API tidak tersedia') ||
        error.message.includes('PUPPETEER_LAUNCH_ERROR') ||
        error.message.includes('MISSING_BROWSER_DEPS') ||
        (error as any).errorCode === 'PUPPETEER_LAUNCH_ERROR' ||
        (error as any).errorCode === 'MISSING_BROWSER_DEPS'
      )) {
        toast.error("❌ QR Code Tak Boleh Keluar", {
          description: "WhatsApp Web API tidak support dalam cloud environment. Cuba Meta Business API!",
          duration: 8000,
        });

        // Show additional guidance
        setTimeout(() => {
          toast.info("💡 Cadangan: Gunakan Meta Business API", {
            description: "Meta Business API lebih sesuai untuk production dan tidak perlukan browser dependencies.",
            duration: 10000,
          });
        }, 1000);

        // Automatically switch to Meta API tab
        setSelectedConnection("meta");
        setIsQRDialogOpen(false);
        setIsMetaDialogOpen(true);
      } else {
        // Show the actual error message from server
        toast.error(error.message || "Gagal memulakan sambungan QR", {
          description: "Cuba semula atau gunakan Meta Business API.",
          duration: 6000,
        });
        setIsQRDialogOpen(false);
      }
    } finally {
      setIsConnecting(false);
    }
  };

  const pollForQRCode = async (accountId: string) => {
    let attempts = 0;
    const maxAttempts = 30; // 1 minute

    const poll = async () => {
      if (attempts >= maxAttempts) {
        toast.error("QR code generation timeout. Please try again.");
        setIsQRDialogOpen(false);
        return;
      }

      try {
        const qrData = await whatsappAccountsAPI.getQRCode(accountId);
        setQrCode(qrData.qrCode);
        setQrStatus(qrData.status);

        if (qrData.status === "connected") {
          toast.success("WhatsApp connected successfully!");
          setIsQRDialogOpen(false);
          loadAccounts();
          return;
        }

        if (qrData.status === "connecting") {
          attempts++;
          setTimeout(poll, 2000);
        }
      } catch (error) {
        attempts++;
        setTimeout(poll, 2000);
      }
    };

    poll();
  };

  const handleMetaConnection = async () => {
    if (!metaForm.phoneNumber || !metaForm.accessToken) {
      toast.error("Please fill in all required fields");
      return;
    }

    setIsConnecting(true);
    try {
      await whatsappAccountsAPI.connectMetaAPI(metaForm);
      toast.success("WhatsApp Business API connected successfully!");
      setIsMetaDialogOpen(false);
      setMetaForm({ phoneNumber: "", accessToken: "", accountName: "" });
      loadAccounts();
    } catch (error: any) {
      console.error("Error connecting Meta API:", error);
      toast.error(error.message);
    } finally {
      setIsConnecting(false);
    }
  };

  const handleDisconnect = async (accountId: string) => {
    try {
      await whatsappAccountsAPI.disconnectAccount(accountId);
      toast.success("Account disconnected successfully");
      loadAccounts();
    } catch (error: any) {
      console.error("Error disconnecting account:", error);
      toast.error(error.message);
    }
  };

  const handleDelete = async (accountId: string) => {
    try {
      await whatsappAccountsAPI.deleteAccount(accountId);
      toast.success("Account deleted successfully");
      loadAccounts();
    } catch (error: any) {
      console.error("Error deleting account:", error);
      toast.error(error.message);
    }
  };

  const handleSendTestMessage = async () => {
    if (!testForm.phoneNumber || !testForm.message) {
      toast.error("Please fill in all fields");
      return;
    }

    try {
      await whatsappAccountsAPI.sendTestMessage(
        selectedAccountId,
        testForm.phoneNumber,
        testForm.message,
      );
      toast.success("Test message sent successfully!");
      setTestDialogOpen(false);
      setTestForm({ phoneNumber: "", message: "Test message from WasapObot" });
    } catch (error: any) {
      console.error("Error sending test message:", error);
      toast.error(error.message);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "connected":
        return (
          <Badge className="bg-green-100 text-green-800">
            <CheckCircle className="w-3 h-3 mr-1" />
            Connected
          </Badge>
        );
      case "connecting":
        return (
          <Badge className="bg-yellow-100 text-yellow-800">
            <Clock className="w-3 h-3 mr-1" />
            Connecting
          </Badge>
        );
      case "disconnected":
        return (
          <Badge className="bg-gray-100 text-gray-800">
            <WifiOff className="w-3 h-3 mr-1" />
            Disconnected
          </Badge>
        );
      case "error":
        return (
          <Badge className="bg-red-100 text-red-800">
            <AlertCircle className="w-3 h-3 mr-1" />
            Error
          </Badge>
        );
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  const getConnectionTypeBadge = (type: string) => {
    return type === "qr" ? (
      <Badge variant="outline">
        <QrCode className="w-3 h-3 mr-1" />
        QR Code
      </Badge>
    ) : (
      <Badge variant="outline">
        <Cloud className="w-3 h-3 mr-1" />
        Meta API
      </Badge>
    );
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <RefreshCw className="h-8 w-8 animate-spin text-green-600" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4">
        <div>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
            WhatsApp Management
          </h2>
          <p className="text-sm sm:text-base text-muted-foreground">
            Pilih API dan sambung akaun WhatsApp untuk sistem automasi anda
          </p>
          {selectedAPI && (
            <div className="flex items-center gap-2 mt-2">
              <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200 text-xs sm:text-sm">
                <Star className="w-3 h-3 mr-1" />
                API: {selectedAPI === "web" ? "WhatsApp Web" : "Meta Business"}
              </Badge>
            </div>
          )}
        </div>

        <div className="flex flex-col sm:flex-row gap-2 sm:gap-2">
          <Button
            variant="outline"
            asChild
            className="border-green-200 hover:bg-green-50 text-green-700 w-full sm:w-auto text-xs sm:text-sm"
          >
            <Link to="/dashboard/chatbot-setup-guide">
              <Bot className="h-4 w-4 mr-2" />
              <span className="hidden sm:inline">🤖 Panduan Chatbot</span>
              <span className="sm:hidden">🤖 Panduan</span>
            </Link>
          </Button>

          {!selectedAPI && (
            <Button
              variant="outline"
              onClick={() => setShowAPISelector(true)}
              className="border-blue-200 hover:bg-blue-50 w-full sm:w-auto text-xs sm:text-sm"
            >
              <Settings className="h-4 w-4 mr-2" />
              Pilih API
            </Button>
          )}

          <Dialog
            open={isQRDialogOpen || isMetaDialogOpen}
            onOpenChange={() => {
              setIsQRDialogOpen(false);
              setIsMetaDialogOpen(false);
              setQrCode("");
              setCurrentQRAccountId("");
            }}
          >
            <DialogTrigger asChild>
              <Button disabled={!selectedAPI} className="w-full sm:w-auto text-xs sm:text-sm">
                <Plus className="h-4 w-4 mr-2" />
                Sambung WhatsApp
              </Button>
            </DialogTrigger>
            
            <DialogContent className="sm:max-w-md max-w-[95vw] mx-auto">
              <DialogHeader>
                <DialogTitle className="text-base sm:text-lg">Sambung Akaun WhatsApp</DialogTitle>
                <DialogDescription className="text-sm">
                  Pilih cara untuk menyambung akaun WhatsApp anda
                </DialogDescription>
              </DialogHeader>

              <Tabs
                value={selectedConnection}
                onValueChange={(value) =>
                  setSelectedConnection(value as "qr" | "meta")
                }
              >
                <TabsList className="grid w-full grid-cols-2">
                  <TabsTrigger
                    value="qr"
                    onClick={() => {
                      setIsQRDialogOpen(true);
                      setIsMetaDialogOpen(false);
                    }}
                    className="text-xs sm:text-sm"
                  >
                    <QrCode className="w-3 h-3 sm:w-4 sm:h-4 mr-1 sm:mr-2" />
                    <span className="hidden sm:inline">QR Code (Web)</span>
                    <span className="sm:hidden">QR Code</span>
                  </TabsTrigger>
                  <TabsTrigger
                    value="meta"
                    onClick={() => {
                      setIsMetaDialogOpen(true);
                      setIsQRDialogOpen(false);
                    }}
                    className="text-xs sm:text-sm"
                  >
                    <Cloud className="w-3 h-3 sm:w-4 sm:h-4 mr-1 sm:mr-2" />
                    <span className="hidden sm:inline">Meta Business API</span>
                    <span className="sm:hidden">Meta API</span>
                  </TabsTrigger>
                </TabsList>

                <TabsContent value="qr" className="space-y-4">
                  {!qrCode ? (
                    <>
                      <div>
                        <Label htmlFor="qr-account-name">Nama Akaun</Label>
                        <Input
                          id="qr-account-name"
                          value={qrAccountName}
                          onChange={(e) => setQrAccountName(e.target.value)}
                          placeholder="WhatsApp Bisnes Saya"
                          disabled={isConnecting}
                        />
                      </div>
                      <DialogFooter>
                        <Button
                          onClick={handleQRConnection}
                          disabled={isConnecting}
                          className="w-full"
                        >
                          {isConnecting ? (
                            <>
                              <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                              Generating QR Code...
                            </>
                          ) : (
                            "Jana QR Code"
                          )}
                        </Button>
                      </DialogFooter>
                    </>
                  ) : (
                    <div className="space-y-4">
                      <div className="text-center">
                        <p className="text-xs sm:text-sm text-muted-foreground mb-4">
                          Scan QR code ini dengan WhatsApp di telefon anda
                        </p>
                        <div className="flex justify-center">
                          <img
                            src={qrCode}
                            alt="WhatsApp QR Code"
                            className="w-48 h-48 sm:w-64 sm:h-64 border rounded-lg"
                          />
                        </div>
                        <p className="text-xs text-muted-foreground mt-2">
                          Status: {qrStatus === "connecting" ? "Menyambung..." : qrStatus === "connected" ? "Berjaya" : qrStatus}
                        </p>
                      </div>
                      <DialogFooter>
                        <Button
                          variant="outline"
                          onClick={() => {
                            setIsQRDialogOpen(false);
                            setQrCode("");
                            setCurrentQRAccountId("");
                          }}
                          className="w-full"
                        >
                          Batal
                        </Button>
                      </DialogFooter>
                    </div>
                  )}
                </TabsContent>

                <TabsContent value="meta" className="space-y-4">
                  <div>
                    <Label htmlFor="meta-phone">Nombor Telefon</Label>
                    <Input
                      id="meta-phone"
                      type="tel"
                      value={metaForm.phoneNumber}
                      onChange={(e) =>
                        setMetaForm({ ...metaForm, phoneNumber: e.target.value })
                      }
                      placeholder="+60123456789"
                      disabled={isConnecting}
                    />
                  </div>
                  <div>
                    <Label htmlFor="meta-token">Access Token</Label>
                    <Input
                      id="meta-token"
                      type="password"
                      value={metaForm.accessToken}
                      onChange={(e) =>
                        setMetaForm({ ...metaForm, accessToken: e.target.value })
                      }
                      placeholder="Token API WhatsApp Business anda"
                      disabled={isConnecting}
                    />
                  </div>
                  <div>
                    <Label htmlFor="meta-name">Nama Akaun (Pilihan)</Label>
                    <Input
                      id="meta-name"
                      value={metaForm.accountName}
                      onChange={(e) =>
                        setMetaForm({ ...metaForm, accountName: e.target.value })
                      }
                      placeholder="WhatsApp Bisnes Saya"
                      disabled={isConnecting}
                    />
                  </div>
                  <DialogFooter>
                    <Button
                      onClick={handleMetaConnection}
                      disabled={isConnecting}
                      className="w-full"
                    >
                      {isConnecting ? (
                        <>
                          <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                          Connecting...
                        </>
                      ) : (
                        "Sambung Akaun"
                      )}
                    </Button>
                  </DialogFooter>
                </TabsContent>
              </Tabs>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Accounts Grid */}
      {accounts.length === 0 ? (
        <Card>
          <CardContent className="p-6 sm:p-12 text-center">
            <Smartphone className="h-10 w-10 sm:h-12 sm:w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-base sm:text-lg font-medium text-gray-900 mb-2">
              Tiada akaun WhatsApp disambung
            </h3>
            <p className="text-sm sm:text-base text-muted-foreground mb-6">
              Sambung akaun WhatsApp pertama untuk mula menggunakan sistem
            </p>
            {!selectedAPI ? (
              <Button
                onClick={() => setShowAPISelector(true)}
                className="bg-blue-600 hover:bg-blue-700 w-full sm:w-auto text-sm"
              >
                <Settings className="h-4 w-4 mr-2" />
                Pilih API Dulu
              </Button>
            ) : (
              <Button
                onClick={() => setIsQRDialogOpen(true)}
                className="bg-green-600 hover:bg-green-700 w-full sm:w-auto text-sm"
              >
                <Plus className="h-4 w-4 mr-2" />
                Sambung WhatsApp
              </Button>
            )}
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
          {accounts.map((account) => (
            <Card key={account.id} className="relative">
              <CardHeader className="pb-4 p-4 sm:p-6">
                <div className="flex items-start justify-between">
                  <div className="flex items-center space-x-3">
                    <Avatar className="h-10 w-10 sm:h-12 sm:w-12">
                      <AvatarFallback className="bg-green-100 text-green-700">
                        <Phone className="h-5 w-5 sm:h-6 sm:w-6" />
                      </AvatarFallback>
                    </Avatar>
                    <div className="min-w-0 flex-1">
                      <CardTitle className="text-base sm:text-lg truncate">{account.name}</CardTitle>
                      <CardDescription className="text-xs sm:text-sm truncate">
                        {account.phoneNumber || "No phone number"}
                      </CardDescription>
                    </div>
                  </div>
                </div>
                <div className="flex flex-col sm:flex-row items-start sm:items-center gap-2 sm:space-x-2 sm:gap-0">
                  {getStatusBadge(account.status)}
                  {getConnectionTypeBadge(account.connectionType)}
                </div>
              </CardHeader>
              <CardContent className="space-y-4 p-4 sm:p-6">
                <div className="text-xs sm:text-sm text-muted-foreground space-y-1">
                  <p>
                    Disambung:{" "}
                    {new Date(account.createdAt).toLocaleDateString()}
                  </p>
                  {account.lastActive && (
                    <p>
                      Aktif terakhir:{" "}
                      {new Date(account.lastActive).toLocaleDateString()}
                    </p>
                  )}
                </div>

                <div className="flex flex-col sm:flex-row gap-2 sm:space-x-2 sm:gap-0">
                  {account.status === "connected" && (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        setSelectedAccountId(account.id);
                        setTestDialogOpen(true);
                      }}
                      className="w-full sm:w-auto text-xs"
                    >
                      <Send className="h-3 w-3 sm:h-4 sm:w-4 mr-1" />
                      Uji
                    </Button>
                  )}

                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleDisconnect(account.id)}
                    disabled={account.status === "disconnected"}
                    className="w-full sm:w-auto text-xs"
                  >
                    <WifiOff className="h-3 w-3 sm:h-4 sm:w-4 mr-1" />
                    Putus
                  </Button>

                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button size="sm" variant="destructive" className="w-full sm:w-auto text-xs">
                        <Trash2 className="h-3 w-3 sm:h-4 sm:w-4 mr-1" />
                        Padam
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>
                          Padam Akaun WhatsApp
                        </AlertDialogTitle>
                        <AlertDialogDescription>
                          Adakah anda pasti mahu memadamkan akaun WhatsApp ini?
                          Tindakan ini tidak boleh dibatalkan dan akan membuang semua
                          data yang berkaitan.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Batal</AlertDialogCancel>
                        <AlertDialogAction
                          onClick={() => handleDelete(account.id)}
                          className="bg-red-600 hover:bg-red-700"
                        >
                          Padam Akaun
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Test Message Dialog */}
      <Dialog open={testDialogOpen} onOpenChange={setTestDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Hantar Mesej Ujian</DialogTitle>
            <DialogDescription>
              Hantar mesej ujian untuk sahkan sambungan WhatsApp
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="test-phone">Nombor Telefon</Label>
              <Input
                id="test-phone"
                type="tel"
                value={testForm.phoneNumber}
                onChange={(e) =>
                  setTestForm({ ...testForm, phoneNumber: e.target.value })
                }
                placeholder="+60123456789"
              />
            </div>
            <div>
              <Label htmlFor="test-message">Mesej</Label>
              <Textarea
                id="test-message"
                value={testForm.message}
                onChange={(e) =>
                  setTestForm({ ...testForm, message: e.target.value })
                }
                placeholder="Mesej ujian anda..."
                rows={3}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setTestDialogOpen(false)}>
              Batal
            </Button>
            <Button onClick={handleSendTestMessage}>
              <Send className="h-4 w-4 mr-2" />
              Hantar Mesej
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* API Selection Dialog */}
      <Dialog open={showAPISelector} onOpenChange={setShowAPISelector}>
        <DialogContent className="max-w-6xl max-h-[90vh] overflow-auto">
          <DialogHeader>
            <DialogTitle>Pilih WhatsApp API</DialogTitle>
            <DialogDescription>
              Pilih jenis API yang sesuai untuk keperluan bisnes anda
            </DialogDescription>
          </DialogHeader>
          
          <WhatsAppAPISelector 
            onSelectAPI={(apiType) => {
              setSelectedAPI(apiType);
              setShowAPISelector(false);
              toast.success(`${apiType === "web" ? "WhatsApp Web API" : "Meta Business API"} telah dipilih!`);
            }}
            currentAPI={selectedAPI}
          />
          
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowAPISelector(false)}>
              Tutup
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

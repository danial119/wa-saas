import React, { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { apiGet, apiPost } from "@/lib/api";
import {
  RefreshCw,
  Smartphone,
  CheckCircle,
  AlertCircle,
  QrCode,
} from "lucide-react";

interface QRConnectionProps {
  onConnectionChange?: (isConnected: boolean) => void;
}

interface WhatsAppStatus {
  isConnected: boolean;
  isReady: boolean;
  qrCode: string | null;
  clientInfo: any;
  lastActivity: string;
}

export default function QRConnection({
  onConnectionChange,
}: QRConnectionProps) {
  const [status, setStatus] = useState<WhatsAppStatus | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchStatus = async () => {
    try {
      const response = await apiGet("/api/whatsapp/status");

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const text = await response.text();
      let data;

      try {
        data = JSON.parse(text);
      } catch (parseError) {
        console.error("Response is not JSON:", text);
        throw new Error("Server returned invalid JSON response");
      }

      if (data.success) {
        setStatus(data.data);
        onConnectionChange?.(data.data.isConnected);
        setError(null);
      } else {
        setError(data.message || "Failed to get status");
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Network error";
      setError(errorMessage);
      console.error("Error fetching status:", err);
    }
  };

  const initializeBot = async () => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await apiPost("/api/whatsapp/initialize");

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const text = await response.text();
      let data;

      try {
        data = JSON.parse(text);
      } catch (parseError) {
        console.error("Response is not JSON:", text);
        throw new Error("Server returned invalid JSON response");
      }

      if (data.success) {
        setError(null);
        // Start polling for status updates
        const interval = setInterval(fetchStatus, 2000);
        setTimeout(() => clearInterval(interval), 60000); // Stop after 1 minute
      } else {
        setError(data.message || "Failed to initialize bot");
      }
    } catch (err) {
      const errorMessage =
        err instanceof Error
          ? err.message
          : "Failed to initialize WhatsApp bot";
      setError(errorMessage);
      console.error("Error initializing bot:", err);
    } finally {
      setIsLoading(false);
    }
  };

  const restartBot = async () => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await apiPost("/api/whatsapp/restart");

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const text = await response.text();
      let data;

      try {
        data = JSON.parse(text);
      } catch (parseError) {
        console.error("Response is not JSON:", text);
        throw new Error("Server returned invalid JSON response");
      }

      if (data.success) {
        setStatus(null);
        setError(null);
        // Start polling for status updates
        const interval = setInterval(fetchStatus, 2000);
        setTimeout(() => clearInterval(interval), 60000);
      } else {
        setError(data.message || "Failed to restart bot");
      }
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : "Failed to restart WhatsApp bot";
      setError(errorMessage);
      console.error("Error restarting bot:", err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchStatus();
  }, []);

  if (error) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <AlertCircle className="h-5 w-5 text-destructive" />
            WhatsApp Connection Error
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
          <div className="mt-4 flex gap-2">
            <Button onClick={fetchStatus} variant="outline">
              <RefreshCw className="h-4 w-4 mr-2" />
              Retry
            </Button>
            <Button onClick={initializeBot} disabled={isLoading}>
              {isLoading ? (
                <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
              ) : (
                <Smartphone className="h-4 w-4 mr-2" />
              )}
              Initialize Bot
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (status?.isConnected && status?.isReady) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CheckCircle className="h-5 w-5 text-primary" />
            WhatsApp Connected
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Alert>
            <CheckCircle className="h-4 w-4" />
            <AlertDescription>
              WhatsApp is successfully connected and ready to receive messages!
            </AlertDescription>
          </Alert>
          <div className="mt-4 space-y-2">
            <p className="text-sm text-muted-foreground">
              Last Activity: {new Date(status.lastActivity).toLocaleString()}
            </p>
            <div className="flex gap-2">
              <Button onClick={fetchStatus} variant="outline" size="sm">
                <RefreshCw className="h-4 w-4 mr-2" />
                Refresh Status
              </Button>
              <Button
                onClick={restartBot}
                variant="outline"
                size="sm"
                disabled={isLoading}
              >
                {isLoading ? (
                  <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                ) : (
                  <RefreshCw className="h-4 w-4 mr-2" />
                )}
                Restart Bot
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (status?.qrCode) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <QrCode className="h-5 w-5" />
            Scan QR Code
          </CardTitle>
        </CardHeader>
        <CardContent className="text-center">
          <div className="mb-4">
            <img
              src={status.qrCode}
              alt="WhatsApp QR Code"
              className="mx-auto border rounded-lg p-4 bg-white"
              style={{ maxWidth: "300px", width: "100%" }}
            />
          </div>
          <Alert>
            <Smartphone className="h-4 w-4" />
            <AlertDescription>
              1. Buka WhatsApp di telefon anda
              <br />
              2. Pergi ke Settings {">"} Linked Devices
              <br />
              3. Tekan "Link a Device"
              <br />
              4. Scan QR code di atas
            </AlertDescription>
          </Alert>
          <div className="mt-4 flex gap-2 justify-center">
            <Button onClick={fetchStatus} variant="outline" size="sm">
              <RefreshCw className="h-4 w-4 mr-2" />
              Refresh QR
            </Button>
            <Button
              onClick={restartBot}
              variant="outline"
              size="sm"
              disabled={isLoading}
            >
              {isLoading ? (
                <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
              ) : (
                <RefreshCw className="h-4 w-4 mr-2" />
              )}
              Restart
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Smartphone className="h-5 w-5" />
          Connect WhatsApp
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="text-center">
          <p className="text-muted-foreground mb-4">
            Connect your WhatsApp account to start using the bot
          </p>
          <Button onClick={initializeBot} disabled={isLoading} size="lg">
            {isLoading ? (
              <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
            ) : (
              <Smartphone className="h-4 w-4 mr-2" />
            )}
            {isLoading ? "Connecting..." : "Connect WhatsApp"}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

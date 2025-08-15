import React, { useState } from "react";
import { Link } from "react-router-dom";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  Wifi,
  WifiOff,
  QrCode,
  Smartphone,
  CheckCircle,
  Clock,
  AlertCircle,
  RefreshCw,
} from "lucide-react";

interface WhatsAppConnectionProps {
  isConnected?: boolean;
  onConnect?: () => void;
}

export default function WhatsAppConnection({
  isConnected = false,
  onConnect,
}: WhatsAppConnectionProps) {
  const [connectionProgress, setConnectionProgress] = useState(0);
  const [isConnecting, setIsConnecting] = useState(false);

  const handleConnect = async () => {
    if (onConnect) {
      onConnect();
      return;
    }

    setIsConnecting(true);
    setConnectionProgress(0);

    // Simulate connection progress
    const interval = setInterval(() => {
      setConnectionProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          setIsConnecting(false);
          return 100;
        }
        return prev + 10;
      });
    }, 300);
  };

  if (isConnected) {
    return (
      <Card className="border-l-4 border-l-green-500 bg-green-50">
        <CardContent className="pt-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-green-500 rounded-lg flex items-center justify-center">
                <Wifi className="w-6 h-6 text-white" />
              </div>
              <div>
                <h3 className="font-semibold text-green-900 flex items-center gap-2">
                  WhatsApp Connected
                  <CheckCircle className="w-4 h-4 text-green-600" />
                </h3>
                <p className="text-green-700 text-sm">
                  Your WhatsApp account is active and ready to receive messages
                </p>
                <div className="flex items-center gap-4 mt-2 text-xs text-green-600">
                  <span className="flex items-center gap-1">
                    <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                    Online
                  </span>
                  <span>Last sync: 2 minutes ago</span>
                </div>
              </div>
            </div>
            <div className="flex flex-col gap-2">
              <Badge variant="default" className="bg-green-500 text-white">
                Connected
              </Badge>
              <Button variant="outline" size="sm" asChild>
                <Link to="/dashboard/bot-status">
                  <Settings className="h-4 w-4 mr-1" />
                  Manage
                </Link>
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="border-l-4 border-l-red-500 bg-red-50">
      <CardContent className="pt-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-red-500 rounded-lg flex items-center justify-center relative">
              <WifiOff className="w-6 h-6 text-white" />
              {isConnecting && (
                <div className="absolute inset-0 rounded-lg border-2 border-green-500 border-t-transparent animate-spin"></div>
              )}
            </div>
            <div className="flex-1">
              <h3 className="font-semibold text-red-900 flex items-center gap-2">
                Connect WhatsApp
                <AlertCircle className="w-4 h-4 text-red-600" />
              </h3>
              <p className="text-red-700 text-sm mb-2">
                Connect your WhatsApp account to start using the chatbot and
                blast features
              </p>
              {isConnecting && (
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-xs text-gray-600">
                    <RefreshCw className="w-3 h-3 animate-spin" />
                    Connecting to WhatsApp...
                  </div>
                  <Progress value={connectionProgress} className="h-2" />
                </div>
              )}
              {!isConnecting && (
                <div className="grid grid-cols-2 gap-4 mt-3 text-xs text-gray-600">
                  <div className="flex items-center gap-2">
                    <QrCode className="w-4 h-4" />
                    <span>Scan QR Code</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Smartphone className="w-4 h-4" />
                    <span>Phone Required</span>
                  </div>
                </div>
              )}
            </div>
          </div>
          <div className="flex flex-col gap-2">
            <Badge variant="destructive">Not Connected</Badge>
            <Button
              className="bg-green-500 hover:bg-green-600 text-white px-6"
              onClick={handleConnect}
              disabled={isConnecting}
            >
              {isConnecting ? (
                <>
                  <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                  Connecting...
                </>
              ) : (
                <>
                  <Wifi className="h-4 w-4 mr-2" />
                  Connect Now
                </>
              )}
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

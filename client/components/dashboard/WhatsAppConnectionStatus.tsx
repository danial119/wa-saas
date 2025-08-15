import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Smartphone,
  Plus,
  CheckCircle,
  AlertCircle,
  WifiOff,
  Clock,
  ArrowRight,
} from "lucide-react";
import {
  whatsappAccountsAPI,
  WhatsAppAccount,
} from "@/lib/whatsapp-accounts-api";
import { useAuth } from "@/contexts/AuthContext";

export default function WhatsAppConnectionStatus() {
  let authState;
  try {
    authState = useAuth();
  } catch (error) {
    console.warn("WhatsAppConnectionStatus: Auth context not available");
    return null;
  }

  const { isAuthenticated, isLoading: authLoading } = authState;
  const [accounts, setAccounts] = useState<WhatsAppAccount[]>([]);
  const [loading, setLoading] = useState(true);

  // Early return if auth is still loading or user is not authenticated
  if (authLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Smartphone className="h-5 w-5" />
            WhatsApp Accounts
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center h-20">
            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-green-600"></div>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!isAuthenticated) {
    return null; // Don't render anything if not authenticated
  }

  useEffect(() => {
    // Only make API calls when auth is complete and user is authenticated
    if (!authLoading && isAuthenticated) {
      loadAccounts();
    } else {
      setLoading(false);
      setAccounts([]);
    }
  }, [isAuthenticated, authLoading]);

  const loadAccounts = async () => {
    try {
      const data = await whatsappAccountsAPI.getAccounts();
      setAccounts(data || []);
    } catch (error: any) {
      // Silently handle errors in development mode to reduce console noise
      // The API layer already handles logging appropriately
      setAccounts([]);
    } finally {
      setLoading(false);
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "connected":
        return <CheckCircle className="w-4 h-4 text-green-600" />;
      case "connecting":
        return <Clock className="w-4 h-4 text-yellow-600" />;
      case "disconnected":
        return <WifiOff className="w-4 h-4 text-gray-600" />;
      case "error":
        return <AlertCircle className="w-4 h-4 text-red-600" />;
      default:
        return <WifiOff className="w-4 h-4 text-gray-600" />;
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case "connected":
        return "Connected";
      case "connecting":
        return "Connecting";
      case "disconnected":
        return "Disconnected";
      case "error":
        return "Error";
      default:
        return "Unknown";
    }
  };

  const connectedAccounts = accounts.filter(
    (account) => account.status === "connected",
  );
  const totalAccounts = accounts.length;

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Smartphone className="h-5 w-5" />
            WhatsApp Accounts
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center h-20">
            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-green-600"></div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Smartphone className="h-5 w-5" />
            WhatsApp Accounts
          </div>
          <Link to="/dashboard/whatsapp-accounts">
            <Button variant="ghost" size="sm">
              <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </CardTitle>
      </CardHeader>
      <CardContent>
        {totalAccounts === 0 ? (
          <div className="text-center py-6">
            <Smartphone className="h-8 w-8 text-gray-400 mx-auto mb-2" />
            <p className="text-sm text-gray-600 mb-3">
              No WhatsApp accounts connected
            </p>
            <Link to="/dashboard/whatsapp-accounts">
              <Button size="sm" className="bg-green-600 hover:bg-green-700">
                <Plus className="h-4 w-4 mr-1" />
                Connect Account
              </Button>
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="text-sm text-gray-600">
                {connectedAccounts.length} of {totalAccounts} connected
              </div>
              <Badge
                className={
                  connectedAccounts.length > 0
                    ? "bg-green-100 text-green-800"
                    : "bg-gray-100 text-gray-800"
                }
              >
                {connectedAccounts.length > 0 ? "Active" : "Inactive"}
              </Badge>
            </div>

            <div className="space-y-2">
              {accounts.slice(0, 3).map((account) => (
                <div
                  key={account.id}
                  className="flex items-center justify-between p-2 bg-gray-50 rounded-md"
                >
                  <div className="flex items-center gap-2">
                    {getStatusIcon(account.status)}
                    <div>
                      <p className="text-sm font-medium">{account.name}</p>
                      <p className="text-xs text-gray-500">
                        {account.phoneNumber || "No phone"}
                      </p>
                    </div>
                  </div>
                  <Badge variant="outline" className="text-xs">
                    {getStatusText(account.status)}
                  </Badge>
                </div>
              ))}
            </div>

            {totalAccounts > 3 && (
              <div className="text-center">
                <Link to="/dashboard/whatsapp-accounts">
                  <Button variant="ghost" size="sm" className="text-xs">
                    View all {totalAccounts} accounts
                  </Button>
                </Link>
              </div>
            )}

            <div className="pt-2">
              <Link to="/dashboard/whatsapp-accounts">
                <Button size="sm" variant="outline" className="w-full">
                  <Plus className="h-4 w-4 mr-1" />
                  Add Account
                </Button>
              </Link>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

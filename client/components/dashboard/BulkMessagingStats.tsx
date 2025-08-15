import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  MessageSquare,
  Send,
  ArrowRight,
  Clock,
  CheckCircle,
  AlertCircle,
  RefreshCw,
  Plus,
  Users,
} from "lucide-react";
import { bulkMessagingAPI, BulkCampaign } from "@/lib/bulk-messaging-api";
import { useAuth } from "@/contexts/AuthContext";

export default function BulkMessagingStats() {
  let authState;
  try {
    authState = useAuth();
  } catch (error) {
    console.warn("BulkMessagingStats: Auth context not available");
    return null;
  }

  const { isAuthenticated, isLoading: authLoading } = authState;
  const [campaigns, setCampaigns] = useState<BulkCampaign[]>([]);
  const [loading, setLoading] = useState(true);

  // Early return if auth is still loading or user is not authenticated
  if (authLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MessageSquare className="h-5 w-5" />
            Bulk Messaging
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
      loadCampaigns();
    } else {
      setLoading(false);
      setCampaigns([]);
    }
  }, [isAuthenticated, authLoading]);

  const loadCampaigns = async () => {
    try {
      const data = await bulkMessagingAPI.getCampaigns();
      setCampaigns(data || []);
    } catch (error: any) {
      // Silently handle errors in development mode to reduce console noise
      // The API layer already handles logging appropriately
      setCampaigns([]);
    } finally {
      setLoading(false);
    }
  };

  // Calculate stats
  const totalCampaigns = campaigns.length;
  const activeCampaigns = campaigns.filter(
    (c) => c.status === "processing",
  ).length;
  const totalMessagesSent = campaigns.reduce(
    (sum, c) => sum + c.progress.sent,
    0,
  );
  const totalMessagesAll = campaigns.reduce(
    (sum, c) => sum + c.progress.total,
    0,
  );

  // Recent campaigns (last 3)
  const recentCampaigns = campaigns
    .sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
    )
    .slice(0, 3);

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "processing":
        return <RefreshCw className="w-3 h-3 text-blue-600 animate-spin" />;
      case "completed":
        return <CheckCircle className="w-3 h-3 text-green-600" />;
      case "failed":
        return <AlertCircle className="w-3 h-3 text-red-600" />;
      case "pending":
        return <Clock className="w-3 h-3 text-gray-600" />;
      default:
        return <Clock className="w-3 h-3 text-gray-600" />;
    }
  };

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MessageSquare className="h-5 w-5" />
            Bulk Messaging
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
            <MessageSquare className="h-5 w-5" />
            Bulk Messaging
          </div>
          <Link to="/dashboard/bulk-messaging">
            <Button variant="ghost" size="sm">
              <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </CardTitle>
      </CardHeader>
      <CardContent>
        {totalCampaigns === 0 ? (
          <div className="text-center py-6">
            <MessageSquare className="h-8 w-8 text-gray-400 mx-auto mb-2" />
            <p className="text-sm text-gray-600 mb-3">
              No bulk campaigns created yet
            </p>
            <Link to="/dashboard/bulk-messaging">
              <Button size="sm" className="bg-green-600 hover:bg-green-700">
                <Plus className="h-4 w-4 mr-1" />
                Create Campaign
              </Button>
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {/* Quick Stats */}
            <div className="grid grid-cols-2 gap-4 text-center">
              <div>
                <div className="text-lg font-bold text-green-600">
                  {totalMessagesSent}
                </div>
                <div className="text-xs text-muted-foreground">
                  Messages Sent
                </div>
              </div>
              <div>
                <div className="text-lg font-bold text-blue-600">
                  {activeCampaigns}
                </div>
                <div className="text-xs text-muted-foreground">
                  Active Campaigns
                </div>
              </div>
            </div>

            {/* Overall Progress */}
            {totalMessagesAll > 0 && (
              <div>
                <div className="flex justify-between text-sm mb-2">
                  <span>Overall Progress</span>
                  <span>
                    {totalMessagesSent} / {totalMessagesAll}
                  </span>
                </div>
                <Progress
                  value={(totalMessagesSent / totalMessagesAll) * 100}
                  className="h-2"
                />
              </div>
            )}

            {/* Recent Campaigns */}
            <div>
              <div className="text-sm font-medium mb-2">Recent Campaigns</div>
              <div className="space-y-2">
                {recentCampaigns.map((campaign) => (
                  <div
                    key={campaign.id}
                    className="flex items-center justify-between p-2 bg-gray-50 rounded-md"
                  >
                    <div className="flex items-center gap-2">
                      {getStatusIcon(campaign.status)}
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-medium truncate">
                          {campaign.campaignName}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {campaign.progress.sent}/{campaign.progress.total}{" "}
                          sent
                        </p>
                      </div>
                    </div>
                    {campaign.status === "processing" && (
                      <div className="text-right">
                        <div className="text-xs text-blue-600">Running</div>
                        <div className="w-16">
                          <Progress
                            value={
                              ((campaign.progress.sent +
                                campaign.progress.failed) /
                                campaign.progress.total) *
                              100
                            }
                            className="h-1"
                          />
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-2">
              <Link to="/dashboard/bulk-messaging" className="flex-1">
                <Button size="sm" variant="outline" className="w-full">
                  <Users className="h-4 w-4 mr-1" />
                  View All
                </Button>
              </Link>
              <Link to="/dashboard/bulk-messaging">
                <Button size="sm" className="bg-green-600 hover:bg-green-700">
                  <Plus className="h-4 w-4 mr-1" />
                  New
                </Button>
              </Link>
            </div>

            {/* Stats Summary */}
            <div className="pt-2 border-t">
              <div className="flex justify-between text-xs text-muted-foreground">
                <span>Total campaigns: {totalCampaigns}</span>
                <span>
                  Success rate:{" "}
                  {totalMessagesAll > 0
                    ? Math.round((totalMessagesSent / totalMessagesAll) * 100)
                    : 0}
                  %
                </span>
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

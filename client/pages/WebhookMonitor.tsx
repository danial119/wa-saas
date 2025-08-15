import React, { useState, useEffect } from "react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "../components/ui/card";
import { Button } from "../components/ui/button";
import { Badge } from "../components/ui/badge";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../components/ui/select";
import { ScrollArea } from "../components/ui/scroll-area";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "../components/ui/dialog";
import { Switch } from "../components/ui/switch";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "../components/ui/dropdown-menu";
import {
  Activity,
  Search,
  Filter,
  RefreshCw,
  Play,
  Pause,
  Settings,
  AlertCircle,
  CheckCircle,
  Clock,
  XCircle,
  MoreVertical,
  Download,
  Copy,
  Trash2,
  Webhook,
  Globe,
  Zap,
} from "lucide-react";
import { whatsappAPI, WebhookEvent } from "../lib/whatsapp-api";

const eventTypes = [
  { value: "all", label: "All Events" },
  { value: "message", label: "Messages" },
  { value: "status", label: "Status Updates" },
  { value: "connection", label: "Connection" },
  { value: "error", label: "Errors" },
];

const statusColors = {
  pending: "bg-yellow-100 text-yellow-800",
  processed: "bg-green-100 text-green-800",
  failed: "bg-red-100 text-red-800",
  error: "bg-red-100 text-red-800",
};

export default function WebhookMonitor() {
  const [webhookEvents, setWebhookEvents] = useState<WebhookEvent[]>([]);
  const [filteredEvents, setFilteredEvents] = useState<WebhookEvent[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedType, setSelectedType] = useState("all");
  const [isMonitoring, setIsMonitoring] = useState(true);
  const [webhookUrl, setWebhookUrl] = useState("https://wasapobot.my/webhook");
  const [isConfigDialogOpen, setIsConfigDialogOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [autoRefresh, setAutoRefresh] = useState(true);

  useEffect(() => {
    loadWebhookEvents();
  }, []);

  useEffect(() => {
    filterEvents();
  }, [webhookEvents, searchTerm, selectedType]);

  useEffect(() => {
    if (autoRefresh) {
      const interval = setInterval(loadWebhookEvents, 5000);
      return () => clearInterval(interval);
    }
  }, [autoRefresh]);

  const loadWebhookEvents = async () => {
    try {
      const events = await whatsappAPI.getWebhookEvents(100);
      setWebhookEvents(events);
    } catch (error) {
      console.error("Failed to load webhook events:", error);
    } finally {
      setLoading(false);
    }
  };

  const filterEvents = () => {
    let filtered = webhookEvents;

    if (searchTerm) {
      filtered = filtered.filter(
        (event) =>
          event.type.toLowerCase().includes(searchTerm.toLowerCase()) ||
          JSON.stringify(event.data)
            .toLowerCase()
            .includes(searchTerm.toLowerCase()),
      );
    }

    if (selectedType !== "all") {
      filtered = filtered.filter((event) => event.type === selectedType);
    }

    setFilteredEvents(filtered);
  };

  const formatEventData = (data: any) => {
    try {
      return JSON.stringify(data, null, 2);
    } catch {
      return String(data);
    }
  };

  const getEventIcon = (type: string) => {
    switch (type) {
      case "message":
        return <Webhook className="h-4 w-4" />;
      case "status":
        return <Activity className="h-4 w-4" />;
      case "connection":
        return <Globe className="h-4 w-4" />;
      case "error":
        return <AlertCircle className="h-4 w-4" />;
      default:
        return <Zap className="h-4 w-4" />;
    }
  };

  const getStatusIcon = (processed: boolean) => {
    return processed ? (
      <CheckCircle className="h-4 w-4 text-green-600" />
    ) : (
      <Clock className="h-4 w-4 text-yellow-600" />
    );
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
  };

  const testWebhook = async () => {
    try {
      // Send a test webhook event
      console.log("Testing webhook:", webhookUrl);
    } catch (error) {
      console.error("Webhook test failed:", error);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <RefreshCw className="h-8 w-8 animate-spin text-green-600" />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Webhook Monitor</h1>
          <p className="text-gray-600 mt-1">
            Real-time monitoring of webhook events and API calls
          </p>
        </div>
        <div className="flex gap-2">
          <Button
            variant={isMonitoring ? "default" : "outline"}
            onClick={() => setIsMonitoring(!isMonitoring)}
            className={
              isMonitoring
                ? "bg-green-600 hover:bg-green-700"
                : "border-green-200"
            }
          >
            {isMonitoring ? (
              <Pause className="h-4 w-4 mr-2" />
            ) : (
              <Play className="h-4 w-4 mr-2" />
            )}
            {isMonitoring ? "Monitoring" : "Paused"}
          </Button>
          <Dialog
            open={isConfigDialogOpen}
            onOpenChange={setIsConfigDialogOpen}
          >
            <DialogTrigger asChild>
              <Button variant="outline">
                <Settings className="h-4 w-4 mr-2" />
                Configure
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Webhook Configuration</DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <div>
                  <Label htmlFor="webhook-url">Webhook URL</Label>
                  <Input
                    id="webhook-url"
                    value={webhookUrl}
                    onChange={(e) => setWebhookUrl(e.target.value)}
                    placeholder="https://wasapobot.my/webhook"
                  />
                </div>
                <div className="flex items-center space-x-2">
                  <Switch
                    id="auto-refresh"
                    checked={autoRefresh}
                    onCheckedChange={setAutoRefresh}
                  />
                  <Label htmlFor="auto-refresh">Auto-refresh events</Label>
                </div>
                <div className="flex justify-between">
                  <Button variant="outline" onClick={testWebhook}>
                    Test Webhook
                  </Button>
                  <Button
                    onClick={() => setIsConfigDialogOpen(false)}
                    className="bg-green-600 hover:bg-green-700"
                  >
                    Save Configuration
                  </Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Total Events</p>
                <p className="text-2xl font-bold text-green-600">
                  {webhookEvents.length}
                </p>
              </div>
              <Activity className="h-8 w-8 text-green-600 opacity-80" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Processed</p>
                <p className="text-2xl font-bold text-blue-600">
                  {webhookEvents.filter((e) => e.processed).length}
                </p>
              </div>
              <CheckCircle className="h-8 w-8 text-blue-600 opacity-80" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Pending</p>
                <p className="text-2xl font-bold text-yellow-600">
                  {webhookEvents.filter((e) => !e.processed).length}
                </p>
              </div>
              <Clock className="h-8 w-8 text-yellow-600 opacity-80" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Errors</p>
                <p className="text-2xl font-bold text-red-600">
                  {webhookEvents.filter((e) => e.type === "error").length}
                </p>
              </div>
              <XCircle className="h-8 w-8 text-red-600 opacity-80" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
          <Input
            placeholder="Search webhook events..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
        <Select value={selectedType} onValueChange={setSelectedType}>
          <SelectTrigger className="w-48">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {eventTypes.map((type) => (
              <SelectItem key={type.value} value={type.value}>
                {type.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Button
          variant="outline"
          onClick={loadWebhookEvents}
          className="border-green-200 hover:bg-green-50"
        >
          <RefreshCw className="h-4 w-4" />
        </Button>
      </div>

      {/* Events List */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Recent Webhook Events</CardTitle>
            <div className="flex items-center space-x-2">
              <div
                className={`h-2 w-2 rounded-full ${
                  isMonitoring ? "bg-green-500" : "bg-gray-400"
                }`}
              />
              <span className="text-sm text-gray-600">
                {isMonitoring ? "Live" : "Paused"}
              </span>
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <ScrollArea className="h-[600px]">
            <div className="space-y-2 p-4">
              {filteredEvents.map((event, index) => (
                <div
                  key={event.id}
                  className="flex items-start justify-between p-4 border rounded-lg hover:shadow-sm transition-shadow"
                >
                  <div className="flex items-start space-x-3 flex-1">
                    <div className="p-2 bg-gray-100 rounded-lg">
                      {getEventIcon(event.type)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center space-x-2 mb-2">
                        <Badge
                          variant="outline"
                          className={`${
                            event.type === "error"
                              ? "border-red-200 text-red-700"
                              : event.type === "message"
                                ? "border-blue-200 text-blue-700"
                                : "border-gray-200 text-gray-700"
                          }`}
                        >
                          {event.type}
                        </Badge>
                        {getStatusIcon(event.processed)}
                        <span className="text-sm text-gray-500">
                          {new Date(event.timestamp).toLocaleString()}
                        </span>
                      </div>
                      <div className="bg-gray-50 rounded p-3 text-sm font-mono text-gray-700 max-h-32 overflow-y-auto">
                        <pre className="whitespace-pre-wrap">
                          {formatEventData(event.data)}
                        </pre>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2 ml-4">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="sm">
                          <MoreVertical className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem
                          onClick={() =>
                            copyToClipboard(formatEventData(event.data))
                          }
                        >
                          <Copy className="h-4 w-4 mr-2" />
                          Copy Data
                        </DropdownMenuItem>
                        <DropdownMenuItem>
                          <Download className="h-4 w-4 mr-2" />
                          Export
                        </DropdownMenuItem>
                        {!event.processed && (
                          <DropdownMenuItem
                            onClick={() =>
                              whatsappAPI.markWebhookProcessed(event.id)
                            }
                          >
                            <CheckCircle className="h-4 w-4 mr-2" />
                            Mark Processed
                          </DropdownMenuItem>
                        )}
                        <DropdownMenuItem className="text-red-600">
                          <Trash2 className="h-4 w-4 mr-2" />
                          Delete
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </div>
              ))}
            </div>
          </ScrollArea>
        </CardContent>
      </Card>

      {filteredEvents.length === 0 && (
        <div className="text-center py-12">
          <Activity className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">
            No webhook events found
          </h3>
          <p className="text-gray-600">
            {searchTerm || selectedType !== "all"
              ? "Try adjusting your search or filters"
              : "Webhook events will appear here when they are received"}
          </p>
        </div>
      )}
    </div>
  );
}

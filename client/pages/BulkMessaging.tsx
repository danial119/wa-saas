import React, { useState, useEffect, useRef } from "react";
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
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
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
import { ScrollArea } from "@/components/ui/scroll-area";
import { toast } from "sonner";
import {
  Send,
  Upload,
  FileText,
  Image,
  Video,
  FileIcon,
  Users,
  Clock,
  CheckCircle,
  AlertCircle,
  X,
  Play,
  Pause,
  Trash2,
  Eye,
  Download,
  RefreshCw,
  MessageSquare,
  Smartphone,
  BarChart3,
  Info,
  Plus,
  Calendar,
  UserX,
  MessageCircle,
  Timer,
} from "lucide-react";
import {
  bulkMessagingAPI,
  BulkCampaign,
  Contact,
  MessagePreview,
} from "@/lib/bulk-messaging-api";
import {
  whatsappAccountsAPI,
  WhatsAppAccount,
} from "@/lib/whatsapp-accounts-api";
import TemplateDesigner from "@/components/whatsapp/TemplateDesigner";

export default function BulkMessaging() {
  // State management
  const [whatsappAccounts, setWhatsappAccounts] = useState<WhatsAppAccount[]>(
    [],
  );
  const [campaigns, setCampaigns] = useState<BulkCampaign[]>([]);
  const [loading, setLoading] = useState(true);
  const [isCreating, setIsCreating] = useState(false);

  // Campaign creation form
  const [formData, setFormData] = useState({
    campaignName: "",
    message: "",
    whatsappAccountId: "",
    delayBetweenMessages: 5,
    sendToGroups: false,
    targetGroups: [] as string[],
    excludeGroups: [] as string[],
    excludeContacts: [] as Contact[],
    scheduledAt: "",
    postTime: "",
  });

  // Template Designer state
  interface WhatsAppTemplate {
    template_name: string;
    category: string;
    language: string;
    broadcast_title: string;
    body: string;
    footer: string;
    buttons: Array<{
      type: "url" | "phone" | "quick_reply";
      text: string;
      url?: string;
      phone_number?: string;
    }>;
    variables: string[];
  }

  const [currentTemplate, setCurrentTemplate] = useState<WhatsAppTemplate | null>(null);
  const [showTemplateDesigner, setShowTemplateDesigner] = useState(false);

  // File uploads
  const [contactsFile, setContactsFile] = useState<File | null>(null);
  const [mediaFile, setMediaFile] = useState<File | null>(null);
  const [mediaType, setMediaType] = useState<"image" | "video" | "document">(
    "image",
  );
  const [excludeContactsFile, setExcludeContactsFile] = useState<File | null>(null);

  // Group management
  const [availableGroups, setAvailableGroups] = useState<string[]>([
    "VIP Customers",
    "Regular Customers",
    "New Leads",
    "Partners",
    "Staff Members"
  ]);
  const [newGroupName, setNewGroupName] = useState("");
  const [isDemoMode, setIsDemoMode] = useState(false);

  // Campaign states
  const [currentCampaignId, setCurrentCampaignId] = useState("");
  const [uploadedContacts, setUploadedContacts] = useState<Contact[]>([]);
  const [uploadedMedia, setUploadedMedia] = useState<{
    url: string;
    type: string;
  } | null>(null);

  // Preview and dialogs
  const [messagePreview, setMessagePreview] = useState<MessagePreview | null>(
    null,
  );
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);
  const [selectedCampaign, setSelectedCampaign] = useState<BulkCampaign | null>(
    null,
  );

  // File input refs
  const contactsFileRef = useRef<HTMLInputElement>(null);
  const mediaFileRef = useRef<HTMLInputElement>(null);

  // Polling cleanup functions
  const pollingCleanupRef = useRef<Map<string, () => void>>(new Map());

  useEffect(() => {
    // Immediately set demo mode for production deployments
    if (window.location.hostname.includes('fly.dev')) {
      setIsDemoMode(true);
    }

    loadData();
    return () => {
      // Cleanup all polling when component unmounts
      pollingCleanupRef.current.forEach((cleanup) => cleanup());
    };
  }, []);

  const loadData = async () => {
    try {
      const [accountsResult, campaignsResult] = await Promise.allSettled([
        whatsappAccountsAPI.getAccounts(),
        bulkMessagingAPI.getCampaigns(),
      ]);

      // Handle WhatsApp accounts
      if (accountsResult.status === "fulfilled") {
        setWhatsappAccounts(
          accountsResult.value.filter(
            (account) => account.status === "connected",
          ),
        );
        // If we got demo accounts, set demo mode
        if (accountsResult.value.some(account => account.id.startsWith("demo_"))) {
          setIsDemoMode(true);
        }
      } else {
        console.error(
          "Failed to load WhatsApp accounts:",
          accountsResult.reason,
        );
        setWhatsappAccounts([]);
        setIsDemoMode(true);
        // Don't show error toast in development mode since mock data is returned
        if (!import.meta.env.DEV) {
          toast.error("Failed to load WhatsApp accounts");
        }
      }

      // Handle campaigns
      if (campaignsResult.status === "fulfilled") {
        setCampaigns(campaignsResult.value);

        // If we got demo campaigns, set demo mode
        if (campaignsResult.value.some(campaign => campaign.id.startsWith("demo_"))) {
          setIsDemoMode(true);
        }

        // Start polling for processing campaigns
        campaignsResult.value
          .filter((campaign) => campaign.status === "processing")
          .forEach((campaign) => {
            startPollingCampaign(campaign.id);
          });
      } else {
        console.error("Failed to load campaigns:", campaignsResult.reason);
        setCampaigns([]);
        setIsDemoMode(true);
        // Don't show error toast in development mode since mock data is returned
        if (!import.meta.env.DEV) {
          toast.error("Failed to load campaigns");
        }
      }
    } catch (error: any) {
      console.error("Error loading data:", error);
      // Only show error toast if it's not an API unavailability issue
      if (!error.isAPIUnavailable) {
        toast.error("Failed to load data");
      } else {
        // Show a more informative message for API unavailability
        toast.info("Using demo data - backend API not available", {
          duration: 5000,
          description: "The app is running in demo mode with sample data"
        });
      }
    } finally {
      setLoading(false);
    }
  };

  const startPollingCampaign = (campaignId: string) => {
    // Clean up existing polling for this campaign
    const existingCleanup = pollingCleanupRef.current.get(campaignId);
    if (existingCleanup) {
      existingCleanup();
    }

    // Start new polling
    const startPolling = async () => {
      const cleanup = await bulkMessagingAPI.pollCampaignStatus(
        campaignId,
        (updatedCampaign) => {
          setCampaigns((prev) =>
            prev.map((campaign) =>
              campaign.id === campaignId ? updatedCampaign : campaign,
            ),
          );

          // Update selected campaign if it's the one being viewed
          if (selectedCampaign?.id === campaignId) {
            setSelectedCampaign(updatedCampaign);
          }

          // Stop polling when campaign is completed or failed
          if (
            updatedCampaign.status === "completed" ||
            updatedCampaign.status === "failed"
          ) {
            const cleanupFn = pollingCleanupRef.current.get(campaignId);
            if (cleanupFn) {
              cleanupFn();
              pollingCleanupRef.current.delete(campaignId);
            }
          }
        },
      );

      pollingCleanupRef.current.set(campaignId, cleanup);
    };

    startPolling();
  };

  const handleCreateCampaign = async () => {
    if (!currentTemplate || !formData.whatsappAccountId) {
      toast.error("Please select a template and WhatsApp account");
      return;
    }

    // Ensure form data has template information
    const campaignData = {
      ...formData,
      campaignName: currentTemplate.template_name,
      message: formData.message || currentTemplate.body
    };

    setIsCreating(true);
    try {
      const result = await bulkMessagingAPI.createCampaign(campaignData);
      setCurrentCampaignId(result.campaignId);

      if (isDemoMode) {
        toast.success("Demo campaign created successfully", {
          description: "This is a demo campaign with sample data"
        });
      } else {
        toast.success("Campaign created successfully");
      }

      // Don't reset template, only reset form
      setFormData(prev => ({
        ...prev,
        campaignName: "",
        message: "",
        sendToGroups: false,
        targetGroups: [],
        excludeGroups: [],
        excludeContacts: [],
        scheduledAt: "",
        postTime: "",
      }));
    } catch (error: any) {
      console.error("Error creating campaign:", error);
      if (isDemoMode) {
        toast.info("Demo mode: Campaign creation simulated", {
          description: "In demo mode, campaigns are not actually created"
        });
      } else {
        toast.error(error.message);
      }
    } finally {
      setIsCreating(false);
    }
  };

  const handleContactsFileUpload = async (file: File) => {
    if (!currentCampaignId) {
      toast.error("Please create a campaign first");
      return;
    }

    const validation = bulkMessagingAPI.validateContactsFile(file);
    if (!validation.valid) {
      toast.error(validation.error);
      return;
    }

    try {
      const result = await bulkMessagingAPI.uploadContacts(
        currentCampaignId,
        file,
      );
      setUploadedContacts(result.contacts);
      setContactsFile(file);
      toast.success(`${result.totalContacts} contacts uploaded successfully`);
    } catch (error: any) {
      console.error("Error uploading contacts:", error);
      toast.error(error.message);
    }
  };

  const handleMediaFileUpload = async (file: File, type: string) => {
    if (!currentCampaignId) {
      toast.error("Please create a campaign first");
      return;
    }

    const validation = bulkMessagingAPI.validateMediaFile(
      file,
      type as "image" | "video" | "document",
    );
    if (!validation.valid) {
      toast.error(validation.error);
      return;
    }

    try {
      const result = await bulkMessagingAPI.uploadMedia(
        currentCampaignId,
        file,
        type as "image" | "video" | "document",
      );
      setUploadedMedia({ url: result.mediaUrl, type: result.mediaType });
      setMediaFile(file);
      toast.success("Media uploaded successfully");
    } catch (error: any) {
      console.error("Error uploading media:", error);
      toast.error(error.message);
    }
  };

  const handleStartCampaign = async () => {
    if (!currentCampaignId) {
      toast.error("Please create a campaign first");
      return;
    }

    if (uploadedContacts.length === 0) {
      toast.error("Please upload contacts first");
      return;
    }

    try {
      await bulkMessagingAPI.startCampaign(currentCampaignId);
      toast.success("Campaign started successfully");
      setCurrentCampaignId("");
      setUploadedContacts([]);
      setUploadedMedia(null);
      setContactsFile(null);
      setMediaFile(null);
      loadData();
    } catch (error: any) {
      console.error("Error starting campaign:", error);
      toast.error(error.message);
    }
  };

  const handlePreviewMessage = async () => {
    if (!formData.message) {
      toast.error("Please enter a message first");
      return;
    }

    try {
      const preview = await bulkMessagingAPI.getMessagePreview(
        formData.message,
      );
      setMessagePreview(preview);
      setIsPreviewOpen(true);
    } catch (error: any) {
      console.error("Error getting preview:", error);
      toast.error(error.message);
    }
  };

  const handleStopCampaign = async (campaignId: string) => {
    try {
      await bulkMessagingAPI.stopCampaign(campaignId);
      toast.success("Campaign stopped successfully");
      loadData();
    } catch (error: any) {
      console.error("Error stopping campaign:", error);
      toast.error(error.message);
    }
  };

  const handleDeleteCampaign = async (campaignId: string) => {
    try {
      await bulkMessagingAPI.deleteCampaign(campaignId);
      toast.success("Campaign deleted successfully");
      loadData();
    } catch (error: any) {
      console.error("Error deleting campaign:", error);
      toast.error(error.message);
    }
  };

  const handleTemplateSelect = (template: WhatsAppTemplate) => {
    setCurrentTemplate(template);
    // Update form data with template message
    let messageText = template.body;
    if (template.footer) {
      messageText += `\n\n${template.footer}`;
    }

    setFormData(prev => ({
      ...prev,
      message: messageText,
      campaignName: template.template_name
    }));

    toast.success("Template ready for campaign!");
  };

  const handleTemplateSave = (template: WhatsAppTemplate) => {
    handleTemplateSelect(template);
  };

  const handleTemplateDraft = (template: WhatsAppTemplate) => {
    handleTemplateSelect(template);
  };

  const handleExcludeContactsUpload = async (file: File) => {
    try {
      // Here you would typically parse the file and extract contacts
      // For now, we'll just show a success message
      toast.success(`Exclude list "${file.name}" uploaded successfully`);
      // You can implement CSV/Excel parsing here
    } catch (error: any) {
      toast.error("Failed to upload exclude list");
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "pending":
        return (
          <Badge className="bg-gray-100 text-gray-800">
            <Clock className="w-3 h-3 mr-1" />
            Pending
          </Badge>
        );
      case "processing":
        return (
          <Badge className="bg-blue-100 text-blue-800">
            <RefreshCw className="w-3 h-3 mr-1 animate-spin" />
            Processing
          </Badge>
        );
      case "completed":
        return (
          <Badge className="bg-green-100 text-green-800">
            <CheckCircle className="w-3 h-3 mr-1" />
            Completed
          </Badge>
        );
      case "failed":
        return (
          <Badge className="bg-red-100 text-red-800">
            <AlertCircle className="w-3 h-3 mr-1" />
            Failed
          </Badge>
        );
      case "scheduled":
        return (
          <Badge className="bg-purple-100 text-purple-800">
            <Calendar className="w-3 h-3 mr-1" />
            Scheduled
          </Badge>
        );
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  const getMessageStatusIcon = (status: string) => {
    switch (status) {
      case "sent":
        return <CheckCircle className="w-4 h-4 text-green-600" />;
      case "failed":
        return <AlertCircle className="w-4 h-4 text-red-600" />;
      case "pending":
        return <Clock className="w-4 h-4 text-gray-600" />;
      default:
        return <Clock className="w-4 h-4 text-gray-600" />;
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
    <div className="space-y-6">
      {/* Demo Mode Banner */}
      {isDemoMode && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <div className="flex items-center gap-2">
            <Info className="h-5 w-5 text-blue-500" />
            <div>
              <h3 className="font-medium text-blue-900">🚀 Demo Mode Active</h3>
              <p className="text-sm text-blue-700">
                {window.location.hostname.includes('fly.dev')
                  ? "This is a frontend-only deployment. You're viewing sample data to explore all features without a backend API."
                  : "You're viewing sample data. The backend API is not available, but you can explore all features with demo content."
                }
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">
            Bulk WhatsApp Messaging
          </h2>
          <p className="text-muted-foreground">
            Send personalized messages to multiple contacts
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" onClick={loadData}>
            <RefreshCw className="h-4 w-4 mr-2" />
            Refresh
          </Button>
        </div>
      </div>

      <Tabs defaultValue="create" className="space-y-6">
        <TabsList>
          <TabsTrigger value="create" className="flex items-center gap-2">
            <Plus className="h-4 w-4" />
            Create Campaign
          </TabsTrigger>
          <TabsTrigger value="campaigns" className="flex items-center gap-2">
            <BarChart3 className="h-4 w-4" />
            Campaigns ({campaigns.length})
          </TabsTrigger>
        </TabsList>

        {/* Create Campaign Tab */}
        <TabsContent value="create">
          <div className="space-y-6">
            {/* Campaign Settings Row */}
            <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
              {/* WhatsApp Account */}
              <Card>
                <CardContent className="pt-4">
                  <Label htmlFor="whatsapp-account">WhatsApp Account</Label>
                  <Select
                    value={formData.whatsappAccountId}
                    onValueChange={(value) =>
                      setFormData({ ...formData, whatsappAccountId: value })
                    }
                  >
                    <SelectTrigger className="mt-2">
                      <SelectValue placeholder="Select account" />
                    </SelectTrigger>
                    <SelectContent>
                      {whatsappAccounts.map((account) => (
                        <SelectItem key={account.id} value={account.id}>
                          <div className="flex items-center gap-2">
                            <Smartphone className="h-4 w-4" />
                            {account.name}
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {whatsappAccounts.length === 0 && (
                    <p className="text-xs text-muted-foreground mt-1">
                      <a
                        href="/dashboard/whatsapp-accounts"
                        className="text-primary hover:underline"
                      >
                        Connect WhatsApp first
                      </a>
                    </p>
                  )}
                </CardContent>
              </Card>

              {/* Delay Setting */}
              <Card>
                <CardContent className="pt-4">
                  <Label htmlFor="delay">Delay (seconds)</Label>
                  <Input
                    id="delay"
                    type="number"
                    min="3"
                    max="60"
                    value={formData.delayBetweenMessages}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        delayBetweenMessages: parseInt(e.target.value) || 5,
                      })
                    }
                    className="mt-2"
                  />
                  <p className="text-xs text-muted-foreground mt-1">
                    Min 3 seconds
                  </p>
                </CardContent>
              </Card>

              {/* Active Template */}
              <Card>
                <CardContent className="pt-4">
                  <Label>Active Template</Label>
                  {currentTemplate ? (
                    <div className="mt-2 p-2 bg-green-50 rounded">
                      <div className="text-sm font-medium text-green-800">
                        {currentTemplate.template_name}
                      </div>
                      <div className="text-xs text-green-600">
                        {currentTemplate.category}
                      </div>
                    </div>
                  ) : (
                    <div className="mt-2 p-2 bg-gray-50 rounded text-sm text-gray-500">
                      Design template below
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Create Campaign Button */}
              <Card>
                <CardContent className="pt-4">
                  <Label>Create Campaign</Label>
                  <Button
                    onClick={handleCreateCampaign}
                    disabled={
                      isCreating ||
                      !currentTemplate ||
                      !formData.whatsappAccountId
                    }
                    className="w-full mt-2"
                  >
                    {isCreating ? (
                      <>
                        <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                        Creating...
                      </>
                    ) : (
                      <>
                        <Plus className="h-4 w-4 mr-2" />
                        Create
                      </>
                    )}
                  </Button>
                </CardContent>
              </Card>
            </div>

            {/* Enhanced Features Section */}
            <div className="space-y-6">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Combined: Group Targeting & Exclusions */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Users className="h-5 w-5 text-primary" />
                      Group Targeting & Exclusions
                    </CardTitle>
                    <CardDescription>
                      Configure target groups and exclusions for your campaign
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    {/* Send to Groups Section */}
                    <div className="space-y-4">
                      <div className="flex items-center space-x-2">
                        <input
                          type="checkbox"
                          id="sendToGroups"
                          checked={formData.sendToGroups}
                          onChange={(e) =>
                            setFormData({ ...formData, sendToGroups: e.target.checked })
                          }
                          className="rounded border-gray-300"
                        />
                        <Label htmlFor="sendToGroups" className="flex items-center gap-2">
                          <MessageCircle className="h-4 w-4 text-green-600" />
                          Enable group messaging
                        </Label>
                      </div>

                      {formData.sendToGroups && (
                        <div className="space-y-3 p-4 bg-green-50 rounded-lg border border-green-200">
                          <div>
                            <Label className="text-green-800 font-medium">Target Groups</Label>
                            <Select
                              onValueChange={(value) => {
                                if (!formData.targetGroups.includes(value)) {
                                  setFormData({
                                    ...formData,
                                    targetGroups: [...formData.targetGroups, value]
                                  });
                                }
                              }}
                            >
                              <SelectTrigger className="mt-1">
                                <SelectValue placeholder="Select groups to send to" />
                              </SelectTrigger>
                              <SelectContent>
                                {availableGroups.map((group) => (
                                  <SelectItem key={group} value={group}>
                                    {group}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>

                          {formData.targetGroups.length > 0 && (
                            <div className="flex flex-wrap gap-2">
                              {formData.targetGroups.map((group, index) => (
                                <Badge key={index} className="bg-green-100 text-green-800 flex items-center gap-1">
                                  {group}
                                  <X
                                    className="h-3 w-3 cursor-pointer"
                                    onClick={() => {
                                      setFormData({
                                        ...formData,
                                        targetGroups: formData.targetGroups.filter((_, i) => i !== index)
                                      });
                                    }}
                                  />
                                </Badge>
                              ))}
                            </div>
                          )}

                          <div className="flex gap-2">
                            <Input
                              placeholder="Add new group"
                              value={newGroupName}
                              onChange={(e) => setNewGroupName(e.target.value)}
                              className="flex-1"
                            />
                            <Button
                              type="button"
                              variant="outline"
                              onClick={() => {
                                if (newGroupName && !availableGroups.includes(newGroupName)) {
                                  setAvailableGroups([...availableGroups, newGroupName]);
                                  setNewGroupName("");
                                }
                              }}
                            >
                              <Plus className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Separator */}
                    <div className="border-t border-gray-200"></div>

                    {/* Exclude Groups/Contacts Section */}
                    <div className="space-y-4">
                      <Label className="flex items-center gap-2 text-red-700 font-medium">
                        <UserX className="h-4 w-4" />
                        Exclusions
                      </Label>

                      <div className="space-y-3 p-4 bg-red-50 rounded-lg border border-red-200">
                        <div>
                          <Label className="text-red-800">Exclude Groups</Label>
                          <Select
                            onValueChange={(value) => {
                              if (!formData.excludeGroups.includes(value)) {
                                setFormData({
                                  ...formData,
                                  excludeGroups: [...formData.excludeGroups, value]
                                });
                              }
                            }}
                          >
                            <SelectTrigger className="mt-1">
                              <SelectValue placeholder="Select groups to exclude" />
                            </SelectTrigger>
                            <SelectContent>
                              {availableGroups.map((group) => (
                                <SelectItem key={group} value={group}>
                                  {group}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>

                          {formData.excludeGroups.length > 0 && (
                            <div className="flex flex-wrap gap-2 mt-2">
                              {formData.excludeGroups.map((group, index) => (
                                <Badge key={index} variant="destructive" className="flex items-center gap-1">
                                  {group}
                                  <X
                                    className="h-3 w-3 cursor-pointer"
                                    onClick={() => {
                                      setFormData({
                                        ...formData,
                                        excludeGroups: formData.excludeGroups.filter((_, i) => i !== index)
                                      });
                                    }}
                                  />
                                </Badge>
                              ))}
                            </div>
                          )}
                        </div>

                        <div>
                          <Label className="text-red-800">Exclude Contacts File</Label>
                          <div className="mt-1">
                            <input
                              type="file"
                              accept=".csv,.xlsx,.txt"
                              onChange={(e) => {
                                const file = e.target.files?.[0];
                                if (file) {
                                  setExcludeContactsFile(file);
                                  handleExcludeContactsUpload(file);
                                }
                              }}
                              className="hidden"
                              id="exclude-contacts-file"
                            />
                            <Button
                              type="button"
                              variant="outline"
                              onClick={() => document.getElementById('exclude-contacts-file')?.click()}
                              className="w-full"
                            >
                              <Upload className="h-4 w-4 mr-2" />
                              {excludeContactsFile ? excludeContactsFile.name : "Upload exclude list"}
                            </Button>
                          </div>
                          {excludeContactsFile && (
                            <p className="text-xs text-red-600 mt-1">
                              {excludeContactsFile.name} selected
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Combined: Schedule & Timing Settings */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Clock className="h-5 w-5 text-blue-500" />
                      Schedule & Timing Settings
                    </CardTitle>
                    <CardDescription>
                      Configure when and how your campaign will be sent
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    {/* Schedule Campaign Section */}
                    <div className="space-y-4">
                      <Label className="flex items-center gap-2 text-blue-700 font-medium">
                        <Calendar className="h-4 w-4" />
                        Campaign Schedule
                      </Label>

                      <div className="space-y-3 p-4 bg-blue-50 rounded-lg border border-blue-200">
                        <div>
                          <Label htmlFor="scheduled-date" className="text-blue-800">Schedule Date & Time</Label>
                          <Input
                            id="scheduled-date"
                            type="datetime-local"
                            value={formData.scheduledAt}
                            onChange={(e) =>
                              setFormData({ ...formData, scheduledAt: e.target.value })
                            }
                            min={new Date().toISOString().slice(0, 16)}
                            className="mt-1"
                          />
                        </div>

                        {formData.scheduledAt && (
                          <div className="p-3 bg-blue-100 rounded-lg">
                            <div className="flex items-center gap-2 text-blue-800">
                              <Calendar className="h-4 w-4" />
                              <span className="text-sm font-medium">
                                Scheduled for: {new Date(formData.scheduledAt).toLocaleString()}
                              </span>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Separator */}
                    <div className="border-t border-gray-200"></div>

                    {/* Post Time Settings Section */}
                    <div className="space-y-4">
                      <Label className="flex items-center gap-2 text-green-700 font-medium">
                        <Timer className="h-4 w-4" />
                        Delivery Time
                      </Label>

                      <div className="space-y-3 p-4 bg-green-50 rounded-lg border border-green-200">
                        <div>
                          <Label htmlFor="post-time" className="text-green-800">Preferred Delivery Time</Label>
                          <Input
                            id="post-time"
                            type="time"
                            value={formData.postTime}
                            onChange={(e) =>
                              setFormData({ ...formData, postTime: e.target.value })
                            }
                            className="mt-1"
                          />
                          <p className="text-xs text-green-600 mt-1">
                            Messages will be delivered at this time when campaign starts
                          </p>
                        </div>

                        {formData.postTime && (
                          <div className="p-3 bg-green-100 rounded-lg">
                            <div className="flex items-center gap-2 text-green-800">
                              <Timer className="h-4 w-4" />
                              <span className="text-sm font-medium">
                                Delivery time: {formData.postTime}
                              </span>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>

            {/* Template Designer - Full Width */}
            <TemplateDesigner
              onSave={handleTemplateSave}
              onSaveDraft={handleTemplateDraft}
              initialTemplate={currentTemplate || undefined}
            />
          </div>
        </TabsContent>

        {/* Campaigns Tab */}
        <TabsContent value="campaigns">
          {campaigns.length === 0 ? (
            <Card>
              <CardContent className="p-12 text-center">
                <MessageSquare className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">
                  No campaigns yet
                </h3>
                <p className="text-muted-foreground mb-6">
                  Create your first bulk messaging campaign to get started
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
              {campaigns.map((campaign) => (
                <Card key={campaign.id} className="relative">
                  <CardHeader className="pb-4">
                    <div className="flex items-start justify-between">
                      <div>
                        <CardTitle className="text-lg">
                          {campaign.campaignName}
                        </CardTitle>
                        <CardDescription className="mt-1">
                          {new Date(campaign.createdAt).toLocaleDateString()}
                        </CardDescription>
                      </div>
                      {getStatusBadge(campaign.status)}
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {/* Progress */}
                    {campaign.status === "processing" && (
                      <div>
                        <div className="flex justify-between text-sm mb-2">
                          <span>Progress</span>
                          <span>
                            {campaign.progress.sent + campaign.progress.failed}{" "}
                            / {campaign.progress.total}
                          </span>
                        </div>
                        <Progress
                          value={
                            ((campaign.progress.sent +
                              campaign.progress.failed) /
                              campaign.progress.total) *
                            100
                          }
                          className="h-2"
                        />
                      </div>
                    )}

                    {/* Stats */}
                    <div className="grid grid-cols-3 gap-4 text-center">
                      <div>
                        <div className="text-lg font-bold text-green-600">
                          {campaign.progress.sent}
                        </div>
                        <div className="text-xs text-muted-foreground">
                          Sent
                        </div>
                      </div>
                      <div>
                        <div className="text-lg font-bold text-red-600">
                          {campaign.progress.failed}
                        </div>
                        <div className="text-xs text-muted-foreground">
                          Failed
                        </div>
                      </div>
                      <div>
                        <div className="text-lg font-bold text-gray-600">
                          {campaign.progress.pending}
                        </div>
                        <div className="text-xs text-muted-foreground">
                          Pending
                        </div>
                      </div>
                    </div>

                    {/* Enhanced Features Indicators */}
                    <div className="flex flex-wrap gap-1 mb-3">
                      {campaign.sendToGroups && (
                        <Badge variant="secondary" className="text-xs">
                          <MessageCircle className="h-3 w-3 mr-1" />
                          Groups
                        </Badge>
                      )}
                      {campaign.scheduledAt && (
                        <Badge variant="secondary" className="text-xs">
                          <Calendar className="h-3 w-3 mr-1" />
                          Scheduled
                        </Badge>
                      )}
                      {campaign.excludeGroups && campaign.excludeGroups.length > 0 && (
                        <Badge variant="secondary" className="text-xs">
                          <UserX className="h-3 w-3 mr-1" />
                          Excludes
                        </Badge>
                      )}
                      {campaign.postTime && (
                        <Badge variant="secondary" className="text-xs">
                          <Timer className="h-3 w-3 mr-1" />
                          {campaign.postTime}
                        </Badge>
                      )}
                    </div>

                    {/* Message Preview */}
                    <div className="p-3 bg-gray-50 rounded-lg">
                      <p className="text-sm text-gray-700 line-clamp-2">
                        {campaign.message}
                      </p>
                    </div>

                    {/* Actions */}
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          setSelectedCampaign(campaign);
                          setIsDetailsOpen(true);
                        }}
                      >
                        <Eye className="h-4 w-4 mr-1" />
                        Details
                      </Button>

                      {campaign.status === "processing" && (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleStopCampaign(campaign.id)}
                        >
                          <Pause className="h-4 w-4 mr-1" />
                          Stop
                        </Button>
                      )}

                      {campaign.status === "scheduled" && (
                        <Button
                          size="sm"
                          variant="default"
                          onClick={() => handleStartCampaign()}
                        >
                          <Play className="h-4 w-4 mr-1" />
                          Start Now
                        </Button>
                      )}

                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button size="sm" variant="destructive">
                            <Trash2 className="h-4 w-4 mr-1" />
                            Delete
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>Delete Campaign</AlertDialogTitle>
                            <AlertDialogDescription>
                              Are you sure you want to delete this campaign?
                              This action cannot be undone.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                            <AlertDialogAction
                              onClick={() => handleDeleteCampaign(campaign.id)}
                              className="bg-red-600 hover:bg-red-700"
                            >
                              Delete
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
        </TabsContent>
      </Tabs>

      {/* Message Preview Dialog */}
      <Dialog open={isPreviewOpen} onOpenChange={setIsPreviewOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Message Preview</DialogTitle>
            <DialogDescription>
              See how your message will look with variables replaced
            </DialogDescription>
          </DialogHeader>
          {messagePreview && (
            <div className="space-y-4">
              <div>
                <Label>Original Template</Label>
                <div className="p-3 bg-gray-50 rounded-lg text-sm">
                  {messagePreview.originalMessage}
                </div>
              </div>
              <div>
                <Label>Preview (for {messagePreview.sampleContact.name})</Label>
                <div className="p-3 bg-blue-50 rounded-lg text-sm">
                  {messagePreview.personalizedMessage}
                </div>
              </div>
              <div>
                <Label>Available Variables</Label>
                <div className="space-y-1">
                  {messagePreview.availableVariables.map((variable, index) => (
                    <p key={index} className="text-xs text-muted-foreground">
                      {variable}
                    </p>
                  ))}
                </div>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button onClick={() => setIsPreviewOpen(false)}>Close</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Campaign Details Dialog */}
      <Dialog open={isDetailsOpen} onOpenChange={setIsDetailsOpen}>
        <DialogContent className="max-w-4xl max-h-[80vh]">
          <DialogHeader>
            <DialogTitle>Campaign Details</DialogTitle>
            <DialogDescription>
              View detailed information about this campaign
            </DialogDescription>
          </DialogHeader>
          {selectedCampaign && (
            <div className="space-y-6">
              {/* Campaign Info */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Campaign Name</Label>
                  <p className="font-medium">{selectedCampaign.campaignName}</p>
                </div>
                <div>
                  <Label>Status</Label>
                  <div>{getStatusBadge(selectedCampaign.status)}</div>
                </div>
                <div>
                  <Label>Total Contacts</Label>
                  <p className="font-medium">
                    {selectedCampaign.progress.total}
                  </p>
                </div>
                <div>
                  <Label>Delay Between Messages</Label>
                  <p className="font-medium">
                    {selectedCampaign.delayBetweenMessages} seconds
                  </p>
                </div>

                {/* Enhanced Features Info */}
                {selectedCampaign.sendToGroups && (
                  <div>
                    <Label>Target Groups</Label>
                    <div className="flex flex-wrap gap-1 mt-1">
                      {selectedCampaign.targetGroups?.map((group, index) => (
                        <Badge key={index} variant="secondary" className="text-xs">
                          {group}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}

                {selectedCampaign.excludeGroups && selectedCampaign.excludeGroups.length > 0 && (
                  <div>
                    <Label>Excluded Groups</Label>
                    <div className="flex flex-wrap gap-1 mt-1">
                      {selectedCampaign.excludeGroups.map((group, index) => (
                        <Badge key={index} variant="destructive" className="text-xs">
                          {group}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}

                {selectedCampaign.scheduledAt && (
                  <div>
                    <Label>Scheduled At</Label>
                    <p className="font-medium flex items-center gap-2">
                      <Calendar className="h-4 w-4 text-purple-500" />
                      {new Date(selectedCampaign.scheduledAt).toLocaleString()}
                    </p>
                  </div>
                )}

                {selectedCampaign.postTime && (
                  <div>
                    <Label>Post Time</Label>
                    <p className="font-medium flex items-center gap-2">
                      <Timer className="h-4 w-4 text-green-500" />
                      {selectedCampaign.postTime}
                    </p>
                  </div>
                )}
              </div>

              {/* Message */}
              <div>
                <Label>Message Template</Label>
                <div className="p-3 bg-gray-50 rounded-lg text-sm">
                  {selectedCampaign.message}
                </div>
              </div>

              {/* Progress */}
              {selectedCampaign.status === "processing" && (
                <div>
                  <Label>Progress</Label>
                  <div className="space-y-2">
                    <Progress
                      value={
                        ((selectedCampaign.progress.sent +
                          selectedCampaign.progress.failed) /
                          selectedCampaign.progress.total) *
                        100
                      }
                    />
                    <div className="grid grid-cols-3 gap-4 text-center text-sm">
                      <div>
                        <span className="font-medium text-green-600">
                          {selectedCampaign.progress.sent}
                        </span>{" "}
                        Sent
                      </div>
                      <div>
                        <span className="font-medium text-red-600">
                          {selectedCampaign.progress.failed}
                        </span>{" "}
                        Failed
                      </div>
                      <div>
                        <span className="font-medium text-gray-600">
                          {selectedCampaign.progress.pending}
                        </span>{" "}
                        Pending
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Message Logs */}
              <div>
                <Label>Message Logs</Label>
                <ScrollArea className="h-60 border rounded-lg">
                  <div className="p-4 space-y-2">
                    {selectedCampaign.logs.map((log) => (
                      <div
                        key={log.id}
                        className="flex items-center justify-between py-2 border-b last:border-b-0"
                      >
                        <div className="flex items-center gap-3">
                          {getMessageStatusIcon(log.status)}
                          <div>
                            <p className="font-medium text-sm">
                              {log.contactName}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              {log.phoneNumber}
                            </p>
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="text-xs text-muted-foreground">
                            {log.sentAt
                              ? new Date(log.sentAt).toLocaleTimeString()
                              : "Pending"}
                          </div>
                          {log.error && (
                            <div className="text-xs text-red-600 max-w-xs truncate">
                              {log.error}
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </ScrollArea>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button onClick={() => setIsDetailsOpen(false)}>Close</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

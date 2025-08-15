import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { toast } from "sonner";
import {
  ArrowLeft,
  FileText,
  Plus,
  Save,
  Eye,
  Edit3,
  Trash2,
  Download,
  Upload,
  MessageSquare,
  Clock,
  Check,
  X,
} from "lucide-react";
import TemplateDesigner from "@/components/whatsapp/TemplateDesigner";

interface WhatsAppTemplate {
  id?: string;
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
  status?: "draft" | "published" | "pending_approval";
  created_at?: string;
  updated_at?: string;
}

export default function TemplateDesignerPage() {
  const navigate = useNavigate();
  const [currentView, setCurrentView] = useState<"list" | "create" | "edit">("list");
  const [selectedTemplate, setSelectedTemplate] = useState<WhatsAppTemplate | null>(null);
  const [showPreviewDialog, setShowPreviewDialog] = useState(false);
  
  // Mock data for demonstration
  const [templates, setTemplates] = useState<WhatsAppTemplate[]>([
    {
      id: "1",
      template_name: "promosi_raya_2024",
      category: "marketing",
      language: "ms",
      broadcast_title: "image",
      body: "🌙 Selamat Hari Raya {{nama}}! \n\nJangan lepaskan promosi istimewa kami sempena Aidilfitri! Dapatkan diskaun sehingga 50% untuk semua produk.\n\nValid until: {{tarikh}}",
      footer: "Terima kasih - Tim Marketing",
      buttons: [
        { type: "url", text: "Lihat Promosi", url: "https://example.com/promo" },
        { type: "phone", text: "Hubungi Kami", phone_number: "+60123456789" }
      ],
      variables: ["nama", "tarikh"],
      status: "published",
      created_at: "2024-01-15T10:30:00Z",
      updated_at: "2024-01-15T10:30:00Z"
    },
    {
      id: "2",
      template_name: "reminder_pembayaran",
      category: "utility",
      language: "ms",
      broadcast_title: "none",
      body: "Hai {{nama}}, \n\nIni adalah peringatan bahawa pembayaran anda sebanyak RM{{jumlah}} akan tamat tempoh pada {{tarikh}}.\n\nSila buat pembayaran segera untuk mengelakkan gangguan perkhidmatan.",
      footer: "Automated Message",
      buttons: [
        { type: "quick_reply", text: "Bayar Sekarang" },
        { type: "quick_reply", text: "Tunda 7 Hari" }
      ],
      variables: ["nama", "jumlah", "tarikh"],
      status: "draft",
      created_at: "2024-01-14T15:20:00Z",
      updated_at: "2024-01-14T15:20:00Z"
    }
  ]);

  const handleSaveTemplate = (template: WhatsAppTemplate) => {
    if (selectedTemplate) {
      // Update existing template
      setTemplates(prev => prev.map(t => 
        t.id === selectedTemplate.id 
          ? { ...template, id: selectedTemplate.id, status: "published", updated_at: new Date().toISOString() }
          : t
      ));
      toast.success("Template berjaya dikemas kini!");
    } else {
      // Create new template
      const newTemplate: WhatsAppTemplate = {
        ...template,
        id: Date.now().toString(),
        status: "published",
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      };
      setTemplates(prev => [...prev, newTemplate]);
      toast.success("Template berjaya disimpan dan diterbitkan!");
    }
    
    setCurrentView("list");
    setSelectedTemplate(null);
  };

  const handleSaveDraft = (template: WhatsAppTemplate) => {
    if (selectedTemplate) {
      // Update existing template as draft
      setTemplates(prev => prev.map(t => 
        t.id === selectedTemplate.id 
          ? { ...template, id: selectedTemplate.id, status: "draft", updated_at: new Date().toISOString() }
          : t
      ));
      toast.success("Template disimpan sebagai draf!");
    } else {
      // Create new draft template
      const newTemplate: WhatsAppTemplate = {
        ...template,
        id: Date.now().toString(),
        status: "draft",
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      };
      setTemplates(prev => [...prev, newTemplate]);
      toast.success("Template disimpan sebagai draf!");
    }
    
    setCurrentView("list");
    setSelectedTemplate(null);
  };

  const handleEditTemplate = (template: WhatsAppTemplate) => {
    setSelectedTemplate(template);
    setCurrentView("edit");
  };

  const handleDeleteTemplate = (templateId: string) => {
    setTemplates(prev => prev.filter(t => t.id !== templateId));
    toast.success("Template berjaya dipadam!");
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "published":
        return (
          <Badge className="bg-green-100 text-green-800">
            <Check className="w-3 h-3 mr-1" />
            Published
          </Badge>
        );
      case "draft":
        return (
          <Badge className="bg-gray-100 text-gray-800">
            <FileText className="w-3 h-3 mr-1" />
            Draft
          </Badge>
        );
      case "pending_approval":
        return (
          <Badge className="bg-yellow-100 text-yellow-800">
            <Clock className="w-3 h-3 mr-1" />
            Pending
          </Badge>
        );
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  const getCategoryLabel = (category: string) => {
    const categories = {
      utility: "Utility",
      marketing: "Marketing",
      authentication: "Authentication",
      alert: "Alert",
      notification: "Notification"
    };
    return categories[category as keyof typeof categories] || category;
  };

  const getLanguageLabel = (language: string) => {
    const languages = {
      ms: "Bahasa Malaysia",
      en: "English",
      zh: "中文 (Chinese)",
      ta: "தமிழ் (Tamil)"
    };
    return languages[language as keyof typeof languages] || language;
  };

  if (currentView === "create") {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Button variant="ghost" onClick={() => setCurrentView("list")}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Kembali
          </Button>
          <div>
            <h2 className="text-3xl font-bold tracking-tight">Buat Template Baru</h2>
            <p className="text-muted-foreground">
              Reka bentuk template mesej WhatsApp untuk kempen blast
            </p>
          </div>
        </div>
        
        <TemplateDesigner 
          onSave={handleSaveTemplate}
          onSaveDraft={handleSaveDraft}
        />
      </div>
    );
  }

  if (currentView === "edit" && selectedTemplate) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Button variant="ghost" onClick={() => setCurrentView("list")}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Kembali
          </Button>
          <div>
            <h2 className="text-3xl font-bold tracking-tight">Edit Template</h2>
            <p className="text-muted-foreground">
              Kemaskini template: {selectedTemplate.template_name}
            </p>
          </div>
        </div>
        
        <TemplateDesigner 
          initialTemplate={selectedTemplate}
          onSave={handleSaveTemplate}
          onSaveDraft={handleSaveDraft}
        />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">
            WhatsApp Template Designer
          </h2>
          <p className="text-muted-foreground">
            Urus template mesej WhatsApp untuk kempen blast marketing
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline">
            <Upload className="h-4 w-4 mr-2" />
            Import
          </Button>
          <Button variant="outline">
            <Download className="h-4 w-4 mr-2" />
            Export
          </Button>
          <Button onClick={() => setCurrentView("create")}>
            <Plus className="h-4 w-4 mr-2" />
            Buat Template
          </Button>
        </div>
      </div>

      <Tabs defaultValue="all" className="space-y-6">
        <TabsList>
          <TabsTrigger value="all">
            Semua Templates ({templates.length})
          </TabsTrigger>
          <TabsTrigger value="published">
            Published ({templates.filter(t => t.status === "published").length})
          </TabsTrigger>
          <TabsTrigger value="drafts">
            Drafts ({templates.filter(t => t.status === "draft").length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="all" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {templates.map((template) => (
              <Card key={template.id} className="relative">
                <CardHeader className="pb-4">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <CardTitle className="text-lg">{template.template_name}</CardTitle>
                      <CardDescription className="mt-1">
                        {getCategoryLabel(template.category)} • {getLanguageLabel(template.language)}
                      </CardDescription>
                    </div>
                    {getStatusBadge(template.status!)}
                  </div>
                </CardHeader>
                
                <CardContent className="space-y-4">
                  {/* Message Preview */}
                  <div className="p-3 bg-gray-50 rounded-lg">
                    <p className="text-sm text-gray-700 line-clamp-3">
                      {template.body.length > 100 
                        ? `${template.body.substring(0, 100)}...`
                        : template.body
                      }
                    </p>
                  </div>

                  {/* Variables */}
                  {template.variables.length > 0 && (
                    <div>
                      <p className="text-sm font-medium mb-2">Variables:</p>
                      <div className="flex flex-wrap gap-1">
                        {template.variables.slice(0, 3).map(variable => (
                          <Badge key={variable} variant="secondary" className="text-xs">
                            {`{{${variable}}}`}
                          </Badge>
                        ))}
                        {template.variables.length > 3 && (
                          <Badge variant="outline" className="text-xs">
                            +{template.variables.length - 3} more
                          </Badge>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Buttons */}
                  {template.buttons.length > 0 && (
                    <div>
                      <p className="text-sm font-medium mb-2">
                        Buttons: {template.buttons.length}
                      </p>
                      <div className="space-y-1">
                        {template.buttons.slice(0, 2).map((button, index) => (
                          <div key={index} className="text-xs text-gray-600 flex items-center gap-2">
                            <div className="w-2 h-2 bg-blue-400 rounded-full"></div>
                            {button.text}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Footer */}
                  <div className="text-xs text-muted-foreground">
                    Updated: {new Date(template.updated_at!).toLocaleDateString('ms-MY')}
                  </div>

                  {/* Actions */}
                  <div className="flex gap-2 pt-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        setSelectedTemplate(template);
                        setShowPreviewDialog(true);
                      }}
                    >
                      <Eye className="h-4 w-4 mr-1" />
                      Preview
                    </Button>
                    
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleEditTemplate(template)}
                    >
                      <Edit3 className="h-4 w-4 mr-1" />
                      Edit
                    </Button>
                    
                    <Button
                      size="sm"
                      variant="destructive"
                      onClick={() => handleDeleteTemplate(template.id!)}
                    >
                      <Trash2 className="h-4 w-4 mr-1" />
                      Delete
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="published" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {templates.filter(t => t.status === "published").map((template) => (
              <Card key={template.id}>
                <CardHeader>
                  <CardTitle className="text-lg">{template.template_name}</CardTitle>
                  <CardDescription>
                    {getCategoryLabel(template.category)} • {getLanguageLabel(template.language)}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-gray-700 line-clamp-2">
                    {template.body}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="drafts" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {templates.filter(t => t.status === "draft").map((template) => (
              <Card key={template.id}>
                <CardHeader>
                  <CardTitle className="text-lg">{template.template_name}</CardTitle>
                  <CardDescription>
                    {getCategoryLabel(template.category)} • {getLanguageLabel(template.language)}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-gray-700 line-clamp-2">
                    {template.body}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>
      </Tabs>

      {/* Preview Dialog */}
      <Dialog open={showPreviewDialog} onOpenChange={setShowPreviewDialog}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Template Preview</DialogTitle>
            <DialogDescription>
              {selectedTemplate?.template_name}
            </DialogDescription>
          </DialogHeader>
          
          {selectedTemplate && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <strong>Category:</strong> {getCategoryLabel(selectedTemplate.category)}
                </div>
                <div>
                  <strong>Language:</strong> {getLanguageLabel(selectedTemplate.language)}
                </div>
                <div>
                  <strong>Status:</strong> {getStatusBadge(selectedTemplate.status!)}
                </div>
                <div>
                  <strong>Variables:</strong> {selectedTemplate.variables.length}
                </div>
              </div>

              <div>
                <strong>Message Body:</strong>
                <div className="mt-2 p-3 bg-gray-50 rounded-lg">
                  <p className="text-sm whitespace-pre-wrap">{selectedTemplate.body}</p>
                </div>
              </div>

              {selectedTemplate.footer && (
                <div>
                  <strong>Footer:</strong>
                  <div className="mt-1 p-2 bg-gray-50 rounded text-sm">
                    {selectedTemplate.footer}
                  </div>
                </div>
              )}

              {selectedTemplate.buttons.length > 0 && (
                <div>
                  <strong>Buttons:</strong>
                  <div className="mt-2 space-y-2">
                    {selectedTemplate.buttons.map((button, index) => (
                      <div key={index} className="p-2 bg-blue-50 rounded text-sm">
                        <span className="font-medium">{button.text}</span>
                        <span className="text-gray-600 ml-2">({button.type})</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {selectedTemplate.variables.length > 0 && (
                <div>
                  <strong>Variables:</strong>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {selectedTemplate.variables.map(variable => (
                      <Badge key={variable} variant="secondary">
                        {`{{${variable}}}`}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
          
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowPreviewDialog(false)}>
              Close
            </Button>
            {selectedTemplate && (
              <Button onClick={() => {
                handleEditTemplate(selectedTemplate);
                setShowPreviewDialog(false);
              }}>
                Edit Template
              </Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

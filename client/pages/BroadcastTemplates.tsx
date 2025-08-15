import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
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
  Plus,
  Edit2,
  Trash2,
  Search,
  MessageSquare,
  Calendar,
  Send,
  Copy,
  Eye,
  Variable,
} from "lucide-react";

interface Template {
  id: string;
  name: string;
  content: string;
  variables: string[];
  createdAt: string;
  updatedAt: string;
  category: "greeting" | "promotion" | "support" | "follow-up" | "custom";
  isActive: boolean;
}

const mockTemplates: Template[] = [
  {
    id: "1",
    name: "Welcome Message",
    content:
      "Hello {{name}}! Welcome to our service. How can we help you today?",
    variables: ["name"],
    createdAt: "2024-01-15",
    updatedAt: "2024-01-15",
    category: "greeting",
    isActive: true,
  },
  {
    id: "2",
    name: "Promotion Alert",
    content:
      "🎉 Special offer for {{name}}! Get {{discount}}% off on all products. Valid until {{expiry}}. Shop now!",
    variables: ["name", "discount", "expiry"],
    createdAt: "2024-01-14",
    updatedAt: "2024-01-16",
    category: "promotion",
    isActive: true,
  },
  {
    id: "3",
    name: "Order Confirmation",
    content:
      "Thank you {{name}}! Your order #{{orderNumber}} has been confirmed. Total: RM{{amount}}. Estimated delivery: {{deliveryDate}}",
    variables: ["name", "orderNumber", "amount", "deliveryDate"],
    createdAt: "2024-01-13",
    updatedAt: "2024-01-13",
    category: "support",
    isActive: true,
  },
];

const categoryColors = {
  greeting: "bg-blue-100 text-blue-800",
  promotion: "bg-green-100 text-green-800",
  support: "bg-yellow-100 text-yellow-800",
  "follow-up": "bg-purple-100 text-purple-800",
  custom: "bg-gray-100 text-gray-800",
};

export default function BroadcastTemplates() {
  const [templates, setTemplates] = useState<Template[]>(mockTemplates);
  const [searchTerm, setSearchTerm] = useState("");
  const [editingTemplate, setEditingTemplate] = useState<Template | null>(null);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [previewTemplate, setPreviewTemplate] = useState<Template | null>(null);

  // Form state
  const [formData, setFormData] = useState({
    name: "",
    content: "",
    category: "custom" as Template["category"],
  });

  const filteredTemplates = templates.filter(
    (template) =>
      template.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      template.content.toLowerCase().includes(searchTerm.toLowerCase()),
  );

  const extractVariables = (content: string): string[] => {
    const variableRegex = /\{\{(\w+)\}\}/g;
    const variables: string[] = [];
    let match;
    while ((match = variableRegex.exec(content)) !== null) {
      if (!variables.includes(match[1])) {
        variables.push(match[1]);
      }
    }
    return variables;
  };

  const handleCreateTemplate = () => {
    const variables = extractVariables(formData.content);
    const newTemplate: Template = {
      id: Date.now().toString(),
      name: formData.name,
      content: formData.content,
      variables,
      category: formData.category,
      createdAt: new Date().toISOString().split("T")[0],
      updatedAt: new Date().toISOString().split("T")[0],
      isActive: true,
    };

    setTemplates([...templates, newTemplate]);
    setFormData({ name: "", content: "", category: "custom" });
    setIsCreateModalOpen(false);
  };

  const handleEditTemplate = () => {
    if (!editingTemplate) return;

    const variables = extractVariables(formData.content);
    const updatedTemplate: Template = {
      ...editingTemplate,
      name: formData.name,
      content: formData.content,
      category: formData.category,
      variables,
      updatedAt: new Date().toISOString().split("T")[0],
    };

    setTemplates(
      templates.map((t) => (t.id === editingTemplate.id ? updatedTemplate : t)),
    );
    setEditingTemplate(null);
    setFormData({ name: "", content: "", category: "custom" });
    setIsEditModalOpen(false);
  };

  const handleDeleteTemplate = (id: string) => {
    setTemplates(templates.filter((t) => t.id !== id));
  };

  const openEditModal = (template: Template) => {
    setEditingTemplate(template);
    setFormData({
      name: template.name,
      content: template.content,
      category: template.category,
    });
    setIsEditModalOpen(true);
  };

  const duplicateTemplate = (template: Template) => {
    const newTemplate: Template = {
      ...template,
      id: Date.now().toString(),
      name: `${template.name} (Copy)`,
      createdAt: new Date().toISOString().split("T")[0],
      updatedAt: new Date().toISOString().split("T")[0],
    };
    setTemplates([...templates, newTemplate]);
  };

  const renderPreview = (content: string) => {
    const sampleData: Record<string, string> = {
      name: "John Doe",
      discount: "20",
      expiry: "Dec 31, 2024",
      orderNumber: "ORD001",
      amount: "99.90",
      deliveryDate: "3-5 business days",
    };

    return content.replace(/\{\{(\w+)\}\}/g, (match, variable) => {
      return sampleData[variable] || `{{${variable}}}`;
    });
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Broadcast Templates
          </h1>
          <p className="text-gray-600">
            Create and manage message templates for your WhatsApp broadcasts
          </p>
        </div>

        {/* Actions Bar */}
        <div className="flex flex-col sm:flex-row gap-4 mb-6">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
            <Input
              placeholder="Search templates..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
          <Dialog open={isCreateModalOpen} onOpenChange={setIsCreateModalOpen}>
            <DialogTrigger asChild>
              <Button className="bg-green-600 hover:bg-green-700">
                <Plus className="h-4 w-4 mr-2" />
                Create Template
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>Create New Template</DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <div>
                  <Label htmlFor="name">Template Name</Label>
                  <Input
                    id="name"
                    value={formData.name}
                    onChange={(e) =>
                      setFormData({ ...formData, name: e.target.value })
                    }
                    placeholder="Enter template name"
                  />
                </div>
                <div>
                  <Label htmlFor="category">Category</Label>
                  <select
                    id="category"
                    value={formData.category}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        category: e.target.value as Template["category"],
                      })
                    }
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
                  >
                    <option value="greeting">Greeting</option>
                    <option value="promotion">Promotion</option>
                    <option value="support">Support</option>
                    <option value="follow-up">Follow-up</option>
                    <option value="custom">Custom</option>
                  </select>
                </div>
                <div>
                  <Label htmlFor="content">Message Content</Label>
                  <Textarea
                    id="content"
                    value={formData.content}
                    onChange={(e) =>
                      setFormData({ ...formData, content: e.target.value })
                    }
                    placeholder="Enter your message content. Use {{variableName}} for dynamic content."
                    rows={6}
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    Use {"{{"} variableName {"}"} to add dynamic variables (e.g.,{" "}
                    {"{{"} name {"}"}, {"{{"} amount {"}"})
                  </p>
                </div>
                {formData.content && (
                  <div>
                    <Label>Preview</Label>
                    <div className="p-3 bg-gray-50 rounded-md border">
                      <p className="text-sm">
                        {renderPreview(formData.content)}
                      </p>
                    </div>
                  </div>
                )}
              </div>
              <DialogFooter>
                <Button
                  variant="outline"
                  onClick={() => setIsCreateModalOpen(false)}
                >
                  Cancel
                </Button>
                <Button onClick={handleCreateTemplate}>Save Template</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>

        {/* Templates Table */}
        <Card>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Template Name</TableHead>
                    <TableHead>Category</TableHead>
                    <TableHead>Variables</TableHead>
                    <TableHead>Date Created</TableHead>
                    <TableHead>Last Updated</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredTemplates.map((template) => (
                    <TableRow key={template.id}>
                      <TableCell>
                        <div>
                          <div className="font-medium">{template.name}</div>
                          <div className="text-sm text-gray-500 truncate max-w-xs">
                            {template.content}
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge className={categoryColors[template.category]}>
                          {template.category}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-wrap gap-1">
                          {template.variables.map((variable) => (
                            <Badge
                              key={variable}
                              variant="outline"
                              className="text-xs"
                            >
                              {variable}
                            </Badge>
                          ))}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center">
                          <Calendar className="h-4 w-4 mr-1 text-gray-400" />
                          {template.createdAt}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center">
                          <Calendar className="h-4 w-4 mr-1 text-gray-400" />
                          {template.updatedAt}
                        </div>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end space-x-2">
                          <Dialog>
                            <DialogTrigger asChild>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => setPreviewTemplate(template)}
                              >
                                <Eye className="h-4 w-4" />
                              </Button>
                            </DialogTrigger>
                            <DialogContent>
                              <DialogHeader>
                                <DialogTitle>Template Preview</DialogTitle>
                              </DialogHeader>
                              <div className="space-y-4">
                                <div>
                                  <Label>Template Name</Label>
                                  <p className="font-medium">
                                    {previewTemplate?.name}
                                  </p>
                                </div>
                                <div>
                                  <Label>Original Content</Label>
                                  <div className="p-3 bg-gray-50 rounded-md border">
                                    <p className="text-sm whitespace-pre-wrap">
                                      {previewTemplate?.content}
                                    </p>
                                  </div>
                                </div>
                                <div>
                                  <Label>Preview with Sample Data</Label>
                                  <div className="p-3 bg-blue-50 rounded-md border">
                                    <p className="text-sm whitespace-pre-wrap">
                                      {previewTemplate &&
                                        renderPreview(previewTemplate.content)}
                                    </p>
                                  </div>
                                </div>
                              </div>
                            </DialogContent>
                          </Dialog>

                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => duplicateTemplate(template)}
                          >
                            <Copy className="h-4 w-4" />
                          </Button>

                          <Dialog
                            open={isEditModalOpen}
                            onOpenChange={setIsEditModalOpen}
                          >
                            <DialogTrigger asChild>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => openEditModal(template)}
                              >
                                <Edit2 className="h-4 w-4" />
                              </Button>
                            </DialogTrigger>
                            <DialogContent className="max-w-2xl">
                              <DialogHeader>
                                <DialogTitle>Edit Template</DialogTitle>
                              </DialogHeader>
                              <div className="space-y-4">
                                <div>
                                  <Label htmlFor="edit-name">
                                    Template Name
                                  </Label>
                                  <Input
                                    id="edit-name"
                                    value={formData.name}
                                    onChange={(e) =>
                                      setFormData({
                                        ...formData,
                                        name: e.target.value,
                                      })
                                    }
                                  />
                                </div>
                                <div>
                                  <Label htmlFor="edit-category">
                                    Category
                                  </Label>
                                  <select
                                    id="edit-category"
                                    value={formData.category}
                                    onChange={(e) =>
                                      setFormData({
                                        ...formData,
                                        category: e.target
                                          .value as Template["category"],
                                      })
                                    }
                                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
                                  >
                                    <option value="greeting">Greeting</option>
                                    <option value="promotion">Promotion</option>
                                    <option value="support">Support</option>
                                    <option value="follow-up">Follow-up</option>
                                    <option value="custom">Custom</option>
                                  </select>
                                </div>
                                <div>
                                  <Label htmlFor="edit-content">
                                    Message Content
                                  </Label>
                                  <Textarea
                                    id="edit-content"
                                    value={formData.content}
                                    onChange={(e) =>
                                      setFormData({
                                        ...formData,
                                        content: e.target.value,
                                      })
                                    }
                                    rows={6}
                                  />
                                </div>
                                {formData.content && (
                                  <div>
                                    <Label>Preview</Label>
                                    <div className="p-3 bg-gray-50 rounded-md border">
                                      <p className="text-sm">
                                        {renderPreview(formData.content)}
                                      </p>
                                    </div>
                                  </div>
                                )}
                              </div>
                              <DialogFooter>
                                <Button
                                  variant="outline"
                                  onClick={() => setIsEditModalOpen(false)}
                                >
                                  Cancel
                                </Button>
                                <Button onClick={handleEditTemplate}>
                                  Update Template
                                </Button>
                              </DialogFooter>
                            </DialogContent>
                          </Dialog>

                          <AlertDialog>
                            <AlertDialogTrigger asChild>
                              <Button variant="ghost" size="sm">
                                <Trash2 className="h-4 w-4 text-red-600" />
                              </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                              <AlertDialogHeader>
                                <AlertDialogTitle>
                                  Delete Template
                                </AlertDialogTitle>
                                <AlertDialogDescription>
                                  Are you sure you want to delete "
                                  {template.name}"? This action cannot be
                                  undone.
                                </AlertDialogDescription>
                              </AlertDialogHeader>
                              <AlertDialogFooter>
                                <AlertDialogCancel>Cancel</AlertDialogCancel>
                                <AlertDialogAction
                                  onClick={() =>
                                    handleDeleteTemplate(template.id)
                                  }
                                  className="bg-red-600 hover:bg-red-700"
                                >
                                  Delete
                                </AlertDialogAction>
                              </AlertDialogFooter>
                            </AlertDialogContent>
                          </AlertDialog>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>

        {filteredTemplates.length === 0 && (
          <div className="text-center py-12">
            <MessageSquare className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              No templates found
            </h3>
            <p className="text-gray-600 mb-4">
              {searchTerm
                ? "Try adjusting your search terms"
                : "Create your first template to get started"}
            </p>
            {!searchTerm && (
              <Button
                onClick={() => setIsCreateModalOpen(true)}
                className="bg-green-600 hover:bg-green-700"
              >
                <Plus className="h-4 w-4 mr-2" />
                Create Template
              </Button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

import React, { useState, useEffect } from "react";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { ScrollArea } from "@/components/ui/scroll-area";
import { toast } from "sonner";
import {
  Save,
  Plus,
  Image,
  Video,
  FileText,
  Clock,
  MessageSquare,
  Check,
  X,
  ChevronDown,
  Upload,
  CheckCircle,
  Bold,
  Italic,
  Underline,
  Strikethrough,
} from "lucide-react";

interface TemplateDesignerProps {
  onSave?: (template: WhatsAppTemplate) => void;
  onSaveDraft?: (template: WhatsAppTemplate) => void;
  initialTemplate?: Partial<WhatsAppTemplate>;
}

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

interface Variable {
  name: string;
  example: string;
}

const CATEGORIES = [
  { value: "utility", label: "Utility" },
  { value: "marketing", label: "Marketing" },
  { value: "authentication", label: "Authentication" },
  { value: "alert", label: "Alert" },
  { value: "notification", label: "Notification" },
];

const LANGUAGES = [
  { value: "ms", label: "Bahasa Malaysia" },
  { value: "en", label: "English" },
  { value: "zh", label: "中文 (Chinese)" },
  { value: "ta", label: "தமிழ் (Tamil)" },
];

const BROADCAST_TYPES = [
  { value: "none", label: "None", icon: null },
  { value: "text", label: "Text", icon: MessageSquare },
  { value: "image", label: "Image", icon: Image },
  { value: "video", label: "Video", icon: Video },
  { value: "document", label: "Document", icon: FileText },
];

const PREDEFINED_VARIABLES: Variable[] = [
  { name: "name", example: "Ahmad" },
  { name: "nama", example: "Siti" },
  { name: "phone", example: "+60123456789" },
  { name: "telefon", example: "+60123456789" },
  { name: "date", example: "15/01/2024" },
  { name: "tarikh", example: "15/01/2024" },
  { name: "time", example: "14:30" },
  { name: "masa", example: "14:30" },
  { name: "company", example: "ABC Sdn Bhd" },
  { name: "syarikat", example: "ABC Sdn Bhd" },
];

const SAMPLE_TEMPLATES: Partial<WhatsAppTemplate>[] = [
  {
    template_name: "promosi_raya",
    category: "marketing",
    language: "ms",
    broadcast_title: "image",
    body: "🌙 Selamat Hari Raya {{nama}}!\n\nJangan lepaskan promosi istimewa kami sempena Aidilfitri! Dapatkan diskaun sehingga 50% untuk semua produk.\n\nValid until: {{tarikh}}",
    footer: "Terima kasih - Tim Marketing",
    buttons: [
      { type: "url", text: "Lihat Promosi", url: "https://example.com/promo" }
    ]
  },
  {
    template_name: "reminder_pembayaran",
    category: "utility",
    language: "ms",
    broadcast_title: "none",
    body: "Hai {{nama}},\n\nIni adalah peringatan bahawa pembayaran anda sebanyak RM{{jumlah}} akan tamat tempoh pada {{tarikh}}.\n\nSila buat pembayaran segera untuk mengelakkan gangguan perkhidmatan.",
    footer: "Automated Message",
    buttons: [
      { type: "quick_reply", text: "Bayar Sekarang" }
    ]
  },
  {
    template_name: "welcome_message",
    category: "utility",
    language: "ms",
    broadcast_title: "none",
    body: "Selamat datang {{nama}}!\n\nTerima kasih kerana mendaftar dengan kami. Kami gembira untuk melayani anda.\n\nJika ada sebarang pertanyaan, jangan segan untuk bertanya!",
    footer: "Customer Service Team",
    buttons: [
      { type: "quick_reply", text: "Bantuan" },
      { type: "phone", text: "Hubungi Kami", phone_number: "+60123456789" }
    ]
  }
];

export default function TemplateDesigner({
  onSave,
  onSaveDraft,
  initialTemplate,
}: TemplateDesignerProps) {
  const [template, setTemplate] = useState<WhatsAppTemplate>({
    template_name: "",
    category: "utility",
    language: "ms",
    broadcast_title: "none",
    body: "",
    footer: "",
    buttons: [],
    variables: [],
    ...initialTemplate,
  });

  const [characterCount, setCharacterCount] = useState(0);
  const [detectedVariables, setDetectedVariables] = useState<string[]>([]);
  const [showVariableMenu, setShowVariableMenu] = useState(false);
  const [showSampleMenu, setShowSampleMenu] = useState(false);
  const [uploadedMedia, setUploadedMedia] = useState<{
    url: string;
    type: string;
    name: string;
  } | null>(null);
  const [textareaRef, setTextareaRef] = useState<HTMLTextAreaElement | null>(null);

  useEffect(() => {
    setCharacterCount(template.body.length);

    // Detect variables in the body text
    const variableRegex = /\{\{(\w+)\}\}/g;
    const matches = template.body.match(variableRegex) || [];
    const variables = matches.map(match => match.replace(/[{}]/g, ''));
    const uniqueVariables = [...new Set(variables)];

    setDetectedVariables(uniqueVariables);
    setTemplate(prev => ({ ...prev, variables: uniqueVariables }));
  }, [template.body]);

  // Cleanup media URL when component unmounts or media changes
  useEffect(() => {
    return () => {
      if (uploadedMedia) {
        URL.revokeObjectURL(uploadedMedia.url);
      }
    };
  }, [uploadedMedia]);

  const handleInputChange = (field: keyof WhatsAppTemplate, value: string) => {
    setTemplate(prev => ({ ...prev, [field]: value }));

    // Clear uploaded media if broadcast type changes to 'none'
    if (field === 'broadcast_title' && value === 'none' && uploadedMedia) {
      URL.revokeObjectURL(uploadedMedia.url);
      setUploadedMedia(null);
    }
  };

  const addVariable = (variableName: string) => {
    const cursorPos = (document.getElementById('body-textarea') as HTMLTextAreaElement)?.selectionStart || template.body.length;
    const beforeCursor = template.body.substring(0, cursorPos);
    const afterCursor = template.body.substring(cursorPos);
    const newBody = `${beforeCursor}{{${variableName}}}${afterCursor}`;

    handleInputChange('body', newBody);
    setShowVariableMenu(false);
  };

  const loadSampleTemplate = (sampleTemplate: Partial<WhatsAppTemplate>) => {
    setTemplate(prev => ({
      ...prev,
      ...sampleTemplate,
      variables: [],
      buttons: sampleTemplate.buttons || []
    }));
    setShowSampleMenu(false);
    toast.success("Sample template dimuat berjaya!");
  };

  const clearForm = () => {
    setTemplate({
      template_name: "",
      category: "utility",
      language: "ms",
      broadcast_title: "none",
      body: "",
      footer: "",
      buttons: [],
      variables: [],
    });
    toast.success("Form telah di-reset!");
  };

  const exportAsJSON = () => {
    const jsonData = JSON.stringify(template, null, 2);
    const blob = new Blob([jsonData], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${template.template_name || 'template'}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    toast.success("Template JSON exported!");
  };

  const showJSONPreview = () => {
    const jsonString = JSON.stringify(template, null, 2);
    navigator.clipboard.writeText(jsonString);
    toast.success("JSON copied to clipboard!");
    console.log("Template JSON:", jsonString);
  };

  const applyFormatting = (formatType: 'bold' | 'italic' | 'underline' | 'strikethrough') => {
    if (!textareaRef) return;

    const start = textareaRef.selectionStart;
    const end = textareaRef.selectionEnd;
    const selectedText = template.body.substring(start, end);

    if (selectedText) {
      let formattedText = '';
      switch (formatType) {
        case 'bold':
          formattedText = `*${selectedText}*`;
          break;
        case 'italic':
          formattedText = `_${selectedText}_`;
          break;
        case 'underline':
          formattedText = `~${selectedText}~`;
          break;
        case 'strikethrough':
          formattedText = `~${selectedText}~`;
          break;
      }

      const newText = template.body.substring(0, start) + formattedText + template.body.substring(end);
      handleInputChange('body', newText);

      // Restore cursor position
      setTimeout(() => {
        if (textareaRef) {
          textareaRef.focus();
          textareaRef.setSelectionRange(start + formattedText.length, start + formattedText.length);
        }
      }, 0);
    } else {
      toast.error("Sila pilih teks untuk format");
    }
  };

  const handleMediaUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Validate file based on selected broadcast type
    const maxSize = 10 * 1024 * 1024; // 10MB
    if (file.size > maxSize) {
      toast.error("File size must be less than 10MB");
      return;
    }

    // Validate file type
    const validTypes: { [key: string]: string[] } = {
      image: ['image/jpeg', 'image/png', 'image/gif', 'image/webp'],
      video: ['video/mp4', 'video/avi', 'video/mov', 'video/wmv'],
      document: ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'text/plain']
    };

    const currentType = template.broadcast_title;
    if (currentType !== 'none' && validTypes[currentType] && !validTypes[currentType].includes(file.type)) {
      toast.error(`Please select a valid ${currentType} file`);
      return;
    }

    // Create temporary URL for preview
    const url = URL.createObjectURL(file);
    setUploadedMedia({
      url,
      type: file.type,
      name: file.name
    });

    toast.success("Media uploaded successfully!");
  };

  const addButton = () => {
    if (template.buttons.length < 3) {
      setTemplate(prev => ({
        ...prev,
        buttons: [...prev.buttons, { type: "quick_reply", text: "" }]
      }));
    }
  };

  const removeButton = (index: number) => {
    setTemplate(prev => ({
      ...prev,
      buttons: prev.buttons.filter((_, i) => i !== index)
    }));
  };

  const updateButton = (index: number, field: string, value: string) => {
    setTemplate(prev => ({
      ...prev,
      buttons: prev.buttons.map((button, i) => 
        i === index ? { ...button, [field]: value } : button
      )
    }));
  };

  const generatePreview = () => {
    let previewText = template.body;

    // Replace variables with sample data
    detectedVariables.forEach(variable => {
      const sampleVar = PREDEFINED_VARIABLES.find(v => v.name === variable);
      const replacement = sampleVar ? sampleVar.example : `[${variable}]`;
      previewText = previewText.replace(new RegExp(`\\{\\{${variable}\\}\\}`, 'g'), replacement);
    });

    return previewText;
  };

  const renderFormattedText = (text: string) => {
    // Convert WhatsApp formatting to HTML
    let formattedText = text
      .replace(/\*([^*]+)\*/g, '<strong>$1</strong>') // Bold
      .replace(/_([^_]+)_/g, '<em>$1</em>') // Italic
      .replace(/~([^~]+)~/g, '<s>$1</s>') // Strikethrough
      .replace(/\n/g, '<br/>'); // Line breaks

    return { __html: formattedText };
  };

  const getCurrentTime = () => {
    return new Date().toLocaleTimeString('en-US', { 
      hour: '2-digit', 
      minute: '2-digit', 
      hour12: false 
    });
  };

  const handleSave = (isDraft: boolean = false) => {
    if (!template.template_name.trim()) {
      toast.error("Sila masukkan nama template");
      return;
    }

    if (!template.body.trim()) {
      toast.error("Sila masukkan isi mesej");
      return;
    }

    if (isDraft) {
      onSaveDraft?.(template);
      toast.success("Template disimpan sebagai draf");
    } else {
      onSave?.(template);
      toast.success("Template disimpan dan diterbitkan");
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 h-full">
      {/* Left Column - Form */}
      <Card className="h-fit">
        <CardHeader className="pb-4">
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2 text-lg">
                <MessageSquare className="h-4 w-4" />
                Template Designer
              </CardTitle>
              <CardDescription className="text-sm">
                Bina template mesej WhatsApp untuk kempen blast
              </CardDescription>
            </div>
            <div className="relative">
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => setShowSampleMenu(!showSampleMenu)}
              >
                <FileText className="h-4 w-4 mr-1" />
                Sample Templates
                <ChevronDown className="h-4 w-4 ml-1" />
              </Button>

              {showSampleMenu && (
                <div className="absolute right-0 top-full mt-1 bg-white border rounded-lg shadow-lg z-10 w-64">
                  <div className="p-2 border-b">
                    <p className="text-xs font-medium text-gray-600">Pilih Sample Template</p>
                  </div>
                  <div className="max-h-48 overflow-y-auto">
                    {SAMPLE_TEMPLATES.map((sample, index) => (
                      <button
                        key={index}
                        onClick={() => loadSampleTemplate(sample)}
                        className="w-full text-left px-3 py-2 text-sm hover:bg-gray-100"
                      >
                        <div className="font-medium">{sample.template_name}</div>
                        <div className="text-xs text-gray-500 capitalize">{sample.category}</div>
                      </button>
                    ))}
                    <div className="border-t mt-1 pt-1">
                      <button
                        onClick={clearForm}
                        className="w-full text-left px-3 py-2 text-sm hover:bg-red-50 text-red-600"
                      >
                        <div className="font-medium">🗑️ Clear Form</div>
                        <div className="text-xs">Reset semua field</div>
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </CardHeader>
        
        <CardContent className="space-y-6">
          {/* Template Name */}
          <div className="space-y-2">
            <Label htmlFor="template-name">Nama Template</Label>
            <Input
              id="template-name"
              value={template.template_name}
              onChange={(e) => handleInputChange('template_name', e.target.value)}
              placeholder="cth: promosi_raya_2024"
            />
          </div>

          {/* Category */}
          <div className="space-y-2">
            <Label>Kategori</Label>
            <Select 
              value={template.category} 
              onValueChange={(value) => handleInputChange('category', value)}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {CATEGORIES.map(category => (
                  <SelectItem key={category.value} value={category.value}>
                    {category.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Language */}
          <div className="space-y-2">
            <Label>Bahasa</Label>
            <Select 
              value={template.language} 
              onValueChange={(value) => handleInputChange('language', value)}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {LANGUAGES.map(language => (
                  <SelectItem key={language.value} value={language.value}>
                    {language.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Broadcast Title */}
          <div className="space-y-3">
            <Label>Jenis Media (Header)</Label>
            <RadioGroup
              value={template.broadcast_title}
              onValueChange={(value) => handleInputChange('broadcast_title', value)}
              className="grid grid-cols-2 gap-3"
            >
              {BROADCAST_TYPES.map(type => (
                <div key={type.value} className="flex items-center space-x-2">
                  <RadioGroupItem value={type.value} id={type.value} />
                  <Label htmlFor={type.value} className="flex items-center gap-2 cursor-pointer">
                    {type.icon && <type.icon className="h-4 w-4" />}
                    {type.label}
                  </Label>
                </div>
              ))}
            </RadioGroup>

            {/* Media Upload Button */}
            {template.broadcast_title !== 'none' && (
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <input
                    type="file"
                    id="media-upload"
                    className="hidden"
                    accept={
                      template.broadcast_title === 'image' ? 'image/*' :
                      template.broadcast_title === 'video' ? 'video/*' :
                      template.broadcast_title === 'document' ? '.pdf,.doc,.docx,.txt' :
                      '*/*'
                    }
                    onChange={handleMediaUpload}
                  />
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => document.getElementById('media-upload')?.click()}
                    className="flex items-center gap-2"
                  >
                    <Upload className="h-4 w-4" />
                    Upload {template.broadcast_title}
                  </Button>
                  {uploadedMedia && (
                    <Button
                      type="button"
                      size="sm"
                      variant="ghost"
                      onClick={() => setUploadedMedia(null)}
                      className="text-red-600 hover:text-red-700"
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  )}
                </div>

                {/* Media Preview */}
                {uploadedMedia && (
                  <div className="p-3 bg-green-50 rounded-lg">
                    <div className="flex items-center gap-2">
                      <CheckCircle className="h-4 w-4 text-green-600" />
                      <span className="text-sm text-green-800 font-medium">
                        Media uploaded: {uploadedMedia.name}
                      </span>
                    </div>
                    {template.broadcast_title === 'image' && (
                      <div className="mt-2">
                        <img
                          src={uploadedMedia.url}
                          alt="Preview"
                          className="max-w-32 max-h-20 object-cover rounded border"
                        />
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Body */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label htmlFor="body-textarea">Isi Mesej</Label>
              <div className="flex items-center gap-2">
                <div className="relative">
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => setShowVariableMenu(!showVariableMenu)}
                  >
                    <Plus className="h-4 w-4 mr-1" />
                    Add Variable
                    <ChevronDown className="h-4 w-4 ml-1" />
                  </Button>
                  
                  {showVariableMenu && (
                    <div className="absolute right-0 top-full mt-1 bg-white border rounded-lg shadow-lg z-10 w-48">
                      <div className="p-2 border-b">
                        <p className="text-xs font-medium text-gray-600">Variables Tersedia</p>
                      </div>
                      <div className="max-h-48 overflow-y-auto">
                        {PREDEFINED_VARIABLES.map(variable => (
                          <button
                            key={variable.name}
                            onClick={() => addVariable(variable.name)}
                            className="w-full text-left px-3 py-2 text-sm hover:bg-gray-100 flex items-center justify-between"
                          >
                            <span>{variable.name}</span>
                            <span className="text-xs text-gray-500">{variable.example}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
            
            {/* Formatting Toolbar */}
            <div className="flex items-center gap-1 p-2 border border-gray-200 rounded-t-md bg-gray-50">
              <Button
                type="button"
                size="sm"
                variant="ghost"
                onClick={() => applyFormatting('bold')}
                className="h-8 w-8 p-0"
                title="Bold"
              >
                <Bold className="h-4 w-4" />
              </Button>
              <Button
                type="button"
                size="sm"
                variant="ghost"
                onClick={() => applyFormatting('italic')}
                className="h-8 w-8 p-0"
                title="Italic"
              >
                <Italic className="h-4 w-4" />
              </Button>
              <Button
                type="button"
                size="sm"
                variant="ghost"
                onClick={() => applyFormatting('underline')}
                className="h-8 w-8 p-0"
                title="Underline"
              >
                <Underline className="h-4 w-4" />
              </Button>
              <Button
                type="button"
                size="sm"
                variant="ghost"
                onClick={() => applyFormatting('strikethrough')}
                className="h-8 w-8 p-0"
                title="Strikethrough"
              >
                <Strikethrough className="h-4 w-4" />
              </Button>
              <div className={`ml-auto text-xs ${characterCount > 1000 ? 'text-red-500' : 'text-gray-500'}`}>
                {characterCount}/1024
              </div>
            </div>

            <Textarea
              ref={setTextareaRef}
              id="body-textarea"
              rows={8}
              value={template.body}
              onChange={(e) => handleInputChange('body', e.target.value)}
              placeholder="Template Message..."
              className="resize-none rounded-t-none border-t-0"
              maxLength={1024}
            />
            
            {detectedVariables.length > 0 && (
              <div className="p-3 bg-blue-50 rounded-lg">
                <p className="text-sm font-medium text-blue-800 mb-2">Variables Dikesan:</p>
                <div className="flex flex-wrap gap-1">
                  {detectedVariables.map(variable => (
                    <Badge key={variable} variant="secondary" className="text-xs">
                      {`{{${variable}}}`}
                    </Badge>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="space-y-2">
            <Label htmlFor="footer">Footer (Pilihan)</Label>
            <Input
              id="footer"
              value={template.footer}
              onChange={(e) => handleInputChange('footer', e.target.value)}
              placeholder="Terima kasih - Tim Marketing"
              maxLength={60}
            />
            <p className="text-xs text-muted-foreground">Maksimum 60 aksara</p>
          </div>

          {/* Buttons */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <Label>Butang CTA (Pilihan)</Label>
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={addButton}
                disabled={template.buttons.length >= 3}
              >
                <Plus className="h-4 w-4 mr-1" />
                Tambah Butang
              </Button>
            </div>

            {template.buttons.map((button, index) => (
              <div key={index} className="p-3 border rounded-lg space-y-3">
                <div className="flex items-center justify-between">
                  <Label className="text-sm">Butang {index + 1}</Label>
                  <Button
                    type="button"
                    size="sm"
                    variant="ghost"
                    onClick={() => removeButton(index)}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
                
                <Select
                  value={button.type}
                  onValueChange={(value) => updateButton(index, 'type', value)}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="quick_reply">Quick Reply</SelectItem>
                    <SelectItem value="url">URL</SelectItem>
                    <SelectItem value="phone">Phone Number</SelectItem>
                  </SelectContent>
                </Select>

                <Input
                  value={button.text}
                  onChange={(e) => updateButton(index, 'text', e.target.value)}
                  placeholder="Teks butang"
                  maxLength={20}
                />

                {button.type === 'url' && (
                  <Input
                    value={button.url || ''}
                    onChange={(e) => updateButton(index, 'url', e.target.value)}
                    placeholder="https://example.com"
                  />
                )}

                {button.type === 'phone' && (
                  <Input
                    value={button.phone_number || ''}
                    onChange={(e) => updateButton(index, 'phone_number', e.target.value)}
                    placeholder="+60123456789"
                  />
                )}
              </div>
            ))}
          </div>

          {/* JSON Preview */}
          {template.body && (
            <div className="p-3 bg-slate-50 rounded-lg">
              <div className="flex items-center justify-between mb-2">
                <p className="text-sm font-medium text-slate-700">JSON Output:</p>
                <div className="flex gap-2">
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={showJSONPreview}
                  >
                    📋 Copy JSON
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={exportAsJSON}
                  >
                    💾 Export JSON
                  </Button>
                </div>
              </div>
              <pre className="text-xs text-slate-600 overflow-x-auto max-h-32">
                {JSON.stringify(template, null, 2)}
              </pre>
            </div>
          )}

          {/* Save Buttons */}
          <div className="flex gap-3 pt-4">
            <Button
              variant="outline"
              onClick={() => handleSave(true)}
              className="flex-1"
            >
              <Save className="h-4 w-4 mr-2" />
              Simpan sebagai Draf
            </Button>
            <Button
              onClick={() => handleSave(false)}
              className="flex-1 bg-green-600 hover:bg-green-700"
            >
              <Check className="h-4 w-4 mr-2" />
              Simpan & Terbitkan
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Right Column - WhatsApp Preview */}
      <Card className="h-fit">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MessageSquare className="h-5 w-5" />
            Preview
          </CardTitle>
          <CardDescription>
            Preview mesej WhatsApp anda
          </CardDescription>
        </CardHeader>

        <CardContent>
          {/* WhatsApp Phone Mockup */}
          <div className="bg-gray-100 rounded-2xl p-4 w-full max-w-sm mx-auto shadow-lg lg:sticky lg:top-6">
            {/* Phone Header */}
            <div className="bg-green-600 text-white p-3 rounded-t-xl flex items-center gap-3">
              <div className="w-8 h-8 bg-green-500 rounded-full flex items-center justify-center">
                <span className="text-sm font-bold">B</span>
              </div>
              <div className="flex-1">
                <p className="font-medium text-sm">Business Account</p>
                <p className="text-xs text-green-100">Online</p>
              </div>
            </div>

            {/* Chat Area */}
            <div className="bg-[#e5ddd5] min-h-[400px] p-3 space-y-3">
              {/* Business Info */}
              <div className="text-center py-2">
                <div className="bg-yellow-100 inline-block px-3 py-1 rounded-full">
                  <p className="text-xs text-yellow-800">
                    This business uses a secure service from Meta to manage this chat.
                  </p>
                </div>
              </div>

              {/* Message Bubble */}
              {(template.body || template.footer || template.buttons.length > 0) && (
                <div className="flex justify-end">
                  <div className="bg-[#dcf8c6] rounded-lg shadow-sm max-w-[80%] p-3">
                    {/* Header Media Indicator */}
                    {template.broadcast_title !== 'none' && (
                      <div className="mb-3">
                        {template.broadcast_title === 'image' && (
                          <div className="bg-gray-200 rounded-lg h-32 flex items-center justify-center mb-2 overflow-hidden">
                            {uploadedMedia && uploadedMedia.type.startsWith('image/') ? (
                              <img
                                src={uploadedMedia.url}
                                alt="Uploaded media"
                                className="w-full h-full object-cover rounded-lg"
                              />
                            ) : (
                              <div className="text-center text-gray-500">
                                <Image className="h-8 w-8 mx-auto mb-1" />
                                <span className="text-xs">Gambar Header</span>
                              </div>
                            )}
                          </div>
                        )}
                        {template.broadcast_title === 'video' && (
                          <div className="bg-gray-200 rounded-lg h-32 flex items-center justify-center mb-2 relative overflow-hidden">
                            {uploadedMedia && uploadedMedia.type.startsWith('video/') ? (
                              <>
                                <video
                                  src={uploadedMedia.url}
                                  className="w-full h-full object-cover rounded-lg"
                                  muted
                                />
                                <div className="absolute inset-0 flex items-center justify-center">
                                  <div className="w-12 h-12 bg-black bg-opacity-50 rounded-full flex items-center justify-center">
                                    <div className="w-0 h-0 border-l-4 border-l-white border-t-2 border-t-transparent border-b-2 border-b-transparent ml-1"></div>
                                  </div>
                                </div>
                              </>
                            ) : (
                              <>
                                <div className="text-center text-gray-500">
                                  <Video className="h-8 w-8 mx-auto mb-1" />
                                  <span className="text-xs">Video Header</span>
                                </div>
                                <div className="absolute inset-0 flex items-center justify-center">
                                  <div className="w-12 h-12 bg-white bg-opacity-80 rounded-full flex items-center justify-center">
                                    <div className="w-0 h-0 border-l-4 border-l-gray-600 border-t-2 border-t-transparent border-b-2 border-b-transparent ml-1"></div>
                                  </div>
                                </div>
                              </>
                            )}
                          </div>
                        )}
                        {template.broadcast_title === 'document' && (
                          <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 flex items-center gap-3 mb-2">
                            <FileText className="h-6 w-6 text-blue-600" />
                            <div className="flex-1">
                              <div className="text-sm font-medium text-blue-900">
                                {uploadedMedia ? uploadedMedia.name : "Document Header"}
                              </div>
                              <div className="text-xs text-blue-600">
                                {uploadedMedia ? "Uploaded document" : "PDF, DOC, atau file lain"}
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    )}

                    {/* Message Body */}
                    {template.body && (
                      <div className="mb-2">
                        <div
                          className="text-sm text-gray-800 whitespace-pre-wrap"
                          dangerouslySetInnerHTML={renderFormattedText(generatePreview())}
                        />
                      </div>
                    )}

                    {/* Footer */}
                    {template.footer && (
                      <div className="mb-2 text-xs text-gray-600 italic">
                        {template.footer}
                      </div>
                    )}

                    {/* Buttons */}
                    {template.buttons.length > 0 && (
                      <div className="space-y-1 mt-3 pt-2 border-t border-gray-300">
                        {template.buttons.map((button, index) => (
                          <div key={index} className="text-center">
                            <button className="w-full py-2 text-blue-600 text-sm font-medium hover:bg-blue-50 rounded">
                              {button.text || `Butang ${index + 1}`}
                            </button>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Timestamp */}
                    <div className="flex items-center justify-end gap-1 mt-2">
                      <span className="text-xs text-gray-500">{getCurrentTime()}</span>
                      <div className="flex">
                        <Check className="h-3 w-3 text-blue-500" />
                        <Check className="h-3 w-3 text-blue-500 -ml-1" />
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Placeholder when empty */}
              {!template.body && !template.footer && template.buttons.length === 0 && (
                <div className="text-center py-8">
                  <MessageSquare className="h-8 w-8 text-gray-400 mx-auto mb-2" />
                  <p className="text-sm text-gray-500">
                    Masukkan mesej untuk melihat preview
                  </p>
                </div>
              )}
            </div>

            {/* Input Area */}
            <div className="bg-white p-3 rounded-b-xl border-t">
              <div className="flex items-center gap-2">
                <div className="flex-1 bg-gray-100 rounded-full px-3 py-2">
                  <span className="text-sm text-gray-500">Type a message</span>
                </div>
                <div className="w-8 h-8 bg-green-600 rounded-full flex items-center justify-center">
                  <MessageSquare className="h-4 w-4 text-white" />
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

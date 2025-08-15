import React, { useState, useEffect, useCallback, useRef } from "react";
import { useAuth } from "@/contexts/AuthContext";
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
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
import { Progress } from "@/components/ui/progress";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Upload,
  File,
  FileText,
  Image,
  Download,
  Share2,
  Trash2,
  Search,
  FolderOpen,
  Plus,
  Eye,
  Copy,
  Edit3,
  Video,
  Music,
  FileImage,
  FileSpreadsheet,
  FileType,
  CloudUpload,
  X,
  Check,
  AlertCircle,
  HardDrive,
  Users,
  Calendar,
  Filter,
  Grid3X3,
  List,
  MoreHorizontal,
} from "lucide-react";
import { toast } from "sonner";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Textarea } from "@/components/ui/textarea";

interface FileItem {
  id: string;
  name: string;
  originalName: string;
  type: string;
  mimeType: string;
  size: number;
  sizeFormatted: string;
  url: string;
  publicUrl: string;
  owner: string;
  ownerId: string;
  uploadDate: string;
  lastModified: string;
  lastAccessed?: string;
  shared: boolean;
  downloads: number;
  description?: string;
  tags?: string[];
  thumbnail?: string;
}

interface UploadProgress {
  fileId: string;
  progress: number;
  status: "uploading" | "completed" | "error";
  error?: string;
}

export default function FileManager() {
  const { user } = useAuth();
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [isUploadOpen, setIsUploadOpen] = useState(false);
  const [uploadFiles, setUploadFiles] = useState<File[]>([]);
  const [uploadProgress, setUploadProgress] = useState<UploadProgress[]>([]);
  const [dragActive, setDragActive] = useState(false);
  const [viewMode, setViewMode] = useState<"grid" | "list">("list");
  const [sortBy, setSortBy] = useState<"name" | "date" | "size" | "downloads">(
    "date",
  );
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");
  const [selectedFiles, setSelectedFiles] = useState<string[]>([]);
  const [isRenameOpen, setIsRenameOpen] = useState(false);
  const [renameFile, setRenameFile] = useState<FileItem | null>(null);
  const [newFileName, setNewFileName] = useState("");
  const [previewFile, setPreviewFile] = useState<FileItem | null>(null);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Files state
  const [files, setFiles] = useState<FileItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Categories with expanded file type support
  const categories = [
    {
      value: "images",
      label: "Images",
      icon: FileImage,
      color: "bg-pink-100 text-pink-800",
      mimes: [
        "image/png",
        "image/jpg",
        "image/jpeg",
        "image/webp",
        "image/gif",
      ],
      description: "PNG, JPG, JPEG, WebP, GIF",
    },
    {
      value: "documents",
      label: "Documents",
      icon: FileText,
      color: "bg-blue-100 text-blue-800",
      mimes: [
        "application/pdf",
        "application/msword",
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        "application/vnd.ms-excel",
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      ],
      description: "PDF, DOC, DOCX, XLS, XLSX",
    },
    {
      value: "audio",
      label: "Audio",
      icon: Music,
      color: "bg-green-100 text-green-800",
      mimes: ["audio/mp3", "audio/mpeg", "audio/ogg", "audio/wav"],
      description: "MP3, OGG, WAV",
    },
    {
      value: "video",
      label: "Video",
      icon: Video,
      color: "bg-purple-100 text-purple-800",
      mimes: ["video/mp4", "video/webm", "video/avi", "video/quicktime"],
      description: "MP4, WebM, AVI, MOV",
    },
    {
      value: "templates",
      label: "Templates",
      icon: FileType,
      color: "bg-orange-100 text-orange-800",
      mimes: ["text/plain", "application/json"],
      description: "TXT, JSON templates",
    },
    {
      value: "other",
      label: "Other",
      icon: File,
      color: "bg-gray-100 text-gray-800",
      mimes: [],
      description: "Other file types",
    },
  ];

  // Load files on component mount
  useEffect(() => {
    loadFiles();
  }, []);

  // Load files from API
  const loadFiles = async () => {
    try {
      setLoading(true);
      const response = await fetch("/api/files", {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("auth_token")}`,
          "Content-Type": "application/json",
        },
      });

      if (!response.ok) throw new Error("Failed to load files");

      const data = await response.json();
      setFiles(data.data || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load files");
      toast.error("❌ Gagal memuatkan senarai fail");
    } finally {
      setLoading(false);
    }
  };

  // Filter and sort files
  const filteredFiles = files
    .filter((file) => {
      const matchesSearch =
        file.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        file.originalName.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesCategory =
        selectedCategory === "all" || file.type === selectedCategory;
      return matchesSearch && matchesCategory;
    })
    .sort((a, b) => {
      let aVal: any, bVal: any;

      switch (sortBy) {
        case "name":
          aVal = a.originalName.toLowerCase();
          bVal = b.originalName.toLowerCase();
          break;
        case "size":
          aVal = a.size;
          bVal = b.size;
          break;
        case "downloads":
          aVal = a.downloads;
          bVal = b.downloads;
          break;
        case "date":
        default:
          aVal = new Date(a.uploadDate).getTime();
          bVal = new Date(b.uploadDate).getTime();
          break;
      }

      if (sortOrder === "asc") {
        return aVal < bVal ? -1 : aVal > bVal ? 1 : 0;
      } else {
        return aVal > bVal ? -1 : aVal < bVal ? 1 : 0;
      }
    });

  // File upload handlers
  const handleFileUpload = async () => {
    if (uploadFiles.length === 0) {
      toast.error("Sila pilih fail untuk dimuat naik");
      return;
    }

    for (const file of uploadFiles) {
      await uploadSingleFile(file);
    }

    setUploadFiles([]);
    setUploadProgress([]);
    setIsUploadOpen(false);
    loadFiles(); // Reload files list
  };

  const uploadSingleFile = async (file: File) => {
    const fileId = Math.random().toString(36).substr(2, 9);

    // Add progress tracking
    setUploadProgress((prev) => [
      ...prev,
      {
        fileId,
        progress: 0,
        status: "uploading",
      },
    ]);

    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("originalName", file.name);
      formData.append("mimeType", file.type);
      formData.append("size", file.size.toString());
      formData.append("type", getCategoryFromMimeType(file.type));
      formData.append("description", "");

      const response = await fetch("/api/files/upload", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${localStorage.getItem("auth_token")}`,
        },
        body: formData,
      });

      if (!response.ok) {
        throw new Error("Upload failed");
      }

      // Update progress to completed
      setUploadProgress((prev) =>
        prev.map((p) =>
          p.fileId === fileId
            ? { ...p, progress: 100, status: "completed" }
            : p,
        ),
      );

      toast.success(`✅ ${file.name} berjaya dimuat naik!`);
    } catch (error) {
      // Update progress to error
      setUploadProgress((prev) =>
        prev.map((p) =>
          p.fileId === fileId
            ? {
                ...p,
                status: "error",
                error: error instanceof Error ? error.message : "Upload failed",
              }
            : p,
        ),
      );

      toast.error(`❌ Gagal muat naik ${file.name}`);
    }
  };

  // Get category from MIME type
  const getCategoryFromMimeType = (mimeType: string): string => {
    for (const category of categories) {
      if (
        category.mimes.some(
          (mime) =>
            mimeType.startsWith(mime.split("/")[0]) || mimeType === mime,
        )
      ) {
        return category.value;
      }
    }
    return "other";
  };

  // Drag and drop handlers
  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const droppedFiles = Array.from(e.dataTransfer.files);
      handleFilesSelected(droppedFiles);
    }
  }, []);

  const handleFilesSelected = (selectedFiles: File[]) => {
    const validFiles = selectedFiles.filter((file) => {
      // Check file size (10MB limit)
      if (file.size > 10 * 1024 * 1024) {
        toast.error(`❌ ${file.name} terlalu besar. Maksimum 10MB sahaja.`);
        return false;
      }
      return true;
    });

    setUploadFiles((prev) => [...prev, ...validFiles]);
    if (validFiles.length > 0 && !isUploadOpen) {
      setIsUploadOpen(true);
    }
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const selectedFiles = Array.from(e.target.files);
      handleFilesSelected(selectedFiles);
    }
  };

  // Utility functions
  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + " " + sizes[i];
  };

  // File operations
  const handleDownload = async (fileId: string) => {
    try {
      const response = await fetch(`/api/files/${fileId}/download`, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("auth_token")}`,
        },
      });

      if (!response.ok) throw new Error("Download failed");

      // Create download link
      const blob = await response.blob();
      const file = files.find((f) => f.id === fileId);
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.style.display = "none";
      a.href = url;
      a.download = file?.originalName || "download";
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);

      toast.success(`✅ ${file?.originalName} berjaya dimuat turun!`);

      // Update download count
      await fetch(`/api/files/${fileId}/download`, {
        method: "PATCH",
        headers: {
          Authorization: `Bearer ${localStorage.getItem("auth_token")}`,
          "Content-Type": "application/json",
        },
      });

      loadFiles(); // Refresh to update download count
    } catch (error) {
      toast.error("❌ Gagal memuat turun fail");
    }
  };

  const handleCopyUrl = async (file: FileItem) => {
    try {
      await navigator.clipboard.writeText(file.publicUrl);
      toast.success(
        `✅ URL disalin ke clipboard!\n📁 ${file.originalName}\n🔗 ${file.publicUrl}`,
      );
    } catch (error) {
      // Fallback for older browsers
      const textArea = document.createElement("textarea");
      textArea.value = file.publicUrl;
      document.body.appendChild(textArea);
      textArea.focus();
      textArea.select();
      try {
        document.execCommand("copy");
        toast.success(
          `✅ URL disalin ke clipboard!\n📁 ${file.originalName}\n🔗 ${file.publicUrl}`,
        );
      } catch (fallbackError) {
        toast.error("❌ Gagal menyalin URL");
      }
      document.body.removeChild(textArea);
    }
  };

  const handleShare = async (fileId: string) => {
    try {
      const response = await fetch(`/api/files/${fileId}/share`, {
        method: "PATCH",
        headers: {
          Authorization: `Bearer ${localStorage.getItem("auth_token")}`,
          "Content-Type": "application/json",
        },
      });

      if (!response.ok) throw new Error("Share toggle failed");

      loadFiles(); // Refresh files
      toast.success("File sharing status updated");
    } catch (error) {
      toast.error("Failed to update sharing status");
    }
  };

  const handleDelete = async (fileId: string) => {
    try {
      const response = await fetch(`/api/files/${fileId}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${localStorage.getItem("auth_token")}`,
        },
      });

      if (!response.ok) throw new Error("Delete failed");

      setFiles(files.filter((f) => f.id !== fileId));
      toast.success("File deleted successfully");
    } catch (error) {
      toast.error("Failed to delete file");
    }
  };

  const handleRename = async () => {
    if (!renameFile || !newFileName.trim()) {
      toast.error("Please enter a valid file name");
      return;
    }

    try {
      const response = await fetch("/api/files/rename", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${localStorage.getItem("auth_token")}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          fileId: renameFile.id,
          newName: newFileName.trim(),
        }),
      });

      if (!response.ok) throw new Error("Rename failed");

      loadFiles(); // Refresh files
      setIsRenameOpen(false);
      setRenameFile(null);
      setNewFileName("");
      toast.success("File renamed successfully");
    } catch (error) {
      toast.error("Failed to rename file");
    }
  };

  const handlePreview = (file: FileItem) => {
    setPreviewFile(file);
    setIsPreviewOpen(true);
  };

  const handleBulkDelete = async () => {
    if (selectedFiles.length === 0) return;

    try {
      const deletePromises = selectedFiles.map((fileId) =>
        fetch(`/api/files/${fileId}`, {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${localStorage.getItem("auth_token")}`,
          },
        }),
      );

      await Promise.all(deletePromises);

      setFiles(files.filter((f) => !selectedFiles.includes(f.id)));
      setSelectedFiles([]);
      toast.success(`${selectedFiles.length} files deleted successfully`);
    } catch (error) {
      toast.error("Failed to delete selected files");
    }
  };

  const getFileIcon = (file: FileItem) => {
    const category = categories.find((c) => c.value === file.type);
    return category ? category.icon : File;
  };

  const getTypeBadge = (type: string) => {
    const category = categories.find((c) => c.value === type);
    if (!category) return <Badge variant="outline">{type}</Badge>;

    return <Badge className={category.color}>{category.label}</Badge>;
  };

  const isImageFile = (file: FileItem) => {
    return file.mimeType.startsWith("image/");
  };

  const isVideoFile = (file: FileItem) => {
    return file.mimeType.startsWith("video/");
  };

  const isAudioFile = (file: FileItem) => {
    return file.mimeType.startsWith("audio/");
  };

  const isPdfFile = (file: FileItem) => {
    return file.mimeType === "application/pdf";
  };

  const canPreview = (file: FileItem) => {
    return (
      isImageFile(file) ||
      isVideoFile(file) ||
      isAudioFile(file) ||
      isPdfFile(file) ||
      file.mimeType === "text/plain"
    );
  };

  const removeUploadFile = (index: number) => {
    setUploadFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const clearAllUploads = () => {
    setUploadFiles([]);
    setUploadProgress([]);
  };

  const getStorageUsage = () => {
    const totalFiles = files.length;
    const totalSize = files.reduce((acc, file) => acc + file.size, 0);
    const storageLimit = 100 * 1024 * 1024; // 100MB limit

    return {
      files: totalFiles,
      size: formatFileSize(totalSize),
      sizeBytes: totalSize,
      limitBytes: storageLimit,
      percentage: Math.min((totalSize / storageLimit) * 100, 100),
    };
  };

  const storage = getStorageUsage();

  // Loading and error states
  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center h-64 space-y-4">
        <AlertCircle className="h-12 w-12 text-destructive" />
        <p className="text-destructive">Error: {error}</p>
        <Button onClick={loadFiles} variant="outline">
          Try Again
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl lg:text-3xl font-bold tracking-tight flex items-center gap-2">
            <HardDrive className="h-6 w-6 sm:h-8 sm:w-8 text-primary" />
            <span className="hidden sm:inline">File Manager - Pengurus Fail</span>
            <span className="sm:hidden">File Manager</span>
          </h2>
          <p className="text-sm sm:text-base text-muted-foreground">
            Pusat pengurusan fail media untuk WhatsApp Bot, AI Chatbot, Blast
            Campaign, dan Template Mesej. Muat naik gambar, video, PDF, audio,
            dan dokumen lain untuk digunakan dalam sistem WasapObot.my
          </p>
        </div>
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-2">
          {selectedFiles.length > 0 && (
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button variant="destructive" size="sm" className="w-full sm:w-auto text-xs sm:text-sm">
                  <Trash2 className="h-4 w-4 mr-2" />
                  Delete {selectedFiles.length} files
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Delete Selected Files</AlertDialogTitle>
                  <AlertDialogDescription>
                    Are you sure you want to delete {selectedFiles.length}{" "}
                    selected files? This action cannot be undone.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction onClick={handleBulkDelete}>
                    Delete Files
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          )}
          <Dialog open={isUploadOpen} onOpenChange={setIsUploadOpen}>
            <DialogTrigger asChild>
              <Button className="w-full sm:w-auto text-xs sm:text-sm">
                <Upload className="h-4 w-4 mr-2" />
                Muat Naik Fail
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>Muat Naik Fail Baru</DialogTitle>
                <DialogDescription>
                  Muat naik fail untuk digunakan dalam WhatsApp Bot, AI Chatbot,
                  Blast Campaign, dan Template Mesej. Fail yang dimuat naik akan
                  mendapat URL unik untuk digunakan dalam sistem.
                </DialogDescription>
              </DialogHeader>

              {/* Drag and Drop Area */}
              <div
                className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors ${
                  dragActive
                    ? "border-primary bg-primary/5"
                    : "border-muted-foreground/25 hover:border-primary/50"
                }`}
                onDragEnter={handleDrag}
                onDragLeave={handleDrag}
                onDragOver={handleDrag}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
              >
                <CloudUpload className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                <h3 className="text-lg font-medium mb-2">
                  Seret dan lepas fail di sini
                </h3>
                <p className="text-sm text-muted-foreground mb-4">
                  atau klik untuk pilih fail dari komputer anda
                </p>
                <div className="text-xs text-muted-foreground space-y-1">
                  <p>
                    🎯 <strong>Kegunaan:</strong> WhatsApp Bot, AI Chatbot,
                    Blast Campaign, Template Mesej
                  </p>
                  <p>
                    📁 <strong>Format Disokong:</strong> Gambar (PNG, JPG,
                    WebP), Dokumen (PDF, DOC, XLS), Audio (MP3, OGG), Video
                    (MP4, WebM)
                  </p>
                  <p>
                    ⚠️ <strong>Had:</strong> Maksimum 10MB setiap fail |
                    Maksimum 100 fail setiap pengguna
                  </p>
                </div>
                <input
                  ref={fileInputRef}
                  type="file"
                  multiple
                  onChange={handleFileInputChange}
                  className="hidden"
                  accept=".png,.jpg,.jpeg,.webp,.gif,.pdf,.doc,.docx,.xls,.xlsx,.mp3,.ogg,.wav,.mp4,.webm,.avi,.mov,.txt,.json"
                />
              </div>

              {/* Selected Files List */}
              {uploadFiles.length > 0 && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <Label className="text-base font-medium">
                      Selected Files ({uploadFiles.length})
                    </Label>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={clearAllUploads}
                    >
                      Clear All
                    </Button>
                  </div>
                  <ScrollArea className="max-h-48">
                    <div className="space-y-2">
                      {uploadFiles.map((file, index) => {
                        const progress = uploadProgress.find(
                          (p) => p.fileId === file.name,
                        );
                        return (
                          <div
                            key={index}
                            className="flex items-center justify-between p-3 border rounded-lg"
                          >
                            <div className="flex items-center gap-3 flex-1">
                              <div className="p-2 bg-muted rounded">
                                {file.type.startsWith("image/") && (
                                  <FileImage className="h-4 w-4" />
                                )}
                                {file.type.startsWith("video/") && (
                                  <Video className="h-4 w-4" />
                                )}
                                {file.type.startsWith("audio/") && (
                                  <Music className="h-4 w-4" />
                                )}
                                {file.type === "application/pdf" && (
                                  <FileText className="h-4 w-4" />
                                )}
                                {!file.type.startsWith("image/") &&
                                  !file.type.startsWith("video/") &&
                                  !file.type.startsWith("audio/") &&
                                  file.type !== "application/pdf" && (
                                    <File className="h-4 w-4" />
                                  )}
                              </div>
                              <div className="flex-1 min-w-0">
                                <p className="text-sm font-medium truncate">
                                  {file.name}
                                </p>
                                <p className="text-xs text-muted-foreground">
                                  {formatFileSize(file.size)} •{" "}
                                  {getCategoryFromMimeType(file.type)}
                                </p>
                                {progress && (
                                  <div className="mt-2">
                                    <Progress
                                      value={progress.progress}
                                      className="h-1"
                                    />
                                    <p className="text-xs text-muted-foreground mt-1">
                                      {progress.status === "uploading" &&
                                        `Uploading... ${progress.progress}%`}
                                      {progress.status === "completed" &&
                                        "Upload completed"}
                                      {progress.status === "error" &&
                                        `Error: ${progress.error}`}
                                    </p>
                                  </div>
                                )}
                              </div>
                            </div>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => removeUploadFile(index)}
                              disabled={progress?.status === "uploading"}
                            >
                              <X className="h-4 w-4" />
                            </Button>
                          </div>
                        );
                      })}
                    </div>
                  </ScrollArea>
                </div>
              )}

              <DialogFooter>
                <Button
                  variant="outline"
                  onClick={() => setIsUploadOpen(false)}
                >
                  Cancel
                </Button>
                <Button
                  onClick={handleFileUpload}
                  disabled={
                    uploadFiles.length === 0 ||
                    uploadProgress.some((p) => p.status === "uploading")
                  }
                >
                  {uploadProgress.some((p) => p.status === "uploading") ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                      Uploading...
                    </>
                  ) : (
                    `Upload ${uploadFiles.length} file${uploadFiles.length !== 1 ? "s" : ""}`
                  )}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Storage Usage & Quick Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <Card>
          <CardContent className="p-3 sm:p-4">
            <div className="flex items-center space-x-2">
              <File className="h-4 w-4 sm:h-5 sm:w-5 text-blue-500" />
              <div>
                <p className="text-xs sm:text-sm font-medium">Total Files</p>
                <p className="text-lg sm:text-2xl font-bold">{storage.files}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-3 sm:p-4">
            <div className="flex items-center space-x-2">
              <HardDrive className="h-4 w-4 sm:h-5 sm:w-5 text-green-500" />
              <div>
                <p className="text-xs sm:text-sm font-medium">Storage Used</p>
                <p className="text-lg sm:text-2xl font-bold">{storage.size}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-3 sm:p-4">
            <div className="flex items-center space-x-2">
              <Users className="h-4 w-4 sm:h-5 sm:w-5 text-purple-500" />
              <div>
                <p className="text-xs sm:text-sm font-medium">Shared Files</p>
                <p className="text-lg sm:text-2xl font-bold">
                  {files.filter((f) => f.shared).length}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-3 sm:p-4">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <p className="text-xs sm:text-sm font-medium">Storage Limit</p>
                <Badge
                  variant={
                    storage.percentage > 80
                      ? "destructive"
                      : storage.percentage > 60
                        ? "secondary"
                        : "default"
                  }
                  className="text-xs"
                >
                  {storage.percentage.toFixed(1)}%
                </Badge>
              </div>
              <Progress value={storage.percentage} className="h-2" />
              <p className="text-xs text-muted-foreground">
                {storage.size} / 5 MB used
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Usage Guide Section */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5 text-primary" />
            🎯 Panduan Penggunaan File Manager
          </CardTitle>
          <CardDescription>
            Bagaimana menggunakan fail yang dimuat naik dalam sistem
            WasapObot.my
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <Tabs defaultValue="usage" className="w-full">
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="usage">Kegunaan Utama</TabsTrigger>
              <TabsTrigger value="examples">Contoh JSON</TabsTrigger>
              <TabsTrigger value="steps">Cara Guna</TabsTrigger>
              <TabsTrigger value="benefits">Kelebihan</TabsTrigger>
            </TabsList>

            <TabsContent value="usage" className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Card>
                  <CardContent className="p-4">
                    <h4 className="font-semibold mb-2 flex items-center gap-2">
                      📡 Blast / Bulk Message Campaign
                    </h4>
                    <p className="text-sm text-muted-foreground">
                      Hantar mesej promosi kepada ramai pelanggan dengan gambar,
                      video, atau dokumen. Media dari File Manager akan
                      digunakan dalam mesej yang dihantar secara pukal.
                    </p>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="p-4">
                    <h4 className="font-semibold mb-2 flex items-center gap-2">
                      🤖 Chatbot Auto-Reply Rules
                    </h4>
                    <p className="text-sm text-muted-foreground">
                      Gunakan gambar atau dokumen sebagai balasan automatik
                      kepada mesej pelanggan. Sangat berguna untuk auto-reply
                      seperti katalog produk, brosur, atau senarai harga.
                    </p>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="p-4">
                    <h4 className="font-semibold mb-2 flex items-center gap-2">
                      🧠 AI Chatbot Response
                    </h4>
                    <p className="text-sm text-muted-foreground">
                      Sekiranya anda menggunakan AI dalam WhatsApp bot, anda
                      boleh arahkan AI untuk balas dengan media yang dimuat naik
                      melalui File Manager.
                    </p>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="p-4">
                    <h4 className="font-semibold mb-2 flex items-center gap-2">
                      📝 Template Mesej Media
                    </h4>
                    <p className="text-sm text-muted-foreground">
                      Media dari File Manager juga boleh dimasukkan dalam mesej
                      berformat (template) untuk digunakan secara konsisten dan
                      profesional.
                    </p>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            <TabsContent value="examples" className="space-y-4">
              <div className="space-y-4">
                <div>
                  <h4 className="font-semibold mb-2">
                    📷 Contoh Format JSON untuk Gambar:
                  </h4>
                  <Card>
                    <CardContent className="p-4">
                      <pre className="text-sm bg-muted p-3 rounded-md overflow-x-auto">
                        {`{
  "type": "image",
  "media": "https://wasapobot.my/uploads/promo-gambar.jpg",
  "caption": "Promosi terkini bulan Julai! 🎉 Klik untuk tempah sekarang."
}`}
                      </pre>
                    </CardContent>
                  </Card>
                </div>

                <div>
                  <h4 className="font-semibold mb-2">
                    📄 Contoh Format JSON untuk Dokumen:
                  </h4>
                  <Card>
                    <CardContent className="p-4">
                      <pre className="text-sm bg-muted p-3 rounded-md overflow-x-auto">
                        {`{
  "type": "document",
  "media": "https://wasapobot.my/uploads/katalog-produk.pdf",
  "caption": "Muat turun katalog produk lengkap di sini."
}`}
                      </pre>
                    </CardContent>
                  </Card>
                </div>

                <div>
                  <h4 className="font-semibold mb-2">
                    🎵 Contoh Format JSON untuk Audio:
                  </h4>
                  <Card>
                    <CardContent className="p-4">
                      <pre className="text-sm bg-muted p-3 rounded-md overflow-x-auto">
                        {`{
  "type": "audio",
  "media": "https://wasapobot.my/uploads/voice-greeting.mp3",
  "caption": "Ucapan selamat datang dari syarikat kami."
}`}
                      </pre>
                    </CardContent>
                  </Card>
                </div>

                <div>
                  <h4 className="font-semibold mb-2">
                    🎬 Contoh Format JSON untuk Video:
                  </h4>
                  <Card>
                    <CardContent className="p-4">
                      <pre className="text-sm bg-muted p-3 rounded-md overflow-x-auto">
                        {`{
  "type": "video",
  "media": "https://wasapobot.my/uploads/demo-produk.mp4",
  "caption": "Demo penggunaan produk terbaru kami."
}`}
                      </pre>
                    </CardContent>
                  </Card>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="steps" className="space-y-4">
              <div className="space-y-4">
                <div>
                  <h4 className="font-semibold mb-2">📤 1. Muat Naik Fail</h4>
                  <p className="text-sm text-muted-foreground mb-2">
                    Klik <strong>"Muat Naik Fail"</strong> untuk pilih dan muat
                    naik fail dari komputer anda. Sistem akan memaparkan fail
                    tersebut dalam senarai.
                  </p>
                </div>

                <div>
                  <h4 className="font-semibold mb-2">🔗 2. Salin URL Fail</h4>
                  <p className="text-sm text-muted-foreground mb-2">
                    Setiap fail yang dimuat naik akan disediakan URL media unik.
                    Contoh:
                  </p>
                  <Card>
                    <CardContent className="p-3">
                      <code className="text-xs bg-muted px-2 py-1 rounded">
                        https://wasapobot.my/uploads/catalog-july.pdf
                      </code>
                    </CardContent>
                  </Card>
                </div>

                <div>
                  <h4 className="font-semibold mb-2">
                    ⚙️ 3. Gunakan URL dalam Rules atau Campaign
                  </h4>
                  <p className="text-sm text-muted-foreground">
                    Anda boleh guna URL ini dalam mesej balasan, blast, atau
                    dalam kod chatbot anda. Salin URL dengan klik butang "Copy
                    URL" di sebelah setiap fail.
                  </p>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="benefits" className="space-y-4">
              <div className="grid gap-4">
                <div className="flex items-start gap-3">
                  <div className="flex-shrink-0 w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
                    <Check className="h-4 w-4 text-green-600" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-green-800">
                      Pengurusan Terpusat
                    </h4>
                    <p className="text-sm text-muted-foreground">
                      Memudahkan anda menyimpan dan urus semua media dalam satu
                      tempat.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="flex-shrink-0 w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                    <Check className="h-4 w-4 text-blue-600" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-blue-800">Jimat Masa</h4>
                    <p className="text-sm text-muted-foreground">
                      Menjimatkan masa tanpa perlu muat naik semula setiap kali
                      ingin gunakan fail.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="flex-shrink-0 w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center">
                    <Check className="h-4 w-4 text-purple-600" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-purple-800">
                      Integrasi Pelbagai Fungsi
                    </h4>
                    <p className="text-sm text-muted-foreground">
                      Boleh digunakan oleh pelbagai fungsi dalam sistem:
                      chatbot, AI, blast, broadcast, dll.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="flex-shrink-0 w-8 h-8 bg-orange-100 rounded-full flex items-center justify-center">
                    <Check className="h-4 w-4 text-orange-600" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-orange-800">
                      URL Kekal & Boleh Dipercayai
                    </h4>
                    <p className="text-sm text-muted-foreground">
                      URL fail yang dihasilkan kekal dan boleh digunakan dalam
                      jangka masa panjang.
                    </p>
                  </div>
                </div>
              </div>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>

      {/* File Controls */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col gap-4">
            {/* Search */}
            <div className="w-full">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Cari fail mengikut nama..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-9"
                />
              </div>
            </div>

            {/* Filters & Controls */}
            <div className="flex flex-col sm:flex-row gap-2 sm:items-center sm:justify-between">
              <div className="flex flex-col sm:flex-row gap-2">
                <Select
                  value={selectedCategory}
                  onValueChange={setSelectedCategory}
                >
                  <SelectTrigger className="w-full sm:w-40">
                    <Filter className="h-4 w-4 mr-2" />
                    <SelectValue placeholder="Semua Kategori" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Semua Kategori</SelectItem>
                    {categories.map((category) => (
                      <SelectItem key={category.value} value={category.value}>
                        {category.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                <Select
                  value={sortBy}
                  onValueChange={(value: any) => setSortBy(value)}
                >
                  <SelectTrigger className="w-full sm:w-32">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="date">Date</SelectItem>
                    <SelectItem value="name">Name</SelectItem>
                    <SelectItem value="size">Size</SelectItem>
                    <SelectItem value="downloads">Downloads</SelectItem>
                  </SelectContent>
                </Select>

                <Button
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    setSortOrder(sortOrder === "asc" ? "desc" : "asc")
                  }
                  className="w-full sm:w-auto"
                >
                  {sortOrder === "asc" ? "↑" : "↓"}
                </Button>
              </div>

              <div className="flex border rounded-md">
                <Button
                  variant={viewMode === "list" ? "default" : "ghost"}
                  size="sm"
                  onClick={() => setViewMode("list")}
                  className="rounded-r-none flex-1 sm:flex-none"
                >
                  <List className="h-4 w-4" />
                </Button>
                <Button
                  variant={viewMode === "grid" ? "default" : "ghost"}
                  size="sm"
                  onClick={() => setViewMode("grid")}
                  className="rounded-l-none flex-1 sm:flex-none"
                >
                  <Grid3X3 className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Files Display */}
      {filteredFiles.length === 0 ? (
        <Card>
          <CardContent className="py-12">
            <div className="text-center">
              <FolderOpen className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
              <h3 className="text-lg font-medium mb-2">Tiada fail dijumpai</h3>
              <p className="text-muted-foreground mb-4">
                {searchTerm || selectedCategory !== "all"
                  ? "Tiada fail yang sepadan dengan tapisan semasa."
                  : "Mulakan dengan memuat naik fail pertama anda."}
              </p>
              {!searchTerm && selectedCategory === "all" && (
                <Button onClick={() => setIsUploadOpen(true)}>
                  <Upload className="h-4 w-4 mr-2" />
                  Muat Naik Fail Pertama
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardContent className="p-0">
            {viewMode === "list" ? (
              // List View
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-8 sm:w-12">
                      <input
                        type="checkbox"
                        checked={
                          selectedFiles.length === filteredFiles.length &&
                          filteredFiles.length > 0
                        }
                        onChange={(e) => {
                          if (e.target.checked) {
                            setSelectedFiles(filteredFiles.map((f) => f.id));
                          } else {
                            setSelectedFiles([]);
                          }
                        }}
                        className="rounded border-gray-300"
                      />
                    </TableHead>
                    <TableHead>File Name</TableHead>
                    <TableHead className="hidden sm:table-cell">Type</TableHead>
                    <TableHead className="hidden md:table-cell">Size</TableHead>
                    <TableHead className="hidden lg:table-cell">Owner</TableHead>
                    <TableHead className="hidden lg:table-cell">Downloads</TableHead>
                    <TableHead className="hidden md:table-cell">Status</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredFiles.map((file) => {
                    const IconComponent = getFileIcon(file);
                    const isSelected = selectedFiles.includes(file.id);
                    return (
                      <TableRow
                        key={file.id}
                        className={isSelected ? "bg-muted/50" : ""}
                      >
                        <TableCell>
                          <input
                            type="checkbox"
                            checked={isSelected}
                            onChange={(e) => {
                              if (e.target.checked) {
                                setSelectedFiles((prev) => [...prev, file.id]);
                              } else {
                                setSelectedFiles((prev) =>
                                  prev.filter((id) => id !== file.id),
                                );
                              }
                            }}
                            className="rounded border-gray-300"
                          />
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2 sm:gap-3">
                            {isImageFile(file) && file.thumbnail ? (
                              <img
                                src={file.thumbnail}
                                alt={file.originalName}
                                className="h-8 w-8 sm:h-10 sm:w-10 rounded object-cover"
                              />
                            ) : (
                              <div className="h-8 w-8 sm:h-10 sm:w-10 rounded bg-muted flex items-center justify-center">
                                <IconComponent className="h-4 w-4 sm:h-5 sm:w-5 text-muted-foreground" />
                              </div>
                            )}
                            <div className="min-w-0 flex-1">
                              <p className="font-medium truncate text-sm sm:text-base">
                                {file.originalName}
                              </p>
                              <div className="text-xs text-muted-foreground">
                                <p className="hidden sm:block">
                                  Uploaded:{" "}
                                  {new Date(file.uploadDate).toLocaleDateString()}
                                </p>
                                <div className="sm:hidden flex items-center gap-2">
                                  <span>{file.sizeFormatted}</span>
                                  <span>•</span>
                                  <span>{file.downloads} ⬇</span>
                                  {file.shared && <span>• 🔗</span>}
                                </div>
                              </div>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell className="hidden sm:table-cell">{getTypeBadge(file.type)}</TableCell>
                        <TableCell className="hidden md:table-cell">{file.sizeFormatted}</TableCell>
                        <TableCell className="hidden lg:table-cell">{file.owner}</TableCell>
                        <TableCell className="hidden lg:table-cell">{file.downloads}</TableCell>
                        <TableCell className="hidden md:table-cell">
                          {file.shared ? (
                            <Badge className="bg-green-100 text-green-800 text-xs">
                              Shared
                            </Badge>
                          ) : (
                            <Badge variant="outline" className="text-xs">Private</Badge>
                          )}
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-1">
                            {canPreview(file) && (
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => handlePreview(file)}
                                title="Preview"
                                className="h-8 w-8 p-0 sm:h-auto sm:w-auto sm:p-2"
                              >
                                <Eye className="h-3 w-3 sm:h-4 sm:w-4" />
                              </Button>
                            )}
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => handleCopyUrl(file)}
                              title="Copy URL"
                              className="h-8 w-8 p-0 sm:h-auto sm:w-auto sm:p-2"
                            >
                              <Copy className="h-3 w-3 sm:h-4 sm:w-4" />
                            </Button>
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => handleDownload(file.id)}
                              title="Download"
                              className="h-8 w-8 p-0 sm:h-auto sm:w-auto sm:p-2 hidden sm:flex"
                            >
                              <Download className="h-3 w-3 sm:h-4 sm:w-4" />
                            </Button>
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button size="sm" variant="ghost" className="h-8 w-8 p-0 sm:h-auto sm:w-auto sm:p-2">
                                  <MoreHorizontal className="h-3 w-3 sm:h-4 sm:w-4" />
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end">
                                <DropdownMenuItem
                                  onClick={() => handleDownload(file.id)}
                                  className="sm:hidden"
                                >
                                  <Download className="h-4 w-4 mr-2" />
                                  Download
                                </DropdownMenuItem>
                                <DropdownMenuItem
                                  onClick={() => {
                                    setRenameFile(file);
                                    setNewFileName(file.originalName);
                                    setIsRenameOpen(true);
                                  }}
                                >
                                  <Edit3 className="h-4 w-4 mr-2" />
                                  Rename
                                </DropdownMenuItem>
                                <DropdownMenuItem
                                  onClick={() => handleShare(file.id)}
                                >
                                  <Share2 className="h-4 w-4 mr-2" />
                                  {file.shared ? "Make Private" : "Make Public"}
                                </DropdownMenuItem>
                                <DropdownMenuSeparator />
                                <DropdownMenuItem
                                  onClick={() => handleDelete(file.id)}
                                  className="text-destructive"
                                >
                                  <Trash2 className="h-4 w-4 mr-2" />
                                  Delete
                                </DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </div>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            ) : (
              // Grid View
              <div className="p-3 sm:p-6">
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3 sm:gap-4">
                  {filteredFiles.map((file) => {
                    const IconComponent = getFileIcon(file);
                    const isSelected = selectedFiles.includes(file.id);
                    return (
                      <Card
                        key={file.id}
                        className={`group relative hover:shadow-md transition-all cursor-pointer ${
                          isSelected ? "ring-2 ring-primary" : ""
                        }`}
                        onClick={() => {
                          if (selectedFiles.includes(file.id)) {
                            setSelectedFiles((prev) =>
                              prev.filter((id) => id !== file.id),
                            );
                          } else {
                            setSelectedFiles((prev) => [...prev, file.id]);
                          }
                        }}
                      >
                        <CardContent className="p-2 sm:p-4">
                          {/* File Preview/Icon */}
                          <div className="aspect-square mb-2 sm:mb-3 relative">
                            {isImageFile(file) && file.thumbnail ? (
                              <img
                                src={file.thumbnail}
                                alt={file.originalName}
                                className="w-full h-full object-cover rounded-md"
                              />
                            ) : (
                              <div className="w-full h-full bg-muted rounded-md flex items-center justify-center">
                                <IconComponent className="h-8 w-8 sm:h-12 sm:w-12 text-muted-foreground" />
                              </div>
                            )}

                            {/* Selection Checkbox */}
                            <div className="absolute top-1 left-1 sm:top-2 sm:left-2">
                              <input
                                type="checkbox"
                                checked={isSelected}
                                onChange={(e) => e.stopPropagation()}
                                className="rounded border-gray-300 bg-white/80 scale-75 sm:scale-100"
                              />
                            </div>

                            {/* Quick Actions */}
                            <div className="absolute top-1 right-1 sm:top-2 sm:right-2 opacity-0 group-hover:opacity-100 transition-opacity">
                              <div className="flex gap-1">
                                {canPreview(file) && (
                                  <Button
                                    size="sm"
                                    variant="secondary"
                                    className="h-6 w-6 sm:h-8 sm:w-8 p-0"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      handlePreview(file);
                                    }}
                                  >
                                    <Eye className="h-3 w-3 sm:h-4 sm:w-4" />
                                  </Button>
                                )}
                                <Button
                                  size="sm"
                                  variant="secondary"
                                  className="h-6 w-6 sm:h-8 sm:w-8 p-0"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleCopyUrl(file);
                                  }}
                                >
                                  <Copy className="h-3 w-3 sm:h-4 sm:w-4" />
                                </Button>
                              </div>
                            </div>
                          </div>

                          {/* File Info */}
                          <div className="space-y-1">
                            <h3
                              className="font-medium text-xs sm:text-sm truncate"
                              title={file.originalName}
                            >
                              {file.originalName}
                            </h3>
                            <div className="flex items-center justify-between">
                              <span className="text-xs text-muted-foreground">
                                {file.sizeFormatted}
                              </span>
                              <div className="hidden sm:block">
                                {getTypeBadge(file.type)}
                              </div>
                            </div>
                            <div className="flex items-center justify-between pt-1">
                              <span className="text-xs text-muted-foreground">
                                {file.downloads} ⬇
                              </span>
                              {file.shared && (
                                <Badge variant="outline" className="text-xs">
                                  🔗
                                </Badge>
                              )}
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    );
                  })}
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Rename Dialog */}
      <Dialog open={isRenameOpen} onOpenChange={setIsRenameOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Rename File</DialogTitle>
            <DialogDescription>
              Enter a new name for "{renameFile?.originalName}"
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="newFileName">New File Name</Label>
              <Input
                id="newFileName"
                value={newFileName}
                onChange={(e) => setNewFileName(e.target.value)}
                placeholder="Enter new file name"
                className="mt-2"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsRenameOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleRename}>Rename File</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Preview Dialog */}
      <Dialog open={isPreviewOpen} onOpenChange={setIsPreviewOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Eye className="h-5 w-5" />
              Preview: {previewFile?.originalName}
            </DialogTitle>
          </DialogHeader>
          <ScrollArea className="max-h-[70vh]">
            {previewFile && (
              <div className="space-y-4">
                {/* File Preview Content */}
                {isImageFile(previewFile) && (
                  <div className="flex justify-center">
                    <img
                      src={previewFile.url}
                      alt={previewFile.originalName}
                      className="max-w-full max-h-96 object-contain rounded-lg"
                    />
                  </div>
                )}

                {isVideoFile(previewFile) && (
                  <div className="flex justify-center">
                    <video
                      controls
                      className="max-w-full max-h-96 rounded-lg"
                      src={previewFile.url}
                    >
                      Your browser does not support the video tag.
                    </video>
                  </div>
                )}

                {isAudioFile(previewFile) && (
                  <div className="flex justify-center">
                    <audio controls className="w-full max-w-md">
                      <source
                        src={previewFile.url}
                        type={previewFile.mimeType}
                      />
                      Your browser does not support the audio element.
                    </audio>
                  </div>
                )}

                {isPdfFile(previewFile) && (
                  <div className="flex justify-center">
                    <iframe
                      src={previewFile.url}
                      className="w-full h-96 border rounded-lg"
                      title={previewFile.originalName}
                    />
                  </div>
                )}

                {previewFile.mimeType === "text/plain" && (
                  <div className="border rounded-lg p-4 bg-muted">
                    <pre className="text-sm whitespace-pre-wrap">
                      {/* Text content would be loaded here */}
                      Loading text content...
                    </pre>
                  </div>
                )}

                {/* File Details */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4 border-t">
                  <div>
                    <h4 className="font-medium mb-2">File Information</h4>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">
                          File Name:
                        </span>
                        <span>{previewFile.originalName}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">
                          File Size:
                        </span>
                        <span>{previewFile.sizeFormatted}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">
                          File Type:
                        </span>
                        <span>{previewFile.mimeType}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Category:</span>
                        <span>{getTypeBadge(previewFile.type)}</span>
                      </div>
                    </div>
                  </div>
                  <div>
                    <h4 className="font-medium mb-2">Usage Information</h4>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Uploaded:</span>
                        <span>
                          {new Date(
                            previewFile.uploadDate,
                          ).toLocaleDateString()}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">
                          Downloads:
                        </span>
                        <span>{previewFile.downloads}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Status:</span>
                        <span>{previewFile.shared ? "Shared" : "Private"}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Owner:</span>
                        <span>{previewFile.owner}</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Public URL */}
                <div className="space-y-2">
                  <Label>Public URL</Label>
                  <div className="flex gap-2">
                    <Input
                      value={previewFile.publicUrl}
                      readOnly
                      className="font-mono text-xs"
                    />
                    <Button
                      variant="outline"
                      onClick={() => handleCopyUrl(previewFile)}
                    >
                      <Copy className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </div>
            )}
          </ScrollArea>
          <DialogFooter>
            <div className="flex gap-2">
              <Button
                variant="outline"
                onClick={() => previewFile && handleDownload(previewFile.id)}
              >
                <Download className="h-4 w-4 mr-2" />
                Download
              </Button>
              <Button
                variant="outline"
                onClick={() => previewFile && handleCopyUrl(previewFile)}
              >
                <Copy className="h-4 w-4 mr-2" />
                Copy URL
              </Button>
              <Button onClick={() => setIsPreviewOpen(false)}>Close</Button>
            </div>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

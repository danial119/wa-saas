import React, { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Search,
  Image,
  Video,
  FileText,
  File as FileIcon,
  Music,
  Grid3X3,
  List,
  Check,
  X
} from "lucide-react";
import { fileManagerAPI, fileIntegration, FileItem } from "@/lib/file-manager-api";
import { toast } from "sonner";
import StorageWarning from "./StorageWarning";

interface FilePickerProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectFile: (file: FileItem) => void;
  filterType?: "image" | "video" | "document" | "audio" | "all";
  title?: string;
  description?: string;
  maxFileSize?: number; // in bytes
}

const FilePicker: React.FC<FilePickerProps> = ({
  isOpen,
  onClose,
  onSelectFile,
  filterType = "all",
  title = "Pilih File dari File Manager",
  description = "Pilih file yang sudah ada di File Manager untuk digunakan",
  maxFileSize
}) => {
  const [files, setFiles] = useState<FileItem[]>([]);
  const [filteredFiles, setFilteredFiles] = useState<FileItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedFile, setSelectedFile] = useState<FileItem | null>(null);
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [activeTab, setActiveTab] = useState<string>("all");
  const [storageStats, setStorageStats] = useState<{ usedBytes: number; totalBytes: number } | null>(null);

  useEffect(() => {
    if (isOpen) {
      loadFiles();
    }
  }, [isOpen]);

  useEffect(() => {
    filterFiles();
  }, [files, searchQuery, activeTab, filterType]);

  const loadFiles = async () => {
    setLoading(true);
    try {
      let allFiles: FileItem[] = [];
      
      if (filterType === "all") {
        allFiles = await fileManagerAPI.getAllFiles();
      } else {
        allFiles = await fileManagerAPI.getWhatsAppCompatibleFiles();
      }

      setFiles(allFiles);

      // Load storage stats
      try {
        const stats = await fileManagerAPI.getStorageStats();
        if (stats) {
          setStorageStats({
            usedBytes: stats.usedBytes || 0,
            totalBytes: stats.totalBytes || 5 * 1024 * 1024 // 5MB default
          });
        }
      } catch (error) {
        console.error("Error loading storage stats:", error);
      }
    } catch (error) {
      console.error("Error loading files:", error);
      toast.error("Gagal memuat file dari File Manager");
    } finally {
      setLoading(false);
    }
  };

  const filterFiles = () => {
    let filtered = [...files];

    // Filter by search query
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(file => 
        file.originalName.toLowerCase().includes(query) ||
        file.name.toLowerCase().includes(query)
      );
    }

    // Filter by type tab
    if (activeTab !== "all") {
      filtered = filtered.filter(file => file.type === activeTab);
    }

    // Filter by filterType prop
    if (filterType !== "all") {
      const typeMapping: Record<string, string[]> = {
        image: ["images"],
        video: ["video"],
        document: ["documents"],
        audio: ["audio"]
      };
      
      const allowedTypes = typeMapping[filterType] || [];
      filtered = filtered.filter(file => allowedTypes.includes(file.type));
    }

    // Filter by file size if specified
    if (maxFileSize) {
      filtered = filtered.filter(file => file.size <= maxFileSize);
    }

    setFilteredFiles(filtered);
  };

  const getFileIcon = (file: FileItem) => {
    switch (file.type) {
      case "images":
        return <Image className="h-5 w-5" />;
      case "video":
        return <Video className="h-5 w-5" />;
      case "audio":
        return <Music className="h-5 w-5" />;
      case "documents":
        return <FileText className="h-5 w-5" />;
      default:
        return <FileIcon className="h-5 w-5" />;
    }
  };

  const getFileTypeColor = (type: string) => {
    switch (type) {
      case "images":
        return "bg-green-100 text-green-800";
      case "video":
        return "bg-purple-100 text-purple-800";
      case "audio":
        return "bg-blue-100 text-blue-800";
      case "documents":
        return "bg-orange-100 text-orange-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const handleSelectFile = () => {
    if (selectedFile) {
      // Validate file for use case
      if (filterType !== "all") {
        const validation = fileIntegration.validateFileForUseCase(selectedFile, "whatsapp");
        if (!validation.valid) {
          toast.error(validation.reason || "File tidak sesuai untuk kegunaan ini");
          return;
        }
      }

      onSelectFile(selectedFile);
      onClose();
      setSelectedFile(null);
    }
  };

  const getFileTypeTabs = () => {
    const typeCounts = files.reduce((acc, file) => {
      acc[file.type] = (acc[file.type] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    const tabs = [
      { value: "all", label: "Semua", icon: <FileIcon className="h-4 w-4" />, count: files.length }
    ];

    if (typeCounts.images > 0) {
      tabs.push({ value: "images", label: "Gambar", icon: <Image className="h-4 w-4" />, count: typeCounts.images });
    }
    
    if (typeCounts.video > 0) {
      tabs.push({ value: "video", label: "Video", icon: <Video className="h-4 w-4" />, count: typeCounts.video });
    }
    
    if (typeCounts.documents > 0) {
      tabs.push({ value: "documents", label: "Dokumen", icon: <FileText className="h-4 w-4" />, count: typeCounts.documents });
    }
    
    if (typeCounts.audio > 0) {
      tabs.push({ value: "audio", label: "Audio", icon: <Music className="h-4 w-4" />, count: typeCounts.audio });
    }

    return tabs;
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return "0 B";
    const k = 1024;
    const sizes = ["B", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
  };

  if (!isOpen) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[80vh] overflow-hidden">
        <DialogHeader>
          <DialogTitle className="flex items-center space-x-2">
            <FileIcon className="h-5 w-5" />
            <span>{title}</span>
          </DialogTitle>
          <DialogDescription>
            {description}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {/* Storage Warning */}
          {storageStats && (
            <StorageWarning
              usedBytes={storageStats.usedBytes}
              totalBytes={storageStats.totalBytes}
              showDetails={false}
              className="border rounded-lg p-3 bg-gray-50"
            />
          )}

          {/* Search and Controls */}
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
              <Input
                placeholder="Cari file..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            <div className="flex items-center space-x-2">
              <Button
                variant={viewMode === "grid" ? "default" : "outline"}
                size="sm"
                onClick={() => setViewMode("grid")}
              >
                <Grid3X3 className="h-4 w-4" />
              </Button>
              <Button
                variant={viewMode === "list" ? "default" : "outline"}
                size="sm"
                onClick={() => setViewMode("list")}
              >
                <List className="h-4 w-4" />
              </Button>
            </div>
          </div>

          {/* File Type Tabs */}
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="grid w-full grid-cols-2 lg:grid-cols-5">
              {getFileTypeTabs().map((tab) => (
                <TabsTrigger key={tab.value} value={tab.value} className="flex items-center space-x-1">
                  {tab.icon}
                  <span className="hidden sm:inline">{tab.label}</span>
                  <Badge variant="secondary" className="ml-1 text-xs">
                    {tab.count}
                  </Badge>
                </TabsTrigger>
              ))}
            </TabsList>

            {/* Files Grid/List */}
            <TabsContent value={activeTab} className="mt-4">
              <ScrollArea className="h-96">
                {loading ? (
                  <div className="flex items-center justify-center h-64">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
                  </div>
                ) : filteredFiles.length === 0 ? (
                  <div className="flex flex-col items-center justify-center h-64 text-gray-500">
                    <FileIcon className="h-12 w-12 mb-4" />
                    <p className="text-lg font-medium">Tiada file dijumpai</p>
                    <p className="text-sm">
                      {searchQuery ? "Cuba cari dengan kata kunci lain" : "Belum ada file di kategori ini"}
                    </p>
                  </div>
                ) : (
                  <div className={viewMode === "grid" ? "grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4" : "space-y-2"}>
                    {filteredFiles.map((file) => (
                      <div
                        key={file.id}
                        className={`
                          border rounded-lg p-3 cursor-pointer transition-all hover:shadow-md
                          ${selectedFile?.id === file.id 
                            ? "border-primary bg-primary/5 ring-2 ring-primary/20" 
                            : "border-gray-200 hover:border-gray-300"
                          }
                          ${viewMode === "list" ? "flex items-center space-x-3" : ""}
                        `}
                        onClick={() => setSelectedFile(file)}
                      >
                        {viewMode === "grid" ? (
                          <>
                            {file.type === "images" && file.thumbnail ? (
                              <img
                                src={file.thumbnail}
                                alt={file.originalName}
                                className="w-full h-32 object-cover rounded-md mb-2"
                              />
                            ) : (
                              <div className="w-full h-32 bg-gray-100 rounded-md mb-2 flex items-center justify-center">
                                {getFileIcon(file)}
                              </div>
                            )}
                            <div className="space-y-1">
                              <p className="text-sm font-medium truncate" title={file.originalName}>
                                {file.originalName}
                              </p>
                              <div className="flex items-center justify-between">
                                <Badge className={`text-xs ${getFileTypeColor(file.type)}`}>
                                  {file.type}
                                </Badge>
                                <span className="text-xs text-gray-500">
                                  {formatFileSize(file.size)}
                                </span>
                              </div>
                            </div>
                            {selectedFile?.id === file.id && (
                              <div className="absolute top-2 right-2 bg-primary text-white rounded-full p-1">
                                <Check className="h-3 w-3" />
                              </div>
                            )}
                          </>
                        ) : (
                          <>
                            <div className="flex-shrink-0">
                              {getFileIcon(file)}
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="text-sm font-medium truncate">
                                {file.originalName}
                              </p>
                              <div className="flex items-center space-x-2">
                                <Badge className={`text-xs ${getFileTypeColor(file.type)}`}>
                                  {file.type}
                                </Badge>
                                <span className="text-xs text-gray-500">
                                  {formatFileSize(file.size)}
                                </span>
                              </div>
                            </div>
                            {selectedFile?.id === file.id && (
                              <div className="flex-shrink-0">
                                <div className="bg-primary text-white rounded-full p-1">
                                  <Check className="h-3 w-3" />
                                </div>
                              </div>
                            )}
                          </>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </ScrollArea>
            </TabsContent>
          </Tabs>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            Batal
          </Button>
          <Button onClick={handleSelectFile} disabled={!selectedFile}>
            Pilih File
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default FilePicker;

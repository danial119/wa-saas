// File Manager API Integration
// This module provides integration functions for using File Manager with WhatsApp bot, AI replies, and broadcasts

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
  shared: boolean;
  downloads: number;
  thumbnail?: string;
}

interface FileApiResponse {
  success: boolean;
  data?: FileItem[] | FileItem;
  files?: FileItem[];
  file?: FileItem;
  error?: string;
  message?: string;
}

class FileManagerAPI {
  private baseUrl = "/api/files";

  private async request(
    endpoint: string,
    options: RequestInit = {},
  ): Promise<any> {
    const token = localStorage.getItem("auth_token");

    const response = await fetch(`${this.baseUrl}${endpoint}`, {
      ...options,
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
        ...options.headers,
      },
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    return response.json();
  }

  // Get all files for current user
  async getAllFiles(): Promise<FileItem[]> {
    const response: FileApiResponse = await this.request("");
    return (Array.isArray(response.data) ? response.data : response.files) || [];
  }

  // Get files by category/type
  async getFilesByType(type: string): Promise<FileItem[]> {
    const files = await this.getAllFiles();
    return files.filter((file) => file.type === type);
  }

  // Get files suitable for WhatsApp messages (images, videos, documents, audio)
  async getWhatsAppCompatibleFiles(): Promise<FileItem[]> {
    const files = await this.getAllFiles();
    const compatibleTypes = ["images", "video", "audio", "documents"];
    return files.filter((file) => compatibleTypes.includes(file.type));
  }

  // Get shared files (can be used in public contexts)
  async getSharedFiles(): Promise<FileItem[]> {
    const files = await this.getAllFiles();
    return files.filter((file) => file.shared);
  }

  // Search files by name
  async searchFiles(searchTerm: string): Promise<FileItem[]> {
    const files = await this.getAllFiles();
    const term = searchTerm.toLowerCase();
    return files.filter(
      (file) =>
        file.originalName.toLowerCase().includes(term) ||
        file.name.toLowerCase().includes(term),
    );
  }

  // Get file by ID
  async getFileById(fileId: string): Promise<FileItem | null> {
    try {
      const files = await this.getAllFiles();
      return files.find((file) => file.id === fileId) || null;
    } catch (error) {
      console.error("Error getting file by ID:", error);
      return null;
    }
  }

  // Get file URL for external usage
  async getFileUrl(fileId: string): Promise<string | null> {
    try {
      const response: FileApiResponse = await this.request(`/${fileId}/url`);
      return response.url || null;
    } catch (error) {
      console.error("Error getting file URL:", error);
      return null;
    }
  }

  // Upload file
  async uploadFile(file: File, description?: string): Promise<FileItem | null> {
    try {
      const formData = new FormData();
      formData.append("file", file);
      if (description) {
        formData.append("description", description);
      }

      const token = localStorage.getItem("auth_token");
      const response = await fetch(`${this.baseUrl}/upload`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formData,
      });

      if (!response.ok) {
        throw new Error(`Upload failed: ${response.status}`);
      }

      const result: FileApiResponse = await response.json();
      return (Array.isArray(result.data) ? result.data[0] : result.data) || result.file || null;
    } catch (error) {
      console.error("Error uploading file:", error);
      return null;
    }
  }

  // Delete file
  async deleteFile(fileId: string): Promise<boolean> {
    try {
      await this.request(`/${fileId}`, { method: "DELETE" });
      return true;
    } catch (error) {
      console.error("Error deleting file:", error);
      return false;
    }
  }

  // Get storage statistics
  async getStorageStats(): Promise<any> {
    try {
      return await this.request("/stats");
    } catch (error) {
      console.error("Error getting storage stats:", error);
      return null;
    }
  }
}

// Integration Helper Functions for Specific Use Cases

class FileIntegration {
  private api = new FileManagerAPI();

  // Get files for AI reply context (documents, templates)
  async getAIReplyFiles(): Promise<FileItem[]> {
    const files = await this.api.getAllFiles();
    const aiTypes = ["documents", "templates"];
    return files.filter((file) => aiTypes.includes(file.type));
  }

  // Get media files for broadcast campaigns
  async getBroadcastMediaFiles(): Promise<FileItem[]> {
    const files = await this.api.getAllFiles();
    const mediaTypes = ["images", "video", "audio"];
    return files.filter(
      (file) => mediaTypes.includes(file.type) && file.shared,
    );
  }

  // Get template files for bot responses
  async getBotTemplateFiles(): Promise<FileItem[]> {
    return await this.api.getFilesByType("templates");
  }

  // Generate file picker options for UI components
  async getFilePickerOptions(
    filterType?: string,
  ): Promise<
    Array<{ value: string; label: string; type: string; url: string }>
  > {
    let files = await this.api.getAllFiles();

    if (filterType) {
      files = files.filter((file) => file.type === filterType);
    }

    return files.map((file) => ({
      value: file.id,
      label: file.originalName,
      type: file.type,
      url: file.publicUrl,
    }));
  }

  // Format file for WhatsApp message inclusion
  formatFileForWhatsApp(file: FileItem): {
    type: "image" | "video" | "document" | "audio";
    url: string;
    caption?: string;
    filename?: string;
  } | null {
    const typeMapping: Record<
      string,
      "image" | "video" | "document" | "audio"
    > = {
      images: "image",
      video: "video",
      audio: "audio",
      documents: "document",
    };

    const whatsappType = typeMapping[file.type];
    if (!whatsappType) return null;

    return {
      type: whatsappType,
      url: file.publicUrl,
      caption: file.originalName,
      filename: file.originalName,
    };
  }

  // Generate AI prompt with file context
  generateAIPromptWithFiles(basePrompt: string, files: FileItem[]): string {
    if (files.length === 0) return basePrompt;

    const fileContext = files
      .map((file) => `- ${file.originalName} (${file.type}): ${file.publicUrl}`)
      .join("\n");

    return `${basePrompt}\n\nAvailable files for reference:\n${fileContext}\n\nYou can reference these files in your response by mentioning their names or including their URLs.`;
  }

  // Validate file for specific use case
  validateFileForUseCase(
    file: FileItem,
    useCase: "whatsapp" | "ai" | "broadcast",
  ): {
    valid: boolean;
    reason?: string;
  } {
    switch (useCase) {
      case "whatsapp":
        const whatsappTypes = ["images", "video", "audio", "documents"];
        if (!whatsappTypes.includes(file.type)) {
          return {
            valid: false,
            reason: "File type not supported by WhatsApp",
          };
        }
        if (file.size > 16 * 1024 * 1024) {
          // 16MB WhatsApp limit
          return {
            valid: false,
            reason: "File too large for WhatsApp (max 16MB)",
          };
        }
        break;

      case "broadcast":
        if (!file.shared) {
          return {
            valid: false,
            reason: "File must be shared for broadcast use",
          };
        }
        break;

      case "ai":
        const aiTypes = ["documents", "templates"];
        if (!aiTypes.includes(file.type)) {
          return {
            valid: false,
            reason: "File type not suitable for AI processing",
          };
        }
        break;
    }

    return { valid: true };
  }
}

// Export instances for easy usage
export const fileManagerAPI = new FileManagerAPI();
export const fileIntegration = new FileIntegration();

// Export types for external usage
export type { FileItem, FileApiResponse };

// Example usage in components:
/*
import { fileManagerAPI, fileIntegration } from '@/lib/file-manager-api';

// In AI reply component:
const aiFiles = await fileIntegration.getAIReplyFiles();
const enhancedPrompt = fileIntegration.generateAIPromptWithFiles(basePrompt, aiFiles);

// In broadcast component:
const mediaFiles = await fileIntegration.getBroadcastMediaFiles();
const fileOptions = await fileIntegration.getFilePickerOptions('images');

// In WhatsApp message composer:
const file = await fileManagerAPI.getFileById(selectedFileId);
if (file) {\n  const whatsappFile = fileIntegration.formatFileForWhatsApp(file);\n}
*/

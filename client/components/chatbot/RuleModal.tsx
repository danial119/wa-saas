import React, { useState, useEffect, useRef } from "react";
import { X, Plus, Trash2, Upload, Image as ImageIcon, FileText, Video, FolderOpen } from "lucide-react";
import {
  chatbotRulesApi,
  ChatbotRule,
  CreateChatbotRuleRequest,
  UpdateChatbotRuleRequest,
  validateRule,
  RULE_TYPES,
  SEND_TO_OPTIONS,
} from "../../lib/chatbot-rules-api";
import { FileItem } from "../../lib/file-manager-api";
import FilePicker from "../ui/FilePicker";

interface RuleModalProps {
  rule?: ChatbotRule | null;
  onClose: () => void;
  onSave: () => void;
}

const RuleModal: React.FC<RuleModalProps> = ({ rule, onClose, onSave }) => {
  const [formData, setFormData] = useState<CreateChatbotRuleRequest>({
    name: "",
    keywords: [""],
    next_bot: "",
    type: "text",
    send_to: "whatsapp",
    status: true,
  });
  const [errors, setErrors] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [mediaFile, setMediaFile] = useState<File | null>(null);
  const [selectedFileFromManager, setSelectedFileFromManager] = useState<FileItem | null>(null);
  const [mediaPreview, setMediaPreview] = useState<string | null>(null);
  const [responseText, setResponseText] = useState<string>("");
  const [showFilePicker, setShowFilePicker] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (rule) {
      setFormData({
        name: rule.name,
        keywords: [...rule.keywords],
        next_bot: rule.next_bot || "",
        type: rule.type,
        send_to: rule.send_to,
        status: rule.status,
      });
      // You could load existing media here if the rule has media
      setResponseText(""); // Load from rule response if available
    } else {
      setFormData({
        name: "",
        keywords: [""],
        next_bot: "",
        type: "text",
        send_to: "whatsapp",
        status: true,
      });
      setMediaFile(null);
      setSelectedFileFromManager(null);
      setMediaPreview(null);
      setResponseText("");
    }
  }, [rule]);

  const handleInputChange = (
    field: keyof CreateChatbotRuleRequest,
    value: any,
  ) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
    setErrors([]);
  };

  const handleKeywordChange = (index: number, value: string) => {
    const newKeywords = [...formData.keywords];
    newKeywords[index] = value;
    setFormData((prev) => ({
      ...prev,
      keywords: newKeywords,
    }));
    setErrors([]);
  };

  const addKeyword = () => {
    setFormData((prev) => ({
      ...prev,
      keywords: [...prev.keywords, ""],
    }));
  };

  const handleFileUpload = (file: File) => {
    if (!file) return;

    // Validate file type based on rule type
    const isValidType =
      (formData.type === "image" && file.type.startsWith("image/")) ||
      (formData.type === "video" && file.type.startsWith("video/")) ||
      (formData.type === "file" && (file.type === "application/pdf" || file.type.startsWith("text/")));

    if (!isValidType) {
      setErrors([`File type tidak sesuai untuk jenis ${formData.type}`]);
      return;
    }

    // Check file size (max 10MB)
    if (file.size > 10 * 1024 * 1024) {
      setErrors(["File size must be less than 10MB"]);
      return;
    }

    // Warning for large files (considering 5MB storage limit)
    if (file.size > 2 * 1024 * 1024) { // 2MB warning
      const sizeMB = (file.size / 1024 / 1024).toFixed(1);
      setErrors([
        `⚠��� File size ${sizeMB}MB agak besar untuk storage limit 5MB. ` +
        "Pertimbangkan untuk compress file atau gunakan file dari File Manager yang sudah ada."
      ]);
      return;
    }

    setMediaFile(file);

    // Create preview for images
    if (file.type.startsWith("image/")) {
      const reader = new FileReader();
      reader.onload = (e) => {
        setMediaPreview(e.target?.result as string);
      };
      reader.readAsDataURL(file);
    } else {
      setMediaPreview(null);
    }

    setErrors([]);
  };

  const removeMedia = () => {
    setMediaFile(null);
    setSelectedFileFromManager(null);
    setMediaPreview(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleFileFromManager = (file: FileItem) => {
    setSelectedFileFromManager(file);
    setMediaFile(null); // Clear uploaded file if selecting from manager

    // Set preview for images
    if (file.type === "images" && file.thumbnail) {
      setMediaPreview(file.thumbnail);
    } else {
      setMediaPreview(null);
    }
  };

  const removeKeyword = (index: number) => {
    if (formData.keywords.length > 1) {
      const newKeywords = formData.keywords.filter((_, i) => i !== index);
      setFormData((prev) => ({
        ...prev,
        keywords: newKeywords,
      }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validate form
    const validationErrors = validateRule(formData);
    if (validationErrors.length > 0) {
      setErrors(validationErrors);
      return;
    }

    // Additional validations
    const newErrors: string[] = [];

    // Filter out empty keywords
    const cleanedData = {
      ...formData,
      keywords: formData.keywords.filter((keyword) => keyword.trim() !== ""),
    };

    if (cleanedData.keywords.length === 0) {
      newErrors.push("At least one keyword is required");
    }

    // Validate response text for text type
    if (formData.type === "text" && !responseText.trim()) {
      newErrors.push("Response message is required for text rules");
    }

    // Validate media upload for media types
    if ((formData.type === "image" || formData.type === "video" || formData.type === "file") && !mediaFile && !selectedFileFromManager && !rule) {
      newErrors.push(`${formData.type} file is required for ${formData.type} rules`);
    }

    if (newErrors.length > 0) {
      setErrors(newErrors);
      return;
    }

    setLoading(true);
    try {
      if (rule) {
        // Update existing rule
        await chatbotRulesApi.updateRule(rule.id, cleanedData);
      } else {
        // Create new rule
        await chatbotRulesApi.createRule(cleanedData);
      }
      onSave();
    } catch (error) {
      setErrors([`Failed to ${rule ? "update" : "create"} rule`]);
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg w-full max-w-2xl mx-4 max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <h2 className="text-xl font-semibold text-gray-900">
            {rule ? "Edit Rule" : "Create New Rule"}
          </h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600"
          >
            <X className="h-6 w-6" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* Error Display */}
          {errors.length > 0 && (
            <div className="p-4 bg-red-50 border border-red-200 rounded-md">
              <ul className="text-red-600 text-sm space-y-1">
                {errors.map((error, index) => (
                  <li key={index}>• {error}</li>
                ))}
              </ul>
            </div>
          )}

          {/* Rule Name */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Rule Name *
            </label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => handleInputChange("name", e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="Enter rule name"
              required
            />
          </div>

          {/* Keywords */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Keywords *
            </label>
            <div className="space-y-2">
              {formData.keywords.map((keyword, index) => (
                <div key={index} className="flex items-center space-x-2">
                  <input
                    type="text"
                    value={keyword}
                    onChange={(e) => handleKeywordChange(index, e.target.value)}
                    className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Enter keyword"
                  />
                  {formData.keywords.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeKeyword(index)}
                      className="p-2 text-red-600 hover:text-red-800"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>
              ))}
              <button
                type="button"
                onClick={addKeyword}
                className="flex items-center space-x-2 px-3 py-2 text-sm text-blue-600 border border-blue-600 rounded-md hover:bg-blue-50 transition-colors"
              >
                <Plus className="h-4 w-4" />
                <span>Add Keyword</span>
              </button>
            </div>
          </div>

          {/* Next Bot */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Next Bot
            </label>
            <input
              type="text"
              value={formData.next_bot}
              onChange={(e) => handleInputChange("next_bot", e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="Enter next bot name (optional)"
            />
          </div>

          {/* Rule Type */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Message Type *
            </label>
            <select
              value={formData.type}
              onChange={(e) =>
                handleInputChange("type", e.target.value as ChatbotRule["type"])
              }
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              required
            >
              {RULE_TYPES.map((type) => (
                <option key={type.value} value={type.value}>
                  {type.label}
                </option>
              ))}
            </select>
          </div>

          {/* Send To */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Send To *
            </label>
            <select
              value={formData.send_to}
              onChange={(e) =>
                handleInputChange(
                  "send_to",
                  e.target.value as ChatbotRule["send_to"],
                )
              }
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              required
            >
              {SEND_TO_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>

          {/* Response Text */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Response Message {formData.type === "text" ? "*" : ""}
            </label>
            <textarea
              value={responseText}
              onChange={(e) => setResponseText(e.target.value)}
              rows={4}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder={
                formData.type === "text"
                  ? "Enter the text response message..."
                  : "Enter caption or description for the media (optional)..."
              }
              required={formData.type === "text"}
            />
            <p className="text-xs text-gray-500 mt-1">
              {formData.type === "text"
                ? "Mesej teks yang akan dihantar sebagai respons"
                : "Caption atau keterangan untuk media (opsional)"
              }
            </p>
          </div>

          {/* Media Upload - Only show for image, video, file types */}
          {(formData.type === "image" || formData.type === "video" || formData.type === "file") && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Pilih {formData.type === "image" ? "Gambar" : formData.type === "video" ? "Video" : "File"} *
              </label>

              {!mediaFile && !selectedFileFromManager ? (
                <div className="space-y-3">
                  {/* File Manager Option */}
                  <div className="border-2 border-dashed border-blue-300 rounded-lg p-4 bg-blue-50">
                    <div className="text-center">
                      <FolderOpen className="h-8 w-8 text-blue-500 mx-auto mb-2" />
                      <p className="text-sm font-medium text-blue-700 mb-1">
                        Pilih dari File Manager (Disyorkan)
                      </p>
                      <p className="text-xs text-blue-600 mb-1">
                        Gunakan file yang sudah ada untuk menjimatkan ruang storage 5MB anda
                      </p>
                      <p className="text-xs text-blue-500 mb-3">
                        💡 File yang sama boleh digunakan untuk chatbot rules dan bulk messaging
                      </p>
                      <button
                        type="button"
                        onClick={() => setShowFilePicker(true)}
                        className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors text-sm font-medium"
                      >
                        Buka File Manager
                      </button>
                    </div>
                  </div>

                  {/* Upload New File Option */}
                  <div className="text-center text-gray-500 text-sm">atau</div>

                  <div
                    className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center cursor-pointer hover:border-gray-400 transition-colors"
                    onClick={() => fileInputRef.current?.click()}
                  >
                    {formData.type === "image" && <ImageIcon className="h-12 w-12 text-gray-400 mx-auto mb-3" />}
                    {formData.type === "video" && <Video className="h-12 w-12 text-gray-400 mx-auto mb-3" />}
                    {formData.type === "file" && <FileText className="h-12 w-12 text-gray-400 mx-auto mb-3" />}

                    <p className="text-sm text-gray-600 mb-2">
                      Upload {formData.type === "image" ? "gambar" : formData.type === "video" ? "video" : "file"} baru
                    </p>
                    <p className="text-xs text-gray-500">
                      {formData.type === "image" && "JPG, PNG, GIF (max 10MB)"}
                      {formData.type === "video" && "MP4, MOV, AVI (max 10MB)"}
                      {formData.type === "file" && "PDF, DOC, TXT (max 10MB)"}
                    </p>

                    <input
                      ref={fileInputRef}
                      type="file"
                      className="hidden"
                      accept={
                        formData.type === "image" ? "image/*" :
                        formData.type === "video" ? "video/*" :
                        ".pdf,.doc,.docx,.txt"
                      }
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) handleFileUpload(file);
                      }}
                    />
                  </div>
                </div>
              ) : (
                <div className="border border-gray-300 rounded-lg p-4">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center space-x-3">
                      {/* Preview for uploaded file or selected file from manager */}
                      {(formData.type === "image" && mediaPreview) ? (
                        <img
                          src={mediaPreview}
                          alt="Preview"
                          className="w-16 h-16 object-cover rounded-lg"
                        />
                      ) : (
                        <div className="w-16 h-16 bg-gray-100 rounded-lg flex items-center justify-center">
                          {formData.type === "image" && <ImageIcon className="h-8 w-8 text-gray-400" />}
                          {formData.type === "video" && <Video className="h-8 w-8 text-gray-400" />}
                          {formData.type === "file" && <FileText className="h-8 w-8 text-gray-400" />}
                        </div>
                      )}
                      <div>
                        <p className="text-sm font-medium text-gray-900">
                          {mediaFile ? mediaFile.name : selectedFileFromManager?.originalName}
                        </p>
                        <p className="text-xs text-gray-500">
                          {mediaFile
                            ? `${(mediaFile.size / 1024 / 1024).toFixed(2)} MB`
                            : selectedFileFromManager?.sizeFormatted
                          }
                        </p>
                        {selectedFileFromManager && (
                          <p className="text-xs text-green-600 flex items-center mt-1">
                            <FolderOpen className="h-3 w-3 mr-1" />
                            Dari File Manager
                          </p>
                        )}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={removeMedia}
                      className="p-2 text-red-600 hover:text-red-800 hover:bg-red-50 rounded-lg"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setShowFilePicker(true)}
                      className="px-3 py-2 text-sm text-blue-600 border border-blue-300 rounded-md hover:bg-blue-50 transition-colors"
                    >
                      Pilih dari File Manager
                    </button>
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="px-3 py-2 text-sm text-gray-600 border border-gray-300 rounded-md hover:bg-gray-50 transition-colors"
                    >
                      Upload Baru
                    </button>
                  </div>

                  <input
                    ref={fileInputRef}
                    type="file"
                    className="hidden"
                    accept={
                      formData.type === "image" ? "image/*" :
                      formData.type === "video" ? "video/*" :
                      ".pdf,.doc,.docx,.txt"
                    }
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) handleFileUpload(file);
                    }}
                  />
                </div>
              )}
            </div>
          )}

          {/* Status */}
          <div>
            <label className="flex items-center space-x-2">
              <input
                type="checkbox"
                checked={formData.status}
                onChange={(e) => handleInputChange("status", e.target.checked)}
                className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
              />
              <span className="text-sm font-medium text-gray-700">
                Active Rule
              </span>
            </label>
            <p className="text-xs text-gray-500 mt-1">
              Inactive rules will not trigger responses
            </p>
          </div>

          {/* Form Actions */}
          <div className="flex items-center justify-end space-x-4 pt-6 border-t border-gray-200">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-4 py-2 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {loading ? "Saving..." : rule ? "Update Rule" : "Create Rule"}
            </button>
          </div>
        </form>

        {/* File Picker Modal */}
        <FilePicker
          isOpen={showFilePicker}
          onClose={() => setShowFilePicker(false)}
          onSelectFile={handleFileFromManager}
          filterType={
            formData.type === "image" ? "image" :
            formData.type === "video" ? "video" :
            formData.type === "file" ? "document" :
            "all"
          }
          title={`Pilih ${formData.type === "image" ? "Gambar" : formData.type === "video" ? "Video" : "File"} dari File Manager`}
          description="Gunakan file yang sudah ada untuk menjimatkan storage dan mengelakkan upload berulang"
          maxFileSize={10 * 1024 * 1024} // 10MB
        />
      </div>
    </div>
  );
};

export default RuleModal;

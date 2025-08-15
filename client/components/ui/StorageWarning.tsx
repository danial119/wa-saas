import React from "react";
import { AlertTriangle, HardDrive, Info } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";

interface StorageWarningProps {
  usedBytes: number;
  totalBytes?: number;
  showDetails?: boolean;
  className?: string;
}

const StorageWarning: React.FC<StorageWarningProps> = ({
  usedBytes,
  totalBytes = 5 * 1024 * 1024, // 5MB default
  showDetails = true,
  className = ""
}) => {
  const usagePercentage = (usedBytes / totalBytes) * 100;
  const remainingBytes = totalBytes - usedBytes;
  
  const formatBytes = (bytes: number): string => {
    if (bytes === 0) return "0 B";
    const k = 1024;
    const sizes = ["B", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + " " + sizes[i];
  };

  const getStatusColor = () => {
    if (usagePercentage >= 90) return "destructive";
    if (usagePercentage >= 75) return "warning";
    return "default";
  };

  const getWarningMessage = () => {
    if (usagePercentage >= 95) {
      return {
        icon: <AlertTriangle className="h-4 w-4" />,
        title: "Storage Hampir Penuh!",
        message: "Baki storage sangat sedikit. Sila padam file yang tidak diperlukan.",
        variant: "destructive" as const
      };
    }
    if (usagePercentage >= 85) {
      return {
        icon: <AlertTriangle className="h-4 w-4" />,
        title: "Storage Tinggi",
        message: "Storage hampir penuh. Pertimbangkan untuk bersihkan file lama.",
        variant: "warning" as const
      };
    }
    if (usagePercentage >= 70) {
      return {
        icon: <Info className="h-4 w-4" />,
        title: "Storage Notice",
        message: "Gunakan File Manager untuk menggunakan file yang sama untuk multiple tujuan.",
        variant: "default" as const
      };
    }
    return null;
  };

  const warning = getWarningMessage();

  return (
    <div className={`space-y-3 ${className}`}>
      {/* Storage Usage Display */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <HardDrive className="h-4 w-4 text-gray-500" />
          <span className="text-sm font-medium">Storage Usage</span>
          <Badge variant={getStatusColor() === "destructive" ? "destructive" : 
                        getStatusColor() === "warning" ? "secondary" : "outline"}>
            {usagePercentage.toFixed(1)}%
          </Badge>
        </div>
        {showDetails && (
          <span className="text-xs text-gray-500">
            {formatBytes(usedBytes)} / {formatBytes(totalBytes)}
          </span>
        )}
      </div>

      {/* Progress Bar */}
      <div className="space-y-1">
        <Progress 
          value={usagePercentage} 
          className={`h-2 ${
            usagePercentage >= 90 ? "progress-destructive" :
            usagePercentage >= 75 ? "progress-warning" : ""
          }`}
        />
        {showDetails && (
          <div className="flex justify-between text-xs text-gray-500">
            <span>Digunakan: {formatBytes(usedBytes)}</span>
            <span>Baki: {formatBytes(remainingBytes)}</span>
          </div>
        )}
      </div>

      {/* Warning Alert */}
      {warning && (
        <Alert variant={warning.variant}>
          <div className="flex items-start space-x-2">
            {warning.icon}
            <div>
              <div className="font-medium text-sm">{warning.title}</div>
              <AlertDescription className="text-xs mt-1">
                {warning.message}
              </AlertDescription>
            </div>
          </div>
        </Alert>
      )}

      {/* Storage Tips */}
      {showDetails && usagePercentage > 50 && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
          <div className="flex items-start space-x-2">
            <Info className="h-4 w-4 text-blue-600 mt-0.5" />
            <div className="text-xs text-blue-800">
              <div className="font-medium mb-1">💡 Tips Jimat Storage:</div>
              <ul className="space-y-1">
                <li>• Gunakan file yang sama untuk chatbot rules dan bulk messaging</li>
                <li>• Compress gambar sebelum upload (gunakan format JPEG)</li>
                <li>• Padam file lama yang tidak digunakan lagi</li>
                <li>• Elakkan upload video yang besar (maksimum 2MB disyorkan)</li>
              </ul>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default StorageWarning;

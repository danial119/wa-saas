import React from "react";
import { 
  Image, 
  Video, 
  FileText, 
  Upload, 
  CheckCircle, 
  AlertCircle,
  Info
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "./card";

interface MediaUploadGuideProps {
  context: "rules" | "bulk";
}

const MediaUploadGuide: React.FC<MediaUploadGuideProps> = ({ context }) => {
  return (
    <Card className="mt-6 bg-gradient-to-r from-blue-50 to-green-50 border-blue-200">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center space-x-2 text-lg">
          <Info className="h-5 w-5 text-blue-600" />
          <span>Panduan Upload Media</span>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* For Rules Context */}
        {context === "rules" && (
          <>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="flex items-start space-x-3 p-3 bg-white rounded-lg border">
                <Image className="h-8 w-8 text-green-600 mt-1" />
                <div>
                  <h4 className="font-medium text-gray-900">Gambar</h4>
                  <p className="text-xs text-gray-600 mt-1">
                    JPG, PNG, GIF<br />
                    Max 10MB
                  </p>
                  <p className="text-xs text-green-600 mt-1">
                    ✓ Sesuai untuk produk, banner, info visual
                  </p>
                </div>
              </div>

              <div className="flex items-start space-x-3 p-3 bg-white rounded-lg border">
                <Video className="h-8 w-8 text-purple-600 mt-1" />
                <div>
                  <h4 className="font-medium text-gray-900">Video</h4>
                  <p className="text-xs text-gray-600 mt-1">
                    MP4, MOV, AVI<br />
                    Max 10MB
                  </p>
                  <p className="text-xs text-purple-600 mt-1">
                    ✓ Demo produk, tutorial, promo
                  </p>
                </div>
              </div>

              <div className="flex items-start space-x-3 p-3 bg-white rounded-lg border">
                <FileText className="h-8 w-8 text-orange-600 mt-1" />
                <div>
                  <h4 className="font-medium text-gray-900">Dokumen</h4>
                  <p className="text-xs text-gray-600 mt-1">
                    PDF, DOC, TXT<br />
                    Max 10MB
                  </p>
                  <p className="text-xs text-orange-600 mt-1">
                    ✓ Price list, brochure, manual
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
              <h4 className="font-medium text-yellow-800 mb-2">Cara Menggunakan di Rules:</h4>
              <div className="text-sm text-yellow-700 space-y-1">
                <p>1. Pilih jenis rule: <strong>Image</strong>, <strong>Video</strong>, atau <strong>Document</strong></p>
                <p>2. Upload file yang sesuai menggunakan butang upload</p>
                <p>3. Tambah caption/description (opsional)</p>
                <p>4. Set keywords yang akan trigger rule ini</p>
                <p>5. Aktifkan rule dan test dengan keyword</p>
              </div>
            </div>
          </>
        )}

        {/* For Bulk Context */}
        {context === "bulk" && (
          <>
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <h4 className="font-medium text-blue-800 mb-2">Cara Menggunakan Gambar di Bulk Messaging:</h4>
              <div className="text-sm text-blue-700 space-y-2">
                <div className="flex items-start space-x-2">
                  <CheckCircle className="h-4 w-4 text-blue-600 mt-0.5" />
                  <span>Pilih jenis media: Image, Video, atau Document</span>
                </div>
                <div className="flex items-start space-x-2">
                  <CheckCircle className="h-4 w-4 text-blue-600 mt-0.5" />
                  <span>Upload file menggunakan drag & drop atau klik upload</span>
                </div>
                <div className="flex items-start space-x-2">
                  <CheckCircle className="h-4 w-4 text-blue-600 mt-0.5" />
                  <span>Tulis mesej text yang akan dihantar bersama media</span>
                </div>
                <div className="flex items-start space-x-2">
                  <CheckCircle className="h-4 w-4 text-blue-600 mt-0.5" />
                  <span>Guna variables seperti {`{{nama}}`} untuk personalisasi</span>
                </div>
                <div className="flex items-start space-x-2">
                  <CheckCircle className="h-4 w-4 text-blue-600 mt-0.5" />
                  <span>Preview mesej sebelum hantar untuk memastikan format betul</span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-green-50 border border-green-200 rounded-lg p-3">
                <h5 className="font-medium text-green-800 mb-1">✅ Best Practices:</h5>
                <ul className="text-xs text-green-700 space-y-1">
                  <li>• Guna gambar high quality (min 1080p)</li>
                  <li>• Kompres file untuk menjimatkan data</li>
                  <li>• Test dengan few contacts dahulu</li>
                  <li>• Pastikan gambar relevant dengan mesej</li>
                </ul>
              </div>

              <div className="bg-red-50 border border-red-200 rounded-lg p-3">
                <h5 className="font-medium text-red-800 mb-1">❌ Avoid:</h5>
                <ul className="text-xs text-red-700 space-y-1">
                  <li>• File size lebih dari 10MB</li>
                  <li>• Format tidak disokong</li>
                  <li>• Gambar blur atau pixelated</li>
                  <li>• Content yang menyinggung perasaan</li>
                </ul>
              </div>
            </div>
          </>
        )}

        <div className="bg-gray-50 border border-gray-200 rounded-lg p-3">
          <h5 className="font-medium text-gray-800 mb-2">Format File Disokong:</h5>
          <div className="grid grid-cols-3 gap-4 text-xs">
            <div>
              <span className="font-medium text-green-600">Gambar:</span>
              <p className="text-gray-600">JPG, JPEG, PNG, GIF, WEBP</p>
            </div>
            <div>
              <span className="font-medium text-purple-600">Video:</span>
              <p className="text-gray-600">MP4, MOV, AVI, MKV</p>
            </div>
            <div>
              <span className="font-medium text-orange-600">Dokumen:</span>
              <p className="text-gray-600">PDF, DOC, DOCX, TXT</p>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default MediaUploadGuide;

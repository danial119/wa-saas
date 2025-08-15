import React, { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "./dialog";
import { Button } from "./button";
import { Badge } from "./badge";
import {
  HelpCircle,
  Upload,
  Image,
  MessageSquare,
  Send,
  ChevronLeft,
  ChevronRight,
  CheckCircle,
  FileText,
  Video,
} from "lucide-react";

interface ImageUploadTutorialProps {
  context: "rules" | "bulk";
}

const ImageUploadTutorial: React.FC<ImageUploadTutorialProps> = ({ context }) => {
  const [currentStep, setCurrentStep] = useState(0);
  const [isOpen, setIsOpen] = useState(false);

  const rulesSteps = [
    {
      title: "Step 1: Pilih Jenis Rule",
      description: "Pilih jenis rule yang sesuai dengan media yang anda mahu hantar",
      icon: FileText,
      content: (
        <div className="space-y-3">
          <p className="text-gray-600">Dalam dropdown "Message Type", pilih:</p>
          <div className="space-y-2">
            <div className="flex items-center space-x-2 p-2 bg-blue-50 rounded">
              <Image className="h-4 w-4 text-blue-600" />
              <span className="font-medium">Image</span> - untuk gambar (JPG, PNG, GIF)
            </div>
            <div className="flex items-center space-x-2 p-2 bg-purple-50 rounded">
              <Video className="h-4 w-4 text-purple-600" />
              <span className="font-medium">Video</span> - untuk video (MP4, MOV)
            </div>
            <div className="flex items-center space-x-2 p-2 bg-orange-50 rounded">
              <FileText className="h-4 w-4 text-orange-600" />
              <span className="font-medium">Document</span> - untuk dokumen (PDF, DOC)
            </div>
          </div>
        </div>
      ),
    },
    {
      title: "Step 2: Upload Media File",
      description: "Upload file media yang akan dihantar sebagai respons",
      icon: Upload,
      content: (
        <div className="space-y-3">
          <p className="text-gray-600">Selepas pilih jenis rule, bahagian upload akan muncul:</p>
          <div className="border-2 border-dashed border-gray-300 rounded-lg p-4 text-center bg-gray-50">
            <Upload className="h-8 w-8 text-gray-400 mx-auto mb-2" />
            <p className="text-sm text-gray-600">Klik kawasan ini untuk upload file</p>
            <p className="text-xs text-gray-500">Atau drag & drop file ke sini</p>
          </div>
          <div className="text-xs text-green-600">
            ✓ File akan di-validate automatik berdasarkan jenis yang dipilih
          </div>
        </div>
      ),
    },
    {
      title: "Step 3: Tambah Keywords",
      description: "Set keywords yang akan trigger rule untuk hantar media",
      icon: MessageSquare,
      content: (
        <div className="space-y-3">
          <p className="text-gray-600">Tambah keywords yang akan memicu rule ini:</p>
          <div className="space-y-2">
            <div className="flex flex-wrap gap-1">
              <Badge variant="secondary">price list</Badge>
              <Badge variant="secondary">harga</Badge>
              <Badge variant="secondary">brochure</Badge>
            </div>
            <p className="text-xs text-gray-500">
              Contoh: Bila customer type "price list", bot akan hantar dokumen price list
            </p>
          </div>
          <div className="bg-yellow-50 border border-yellow-200 rounded p-3">
            <p className="text-xs text-yellow-700">
              <strong>Tips:</strong> Guna keywords yang mudah customer ingat dan type
            </p>
          </div>
        </div>
      ),
    },
    {
      title: "Step 4: Test Rule",
      description: "Test rule dengan hantar keyword dalam WhatsApp",
      icon: CheckCircle,
      content: (
        <div className="space-y-3">
          <p className="text-gray-600">Selepas save rule, test dengan hantar keyword:</p>
          <div className="bg-green-50 border border-green-200 rounded p-3">
            <div className="flex items-center space-x-2 mb-2">
              <CheckCircle className="h-4 w-4 text-green-600" />
              <span className="font-medium text-green-800">Rule Aktif</span>
            </div>
            <p className="text-xs text-green-700">
              Hantar keyword dalam WhatsApp dan bot akan respons dengan media yang di-upload
            </p>
          </div>
          <div className="text-xs text-gray-500">
            💡 Pastikan WhatsApp account anda connected dan bot status aktif
          </div>
        </div>
      ),
    },
  ];

  const bulkSteps = [
    {
      title: "Step 1: Create Campaign",
      description: "Buat campaign baru dengan nama dan pilih WhatsApp account",
      icon: FileText,
      content: (
        <div className="space-y-3">
          <p className="text-gray-600">Mula dengan mengisi campaign details:</p>
          <div className="space-y-2">
            <div className="p-2 bg-blue-50 rounded">
              <strong>Campaign Name:</strong> Contoh "Promo Ramadan 2024"
            </div>
            <div className="p-2 bg-blue-50 rounded">
              <strong>WhatsApp Account:</strong> Pilih account yang connected
            </div>
          </div>
        </div>
      ),
    },
    {
      title: "Step 2: Tulis Message + Upload Media",
      description: "Tulis message template dan upload gambar/video/dokumen",
      icon: Upload,
      content: (
        <div className="space-y-3">
          <p className="text-gray-600">Isi message dan pilih media:</p>
          <div className="space-y-2">
            <div className="p-3 bg-gray-50 rounded border">
              <p className="text-sm mb-2"><strong>Message Template:</strong></p>
              <p className="text-xs text-gray-600">
                "Hi {`{{nama}}`}, tengok promo special untuk anda! 🎉"
              </p>
            </div>
            <div className="p-2 bg-green-50 rounded">
              <strong>Media Type:</strong> Pilih Image, Video, atau Document
            </div>
            <div className="p-2 bg-green-50 rounded">
              <strong>Upload File:</strong> Drag & drop atau klik upload
            </div>
          </div>
        </div>
      ),
    },
    {
      title: "Step 3: Upload Contacts",
      description: "Upload CSV file dengan senarai contacts untuk hantar",
      icon: Upload,
      content: (
        <div className="space-y-3">
          <p className="text-gray-600">Upload CSV file dengan format betul:</p>
          <div className="bg-gray-50 border rounded p-3">
            <div className="text-xs font-mono space-y-1">
              <div className="font-bold">name,phone</div>
              <div>Ahmad,+60123456789</div>
              <div>Siti,+60198765432</div>
              <div>Kumar,+60187654321</div>
            </div>
          </div>
          <div className="text-xs text-blue-600">
            ✓ Required columns: <strong>name</strong> dan <strong>phone</strong>
          </div>
        </div>
      ),
    },
    {
      title: "Step 4: Start Campaign",
      description: "Preview message dan start campaign untuk hantar ke semua contacts",
      icon: Send,
      content: (
        <div className="space-y-3">
          <p className="text-gray-600">Review dan start campaign:</p>
          <div className="space-y-2">
            <Button variant="outline" size="sm" className="w-full">
              👁️ Preview Message
            </Button>
            <Button className="w-full bg-green-600">
              🚀 Start Campaign (XX contacts)
            </Button>
          </div>
          <div className="bg-yellow-50 border border-yellow-200 rounded p-3">
            <p className="text-xs text-yellow-700">
              <strong>Important:</strong> Campaign akan hantar media + text kepada semua contacts dalam senarai
            </p>
          </div>
        </div>
      ),
    },
  ];

  const steps = context === "rules" ? rulesSteps : bulkSteps;

  const nextStep = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1);
    }
  };

  const prevStep = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm" className="flex items-center space-x-2">
          <HelpCircle className="h-4 w-4" />
          <span>Panduan Upload Media</span>
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center space-x-2">
            <Image className="h-5 w-5 text-blue-600" />
            <span>
              Cara Upload {context === "rules" ? "Media dalam Rules" : "Gambar dalam Bulk Messaging"}
            </span>
          </DialogTitle>
          <DialogDescription>
            Step-by-step tutorial untuk menggunakan media dalam aplikasi
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* Progress Indicator */}
          <div className="flex items-center justify-between">
            {steps.map((_, index) => (
              <div key={index} className="flex items-center">
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                    index <= currentStep
                      ? "bg-blue-600 text-white"
                      : "bg-gray-200 text-gray-500"
                  }`}
                >
                  {index + 1}
                </div>
                {index < steps.length - 1 && (
                  <div
                    className={`w-8 h-1 mx-2 ${
                      index < currentStep ? "bg-blue-600" : "bg-gray-200"
                    }`}
                  />
                )}
              </div>
            ))}
          </div>

          {/* Current Step Content */}
          <div className="bg-white border rounded-lg p-6">
            <div className="flex items-start space-x-4">
              <div className="p-3 bg-blue-100 rounded-lg">
                {React.createElement(steps[currentStep].icon, {
                  className: "h-6 w-6 text-blue-600",
                })}
              </div>
              <div className="flex-1">
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  {steps[currentStep].title}
                </h3>
                <p className="text-gray-600 mb-4">{steps[currentStep].description}</p>
                <div>{steps[currentStep].content}</div>
              </div>
            </div>
          </div>

          {/* Navigation */}
          <div className="flex items-center justify-between">
            <Button
              variant="outline"
              onClick={prevStep}
              disabled={currentStep === 0}
              className="flex items-center space-x-2"
            >
              <ChevronLeft className="h-4 w-4" />
              <span>Previous</span>
            </Button>

            <div className="text-sm text-gray-500">
              {currentStep + 1} of {steps.length}
            </div>

            {currentStep === steps.length - 1 ? (
              <Button onClick={() => setIsOpen(false)} className="flex items-center space-x-2">
                <CheckCircle className="h-4 w-4" />
                <span>Done</span>
              </Button>
            ) : (
              <Button onClick={nextStep} className="flex items-center space-x-2">
                <span>Next</span>
                <ChevronRight className="h-4 w-4" />
              </Button>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default ImageUploadTutorial;

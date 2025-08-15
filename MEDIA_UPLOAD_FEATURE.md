# 📁 Media Upload Feature - Template Designer

## 📝 Overview

Menambahkan functionality upload media dalam Template Designer untuk jenis media (Broadcast Title) yang membolehkan pengguna upload dan preview media secara real-time dalam WhatsApp mockup.

## 🎯 Features Added

### 1. **Media Upload Button**
- Muncul apabila jenis media bukan "None"
- Upload button dinamik berdasarkan jenis media dipilih
- Support untuk Image, Video, dan Document

### 2. **File Validation**
- **File Size**: Maximum 10MB
- **File Types**:
  - **Image**: JPEG, PNG, GIF, WebP
  - **Video**: MP4, AVI, MOV, WMV  
  - **Document**: PDF, DOC, DOCX, TXT

### 3. **Real-time Preview**
- Image: Preview thumbnail dalam form + full preview dalam WhatsApp mockup
- Video: Video preview dengan play button overlay
- Document: Document info dengan filename

### 4. **WhatsApp Integration**
- Uploaded media ditunjukkan dalam WhatsApp phone mockup
- Real-time preview dengan styling WhatsApp yang authentic
- Auto-cleanup URL objects untuk memory management

## 🔧 Technical Implementation

### State Management:
```tsx
const [uploadedMedia, setUploadedMedia] = useState<{
  url: string;
  type: string;
  name: string;
} | null>(null);
```

### File Upload Handler:
```tsx
const handleMediaUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
  const file = event.target.files?.[0];
  if (!file) return;

  // Validation
  const maxSize = 10 * 1024 * 1024; // 10MB
  const validTypes = {
    image: ['image/jpeg', 'image/png', 'image/gif', 'image/webp'],
    video: ['video/mp4', 'video/avi', 'video/mov', 'video/wmv'],
    document: ['application/pdf', 'application/msword', 'text/plain']
  };

  // Create preview URL
  const url = URL.createObjectURL(file);
  setUploadedMedia({ url, type: file.type, name: file.name });
};
```

### File Type Validation:
```tsx
accept={
  template.broadcast_title === 'image' ? 'image/*' :
  template.broadcast_title === 'video' ? 'video/*' :
  template.broadcast_title === 'document' ? '.pdf,.doc,.docx,.txt' :
  '*/*'
}
```

## 🎨 UI Components

### Upload Button Section:
```tsx
{template.broadcast_title !== 'none' && (
  <div className="space-y-3">
    <div className="flex items-center gap-2">
      <input type="file" id="media-upload" className="hidden" />
      <Button onClick={() => document.getElementById('media-upload')?.click()}>
        <Upload className="h-4 w-4" />
        Upload {template.broadcast_title}
      </Button>
      {uploadedMedia && (
        <Button onClick={() => setUploadedMedia(null)}>
          <X className="h-4 w-4" />
        </Button>
      )}
    </div>
  </div>
)}
```

### Media Preview:
```tsx
{uploadedMedia && (
  <div className="p-3 bg-green-50 rounded-lg">
    <div className="flex items-center gap-2">
      <CheckCircle className="h-4 w-4 text-green-600" />
      <span className="text-sm text-green-800 font-medium">
        Media uploaded: {uploadedMedia.name}
      </span>
    </div>
    {template.broadcast_title === 'image' && (
      <img src={uploadedMedia.url} className="max-w-32 max-h-20 object-cover rounded border" />
    )}
  </div>
)}
```

## 📱 WhatsApp Preview Integration

### Image Preview:
```tsx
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
```

### Video Preview:
```tsx
{uploadedMedia && uploadedMedia.type.startsWith('video/') ? (
  <>
    <video src={uploadedMedia.url} className="w-full h-full object-cover rounded-lg" muted />
    <div className="absolute inset-0 flex items-center justify-center">
      <div className="w-12 h-12 bg-black bg-opacity-50 rounded-full flex items-center justify-center">
        <div className="w-0 h-0 border-l-4 border-l-white border-t-2 border-t-transparent border-b-2 border-b-transparent ml-1"></div>
      </div>
    </div>
  </>
) : (
  <!-- Placeholder content -->
)}
```

### Document Preview:
```tsx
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
```

## 🔄 Memory Management

### URL Object Cleanup:
```tsx
// Cleanup on component unmount
useEffect(() => {
  return () => {
    if (uploadedMedia) {
      URL.revokeObjectURL(uploadedMedia.url);
    }
  };
}, [uploadedMedia]);

// Auto-clear when broadcast type changes to 'none'
if (field === 'broadcast_title' && value === 'none' && uploadedMedia) {
  URL.revokeObjectURL(uploadedMedia.url);
  setUploadedMedia(null);
}
```

## ✅ User Experience Features

### 1. **Dynamic Upload Button**
- Button text berubah berdasarkan jenis media
- "Upload image", "Upload video", "Upload document"
- Hidden file input dengan custom button styling

### 2. **Visual Feedback**
- Success notification dengan toast
- Green checkmark indicator
- Media preview thumbnail
- Clear/remove button

### 3. **Error Handling**
- File size validation (max 10MB)
- File type validation
- User-friendly error messages
- Auto-cleanup pada error

### 4. **Real-time Preview**
- Instant preview dalam form
- Real-time update dalam WhatsApp mockup
- Authentic WhatsApp styling
- Responsive design

## 🎯 Supported File Types

### Images:
- ✅ JPEG (.jpg, .jpeg)
- ✅ PNG (.png)
- ✅ GIF (.gif)  
- ✅ WebP (.webp)

### Videos:
- ✅ MP4 (.mp4)
- ✅ AVI (.avi)
- ✅ MOV (.mov)
- ✅ WMV (.wmv)

### Documents:
- ✅ PDF (.pdf)
- ✅ Word (.doc, .docx)
- ✅ Text (.txt)

## 🔧 Future Enhancements

1. **Cloud Storage Integration**
   - Upload ke S3/CloudFlare R2
   - Persistent media URLs
   - CDN optimization

2. **Advanced Validation**
   - Image dimension validation
   - Video duration limits
   - Document content scanning

3. **Media Processing**
   - Image compression
   - Video thumbnail generation
   - Format conversion

4. **Bulk Upload**
   - Multiple file selection
   - Drag & drop interface
   - Progress indicators

---

**Result**: Template Designer sekarang support media upload dengan real-time preview yang seamless! 🚀

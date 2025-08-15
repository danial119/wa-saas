import express from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { v4 as uuidv4 } from 'uuid';
import sharp from 'sharp';
import { authenticateToken } from './auth.js';

const router = express.Router();

// Ensure upload directories exist
const uploadDir = 'uploads';
const userUploadsDir = path.join(uploadDir, 'users');
const thumbnailsDir = path.join(uploadDir, 'thumbnails');

[uploadDir, userUploadsDir, thumbnailsDir].forEach(dir => {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
});

// In-memory file storage for demo purposes
const fileStorage = new Map<string, any>();

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const user = (req as any).user;
    const userDir = path.join(userUploadsDir, user.userId || 'default');
    
    if (!fs.existsSync(userDir)) {
      fs.mkdirSync(userDir, { recursive: true });
    }
    
    cb(null, userDir);
  },
  filename: (req, file, cb) => {
    const uniqueId = uuidv4();
    const ext = path.extname(file.originalname);
    const filename = `${uniqueId}${ext}`;
    cb(null, filename);
  }
});

// File filter
const fileFilter = (req: any, file: any, cb: any) => {
  const allowedTypes = [
    'image/jpeg', 'image/png', 'image/gif', 'image/webp',
    'video/mp4', 'video/webm', 'video/avi', 'video/quicktime',
    'audio/mp3', 'audio/wav', 'audio/ogg', 'audio/mpeg',
    'application/pdf', 'application/msword', 
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/vnd.ms-excel',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    'text/plain', 'text/csv'
  ];
  
  if (allowedTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('Jenis fail tidak dibenarkan'), false);
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 100 * 1024 * 1024, // 100MB limit
    files: 10 // Max 10 files per upload
  }
});

// Generate thumbnail for images
async function generateThumbnail(filePath: string, thumbnailPath: string): Promise<void> {
  try {
    await sharp(filePath)
      .resize(300, 300, { fit: 'cover' })
      .jpeg({ quality: 80 })
      .toFile(thumbnailPath);
  } catch (error) {
    console.error('Error generating thumbnail:', error);
  }
}

// Get file URL
function getFileUrl(req: any, filePath: string): string {
  const baseUrl = `${req.protocol}://${req.get('host')}`;
  return `${baseUrl}/${filePath.replace(/\\/g, '/')}`;
}

// Get category from MIME type
function getCategoryFromMimeType(mimeType: string): string {
  if (mimeType.startsWith('image/')) return 'images';
  if (mimeType.startsWith('video/')) return 'video';
  if (mimeType.startsWith('audio/')) return 'audio';
  if (mimeType.includes('pdf') || mimeType.includes('document') || 
      mimeType.includes('word') || mimeType.includes('excel') || 
      mimeType.includes('sheet')) return 'documents';
  if (mimeType === 'text/plain' || mimeType === 'application/json') return 'templates';
  return 'other';
}

// Format file size
function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
}

// Upload files
router.post('/upload', authenticateToken, upload.array('files', 10), async (req, res) => {
  try {
    const user = (req as any).user;
    const files = req.files as Express.Multer.File[];
    const { description, tags, isPublic } = req.body;

    if (!files || files.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Tiada fail dipilih'
      });
    }

    const uploadedFiles = [];

    for (const file of files) {
      const fileId = uuidv4();
      const fileUrl = getFileUrl(req, file.path);
      let thumbnailUrl = null;

      // Generate thumbnail for images
      if (file.mimetype.startsWith('image/')) {
        const thumbnailFilename = `thumb_${path.basename(file.filename, path.extname(file.filename))}.jpg`;
        const thumbnailPath = path.join(thumbnailsDir, thumbnailFilename);
        
        await generateThumbnail(file.path, thumbnailPath);
        thumbnailUrl = getFileUrl(req, thumbnailPath);
      }

      // Save file record to memory storage
      const fileRecord = {
        id: fileId,
        user_id: user.userId || 'default',
        original_name: file.originalname,
        file_name: file.filename,
        file_path: file.path,
        file_url: fileUrl,
        mime_type: file.mimetype,
        file_size: file.size,
        thumbnail_url: thumbnailUrl,
        description: description || null,
        tags: tags ? tags.split(',').map((tag: string) => tag.trim()) : [],
        is_public: isPublic === 'true' || isPublic === true,
        download_count: 0,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      };

      fileStorage.set(fileId, fileRecord);

      uploadedFiles.push({
        id: fileRecord.id,
        originalName: fileRecord.original_name,
        fileName: fileRecord.file_name,
        url: fileRecord.file_url,
        thumbnailUrl: fileRecord.thumbnail_url,
        mimeType: fileRecord.mime_type,
        size: fileRecord.file_size,
        description: fileRecord.description,
        tags: fileRecord.tags,
        isPublic: fileRecord.is_public,
        createdAt: fileRecord.created_at
      });
    }

    res.json({
      success: true,
      data: uploadedFiles,
      message: `${uploadedFiles.length} fail berjaya dimuat naik`
    });

  } catch (error) {
    console.error('File upload error:', error);
    res.status(500).json({
      success: false,
      message: 'Gagal memuat naik fail'
    });
  }
});

// Get user files
router.get('/', authenticateToken, async (req, res) => {
  try {
    const user = (req as any).user;
    const userId = user.userId || 'default';

    // Get files from memory storage
    const userFiles = Array.from(fileStorage.values()).filter(file => file.user_id === userId);

    const formattedFiles = userFiles.map(file => ({
      id: file.id,
      name: file.file_name,
      originalName: file.original_name,
      type: getCategoryFromMimeType(file.mime_type),
      mimeType: file.mime_type,
      size: file.file_size,
      sizeFormatted: formatFileSize(file.file_size),
      url: file.file_url,
      publicUrl: file.file_url,
      owner: 'You',
      ownerId: file.user_id,
      uploadDate: file.created_at,
      lastModified: file.updated_at,
      shared: file.is_public,
      downloads: file.download_count,
      description: file.description,
      tags: file.tags,
      thumbnail: file.thumbnail_url
    }));

    res.json({
      success: true,
      data: formattedFiles,
      pagination: {
        page: 1,
        limit: 20,
        total: formattedFiles.length
      }
    });

  } catch (error) {
    console.error('Get files error:', error);
    res.status(500).json({
      success: false,
      message: 'Gagal mendapatkan senarai fail'
    });
  }
});

// Get file URL
router.get('/:id/url', authenticateToken, async (req, res) => {
  try {
    const user = (req as any).user;
    const fileId = req.params.id;

    const file = fileStorage.get(fileId);

    if (!file) {
      return res.status(404).json({
        success: false,
        message: 'Fail tidak dijumpai'
      });
    }

    // Check permissions
    if (file.user_id !== (user.userId || 'default') && !file.is_public) {
      return res.status(403).json({
        success: false,
        message: 'Tiada kebenaran untuk mengakses fail ini'
      });
    }

    res.json({
      success: true,
      url: file.file_url
    });

  } catch (error) {
    console.error('Get file URL error:', error);
    res.status(500).json({
      success: false,
      message: 'Gagal mendapatkan URL fail'
    });
  }
});

// Get specific file
router.get('/:id', authenticateToken, async (req, res) => {
  try {
    const user = (req as any).user;
    const fileId = req.params.id;

    const file = fileStorage.get(fileId);

    if (!file) {
      return res.status(404).json({
        success: false,
        message: 'Fail tidak dijumpai'
      });
    }

    // Check permissions
    if (file.user_id !== (user.userId || 'default') && !file.is_public) {
      return res.status(403).json({
        success: false,
        message: 'Tiada kebenaran untuk mengakses fail ini'
      });
    }

    // Increment download count
    file.download_count = (file.download_count || 0) + 1;
    fileStorage.set(fileId, file);

    res.json({
      success: true,
      data: {
        id: file.id,
        name: file.file_name,
        originalName: file.original_name,
        type: getCategoryFromMimeType(file.mime_type),
        mimeType: file.mime_type,
        size: file.file_size,
        sizeFormatted: formatFileSize(file.file_size),
        url: file.file_url,
        publicUrl: file.file_url,
        owner: 'You',
        ownerId: file.user_id,
        uploadDate: file.created_at,
        lastModified: file.updated_at,
        shared: file.is_public,
        downloads: file.download_count,
        description: file.description,
        tags: file.tags,
        thumbnail: file.thumbnail_url
      }
    });

  } catch (error) {
    console.error('Get file error:', error);
    res.status(500).json({
      success: false,
      message: 'Gagal mendapatkan fail'
    });
  }
});

// Delete file
router.delete('/:id', authenticateToken, async (req, res) => {
  try {
    const user = (req as any).user;
    const fileId = req.params.id;

    const file = fileStorage.get(fileId);

    if (!file) {
      return res.status(404).json({
        success: false,
        message: 'Fail tidak dijumpai'
      });
    }

    // Check permissions
    if (file.user_id !== (user.userId || 'default')) {
      return res.status(403).json({
        success: false,
        message: 'Tiada kebenaran untuk memadamkan fail ini'
      });
    }

    // Delete physical files
    try {
      if (fs.existsSync(file.file_path)) {
        fs.unlinkSync(file.file_path);
      }
      if (file.thumbnail_url) {
        const thumbnailPath = file.thumbnail_url.split('/').pop();
        const fullThumbnailPath = path.join(thumbnailsDir, thumbnailPath!);
        if (fs.existsSync(fullThumbnailPath)) {
          fs.unlinkSync(fullThumbnailPath);
        }
      }
    } catch (fsError) {
      console.error('Error deleting physical files:', fsError);
    }

    // Delete from storage
    fileStorage.delete(fileId);

    res.json({
      success: true,
      message: 'Fail berjaya dipadamkan'
    });

  } catch (error) {
    console.error('Delete file error:', error);
    res.status(500).json({
      success: false,
      message: 'Gagal memadamkan fail'
    });
  }
});

// Update file metadata
router.put('/:id', authenticateToken, async (req, res) => {
  try {
    const user = (req as any).user;
    const fileId = req.params.id;
    const { description, tags, isPublic } = req.body;

    const file = fileStorage.get(fileId);

    if (!file) {
      return res.status(404).json({
        success: false,
        message: 'Fail tidak dijumpai'
      });
    }

    // Check permissions
    if (file.user_id !== (user.userId || 'default')) {
      return res.status(403).json({
        success: false,
        message: 'Tiada kebenaran untuk mengedit fail ini'
      });
    }

    // Update file record
    if (description !== undefined) file.description = description;
    if (tags !== undefined) {
      file.tags = Array.isArray(tags) ? tags : tags.split(',').map((tag: string) => tag.trim());
    }
    if (isPublic !== undefined) file.is_public = isPublic;
    file.updated_at = new Date().toISOString();

    fileStorage.set(fileId, file);

    res.json({
      success: true,
      data: {
        id: file.id,
        name: file.file_name,
        originalName: file.original_name,
        type: getCategoryFromMimeType(file.mime_type),
        mimeType: file.mime_type,
        size: file.file_size,
        sizeFormatted: formatFileSize(file.file_size),
        url: file.file_url,
        publicUrl: file.file_url,
        owner: 'You',
        ownerId: file.user_id,
        uploadDate: file.created_at,
        lastModified: file.updated_at,
        shared: file.is_public,
        downloads: file.download_count,
        description: file.description,
        tags: file.tags,
        thumbnail: file.thumbnail_url
      },
      message: 'Fail berjaya dikemaskini'
    });

  } catch (error) {
    console.error('Update file error:', error);
    res.status(500).json({
      success: false,
      message: 'Gagal mengemaskini fail'
    });
  }
});

// Get storage statistics
router.get('/stats', authenticateToken, async (req, res) => {
  try {
    const user = (req as any).user;
    const userId = user.userId || 'default';

    // Get files from memory storage
    const userFiles = Array.from(fileStorage.values()).filter(file => file.user_id === userId);

    const stats = {
      totalFiles: userFiles.length,
      totalSize: userFiles.reduce((total, file) => total + file.file_size, 0),
      fileTypes: userFiles.reduce((types: any, file) => {
        const type = file.mime_type.split('/')[0];
        types[type] = (types[type] || 0) + 1;
        return types;
      }, {}),
      recentFiles: userFiles
        .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
        .slice(0, 5)
        .map(file => ({
          id: file.id,
          originalName: file.original_name,
          size: file.file_size,
          createdAt: file.created_at
        }))
    };

    // Calculate storage usage percentage (assuming 1GB = 1024*1024*1024 bytes)
    const maxStorage = {
      free: 1024 * 1024 * 1024, // 1GB
      basic: 5 * 1024 * 1024 * 1024, // 5GB
      pro: 20 * 1024 * 1024 * 1024, // 20GB
      enterprise: 100 * 1024 * 1024 * 1024 // 100GB
    };

    const userPlan = 'free'; // Default to free plan
    const maxStorageForPlan = maxStorage[userPlan as keyof typeof maxStorage] || maxStorage.free;
    const usagePercentage = (stats.totalSize / maxStorageForPlan) * 100;

    res.json({
      success: true,
      data: {
        ...stats,
        maxStorage: maxStorageForPlan,
        usagePercentage: Math.round(usagePercentage * 100) / 100,
        remainingStorage: maxStorageForPlan - stats.totalSize,
        // Add properties expected by FilePicker
        usedBytes: stats.totalSize,
        totalBytes: maxStorageForPlan
      }
    });

  } catch (error) {
    console.error('Get storage stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Gagal mendapatkan statistik storan'
    });
  }
});

export default router;

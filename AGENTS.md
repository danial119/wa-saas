# 🤖 MYBott SaaS - Agent Development Guidelines v3.0

## 🎯 Platform Overview

MYBott adalah comprehensive SaaS platform untuk WhatsApp automation dengan fokus kepada pasaran Malaysia. Platform ini menggabungkan AI-powered chatbot, advanced file management, real-time analytics, dan enterprise-grade features untuk perniagaan tempatan.

## 🏗 Architecture Stack

### **Frontend Architecture**
- **Framework**: React 18 + TypeScript + Vite
- **Routing**: React Router 6 (SPA mode)  
- **Styling**: TailwindCSS 3 + Radix UI components
- **State Management**: React Context + Custom Hooks
- **Real-time**: WebSocket dengan Socket.io client
- **Testing**: Vitest + React Testing Library

### **Backend Architecture** 
- **Runtime**: Node.js + Express.js + TypeScript
- **Database**: MongoDB dengan Mongoose ODM
- **Cache**: Redis untuk sessions dan real-time data
- **File Storage**: Local filesystem + S3-compatible storage
- **Authentication**: JWT dengan refresh tokens
- **API Design**: RESTful APIs + WebSocket untuk real-time

### **Key Integrations**
- **WhatsApp**: WhatsApp Web.js untuk message automation
- **AI Services**: OpenAI GPT-4o, Anthropic Claude, DeepSeek
- **Payment**: ToyyibPay (Malaysia) + Stripe (International)
- **Media Processing**: Sharp (images) + FFmpeg (videos)
- **Security**: Virus scanning, rate limiting, encryption

## 📁 Project Structure

```
wasapobot-saas-v3/
��── client/                                    # React Frontend
│   ├── components/
│   │   ├── auth/                             # Authentication components
│   │   ├── dashboard/                        # Dashboard components  
│   │   ├── filemanager/                      # File Manager (Enhanced)
│   │   ├── ai/                               # AI Components (Multi-model)
│   │   ├── whatsapp/                         # WhatsApp Components
│   │   ├── analytics/                        # Analytics Components
│   │   ├── campaigns/                        # Campaign Management
│   │   ├── templates/                        # Template System
│   │   ├── admin/                            # Admin Components
│   │   ├── layout/                           # Layout Components
│   │   ├── notifications/                    # Notification System
│   │   ├── ui/                               # UI Components Library (Radix)
│   │   └── common/                           # Common Components
│   ├── contexts/                             # React Contexts
│   │   ├── AuthContext.tsx                   # Authentication state
│   │   ├── FileContext.tsx                   # File management state
│   │   ├── AIContext.tsx                     # AI service state
│   │   ├── AnalyticsContext.tsx              # Analytics state
│   │   └── WebSocketContext.tsx              # Real-time connections
│   ├── hooks/                                # Custom React Hooks
│   │   ├── useAuth.ts                        # Authentication hook
│   │   ├── useApi.ts                         # API interaction hook
│   │   ├── useWebSocket.ts                   # WebSocket management
│   │   ├── useFileUpload.ts                  # File upload hook
│   │   ├── useResponsive.ts                  # Responsive design
│   │   └── useRealTime.ts                    # Real-time data
│   ├── lib/                                  # Utility Libraries
│   │   ├── api.ts                            # Base API client
│   │   ├── whatsapp-api.ts                   # WhatsApp API client
│   │   ├── ai-api.ts                         # AI services client
│   │   ├── file-api.ts                       # File management API
│   │   ├── analytics-api.ts                  # Analytics API
│   │   ├── utils.ts                          # General utilities
│   │   └── websocket.ts                      # WebSocket client
│   ├── pages/                                # Page Components
│   │   ├── LandingPage.tsx                   # Main landing page
│   │   ├── Dashboard.tsx                     # Main dashboard
│   │   ├── FileManager.tsx                   # File management page
│   │   ├── AISettings.tsx                    # AI configuration
│   │   ├── Analytics.tsx                     # Analytics dashboard
│   │   └── Admin/                            # Admin pages
│   └── locales/                              # Internationalization
│       ├── en/                               # English translations
│       ├── ms/                               # Bahasa Malaysia
│       └── zh/                               # Chinese translations
│
├── server/                                   # Node.js Backend
│   ├── controllers/                          # API Controllers
│   │   ├── auth.controller.ts                # Authentication endpoints
│   │   ├── whatsapp.controller.ts            # WhatsApp operations
│   │   ├── ai.controller.ts                  # AI service endpoints
│   │   ├── file.controller.ts                # File operations (Enhanced)
│   │   ├── analytics.controller.ts           # Analytics endpoints
│   │   └── admin.controller.ts               # Admin operations
│   ├── services/                             # Business Logic Services
│   │   ├── whatsapp/                         # WhatsApp Services
│   │   ├── ai/                               # AI Services (Multi-model)
│   │   ├── file/                             # File Services (Enhanced)
│   │   ├── analytics/                        # Analytics Services
│   │   ├── notification/                     # Notification Services
│   │   └── security/                         # Security Services
│   ├── middleware/                           # Express Middleware
│   │   ├── auth.middleware.ts                # JWT verification
│   │   ├── upload.middleware.ts              # File upload handling
│   │   ├── security.middleware.ts            # Security headers
│   │   └── rateLimit.middleware.ts           # API rate limiting
│   ├── models/                               # Database Models
│   │   ├── User.ts                           # User model (Enhanced)
│   │   ├── WhatsAppAccount.ts                # WhatsApp account model
│   │   ├── FileUpload.ts                     # File model (Enhanced)
│   │   ├── AIConversation.ts                 # AI conversation model
│   │   └── AnalyticsData.ts                  # Analytics model
│   ├── routes/                               # API Routes
│   │   ├── auth.routes.ts                    # Authentication routes
│   │   ├── whatsapp.routes.ts                # WhatsApp routes
│   │   ├── file.routes.ts                    # File management routes
│   │   └── ai.routes.ts                      # AI service routes
│   └── utils/                                # Utility Functions
│       ├── database.ts                       # Database connection
│       ├── redis.ts                          # Redis connection
│       ├── fileUtils.ts                      # File utilities
│       └── logger.ts                         # Logging utility
│
├── shared/                                   # Shared Code
│   ├── types/                                # Shared TypeScript types
│   │   ├── api.types.ts                      # API interfaces
│   │   ├── user.types.ts                     # User interfaces
│   │   ├── whatsapp.types.ts                 # WhatsApp interfaces
│   │   ├── ai.types.ts                       # AI service interfaces
│   │   ����── file.types.ts                     # File management interfaces
│   ├── constants/                            # Shared Constants
│   │   ├── api.constants.ts                  # API endpoints
│   │   ├── file.constants.ts                 # File-related constants
│   │   └── ai.constants.ts                   # AI service constants
│   └── utils/                                # Shared Utilities
│       ├── validation.utils.ts               # Validation functions
│       ├── formatting.utils.ts               # Data formatting
│       └── file.utils.ts                     # File utilities
│
└── storage/                                  # File Storage (Enhanced)
    ├── uploads/                              # User uploads
    │   ├── users/                            # Per-user directories
    │   ├── shared/                           # Shared files
    │   └── temp/                             # Temporary processing
    ├── sessions/                             # WhatsApp sessions
    └── backups/                              # System backups
```

## 🔧 Development Guidelines

### **Code Standards**

#### **TypeScript Best Practices**
```typescript
// ✅ Good: Strict typing dengan interfaces
interface WhatsAppMessage {
  id: string;
  from: string;
  text: string;
  timestamp: Date;
  type: 'text' | 'media' | 'location';
  media?: {
    url: string;
    mimetype: string;
    size: number;
  };
}

// ✅ Good: Generic utility types
type ApiResponse<T> = {
  success: boolean;
  data: T;
  message?: string;
  error?: string;
};

// ❌ Avoid: any types
const data: any = fetchData(); // Don't do this
```

#### **React Component Standards**
```typescript
// ✅ Good: Functional components dengan proper typing
interface FileUploadProps {
  onUpload: (file: File) => void;
  maxSize?: number;
  acceptedTypes?: string[];
  multiple?: boolean;
}

export const FileUpload: React.FC<FileUploadProps> = ({
  onUpload,
  maxSize = 10 * 1024 * 1024, // 10MB
  acceptedTypes = ['image/*', 'video/*'],
  multiple = false
}) => {
  const [isDragging, setIsDragging] = useState(false);
  
  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    // Handle file drop logic
  }, [onUpload]);

  return (
    <div 
      className={cn(
        "border-2 border-dashed rounded-lg p-6 transition-colors",
        isDragging ? "border-blue-500 bg-blue-50" : "border-gray-300"
      )}
      onDrop={handleDrop}
      onDragOver={(e) => e.preventDefault()}
      onDragEnter={() => setIsDragging(true)}
      onDragLeave={() => setIsDragging(false)}
    >
      {/* Upload UI */}
    </div>
  );
};
```

#### **API Design Standards**
```typescript
// ✅ Good: Consistent API responses
export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  message?: string;
  error?: {
    code: string;
    message: string;
    details?: any;
  };
  pagination?: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
}

// ✅ Good: Request/Response types
export interface CreateWhatsAppAccountRequest {
  name: string;
  description?: string;
  connectionType: 'qr' | 'meta';
}

export interface WhatsAppAccountResponse {
  id: string;
  name: string;
  phoneNumber?: string;
  isConnected: boolean;
  createdAt: string;
  updatedAt: string;
}
```

### **File Management Integration**

#### **File Upload Components**
```typescript
// Enhanced file upload dengan Malaysian localization
const FileUploadGuide: React.FC<{ context: 'rules' | 'bulk' }> = ({ context }) => {
  const { t } = useTranslation();
  
  const examples = {
    rules: [
      { type: 'image', example: 'Gambar produk untuk auto-reply' },
      { type: 'video', example: 'Video demo untuk pelanggan' }
    ],
    bulk: [
      { type: 'image', example: 'Banner promosi untuk blast campaign' },
      { type: 'document', example: 'Brosur PDF untuk campaign' }
    ]
  };

  return (
    <div className="bg-blue-50 p-4 rounded-lg">
      <h3 className="font-semibold text-blue-900 mb-2">
        {t(`fileGuide.${context}.title`)}
      </h3>
      {/* Guide content */}
    </div>
  );
};
```

#### **Media Processing Integration**
```typescript
// File processing dengan progress tracking
export const useFileUpload = () => {
  const [uploads, setUploads] = useState<FileUploadState[]>([]);
  
  const uploadFile = async (file: File, options?: UploadOptions) => {
    const uploadId = generateId();
    
    // Add to uploads state
    setUploads(prev => [...prev, {
      id: uploadId,
      file,
      status: 'uploading',
      progress: 0
    }]);

    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('options', JSON.stringify(options));

      const response = await fetch('/api/files/upload', {
        method: 'POST',
        body: formData,
        onUploadProgress: (progressEvent) => {
          const progress = Math.round(
            (progressEvent.loaded * 100) / progressEvent.total
          );
          
          setUploads(prev => prev.map(upload => 
            upload.id === uploadId 
              ? { ...upload, progress }
              : upload
          ));
        }
      });

      const result = await response.json();
      
      setUploads(prev => prev.map(upload => 
        upload.id === uploadId 
          ? { ...upload, status: 'completed', result }
          : upload
      ));

      return result;
    } catch (error) {
      setUploads(prev => prev.map(upload => 
        upload.id === uploadId 
          ? { ...upload, status: 'error', error }
          : upload
      ));
      throw error;
    }
  };

  return { uploads, uploadFile };
};
```

### **AI Integration Standards**

#### **Multi-Model AI Service**
```typescript
// AI service dengan multiple models
export class AIService {
  private models = {
    'gpt-4o': new OpenAIService(),
    'gpt-4o-mini': new OpenAIService(),
    'claude-3-opus': new AnthropicService(),
    'deepseek-chat': new DeepSeekService()
  };

  async generateResponse(
    model: string,
    prompt: string,
    context?: AIContext
  ): Promise<AIResponse> {
    const service = this.models[model];
    if (!service) {
      throw new Error(`Unsupported AI model: ${model}`);
    }

    const startTime = Date.now();
    try {
      const response = await service.generateResponse(prompt, context);
      const duration = Date.now() - startTime;
      
      // Track usage untuk billing
      await this.trackUsage({
        model,
        tokensUsed: response.tokensUsed,
        cost: response.cost,
        duration
      });

      return response;
    } catch (error) {
      logger.error('AI generation failed', { model, error });
      throw error;
    }
  }
}
```

### **WhatsApp Integration**

#### **Message Handling**
```typescript
// WhatsApp message processing
export const WhatsAppMessageHandler = {
  async processIncomingMessage(message: WhatsAppMessage, account: WhatsAppAccount) {
    try {
      // Check for human takeover keywords
      if (this.shouldTriggerHumanTakeover(message.text, account.settings)) {
        await this.triggerHumanTakeover(message, account);
        return;
      }

      // Check auto-reply rules
      const autoReply = await this.checkAutoReplyRules(message, account);
      if (autoReply) {
        await this.sendAutoReply(message, autoReply, account);
        return;
      }

      // Process with AI if enabled
      if (account.aiSettings.enabled) {
        const aiResponse = await this.generateAIResponse(message, account);
        await this.sendMessage(message.from, aiResponse, account);
      }

    } catch (error) {
      logger.error('Message processing failed', { message, error });
      await this.sendErrorMessage(message.from, account);
    }
  },

  shouldTriggerHumanTakeover(text: string, settings: HumanTakeoverSettings): boolean {
    if (!settings.enabled) return false;
    
    const keywords = settings.triggerKeywords;
    return keywords.some(keyword => 
      text.toLowerCase().includes(keyword.toLowerCase())
    );
  }
};
```

### **Real-time Features**

#### **WebSocket Integration**
```typescript
// WebSocket context untuk real-time updates
export const WebSocketProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [socket, setSocket] = useState<Socket | null>(null);
  const [connectionStatus, setConnectionStatus] = useState<'connecting' | 'connected' | 'disconnected'>('disconnected');

  useEffect(() => {
    const newSocket = io('/');
    
    newSocket.on('connect', () => {
      setConnectionStatus('connected');
      console.log('WebSocket connected');
    });

    newSocket.on('disconnect', () => {
      setConnectionStatus('disconnected');
      console.log('WebSocket disconnected');
    });

    // Dashboard real-time events
    newSocket.on('dashboard:analytics_update', (data) => {
      // Update analytics state
    });

    newSocket.on('file:upload_progress', (data) => {
      // Update file upload progress
    });

    setSocket(newSocket);

    return () => {
      newSocket.disconnect();
    };
  }, []);

  return (
    <WebSocketContext.Provider value={{ socket, connectionStatus }}>
      {children}
    </WebSocketContext.Provider>
  );
};
```

## 🌐 Malaysian Localization

### **Multi-language Support**
```typescript
// i18n configuration untuk Malaysia
export const i18nConfig = {
  defaultLanguage: 'ms',
  fallbackLanguage: 'en',
  supportedLanguages: ['ms', 'en', 'zh'],
  
  // Malaysian-specific formatting
  formats: {
    currency: 'MYR',
    date: 'DD/MM/YYYY',
    time: '24h',
    timezone: 'Asia/Kuala_Lumpur'
  },

  // Business context
  businessTerms: {
    ms: {
      'file.upload': 'Muat Naik Fail',
      'ai.processing': 'Pemprosesan AI',
      'whatsapp.connected': 'WhatsApp Disambung'
    },
    en: {
      'file.upload': 'Upload File',
      'ai.processing': 'AI Processing',
      'whatsapp.connected': 'WhatsApp Connected'
    }
  }
};
```

## 🔒 Security Standards

### **Authentication & Authorization**
```typescript
// JWT authentication middleware
export const authMiddleware = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const token = req.headers.authorization?.replace('Bearer ', '');
    if (!token) {
      return res.status(401).json({ success: false, error: 'No token provided' });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET!) as JWTPayload;
    const user = await User.findById(decoded.userId);
    
    if (!user || user.status !== 'active') {
      return res.status(401).json({ success: false, error: 'Invalid token' });
    }

    req.user = user;
    next();
  } catch (error) {
    return res.status(401).json({ success: false, error: 'Invalid token' });
  }
};

// Role-based access control
export const requireRole = (roles: string[]) => {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({ success: false, error: 'Insufficient permissions' });
    }
    next();
  };
};
```

## 📊 Performance Guidelines

### **Database Optimization**
```typescript
// MongoDB indexing strategy
export const createIndexes = async () => {
  // User indexes
  await User.createIndexes([
    { email: 1 },
    { 'subscription.status': 1 },
    { createdAt: -1 }
  ]);

  // File indexes untuk fast queries
  await FileUpload.createIndexes([
    { userId: 1, createdAt: -1 },
    { 'metadata.type': 1 },
    { 'metadata.size': 1 },
    { tags: 1 }
  ]);

  // WhatsApp message indexes
  await Message.createIndexes([
    { accountId: 1, timestamp: -1 },
    { from: 1, timestamp: -1 },
    { 'ai.processed': 1 }
  ]);
};
```

### **Caching Strategy**
```typescript
// Redis caching untuk frequently accessed data
export class CacheService {
  static async getUserSettings(userId: string): Promise<UserSettings | null> {
    const cacheKey = `user_settings:${userId}`;
    
    // Try cache first
    const cached = await redis.get(cacheKey);
    if (cached) {
      return JSON.parse(cached);
    }

    // Fetch from database
    const user = await User.findById(userId);
    if (user) {
      await redis.setex(cacheKey, 3600, JSON.stringify(user.settings)); // 1 hour cache
      return user.settings;
    }

    return null;
  }

  static async invalidateUserCache(userId: string): Promise<void> {
    const pattern = `user_*:${userId}`;
    const keys = await redis.keys(pattern);
    if (keys.length > 0) {
      await redis.del(...keys);
    }
  }
}
```

## 🧪 Testing Standards

### **Component Testing**
```typescript
// React component testing
describe('FileUpload Component', () => {
  it('should handle file upload successfully', async () => {
    const mockOnUpload = jest.fn();
    const file = new File(['test'], 'test.png', { type: 'image/png' });

    render(
      <FileUpload 
        onUpload={mockOnUpload}
        maxSize={10 * 1024 * 1024}
        acceptedTypes={['image/*']}
      />
    );

    const dropzone = screen.getByRole('button');
    
    // Simulate file drop
    fireEvent.drop(dropzone, {
      dataTransfer: { files: [file] }
    });

    await waitFor(() => {
      expect(mockOnUpload).toHaveBeenCalledWith(file);
    });
  });
});
```

### **API Testing**
```typescript
// API endpoint testing
describe('File Upload API', () => {
  it('should upload file successfully', async () => {
    const user = await createTestUser();
    const token = generateTestToken(user);

    const response = await request(app)
      .post('/api/files/upload')
      .set('Authorization', `Bearer ${token}`)
      .attach('file', 'test/fixtures/test-image.png')
      .expect(200);

    expect(response.body.success).toBe(true);
    expect(response.body.data.url).toContain('wasapobot.my');
  });
});
```

## 🚀 Deployment Guidelines

### **Environment Configuration**
```bash
# Production environment variables
NODE_ENV=production
PORT=8080

# Database
MONGODB_URI=mongodb://localhost:27017/wasapobot
REDIS_URL=redis://localhost:6379

# Authentication
JWT_SECRET=your-super-secret-jwt-key
JWT_EXPIRES_IN=24h

# WhatsApp
WHATSAPP_SESSION_PATH=/app/storage/sessions
WHATSAPP_MAX_CONNECTIONS=50

# AI Services
OPENAI_API_KEY=your-openai-key
ANTHROPIC_API_KEY=your-anthropic-key
DEEPSEEK_API_KEY=your-deepseek-key

# File Management
FILE_UPLOAD_PATH=/app/storage/uploads
FILE_MAX_SIZE=52428800
FILE_VIRUS_SCANNING=true

# Malaysian Services
TOYYIBPAY_USER_SECRET_KEY=your-toyyibpay-key
TOYYIBPAY_CATEGORY_CODE=your-category-code
```

### **Production Build**
```bash
# Build process
npm run build              # Build client and server
npm run typecheck          # Verify TypeScript
npm test                   # Run test suite
npm run start              # Start production server
```

## 📋 Code Review Checklist

### **General Standards**
- [ ] TypeScript strict mode compliance
- [ ] Error handling dengan proper try-catch
- [ ] Input validation untuk all user inputs
- [ ] Proper logging untuk debugging
- [ ] Security checks (auth, sanitization)
- [ ] Performance considerations (caching, indexing)

### **React Components**
- [ ] Proper TypeScript interfaces
- [ ] Memoization untuk expensive computations
- [ ] Accessibility standards (ARIA labels)
- [ ] Responsive design (mobile-first)
- [ ] Malaysian localization support

### **API Endpoints**
- [ ] Consistent response format
- [ ] Rate limiting implemented
- [ ] Input validation dengan Zod schemas
- [ ] Proper HTTP status codes
- [ ] Error messages dalam Bahasa Malaysia

### **Database Operations**
- [ ] Proper indexes untuk queries
- [ ] Data validation at model level
- [ ] Soft deletes untuk important data
- [ ] Backup considerations
- [ ] Performance monitoring

---

## 📞 Development Support

### **Malaysian Business Hours**
- **Operating Hours**: 9 AM - 6 PM (GMT+8)
- **Languages**: Bahasa Malaysia, English, Mandarin
- **Response Time**: < 2 hours untuk critical issues

### **Resources**
- **API Documentation**: Complete REST API docs
- **Component Library**: Extensive UI component docs
- **Malaysian Integration**: ToyyibPay, local business requirements
- **Performance Monitoring**: Real-time metrics dan alerting

---

**MYBott v3.0** - Platform WhatsApp automation terdepan untuk perniagaan Malaysia! 🚀

# 🚀 WasapObot SaaS - VPS Production Setup Guide v3.0

## Platform Overview
**WasapObot** adalah comprehensive WhatsApp automation SaaS platform dengan AI-powered chatbot, file management system, analytics, dan automation tools yang dioptimumkan untuk pasaran Malaysia.

## Server Requirements (Updated 2024)
- **Minimum RAM**: 8GB (Recommended: 16GB untuk multiple users)
- **CPU**: 4 cores minimum (Recommended: 8 cores)
- **Storage**: 100GB+ SSD (untuk file uploads & media storage)
- **OS**: Ubuntu 20.04+ / CentOS 8+ / Debian 11+
- **Bandwidth**: Unlimited (untuk file serving)
- **Backup Storage**: Additional 50GB untuk automated backups

## 🔧 Initial Server Setup

### 1. Connect to VPS
```bash
ssh root@your-vps-ip
```

### 2. Update System & Install Dependencies
```bash
# Update system
apt update && apt upgrade -y

# Install Node.js 20+
curl -fsSL https://deb.nodesource.com/setup_20.x | bash -
apt-get install -y nodejs

# Install Chrome dependencies for WhatsApp Web
apt-get install -y gconf-service libasound2-dev libatk1.0-dev libatk-bridge2.0-dev \
libc6-dev libcairo-gobject2 libcups2-dev libdbus-1-dev libexpat1-dev \
libfontconfig1-dev libgcc1 libgconf-2-4 libgdk-pixbuf2.0-dev libglib2.0-dev \
libgtk-3-dev libnspr4-dev libpango-1.0-dev libpangocairo-1.0-dev libstdc++6 \
libx11-6 libx11-xcb1 libxcb1 libxcomposite1 libxcursor1 libxdamage1 libxext6 \
libxfixes3 libxi6 libxrandr2 libxrender1 libxss1 libxtst6 ca-certificates \
fonts-liberation libappindicator1 libnss3 lsb-release xdg-utils wget

# Install Chrome
wget -q -O - https://dl.google.com/linux/linux_signing_key.pub | apt-key add -
sh -c 'echo "deb [arch=amd64] http://dl.google.com/linux/chrome/deb/ stable main" >> /etc/apt/sources.list.d/google-chrome.list'
apt-get update
apt-get install -y google-chrome-stable

# Install FFmpeg for media processing
apt-get install -y ffmpeg

# Install ImageMagick for image processing
apt-get install -y imagemagick

# Install PM2 for process management
npm install -g pm2
```

### 3. Install Database Services
```bash
# Install MongoDB
wget -qO - https://www.mongodb.org/static/pgp/server-6.0.asc | apt-key add -
echo "deb [ arch=amd64,arm64 ] https://repo.mongodb.org/apt/ubuntu focal/mongodb-org/6.0 multiverse" | tee /etc/apt/sources.list.d/mongodb-org-6.0.list
apt-get update
apt-get install -y mongodb-org
systemctl start mongod
systemctl enable mongod

# Install Redis
apt-get install -y redis-server
systemctl start redis-server
systemctl enable redis-server

# Install Nginx
apt install -y nginx
```

## 📁 Application Deployment

### 1. Create Application Directory
```bash
mkdir -p /var/www/wasapobot
chown $USER:$USER /var/www/wasapobot
cd /var/www/wasapobot
```

### 2. Upload Your Code & Install Dependencies
```bash
# Upload your project files here
# From local machine: scp -r ./* root@your-vps:/var/www/wasapobot/

# Install dependencies
npm install

# Install production dependencies
npm install mongoose redis socket.io multer sharp ffmpeg-static
npm install compression helmet cors express-rate-limit
npm install bcryptjs jsonwebtoken nodemailer
npm install chart.js axios qrcode-terminal
```

### 3. Create Directory Structure
```bash
# Create required directories
mkdir -p uploads/{images,documents,audio,video,templates,thumbnails}
mkdir -p uploads/users
mkdir -p sessions
mkdir -p logs
mkdir -p temp
mkdir -p backups/{database,files,sessions}

# Set permissions
chmod -R 755 uploads sessions logs temp backups
chown -R www-data:www-data uploads
```

### 4. Create Comprehensive Environment File
```bash
cat > .env << EOF
# Application Configuration
NODE_ENV=production
PORT=3000
FRONTEND_URL=https://wasapobot.my
API_BASE_URL=https://wasapobot.my/api
BASE_URL=https://wasapobot.my

# Database Configuration
MONGODB_URI=mongodb://localhost:27017/wasapobot_production
REDIS_URL=redis://localhost:6379

# Authentication & Security
JWT_SECRET=your-super-secure-jwt-secret-production-$(openssl rand -base64 32)
JWT_EXPIRES_IN=7d
SESSION_SECRET=your-session-secret-production-$(openssl rand -base64 32)
ENCRYPTION_KEY=$(openssl rand -base64 32)

# AI Configuration (Multiple Providers)
OPENAI_API_KEY=your-openai-api-key
DEEPSEEK_API_KEY=your-deepseek-api-key
ANTHROPIC_API_KEY=your-anthropic-api-key
AI_DEFAULT_MODEL=gpt-4o-mini
AI_MAX_TOKENS=2000
AI_DEFAULT_TEMPERATURE=0.6
AI_CONTEXT_LENGTH=12

# WhatsApp Configuration
WHATSAPP_SESSION_PATH=/var/www/wasapobot/sessions
WHATSAPP_TIMEOUT=60000
WHATSAPP_MAX_ACCOUNTS_PER_USER=3

# File Management System (NEW)
UPLOAD_PATH=/var/www/wasapobot/uploads
MAX_FILE_SIZE=50485760
ALLOWED_FILE_TYPES=jpg,jpeg,png,webp,gif,pdf,doc,docx,xls,xlsx,mp4,webm,avi,mov,mp3,ogg,wav,txt,json
FILE_URL_BASE=https://wasapobot.my/uploads
THUMBNAIL_SIZES=150x150,300x300,600x600
ENABLE_VIRUS_SCANNING=true
ENABLE_FILE_COMPRESSION=true

# Email Configuration
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=noreply@wasapobot.my
SMTP_PASS=your-email-app-password
EMAIL_FROM=WasapObot <noreply@wasapobot.my>

# Payment Integration
TOYYIBPAY_CATEGORY_CODE=your-toyyibpay-category
TOYYIBPAY_USER_SECRET_KEY=your-toyyibpay-secret
STRIPE_SECRET_KEY=your-stripe-secret-key
STRIPE_WEBHOOK_SECRET=your-stripe-webhook-secret

# Analytics & Monitoring
ENABLE_ANALYTICS=true
ANALYTICS_RETENTION_DAYS=90
ENABLE_PERFORMANCE_MONITORING=true
WEBHOOK_SECRET=your-webhook-secret-$(openssl rand -base64 32)

# Rate Limiting
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100
FILE_UPLOAD_RATE_LIMIT=50
WHATSAPP_MESSAGE_RATE_LIMIT=1000

# Security
CORS_ORIGIN=https://wasapobot.my
TRUST_PROXY=true
ENABLE_HELMET=true
ENABLE_RATE_LIMITING=true

# CDN Configuration (Optional)
CDN_URL=https://cdn.wasapobot.my
CDN_ENABLED=false
AWS_S3_BUCKET=wasapobot-files
AWS_ACCESS_KEY_ID=your-aws-access-key
AWS_SECRET_ACCESS_KEY=your-aws-secret-key
AWS_REGION=ap-southeast-1

# Backup Configuration
BACKUP_ENABLED=true
BACKUP_SCHEDULE=0 2 * * *
BACKUP_RETENTION_DAYS=30
BACKUP_S3_BUCKET=wasapobot-backups

# Feature Flags
ENABLE_FILE_MANAGER=true
ENABLE_AI_FEATURES=true
ENABLE_HUMAN_TAKEOVER=true
ENABLE_MEDIA_PROCESSING=true
ENABLE_BLAST_CAMPAIGNS=true
ENABLE_REAL_TIME_ANALYTICS=true
ENABLE_MULTI_LANGUAGE=true
EOF
```

### 5. Build Application
```bash
npm run build
```

## ⚙️ Advanced PM2 Configuration

### 1. Create Comprehensive PM2 Ecosystem File
```bash
cat > ecosystem.config.js << EOF
module.exports = {
  apps: [
    {
      name: 'wasapobot-main',
      script: './dist/server/node-build.mjs',
      instances: 2,
      exec_mode: 'cluster',
      autorestart: true,
      watch: false,
      max_memory_restart: '2G',
      env: {
        NODE_ENV: 'production',
        PORT: 3000,
        SERVICE_TYPE: 'main'
      },
      error_file: './logs/main-err.log',
      out_file: './logs/main-out.log',
      log_file: './logs/main-combined.log'
    },
    {
      name: 'wasapobot-whatsapp-worker',
      script: './dist/workers/whatsapp-worker.js',
      instances: 1,
      autorestart: true,
      watch: false,
      max_memory_restart: '2G',
      env: {
        NODE_ENV: 'production',
        SERVICE_TYPE: 'whatsapp'
      },
      error_file: './logs/whatsapp-err.log',
      out_file: './logs/whatsapp-out.log'
    },
    {
      name: 'wasapobot-ai-worker',
      script: './dist/workers/ai-worker.js',
      instances: 2,
      autorestart: true,
      watch: false,
      max_memory_restart: '1G',
      env: {
        NODE_ENV: 'production',
        SERVICE_TYPE: 'ai'
      },
      error_file: './logs/ai-err.log',
      out_file: './logs/ai-out.log'
    },
    {
      name: 'wasapobot-file-processor',
      script: './dist/workers/file-processor.js',
      instances: 1,
      autorestart: true,
      watch: false,
      max_memory_restart: '1G',
      env: {
        NODE_ENV: 'production',
        SERVICE_TYPE: 'file_processor'
      },
      error_file: './logs/file-err.log',
      out_file: './logs/file-out.log'
    },
    {
      name: 'wasapobot-analytics',
      script: './dist/workers/analytics-worker.js',
      instances: 1,
      autorestart: true,
      cron_restart: '0 2 * * *',
      env: {
        NODE_ENV: 'production',
        SERVICE_TYPE: 'analytics'
      },
      error_file: './logs/analytics-err.log',
      out_file: './logs/analytics-out.log'
    }
  ]
};
EOF
```

### 2. Start Application
```bash
pm2 start ecosystem.config.js
pm2 save
pm2 startup
```

## 🌐 Nginx Configuration with File Serving

### 1. Create Advanced Nginx Config
```bash
cat > /etc/nginx/sites-available/wasapobot << EOF
server {
    listen 80;
    server_name wasapobot.my www.wasapobot.my;

    # File uploads size
    client_max_body_size 100M;

    # Main application
    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade \$http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host \$host;
        proxy_set_header X-Real-IP \$remote_addr;
        proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto \$scheme;
        proxy_cache_bypass \$http_upgrade;

        # Timeout settings for large uploads
        proxy_connect_timeout 60s;
        proxy_send_timeout 60s;
        proxy_read_timeout 60s;
    }

    # File serving (NEW - Enhanced)
    location /uploads/ {
        alias /var/www/wasapobot/uploads/;
        expires 1y;
        add_header Cache-Control "public, immutable";
        add_header X-Content-Type-Options nosniff;

        # Security headers
        add_header X-Frame-Options DENY;
        add_header X-XSS-Protection "1; mode=block";

        # CORS headers for media files
        add_header Access-Control-Allow-Origin "*";
        add_header Access-Control-Allow-Methods "GET, HEAD, OPTIONS";

        # Optimize for different file types
        location ~* \.(jpg|jpeg|png|gif|webp)$ {
            expires 1y;
            add_header Vary Accept-Encoding;
        }

        location ~* \.(mp4|webm|avi|mov)$ {
            expires 1y;
            add_header Accept-Ranges bytes;
        }

        location ~* \.(mp3|ogg|wav)$ {
            expires 1y;
            add_header Accept-Ranges bytes;
        }

        location ~* \.(pdf|doc|docx|xls|xlsx)$ {
            expires 1y;
            add_header Content-Disposition "inline";
        }
    }

    # API optimization
    location /api/ {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade \$http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host \$host;
        proxy_set_header X-Real-IP \$remote_addr;
        proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto \$scheme;

        # API specific timeouts
        proxy_connect_timeout 30s;
        proxy_send_timeout 30s;
        proxy_read_timeout 30s;
    }

    # WebSocket support for real-time features
    location /socket.io/ {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade \$http_upgrade;
        proxy_set_header Connection "upgrade";
        proxy_set_header Host \$host;
        proxy_set_header X-Real-IP \$remote_addr;
        proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto \$scheme;
    }
}
EOF

# Enable site
ln -s /etc/nginx/sites-available/wasapobot /etc/nginx/sites-enabled/
nginx -t
systemctl reload nginx
```

### 2. Setup SSL Certificate
```bash
# Install Certbot
apt install certbot python3-certbot-nginx -y

# Get SSL certificate
certbot --nginx -d wasapobot.my -d www.wasapobot.my
```

## 🔥 Firewall & Security Setup

```bash
# Configure UFW
ufw allow ssh
ufw allow 80
ufw allow 443
ufw --force enable

# Set up fail2ban for additional security
apt install fail2ban -y
systemctl enable fail2ban
systemctl start fail2ban
```

## 🧪 Database Setup & Optimization

### 1. MongoDB Configuration
```bash
# Create database and collections
mongo wasapobot_production --eval "
db.createCollection('users');
db.createCollection('whatsapp_sessions');
db.createCollection('messages');
db.createCollection('templates');
db.createCollection('auto_replies');
db.createCollection('blast_campaigns');
db.createCollection('webhook_events');
db.createCollection('analytics_data');
db.createCollection('ai_conversations');
db.createCollection('file_uploads');
db.createCollection('file_usage_stats');
db.createCollection('user_storage');
db.createCollection('subscription_plans');

# Create indexes for performance
db.users.createIndex({email: 1}, {unique: true});
db.messages.createIndex({userId: 1, timestamp: -1});
db.templates.createIndex({userId: 1, category: 1});
db.auto_replies.createIndex({userId: 1, isActive: 1});
db.webhook_events.createIndex({timestamp: -1});
db.file_uploads.createIndex({userId: 1, uploadDate: -1});
db.file_uploads.createIndex({originalName: 'text', description: 'text'});
db.ai_conversations.createIndex({userId: 1, timestamp: -1});
"
```

### 2. Redis Configuration
```bash
# Configure Redis for caching
echo "maxmemory 1gb" >> /etc/redis/redis.conf
echo "maxmemory-policy allkeys-lru" >> /etc/redis/redis.conf
systemctl restart redis-server
```

## 🔄 Advanced Maintenance Commands

### Update Application
```bash
cd /var/www/wasapobot

# Create backup before update
./scripts/backup.sh

# Update application
git pull  # or upload new files
npm install
npm run build

# Database migrations (if any)
node scripts/migrate.js

# Restart services
pm2 restart ecosystem.config.js

# Verify deployment
node scripts/health-check.js
```

### File Management Operations
```bash
# Clean up old files
node scripts/cleanup-files.js --days=30

# Regenerate thumbnails
node scripts/regenerate-thumbnails.js

# Optimize file storage
node scripts/optimize-storage.js

# Backup files to S3
node scripts/backup-files.js --destination=s3
```

### Database Maintenance
```bash
# Database cleanup
mongo wasapobot_production --eval "db.runCommand({compact: 'messages'})"

# Index optimization
node scripts/optimize-indexes.js

# Analytics data aggregation
node scripts/aggregate-analytics.js --period=daily
```

### View Logs
```bash
# PM2 logs
pm2 logs wasapobot-main
pm2 logs wasapobot-file-processor

# Nginx logs
tail -f /var/log/nginx/access.log
tail -f /var/log/nginx/error.log

# Application logs
tail -f /var/www/wasapobot/logs/main-combined.log
tail -f /var/www/wasapobot/logs/file-err.log
```

### Monitor Resources
```bash
# System resources
pm2 monit
htop
df -h

# Check file storage usage
du -sh /var/www/wasapobot/uploads
du -sh /var/www/wasapobot/uploads/users/*

# Database size
mongo wasapobot_production --eval "db.stats()"
```

## 🎯 Access Your WasapObot Platform

✅ **Main Application**: https://wasapobot.my
✅ **Admin Dashboard**: https://wasapobot.my/dashboard/account-manager
✅ **File Manager**: https://wasapobot.my/dashboard/file-manager
✅ **AI Settings**: https://wasapobot.my/dashboard/ai-settings
✅ **Analytics**: https://wasapobot.my/dashboard/analytics
✅ **API Documentation**: https://wasapobot.my/api/docs
✅ **Health Check**: https://wasapobot.my/api/health

### Platform Features Ready:
- 🤖 **AI-Powered Chatbot** dengan multiple model support (GPT-4o, DeepSeek, Claude)
- 📁 **File Manager** dengan Malaysian interface & comprehensive media support
- 💬 **WhatsApp Integration** (QR Code + Meta API) dengan multi-account support
- 📊 **Real-time Analytics** dengan comprehensive insights & export capabilities
- 🔄 **Auto-Reply System** dengan media support & conditional logic
- 📢 **Blast Campaigns** dengan file attachments & scheduling
- 👥 **User Management** dengan subscription tracking & role-based access
- 💳 **Payment Integration** (ToyyibPay + Stripe) dengan Malaysian pricing
- 🔐 **Security Features** dengan rate limiting & file scanning
- 🌐 **Multi-language Support** (Bahasa Malaysia, English, Chinese)
- 📱 **Mobile Optimized** responsive interface
- 🔄 **Real-time Updates** via WebSocket connections
- 🧠 **Human Takeover** dengan Malaysian keyword detection
- 📋 **Template Management** dengan media attachments
- 🎨 **Rule-based Automation** dengan media responses
- ☁️ **Cloud File Storage** dengan CDN support

## 🆘 Troubleshooting

### Common Issues:

1. **App Won't Start**
```bash
pm2 logs wasapobot-main
npm run build
pm2 restart ecosystem.config.js
```

2. **WhatsApp Connection Issues**
```bash
# Check Chrome installation
google-chrome --version

# Clear WhatsApp sessions
rm -rf /var/www/wasapobot/sessions/*
pm2 restart wasapobot-whatsapp-worker
```

3. **File Upload Issues**
```bash
# Check permissions
chown -R www-data:www-data /var/www/wasapobot/uploads
chmod -R 755 /var/www/wasapobot/uploads

# Check disk space
df -h
```

4. **Database Issues**
```bash
# Check MongoDB
systemctl status mongod
mongo --eval "db.adminCommand('ismaster')"

# Check Redis
redis-cli ping
```

5. **Memory Issues**
```bash
# Monitor memory usage
free -h
pm2 monit

# Restart if needed
pm2 restart ecosystem.config.js
```

### Performance Optimization:

```bash
# Enable file compression
echo "gzip on;" >> /etc/nginx/nginx.conf
echo "gzip_types text/plain text/css application/json application/javascript;" >> /etc/nginx/nginx.conf

# Optimize Node.js performance
export NODE_OPTIONS="--max-old-space-size=4096"

# Enable MongoDB oplog
mongo --eval "rs.initiate()"
```

## 📊 Production Checklist

### Infrastructure
- [ ] Server setup complete (16GB+ RAM, SSD storage, 100GB+ space)
- [ ] MongoDB 6.0+ installed and optimized
- [ ] Redis installed dan configured
- [ ] Node.js 20+ dengan all dependencies
- [ ] Chrome/Chromium for WhatsApp Web
- [ ] FFmpeg dan ImageMagick installed
- [ ] Nginx configured with SSL dan advanced file serving
- [ ] PM2 process manager running all services
- [ ] Firewall configured (UFW + fail2ban)
- [ ] Backup strategy implemented
- [ ] Log rotation configured
- [ ] File security scanning enabled

### Core Features
- [ ] WhatsApp Web.js integration working
- [ ] AI chatbot with multiple model support
- [ ] File Manager fully operational
- [ ] Real-time analytics working
- [ ] Payment integration configured
- [ ] Multi-language support enabled
- [ ] Mobile responsiveness verified
- [ ] Security features activated

### File Management System
- [ ] File upload working (all supported formats)
- [ ] Thumbnail generation working
- [ ] File serving optimized
- [ ] Storage quotas enforced
- [ ] Virus scanning enabled
- [ ] Backup system operational

### Performance & Security
- [ ] SSL certificates valid and auto-renewing
- [ ] CDN configured (if applicable)
- [ ] Rate limiting working
- [ ] File compression enabled
- [ ] Database indexes optimized
- [ ] Monitoring systems active
- [ ] Backup verification completed

---

🎉 **Your WasapObot SaaS Platform is now ready for production with full Malaysian market optimization!**

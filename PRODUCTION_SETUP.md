# 🚀 WasapObot SaaS - Production Setup Guide v3.0 (Supabase Edition)

Panduan lengkap untuk deployment sistem WasapObot SaaS yang comprehensive dengan Supabase sebagai database utama, termasuk semua advanced features yang telah diimplementasikan, File Manager lengkap, AI integration, dan spesifikasi Malaysia.

## ✨ Platform Features Overview (Updated 2024)

### 🔥 **Implemented Features:**

#### **Core WhatsApp Integration**

- ✅ Real-time messaging dengan WhatsApp Web.js
- ✅ QR Code authentication system dengan auto-retry
- ✅ Multi-device support dan session management
- ✅ Contact synchronization dan management
- ✅ Message type support (text, media, documents, audio, video)
- ✅ Delivery status tracking dengan comprehensive analytics
- ✅ Group message support dengan admin controls
- ✅ Media download dan sharing dengan file manager integration
- ✅ Meta Business API integration untuk enterprise users

#### **Advanced AI System dengan Multi-Model Support**

- ✅ OpenAI GPT-4o, GPT-4o-mini integration
- ✅ Anthropic Claude 3 (Opus, Sonnet) support
- ✅ DeepSeek Chat dan DeepSeek Coder integration
- ✅ Multiple AI model support dalam satu platform
- ✅ Customizable AI temperature, context length, max tokens
- ✅ System prompt configuration dengan Malaysian context
- ✅ AI conversation history tracking dengan export capabilities
- ✅ Usage monitoring dan token limits enforcement
- ✅ **Human Takeover system** dengan Malaysian keywords detection
- ✅ AI pause/resume dengan trigger keywords (Malaysian context)
- ✅ Agent notification system (WhatsApp/Email/SMS)
- ✅ AI-powered media analysis dan caption generation
- ✅ Context-aware responses dengan file understanding

#### **Comprehensive File Manager System (NEW 2024)**

- ✅ **Malaysian-focused File Manager** - Fully localized dalam Bahasa Malaysia
- ✅ **Advanced Upload System** - Drag & drop dengan multi-format support
- ✅ **Media Processing** - Automatic thumbnail generation, compression
- ✅ **File Security** - Virus scanning, type validation, size limits
- ✅ **Storage Management** - User quotas, usage tracking, cleanup tools
- ✅ **Integration Ready** - Seamless dengan bot, AI, templates, campaigns
- ✅ **URL Generation** - wasapobot.my format URLs untuk all uploaded files
- ✅ **Preview System** - Built-in preview untuk images, videos, documents
- ✅ **Search & Organization** - Advanced search, tagging, folders
- ✅ **Analytics & Insights** - File usage analytics, performance tracking
- ✅ **Backup & Recovery** - Automated backups, restore capabilities
- ✅ **CDN Integration** - Optional CDN support untuk faster delivery

#### **Smart Auto-Reply System dengan Media Support**

- ✅ Keyword-based triggers dengan fuzzy matching
- ✅ Time-based rules (business hours) dengan timezone support
- ✅ Day-specific scheduling dengan holiday calendar
- ✅ Conditional logic system dengan advanced rule engine
- ✅ Multiple response templates dengan randomization
- ✅ **Media response support** - Images, videos, documents dari file manager
- ✅ Sentiment analysis integration untuk intelligent responses
- ✅ Intent detection dengan machine learning
- ✅ A/B testing untuk response optimization

#### **Malaysian Market Optimization**

- ✅ **Bahasa Malaysia interface** dengan cultural context
- ✅ Malaysian business hours dan holiday calendar
- ✅ **ToyyibPay payment integration** dengan MYR support
- ✅ Local phone number formatting (+60 support)
- ✅ Malaysian time zone support (GMT+8)
- ✅ Local business compliance features
- ✅ Malaysian keyword detection untuk human takeover
- ✅ Cultural context dalam AI responses

## 📋 Enhanced Prerequisites

### 1. Server Requirements (Production Grade)

```bash
# Minimum specs for WasapObot SaaS v3.0:
- RAM: 8GB+ (recommended 16GB untuk high-traffic environments)
- CPU: 4 cores+ (recommended 8 cores dengan high frequency)
- Storage: 100GB+ NVMe SSD (untuk file uploads dan media processing)
- Network: 1Gbps+ bandwidth dengan unlimited transfer
- OS: Ubuntu 22.04 LTS / CentOS 9+ / Debian 12+
- Node.js: 20.x LTS (tested dengan 20.10+)
- Chrome/Chromium: Latest stable untuk WhatsApp Web
```

### 2. Advanced Dependencies

```bash
# Core runtime dependencies
- Node.js 20+ dengan npm 10+
- Supabase account dengan database setup
- Redis 7.0+ untuk caching dan sessions (optional)
- Nginx 1.20+ dengan modules (gzip, ssl, realip)
- Chrome/Chromium latest untuk WhatsApp Web.js
- FFmpeg 5.0+ untuk video/audio processing
- ImageMagick 7.0+ untuk image processing
- Sharp library untuk high-performance image optimization
- PM2 5.0+ untuk advanced process management

# Security & monitoring tools
- Fail2ban untuk intrusion prevention
- UFW/iptables untuk firewall management
- ClamAV untuk virus scanning (optional)
- Let's Encrypt untuk SSL certificates
- Logrotate untuk log management
```

### 3. External Services Integration

```bash
# Required third-party services:
- Supabase project (for database and auth)
- OpenAI API account (for GPT models)
- DeepSeek API account (for DeepSeek models)
- Anthropic API account (for Claude models)
- SMTP service (Gmail, SendGrid, atau Mailgun)
- ToyyibPay merchant account (for Malaysian payments)
- Stripe account (for international payments)

# Optional services:
- Redis for enhanced caching and sessions
- AWS S3 (for file backup & CDN)
- Cloudflare (for CDN & DDoS protection)
- Sentry (for error monitoring)
- New Relic/DataDog (for performance monitoring)
```

## 🛠 Step 1: Advanced Server Setup

### Install Core Dependencies

```bash
# Update system dengan latest security patches
sudo apt update && sudo apt upgrade -y
sudo apt autoremove -y

# Install Node.js 20 LTS
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt-get install -y nodejs

# Verify Node.js installation
node --version  # Should show v20.x.x
npm --version   # Should show 10.x.x

# Install Chrome dependencies untuk WhatsApp Web
sudo apt-get install -y gconf-service libasound2-dev libatk1.0-dev \
libatk-bridge2.0-dev libc6-dev libcairo-gobject2 libcups2-dev \
libdbus-1-dev libexpat1-dev libfontconfig1-dev libgcc1 \
libgconf-2-4 libgdk-pixbuf2.0-dev libglib2.0-dev libgtk-3-dev \
libnspr4-dev libpango-1.0-dev libpangocairo-1.0-dev libstdc++6 \
libx11-6 libx11-xcb1 libxcb1 libxcomposite1 libxcursor1 \
libxdamage1 libxext6 libxfixes3 libxi6 libxrandr2 libxrender1 \
libxss1 libxtst6 ca-certificates fonts-liberation \
libappindicator1 libnss3 lsb-release xdg-utils wget

# Install Chrome browser
wget -q -O - https://dl.google.com/linux/linux_signing_key.pub | sudo apt-key add -
sudo sh -c 'echo "deb [arch=amd64] http://dl.google.com/linux/chrome/deb/ stable main" >> /etc/apt/sources.list.d/google-chrome.list'
sudo apt-get update
sudo apt-get install -y google-chrome-stable

# Install media processing tools
sudo apt-get install -y ffmpeg imagemagick

# Install additional utilities
sudo apt-get install -y curl wget git unzip htop nano vim

# Install PM2 untuk process management
sudo npm install -g pm2@latest

# Install security tools
sudo apt-get install -y fail2ban ufw

# Install build tools
sudo apt-get install -y build-essential python3-pip
```

## 🗄 Step 2: Supabase Database Setup

### Create Supabase Project

1. **Sign up untuk Supabase** di https://supabase.com
2. **Create new project** dengan nama "wasapobot-saas"
3. **Select region** - Singapore (ap-southeast-1) untuk Malaysian users
4. **Set database password** - Simpan password ini dengan selamat
5. **Wait for project** untuk fully provisioned (5-10 minit)

### Configure Database

1. **Go to SQL Editor** dalam Supabase dashboard
2. **Run migration script** - Copy dan paste kandungan `supabase_migration.sql`
3. **Execute the script** untuk create all tables dan indexes
4. **Verify tables** dalam Table Editor untuk ensure semua berjaya dibuat

### Setup Row Level Security (RLS)

```sql
-- Enable RLS policies (already included in migration script)
-- Verify RLS is enabled for all tables
SELECT schemaname, tablename, rowsecurity 
FROM pg_tables 
WHERE schemaname = 'public' 
AND rowsecurity = true;

-- Test user creation (optional)
INSERT INTO users (email, name, plan, status) 
VALUES ('test@wasapobot.my', 'Test User', 'free', 'active');
```

### Get API Keys

1. **Go to Settings > API** dalam Supabase dashboard
2. **Copy Project URL** - Ini akan jadi `SUPABASE_URL`
3. **Copy anon public key** - Ini akan jadi `SUPABASE_ANON_KEY`
4. **Copy service_role key** - Ini akan jadi `SUPABASE_SERVICE_ROLE_KEY`
5. **Keep these secure** - Service role key especially powerful

### Optional: Setup Redis untuk Enhanced Performance

```bash
# Install Redis (optional but recommended for production)
sudo apt-get install -y redis-server

# Configure Redis untuk production
sudo tee /etc/redis/redis.conf << EOF
port 6379
bind 127.0.0.1
timeout 0
tcp-keepalive 300
daemonize yes
supervised systemd
pidfile /var/run/redis/redis-server.pid
loglevel notice
logfile /var/log/redis/redis-server.log
databases 16

# Persistence configuration
save 900 1
save 300 10
save 60 10000
stop-writes-on-bgsave-error yes
rdbcompression yes
rdbchecksum yes
dbfilename dump.rdb
dir /var/lib/redis

# Memory management
maxmemory 1gb
maxmemory-policy allkeys-lru

# Security
requirepass wasapobot-redis-password-change-in-production
EOF

# Start Redis
sudo systemctl start redis-server
sudo systemctl enable redis-server
```

## 📁 Step 3: Application Deployment

### Clone & Setup Application

```bash
# Create application directory
sudo mkdir -p /var/www/wasapobot
sudo chown $USER:$USER /var/www/wasapobot
cd /var/www/wasapobot

# Clone repository (replace with your actual repo)
# git clone https://github.com/your-username/wasapobot-saas.git .

# Install dependencies
npm install

# Install production-specific dependencies
npm install --production=false

# Install additional packages untuk file processing
npm install sharp @ffmpeg-installer/ffmpeg fluent-ffmpeg
npm install multer express-fileupload archiver
npm install helmet compression express-rate-limit
npm install @supabase/supabase-js
npm install bcryptjs jsonwebtoken nodemailer
npm install chart.js axios qrcode-terminal
npm install winston morgan
```

### Setup Directory Structure

```bash
# Create comprehensive directory structure
mkdir -p uploads/{users,shared,temp,thumbnails}
mkdir -p sessions/{whatsapp,user-sessions}
mkdir -p logs/{application,access,error,security}
mkdir -p backups/{files,configurations}
mkdir -p temp/{processing,uploads,exports}
mkdir -p cache/{file-cache,thumbnails}

# Set proper permissions
sudo chown -R www-data:www-data uploads sessions temp cache
sudo chmod -R 755 uploads sessions temp cache
sudo chmod -R 750 logs backups

# Create log files
touch logs/application/app.log
touch logs/access/access.log
touch logs/error/error.log
touch logs/security/security.log

# Set log permissions
sudo chown -R syslog:adm logs/
sudo chmod -R 640 logs/
```

### Environment Configuration

```bash
# Create comprehensive production environment file
cat > .env << EOF
# Application Configuration
NODE_ENV=production
PORT=3000
APP_NAME=WasapObot
APP_VERSION=3.0.0
BASE_URL=https://wasapobot.my
FRONTEND_URL=https://wasapobot.my
API_BASE_URL=https://wasapobot.my/api

# Supabase Configuration
SUPABASE_URL=your-supabase-project-url
SUPABASE_ANON_KEY=your-supabase-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-supabase-service-role-key

# For client-side Vite (these will be exposed to the client)
VITE_SUPABASE_URL=your-supabase-project-url
VITE_SUPABASE_ANON_KEY=your-supabase-anon-key

# Authentication & Security
JWT_SECRET=$(openssl rand -base64 64)
JWT_EXPIRES_IN=7d
JWT_REFRESH_EXPIRES_IN=30d
SESSION_SECRET=$(openssl rand -base64 64)
ENCRYPTION_KEY=$(openssl rand -base64 32)
BCRYPT_ROUNDS=12

# AI Configuration (Multiple Providers)
OPENAI_API_KEY=your-openai-api-key-here
OPENAI_ORG_ID=your-openai-org-id
DEEPSEEK_API_KEY=your-deepseek-api-key-here
ANTHROPIC_API_KEY=your-anthropic-api-key-here
AI_DEFAULT_MODEL=gpt-4o-mini
AI_MAX_TOKENS=2000
AI_DEFAULT_TEMPERATURE=0.6
AI_CONTEXT_LENGTH=12
AI_RATE_LIMIT_PER_MINUTE=100

# WhatsApp Configuration
WHATSAPP_SESSION_PATH=/var/www/wasapobot/sessions/whatsapp
WHATSAPP_TIMEOUT=60000
WHATSAPP_MAX_ACCOUNTS_PER_USER=5
WHATSAPP_RETRY_ATTEMPTS=3
WHATSAPP_QR_TIMEOUT=30000

# File Management System
UPLOAD_PATH=/var/www/wasapobot/uploads
MAX_FILE_SIZE=104857600
MAX_FILES_PER_USER=1000
ALLOWED_FILE_TYPES=jpg,jpeg,png,webp,gif,pdf,doc,docx,xls,xlsx,ppt,pptx,mp4,webm,avi,mov,mp3,ogg,wav,txt,json,csv,zip
FILE_URL_BASE=https://wasapobot.my/uploads
THUMBNAIL_SIZES=150x150,300x300,600x600,1200x1200
ENABLE_VIRUS_SCANNING=true
ENABLE_FILE_COMPRESSION=true
ENABLE_THUMBNAIL_GENERATION=true
FILE_RETENTION_DAYS=365

# Email Configuration
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=noreply@wasapobot.my
SMTP_PASS=your-app-specific-password
EMAIL_FROM=WasapObot <noreply@wasapobot.my>
EMAIL_TEMPLATE_PATH=/var/www/wasapobot/templates/email

# Payment Integration
TOYYIBPAY_CATEGORY_CODE=your-toyyibpay-category-code
TOYYIBPAY_USER_SECRET_KEY=your-toyyibpay-secret-key
STRIPE_SECRET_KEY=your-stripe-secret-key
STRIPE_PUBLISHABLE_KEY=your-stripe-publishable-key
STRIPE_WEBHOOK_SECRET=your-stripe-webhook-secret
PAYMENT_CURRENCY=MYR
PAYMENT_SUCCESS_URL=https://wasapobot.my/payment/success
PAYMENT_CANCEL_URL=https://wasapobot.my/payment/cancel

# Optional Redis Configuration (if using Redis)
REDIS_URL=redis://:wasapobot-redis-password-change-in-production@localhost:6379
REDIS_PREFIX=wasapobot:
SUPABASE_CACHE_TTL=3600

# Analytics & Monitoring
ENABLE_ANALYTICS=true
ANALYTICS_RETENTION_DAYS=90
ENABLE_PERFORMANCE_MONITORING=true
ENABLE_ERROR_TRACKING=true
WEBHOOK_SECRET=$(openssl rand -base64 32)
MONITORING_ENDPOINT=https://wasapobot.my/api/monitoring

# Rate Limiting
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=1000
FILE_UPLOAD_RATE_LIMIT=100
WHATSAPP_MESSAGE_RATE_LIMIT=10000
API_RATE_LIMIT=5000

# Security Configuration
CORS_ORIGIN=https://wasapobot.my,https://www.wasapobot.my
TRUST_PROXY=true
ENABLE_HELMET=true
ENABLE_RATE_LIMITING=true
ENABLE_CSRF_PROTECTION=true
SESSION_COOKIE_SECURE=true
SESSION_COOKIE_HTTP_ONLY=true
SESSION_COOKIE_SAME_SITE=strict

# CDN & Storage Configuration
CDN_ENABLED=false
CDN_URL=https://cdn.wasapobot.my
AWS_S3_ENABLED=false
AWS_S3_BUCKET=wasapobot-files
AWS_ACCESS_KEY_ID=your-aws-access-key
AWS_SECRET_ACCESS_KEY=your-aws-secret-key
AWS_REGION=ap-southeast-1
AWS_S3_PUBLIC_READ=false

# Backup Configuration
BACKUP_ENABLED=true
BACKUP_SCHEDULE=0 2 * * *
BACKUP_RETENTION_DAYS=30
BACKUP_S3_BUCKET=wasapobot-backups
BACKUP_ENCRYPTION_KEY=$(openssl rand -base64 32)

# Logging Configuration
LOG_LEVEL=info
LOG_FILE_PATH=/var/www/wasapobot/logs
LOG_MAX_SIZE=10m
LOG_MAX_FILES=5
LOG_ROTATE_INTERVAL=daily

# Feature Flags
ENABLE_FILE_MANAGER=true
ENABLE_AI_FEATURES=true
ENABLE_HUMAN_TAKEOVER=true
ENABLE_MEDIA_PROCESSING=true
ENABLE_BLAST_CAMPAIGNS=true
ENABLE_REAL_TIME_ANALYTICS=true
ENABLE_MULTI_LANGUAGE=true
ENABLE_ADVANCED_SECURITY=true
ENABLE_AUDIT_LOGGING=true

# Performance Configuration
CLUSTER_WORKERS=0
MAX_UPLOAD_CONCURRENT=5
SESSION_MAX_AGE=86400000
KEEP_ALIVE_TIMEOUT=65000
HEADERS_TIMEOUT=66000

# Malaysian Localization
DEFAULT_TIMEZONE=Asia/Kuala_Lumpur
DEFAULT_LANGUAGE=ms
DEFAULT_CURRENCY=MYR
BUSINESS_HOURS_START=09:00
BUSINESS_HOURS_END=18:00
BUSINESS_DAYS=monday,tuesday,wednesday,thursday,friday
PUBLIC_HOLIDAYS_API=https://date.nager.at/api/v3/PublicHolidays/2024/MY
EOF

# Replace placeholder values dengan actual API keys
echo "⚠️  IMPORTANT: Update the following values in .env file:"
echo "  - SUPABASE_URL (from Supabase dashboard)"
echo "  - SUPABASE_ANON_KEY (from Supabase dashboard)"
echo "  - SUPABASE_SERVICE_ROLE_KEY (from Supabase dashboard)"
echo "  - VITE_SUPABASE_URL (same as SUPABASE_URL)"
echo "  - VITE_SUPABASE_ANON_KEY (same as SUPABASE_ANON_KEY)"
echo "  - OPENAI_API_KEY (from OpenAI)"
echo "  - DEEPSEEK_API_KEY (from DeepSeek)"
echo "  - ANTHROPIC_API_KEY (from Anthropic)"
echo "  - SMTP credentials"
echo "  - Payment gateway credentials"

# Secure the environment file
chmod 600 .env
chown $USER:$USER .env
```

## 🌐 Step 4: Advanced Web Server Setup

### Install & Configure Nginx dengan Advanced Features

```bash
# Install Nginx dengan additional modules
sudo apt install nginx nginx-extras -y

# Create advanced Nginx configuration
sudo tee /etc/nginx/sites-available/wasapobot << 'EOF'
# Rate limiting zones
limit_req_zone $binary_remote_addr zone=api:10m rate=10r/s;
limit_req_zone $binary_remote_addr zone=upload:10m rate=2r/s;
limit_req_zone $binary_remote_addr zone=auth:10m rate=5r/m;

# Upstream configuration
upstream wasapobot_backend {
    least_conn;
    server 127.0.0.1:3000 max_fails=3 fail_timeout=30s;
    keepalive 32;
}

# Redirect HTTP to HTTPS
server {
    listen 80;
    server_name wasapobot.my www.wasapobot.my;
    return 301 https://$host$request_uri;
}

# Main HTTPS server block
server {
    listen 443 ssl http2;
    server_name wasapobot.my www.wasapobot.my;

    # SSL Configuration (will be configured by Certbot)
    # ssl_certificate /etc/letsencrypt/live/wasapobot.my/fullchain.pem;
    # ssl_certificate_key /etc/letsencrypt/live/wasapobot.my/privkey.pem;
    
    ssl_session_timeout 1d;
    ssl_session_cache shared:SSL:50m;
    ssl_session_tickets off;

    # Modern SSL configuration
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers ECDHE-ECDSA-AES128-GCM-SHA256:ECDHE-RSA-AES128-GCM-SHA256:ECDHE-ECDSA-AES256-GCM-SHA384:ECDHE-RSA-AES256-GCM-SHA384;
    ssl_prefer_server_ciphers off;

    # HSTS
    add_header Strict-Transport-Security "max-age=63072000" always;

    # Security headers
    add_header X-Frame-Options DENY always;
    add_header X-Content-Type-Options nosniff always;
    add_header X-XSS-Protection "1; mode=block" always;
    add_header Referrer-Policy "strict-origin-when-cross-origin" always;
    add_header Content-Security-Policy "default-src 'self'; script-src 'self' 'unsafe-inline' 'unsafe-eval'; style-src 'self' 'unsafe-inline'; img-src 'self' data: https:; font-src 'self' data:; connect-src 'self' wss: https:;" always;

    # File upload limits
    client_max_body_size 100M;
    client_body_timeout 300s;
    client_header_timeout 300s;

    # Compression
    gzip on;
    gzip_vary on;
    gzip_min_length 1024;
    gzip_proxied any;
    gzip_comp_level 6;
    gzip_types
        text/plain
        text/css
        text/xml
        text/javascript
        application/json
        application/javascript
        application/xml+rss
        application/atom+xml
        image/svg+xml;

    # Main application
    location / {
        proxy_pass http://wasapobot_backend;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;

        # Timeouts
        proxy_connect_timeout 300s;
        proxy_send_timeout 300s;
        proxy_read_timeout 300s;

        # Buffer settings
        proxy_buffer_size 4k;
        proxy_buffers 8 4k;
        proxy_busy_buffers_size 8k;
    }

    # API endpoints dengan rate limiting
    location /api/ {
        limit_req zone=api burst=20 nodelay;
        
        proxy_pass http://wasapobot_backend;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;

        # API specific timeouts
        proxy_connect_timeout 60s;
        proxy_send_timeout 60s;
        proxy_read_timeout 60s;
    }

    # Authentication endpoints dengan stricter rate limiting
    location ~ ^/api/(auth|login|register)/ {
        limit_req zone=auth burst=5 nodelay;
        
        proxy_pass http://wasapobot_backend;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    # File upload endpoints dengan special handling
    location /api/files/upload {
        limit_req zone=upload burst=5 nodelay;
        
        proxy_pass http://wasapobot_backend;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        
        # Large file upload settings
        proxy_request_buffering off;
        proxy_max_temp_file_size 0;
        proxy_connect_timeout 300s;
        proxy_send_timeout 300s;
        proxy_read_timeout 300s;
    }

    # Static file serving dengan advanced caching
    location /uploads/ {
        alias /var/www/wasapobot/uploads/;
        
        # Cache control
        expires 1y;
        add_header Cache-Control "public, immutable";
        add_header X-Content-Type-Options nosniff;

        # Security untuk file serving
        add_header X-Frame-Options DENY;
        add_header X-XSS-Protection "1; mode=block";

        # CORS untuk media files
        add_header Access-Control-Allow-Origin "*";
        add_header Access-Control-Allow-Methods "GET, HEAD, OPTIONS";

        # Prevent access to sensitive files
        location ~* \.(php|pl|py|jsp|sh|cgi)$ {
            deny all;
        }
    }

    # Health check endpoint
    location /health {
        access_log off;
        return 200 "healthy\n";
        add_header Content-Type text/plain;
    }

    # Block malicious requests
    location ~* \.(aspx|php|jsp|cgi)$ {
        deny all;
    }

    # Robots.txt
    location = /robots.txt {
        access_log off;
        log_not_found off;
        add_header Content-Type text/plain;
        return 200 "User-agent: *\nDisallow: /api/\nDisallow: /uploads/users/\nSitemap: https://wasapobot.my/sitemap.xml\n";
    }

    # Error pages
    error_page 404 /404.html;
    error_page 500 502 503 504 /50x.html;
    
    location = /50x.html {
        root /var/www/html;
    }
}
EOF

# Enable site
sudo ln -s /etc/nginx/sites-available/wasapobot /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx
```

### Setup SSL Certificate dengan Auto-renewal

```bash
# Install Certbot
sudo apt install certbot python3-certbot-nginx -y

# Get SSL certificate
sudo certbot --nginx -d wasapobot.my -d www.wasapobot.my --email admin@wasapobot.my --agree-tos --no-eff-email

# Test auto-renewal
sudo certbot renew --dry-run

# Setup auto-renewal cron job
echo "0 12 * * * /usr/bin/certbot renew --quiet" | sudo crontab -
```

## 🚀 Step 5: Production Deployment dengan PM2

### Build Application

```bash
# Build application
npm run build

# Verify build completed successfully
ls -la dist/
```

### PM2 Ecosystem Configuration

```bash
# Create comprehensive PM2 ecosystem file
cat > ecosystem.config.js << 'EOF'
module.exports = {
  apps: [
    {
      name: 'wasapobot-main',
      script: './dist/server/node-build.mjs',
      instances: 'max',
      exec_mode: 'cluster',
      autorestart: true,
      watch: false,
      max_memory_restart: '2G',
      node_args: '--max-old-space-size=2048',
      env: {
        NODE_ENV: 'production',
        PORT: 3000,
        SERVICE_TYPE: 'main'
      },
      error_file: './logs/application/main-err.log',
      out_file: './logs/application/main-out.log',
      log_file: './logs/application/main-combined.log',
      merge_logs: true,
      time: true
    }
  ]
};
EOF

# Start with PM2
pm2 start ecosystem.config.js
pm2 save
pm2 startup

# Configure log rotation
pm2 install pm2-logrotate
pm2 set pm2-logrotate:max_size 100M
pm2 set pm2-logrotate:retain 7
pm2 set pm2-logrotate:compress true
```

## 🔐 Step 6: Security Setup

### Firewall Configuration

```bash
# Configure UFW dengan advanced rules
sudo ufw --force reset
sudo ufw default deny incoming
sudo ufw default allow outgoing

# Allow SSH dengan rate limiting
sudo ufw limit ssh
sudo ufw allow 22/tcp

# Allow HTTP/HTTPS
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp

# Enable firewall
sudo ufw --force enable
sudo ufw status verbose
```

### Fail2ban Configuration

```bash
# Install dan configure Fail2ban
sudo apt install fail2ban -y

# Create custom jail for Nginx
sudo tee /etc/fail2ban/jail.d/nginx.conf << 'EOF'
[nginx-http-auth]
enabled = true
filter = nginx-http-auth
port = http,https
logpath = /var/log/nginx/error.log
maxretry = 3
bantime = 3600
findtime = 600

[nginx-limit-req]
enabled = true
filter = nginx-limit-req
port = http,https
logpath = /var/log/nginx/error.log
maxretry = 10
bantime = 600
findtime = 600
EOF

# Create filter
sudo tee /etc/fail2ban/filter.d/nginx-limit-req.conf << 'EOF'
[Definition]
failregex = limiting requests, excess: .* by zone .*, client: <HOST>
ignoreregex =
EOF

# Start Fail2ban
sudo systemctl enable fail2ban
sudo systemctl start fail2ban
```

## 📊 Step 7: Backup Strategy

### File Backup System

```bash
# Create file backup script
cat > scripts/backup-files.sh << 'EOF'
#!/bin/bash

UPLOAD_DIR="/var/www/wasapobot/uploads"
BACKUP_DIR="/var/www/wasapobot/backups/files"
DATE=$(date +%Y%m%d_%H%M%S)
RETENTION_DAYS=30

# Create backup directory
mkdir -p "$BACKUP_DIR"

# Backup uploaded files
echo "Starting file backup..."
tar -czf "$BACKUP_DIR/uploads_$DATE.tar.gz" -C "/var/www/wasapobot" uploads

# Backup configurations
tar -czf "$BACKUP_DIR/config_$DATE.tar.gz" -C "/var/www/wasapobot" .env ecosystem.config.js

# Cleanup old backups
find "$BACKUP_DIR" -name "*.tar.gz" -mtime +$RETENTION_DAYS -delete

echo "File backup completed: $DATE"
EOF

chmod +x scripts/backup-files.sh
```

### Automated Backup Schedule

```bash
# Setup backup schedule
(crontab -l 2>/dev/null; cat << 'EOF'
# File backups
30 2 * * * /var/www/wasapobot/scripts/backup-files.sh >/dev/null 2>&1

# Log cleanup
0 1 * * 0 find /var/www/wasapobot/logs -name "*.log" -mtime +7 -delete

# Temporary file cleanup
0 3 * * * find /var/www/wasapobot/temp -type f -mtime +1 -delete
EOF
) | crontab -
```

## 📱 Step 8: First Time Setup & Verification

### Initial Application Setup

```bash
# Verify all services are running
pm2 status
systemctl status nginx

# Check application health
curl -f https://wasapobot.my/health
curl -f https://wasapobot.my/api/ping

# Test Supabase connection
echo "Testing Supabase connection..."
curl -X POST https://wasapobot.my/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"testpass123","name":"Test User"}'
```

### Platform Access Points

- **Main Dashboard**: `https://wasapobot.my`
- **Admin Panel**: `https://wasapobot.my/dashboard/account-manager`
- **File Manager**: `https://wasapobot.my/dashboard/file-manager`
- **AI Settings**: `https://wasapobot.my/dashboard/ai-settings`
- **Analytics**: `https://wasapobot.my/dashboard/analytics`
- **Health Check**: `https://wasapobot.my/health`

### Initial Configuration Checklist

- [ ] **Supabase Connection**: Verify database connectivity dan RLS policies
- [ ] **AI Services**: Test OpenAI, DeepSeek, dan Anthropic API connections
- [ ] **WhatsApp Integration**: Test QR code generation dan connection
- [ ] **File Upload**: Test file upload dengan different formats
- [ ] **Email Service**: Verify SMTP configuration
- [ ] **Payment Gateway**: Test ToyyibPay integration
- [ ] **SSL Certificate**: Verify HTTPS dan auto-renewal
- [ ] **Backup System**: Test file backups
- [ ] **Security Scans**: Verify file security scanning
- [ ] **Performance**: Run load tests dengan realistic traffic

## 🔍 Monitoring & Maintenance

### Real-time Monitoring

```bash
# System monitoring commands
pm2 monit                                    # Process monitoring
htop                                         # System resources
df -h                                        # Disk usage
du -sh /var/www/wasapobot/uploads           # File storage usage

# Application logs
tail -f /var/www/wasapobot/logs/application/main-combined.log
tail -f /var/log/nginx/access.log
tail -f /var/log/nginx/error.log

# Security monitoring
sudo fail2ban-client status
sudo fail2ban-client status nginx-limit-req
```

### Supabase Monitoring

1. **Go to Supabase Dashboard** > Settings > Usage
2. **Monitor database usage** - Rows, storage, bandwidth
3. **Check API usage** - Requests, authentication, storage
4. **Set up alerts** untuk usage thresholds
5. **Monitor performance** dalam Database > Logs

### Performance Optimization

```bash
# Application optimization
export NODE_OPTIONS="--max-old-space-size=4096 --optimize-for-size"

# Nginx optimization
sudo nginx -T | grep worker
sudo systemctl reload nginx
```

## 📊 Production Checklist v3.0 (Supabase Edition)

### Infrastructure ✅
- [ ] Server setup complete (8GB+ RAM, NVMe SSD, unlimited bandwidth)
- [ ] Supabase project configured dengan database dan RLS policies
- [ ] Node.js 20+ dengan all production dependencies
- [ ] Chrome/Chromium latest untuk WhatsApp Web integration
- [ ] FFmpeg dan ImageMagick untuk media processing
- [ ] Nginx configured dengan HTTP/2, SSL, dan advanced caching
- [ ] PM2 ecosystem dengan auto-restart
- [ ] Firewall configured (UFW + Fail2ban) dengan custom rules
- [ ] SSL certificates dengan auto-renewal
- [ ] Backup strategy implemented (automated file backups)
- [ ] Log rotation configured dengan retention policies
- [ ] File security scanning enabled
- [ ] CDN integration ready (optional)

### Core Features ✅
- [ ] WhatsApp Web.js integration working dengan multi-account support
- [ ] AI chatbot dengan multiple model support (GPT-4o, DeepSeek, Claude)
- [ ] File Manager fully operational dengan Malaysian interface
- [ ] Real-time analytics working dengan comprehensive insights
- [ ] Payment integration configured (ToyyibPay + Stripe)
- [ ] Multi-language support enabled (BM, EN, ZH)
- [ ] Mobile responsiveness verified pada all devices
- [ ] Security features activated dengan rate limiting
- [ ] Human Takeover system dengan Malaysian keywords
- [ ] Template management dengan media support
- [ ] Auto-reply system dengan conditional logic
- [ ] Blast campaigns dengan scheduling dan analytics

### Supabase Integration ✅
- [ ] Database tables created dengan proper RLS policies
- [ ] User authentication working dengan Supabase Auth
- [ ] File uploads working dengan metadata storage
- [ ] Real-time subscriptions configured (if using)
- [ ] Database indexes optimized untuk performance
- [ ] API keys configured dan secured
- [ ] Row Level Security tested dan working
- [ ] Data backup strategy planned
- [ ] Usage monitoring enabled

### Malaysian Market Features ✅
- [ ] Bahasa Malaysia interface working
- [ ] Malaysian business hours support
- [ ] ToyyibPay payment integration working
- [ ] MYR currency support enabled
- [ ] Malaysian phone number formatting
- [ ] Local timezone support (GMT+8)
- [ ] Malaysian holidays calendar integration
- [ ] Cultural context dalam AI responses

### Testing & Validation ✅
- [ ] Load testing completed dengan realistic traffic
- [ ] Security penetration testing passed
- [ ] File upload stress testing completed
- [ ] Database performance testing passed
- [ ] Backup and restore procedures tested
- [ ] API endpoint testing completed
- [ ] Mobile compatibility testing passed
- [ ] Cross-browser compatibility verified
- [ ] User acceptance testing completed

---

## 🎉 Platform Ready!

**Your WasapObot SaaS Platform v3.0 is now fully deployed dengan Supabase dan ready for production dengan:**

### 🚀 **Core Capabilities:**
- Comprehensive WhatsApp automation dengan AI-powered responses
- Advanced file management dengan Malaysian-focused interface
- Real-time analytics dengan actionable insights
- Multi-model AI integration dengan cost optimization
- Robust security dengan multi-layer protection
- Scalable architecture dengan Supabase backend

### 🇲🇾 **Malaysian Market Ready:**
- Localized dalam Bahasa Malaysia
- ToyyibPay payment integration
- Local business compliance features
- Cultural context dalam AI responses
- Malaysian time zone dan holiday support

### 📈 **Enterprise Grade:**
- High availability dengan load balancing
- Automated backup dan disaster recovery
- Comprehensive monitoring dan alerting
- Security scanning dengan threat detection
- Performance optimization dengan caching
- Scalable Supabase infrastructure untuk growth

### 🗄️ **Modern Database Architecture:**
- PostgreSQL-powered Supabase backend
- Row Level Security untuk data protection
- Real-time subscriptions untuk live updates
- Automatic backups dan point-in-time recovery
- Built-in authentication dan user management
- API auto-generation dari database schema

Your platform is now ready to serve Malaysian businesses dengan world-class WhatsApp automation capabilities powered by modern, scalable Supabase infrastructure! 🎯

## 🔧 Additional Supabase Configuration

### Database Backup Strategy

```bash
# Since Supabase handles automatic backups, create additional manual backups
cat > scripts/supabase-backup.sh << 'EOF'
#!/bin/bash

# Export specific tables untuk additional backup
# Note: Requires supabase CLI installed
# npm install -g supabase

# Example backup commands (adjust as needed)
# supabase db dump -f backup_$(date +%Y%m%d).sql
# aws s3 cp backup_$(date +%Y%m%d).sql s3://your-backup-bucket/

echo "Supabase backup completed via automatic backups"
echo "Manual exports can be added here if needed"
EOF

chmod +x scripts/supabase-backup.sh
```

### Monitoring Supabase Performance

1. **Enable database statistics** dalam Supabase dashboard
2. **Set up webhook notifications** untuk critical events
3. **Monitor API usage** dan set alerts untuk rate limits
4. **Track database size** dan storage usage
5. **Monitor real-time connections** if using subscriptions

Your WasapObot SaaS platform is now fully migrated to Supabase dengan enhanced security, scalability, dan Malaysian market optimization! 🚀

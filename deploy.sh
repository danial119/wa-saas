#!/bin/bash

# WhatsApp SaaS Deployment Script for Ubuntu VPS
# VPS IP: 15.235.211.166

echo "🚀 Starting deployment to VPS..."

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Configuration
VPS_IP="15.235.211.166"
APP_NAME="whatsapp-saas"
APP_PORT="8080"
NODE_VERSION="18"

echo -e "${YELLOW}📋 Deployment Configuration:${NC}"
echo "VPS IP: $VPS_IP"
echo "App Name: $APP_NAME"
echo "Port: $APP_PORT"
echo "Node Version: $NODE_VERSION"
echo

# Function to run commands on VPS
run_on_vps() {
    ssh root@$VPS_IP "$1"
}

# Function to copy files to VPS
copy_to_vps() {
    scp -r $1 root@$VPS_IP:$2
}

echo -e "${YELLOW}🔧 Installing dependencies on VPS...${NC}"

# Install Node.js and npm if not installed
run_on_vps "curl -fsSL https://deb.nodesource.com/setup_${NODE_VERSION}.x | bash -"
run_on_vps "apt-get install -y nodejs"

# Install PM2 for process management
run_on_vps "npm install -g pm2"

# Install nginx for reverse proxy
run_on_vps "apt-get update && apt-get install -y nginx"

echo -e "${GREEN}✅ Dependencies installed${NC}"

echo -e "${YELLOW}📁 Creating application directory...${NC}"

# Create application directory
run_on_vps "mkdir -p /var/www/$APP_NAME"

echo -e "${YELLOW}📤 Uploading application files...${NC}"

# Copy application files (excluding node_modules)
rsync -avz --exclude 'node_modules' --exclude '.git' --exclude 'dist' ./ root@$VPS_IP:/var/www/$APP_NAME/

echo -e "${YELLOW}📦 Installing npm dependencies...${NC}"

# Install dependencies and build
run_on_vps "cd /var/www/$APP_NAME && npm install"
run_on_vps "cd /var/www/$APP_NAME && npm run build"

echo -e "${YELLOW}⚙️ Configuring PM2...${NC}"

# Create PM2 ecosystem file
cat > ecosystem.config.js << EOF
module.exports = {
  apps: [{
    name: '$APP_NAME',
    script: 'dist/server/node-build.mjs',
    cwd: '/var/www/$APP_NAME',
    instances: 1,
    autorestart: true,
    watch: false,
    max_memory_restart: '1G',
    env: {
      NODE_ENV: 'production',
      PORT: '$APP_PORT',
      VPS_IP: '$VPS_IP',
      DEEPSEEK_API_KEY: 'sk-2a455f522aeb4dd385a6777e125e724a'
    }
  }]
};
EOF

# Copy PM2 config to VPS
copy_to_vps "ecosystem.config.js" "/var/www/$APP_NAME/"

echo -e "${YELLOW}🌐 Configuring Nginx...${NC}"

# Create Nginx configuration
cat > nginx.conf << EOF
server {
    listen 80;
    server_name $VPS_IP;

    location / {
        proxy_pass http://localhost:$APP_PORT;
        proxy_http_version 1.1;
        proxy_set_header Upgrade \$http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host \$host;
        proxy_set_header X-Real-IP \$remote_addr;
        proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto \$scheme;
        proxy_cache_bypass \$http_upgrade;
    }
}
EOF

# Copy Nginx config to VPS
copy_to_vps "nginx.conf" "/etc/nginx/sites-available/$APP_NAME"

# Enable the site
run_on_vps "ln -sf /etc/nginx/sites-available/$APP_NAME /etc/nginx/sites-enabled/"
run_on_vps "nginx -t && systemctl reload nginx"

echo -e "${YELLOW}🚀 Starting application...${NC}"

# Start the application with PM2
run_on_vps "cd /var/www/$APP_NAME && pm2 start ecosystem.config.js"
run_on_vps "pm2 save"
run_on_vps "pm2 startup"

echo -e "${YELLOW}🔥 Setting up firewall...${NC}"

# Configure UFW firewall
run_on_vps "ufw allow 22"     # SSH
run_on_vps "ufw allow 80"     # HTTP
run_on_vps "ufw allow 443"    # HTTPS
run_on_vps "ufw --force enable"

echo -e "${GREEN}✅ Deployment completed successfully!${NC}"
echo
echo -e "${YELLOW}📋 Deployment Summary:${NC}"
echo "🌐 Application URL: http://$VPS_IP"
echo "🔧 SSH Access: ssh root@$VPS_IP"
echo "📊 PM2 Status: pm2 status"
echo "📝 PM2 Logs: pm2 logs $APP_NAME"
echo "🔄 Restart App: pm2 restart $APP_NAME"
echo
echo -e "${YELLOW}🔧 Useful Commands:${NC}"
echo "Check app status: ssh root@$VPS_IP 'pm2 status'"
echo "View logs: ssh root@$VPS_IP 'pm2 logs $APP_NAME'"
echo "Restart app: ssh root@$VPS_IP 'pm2 restart $APP_NAME'"
echo "Update app: ./deploy.sh"
echo
echo -e "${GREEN}🎉 Your WhatsApp SaaS is now live at http://$VPS_IP${NC}"

# Clean up temporary files
rm -f ecosystem.config.js nginx.conf

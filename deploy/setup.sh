#!/bin/bash
# Oracle Cloud VM Setup Script for Bedtime Story AI
# Run this after SSH into your VM: bash setup.sh

set -e

echo "🚀 Setting up Bedtime Story AI Server..."

# Update system
echo "📦 Updating system packages..."
sudo apt update && sudo apt upgrade -y

# Install Node.js 20 LTS
echo "📦 Installing Node.js 20..."
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt install -y nodejs

# Install Git
sudo apt install -y git

# Install PM2 for process management
echo "📦 Installing PM2..."
sudo npm install -g pm2

# Create app directory
echo "📁 Creating app directory..."
sudo mkdir -p /var/www/bedtime-story-ai
sudo chown $USER:$USER /var/www/bedtime-story-ai

# Clone or copy your app (replace with your repo URL)
echo "📥 Clone your repository or copy files to /var/www/bedtime-story-ai"

# Open firewall port
echo "🔥 Opening firewall port 3000..."
sudo iptables -I INPUT 6 -m state --state NEW -p tcp --dport 3000 -j ACCEPT
sudo netfilter-persistent save

echo ""
echo "✅ Base setup complete!"
echo ""
echo "Next steps:"
echo "1. cd /var/www/bedtime-story-ai"
echo "2. Copy your project files here"
echo "3. Create .env file with your secrets"
echo "4. npm install"
echo "5. pm2 start server.js --name bedtime-story"
echo "6. pm2 save && pm2 startup"
echo ""

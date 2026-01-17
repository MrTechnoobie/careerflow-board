#!/bin/bash

# Script to set production environment variables for Firebase Functions

set -e

echo "🔧 Setting Production Environment Variables for Firebase Functions"
echo ""

# Colors
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m'

# Check if Firebase CLI is installed
if ! command -v firebase &> /dev/null; then
    echo -e "${RED}✗ Firebase CLI not found. Install with: npm install -g firebase-tools${NC}"
    exit 1
fi

# Check if logged in
if ! firebase projects:list &> /dev/null; then
    echo -e "${YELLOW}⚠ Not logged in to Firebase. Logging in...${NC}"
    firebase login
fi

# Get current project
CURRENT_PROJECT=$(firebase use 2>&1 | grep -oP '(?<=Using )\S+' || echo "")
if [ -z "$CURRENT_PROJECT" ]; then
    echo -e "${YELLOW}⚠ No project selected. Please select a project:${NC}"
    firebase projects:list
    read -p "Enter project ID: " PROJECT_ID
    firebase use "$PROJECT_ID"
else
    echo -e "${GREEN}✓ Using project: $CURRENT_PROJECT${NC}"
fi

echo ""
echo "Enter your production frontend URL(s):"
echo "Example: https://your-domain.com,https://www.your-domain.com"
read -p "ALLOWED_ORIGINS: " ALLOWED_ORIGINS

if [ -z "$ALLOWED_ORIGINS" ]; then
    echo -e "${RED}✗ ALLOWED_ORIGINS is required${NC}"
    exit 1
fi

echo ""
read -p "MAX_INSTANCES (default: 10): " MAX_INSTANCES
MAX_INSTANCES=${MAX_INSTANCES:-10}

echo ""
echo "Setting environment variables..."
echo ""

cd backend

# Set environment variables using Firebase Functions config
firebase functions:config:set \
    app.allowed_origins="$ALLOWED_ORIGINS" \
    app.node_env="production" \
    app.max_instances="$MAX_INSTANCES"

echo ""
echo -e "${GREEN}✓ Environment variables set successfully!${NC}"
echo ""
echo "Current configuration:"
firebase functions:config:get
echo ""
echo "Next steps:"
echo "1. Rebuild: cd functions && npm run build"
echo "2. Deploy: cd .. && firebase deploy --only functions"
echo ""

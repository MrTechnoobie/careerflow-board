#!/bin/bash

# Production Build Script
# This script automates the production build process

set -e  # Exit on error

echo "🚀 Starting Production Build Process..."
echo ""

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Function to print colored output
print_step() {
    echo -e "${GREEN}▶ $1${NC}"
}

print_warning() {
    echo -e "${YELLOW}⚠ $1${NC}"
}

print_error() {
    echo -e "${RED}✗ $1${NC}"
}

# Step 1: Check prerequisites
print_step "Checking prerequisites..."

if ! command -v node &> /dev/null; then
    print_error "Node.js is not installed"
    exit 1
fi

if ! command -v firebase &> /dev/null; then
    print_warning "Firebase CLI not found. Install with: npm install -g firebase-tools"
fi

NODE_VERSION=$(node -v | cut -d'v' -f2 | cut -d'.' -f1)
if [ "$NODE_VERSION" -lt 24 ]; then
    print_error "Node.js 24.x is required. Current version: $(node -v)"
    exit 1
fi

echo "✓ Prerequisites check passed"
echo ""

# Step 2: Run tests
print_step "Running tests..."
if npm run test:coverage; then
    echo "✓ All tests passed"
else
    print_error "Tests failed. Fix issues before building for production."
    exit 1
fi
echo ""

# Step 3: Clean previous builds
print_step "Cleaning previous builds..."
npm run clean
echo "✓ Clean completed"
echo ""

# Step 4: Install dependencies
print_step "Installing dependencies..."

cd frontend
if [ ! -d "node_modules" ]; then
    npm install
fi
cd ..

cd backend/functions
if [ ! -d "node_modules" ]; then
    npm install
fi
cd ../..
echo "✓ Dependencies installed"
echo ""

# Step 5: Check environment files
print_step "Checking environment configuration..."

if [ ! -f "backend/functions/.env.production" ]; then
    print_warning "backend/functions/.env.production not found"
    print_warning "Create it with production environment variables"
fi

if [ ! -f "frontend/.env.production" ]; then
    print_warning "frontend/.env.production not found"
    print_warning "Create it with production environment variables"
fi
echo ""

# Step 6: Build backend
print_step "Building backend..."
cd backend/functions
npm run build
if [ -d "lib" ] && [ "$(ls -A lib)" ]; then
    echo "✓ Backend build successful"
else
    print_error "Backend build failed"
    exit 1
fi
cd ../..
echo ""

# Step 7: Build frontend
print_step "Building frontend..."
cd frontend
npm run build:prod
if [ -d "dist" ] && [ "$(ls -A dist)" ]; then
    echo "✓ Frontend build successful"
    
    # Show build size
    echo ""
    echo "Build sizes:"
    du -sh dist/
    du -sh dist/assets/* 2>/dev/null || true
else
    print_error "Frontend build failed"
    exit 1
fi
cd ..
echo ""

# Step 8: Verify builds
print_step "Verifying builds..."

# Check backend
if [ -f "backend/functions/lib/index.js" ]; then
    echo "✓ Backend entry point found"
else
    print_error "Backend entry point missing"
    exit 1
fi

# Check frontend
if [ -f "frontend/dist/index.html" ]; then
    echo "✓ Frontend entry point found"
else
    print_error "Frontend entry point missing"
    exit 1
fi
echo ""

# Step 9: Summary
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo -e "${GREEN}✓ Production build completed successfully!${NC}"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""
echo "Next steps:"
echo "1. Review the build outputs:"
echo "   - Backend: backend/functions/lib/"
echo "   - Frontend: frontend/dist/"
echo ""
echo "2. Test locally:"
echo "   cd frontend && npm run preview"
echo ""
echo "3. Deploy:"
echo "   cd backend && firebase deploy --only functions,firestore"
echo "   cd frontend && firebase deploy --only hosting"
echo ""

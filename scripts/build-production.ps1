# Production Build Script for Windows PowerShell
# This script automates the production build process

$ErrorActionPreference = "Stop"

Write-Host "🚀 Starting Production Build Process..." -ForegroundColor Cyan
Write-Host ""

# Step 1: Check prerequisites
Write-Host "▶ Checking prerequisites..." -ForegroundColor Green

try {
    $nodeVersion = node -v
    Write-Host "✓ Node.js version: $nodeVersion" -ForegroundColor Green
    
    $nodeMajor = (node -v).Substring(1).Split('.')[0]
    if ([int]$nodeMajor -lt 24) {
        Write-Host "✗ Node.js 24.x is required. Current version: $nodeVersion" -ForegroundColor Red
        exit 1
    }
} catch {
    Write-Host "✗ Node.js is not installed" -ForegroundColor Red
    exit 1
}

try {
    firebase --version | Out-Null
    Write-Host "✓ Firebase CLI found" -ForegroundColor Green
} catch {
    Write-Host "⚠ Firebase CLI not found. Install with: npm install -g firebase-tools" -ForegroundColor Yellow
}

Write-Host ""

# Step 2: Run tests
Write-Host "▶ Running tests..." -ForegroundColor Green
try {
    npm run test:coverage
    Write-Host "✓ All tests passed" -ForegroundColor Green
} catch {
    Write-Host "✗ Tests failed. Fix issues before building for production." -ForegroundColor Red
    exit 1
}
Write-Host ""

# Step 3: Clean previous builds
Write-Host "▶ Cleaning previous builds..." -ForegroundColor Green
npm run clean
Write-Host "✓ Clean completed" -ForegroundColor Green
Write-Host ""

# Step 4: Install dependencies
Write-Host "▶ Installing dependencies..." -ForegroundColor Green

if (-not (Test-Path "frontend\node_modules")) {
    Set-Location frontend
    npm install
    Set-Location ..
}

if (-not (Test-Path "backend\functions\node_modules")) {
    Set-Location backend\functions
    npm install
    Set-Location ..\..
}
Write-Host "✓ Dependencies installed" -ForegroundColor Green
Write-Host ""

# Step 5: Check environment files
Write-Host "▶ Checking environment configuration..." -ForegroundColor Green

if (-not (Test-Path "backend\functions\.env.production")) {
    Write-Host "⚠ backend/functions/.env.production not found" -ForegroundColor Yellow
    Write-Host "⚠ Create it with production environment variables" -ForegroundColor Yellow
}

if (-not (Test-Path "frontend\.env.production")) {
    Write-Host "⚠ frontend/.env.production not found" -ForegroundColor Yellow
    Write-Host "⚠ Create it with production environment variables" -ForegroundColor Yellow
}
Write-Host ""

# Step 6: Build backend
Write-Host "▶ Building backend..." -ForegroundColor Green
Set-Location backend\functions
try {
    npm run build
    if (Test-Path "lib" -and (Get-ChildItem "lib" | Measure-Object).Count -gt 0) {
        Write-Host "✓ Backend build successful" -ForegroundColor Green
    } else {
        Write-Host "✗ Backend build failed" -ForegroundColor Red
        exit 1
    }
} catch {
    Write-Host "✗ Backend build failed" -ForegroundColor Red
    exit 1
}
Set-Location ..\..
Write-Host ""

# Step 7: Build frontend
Write-Host "▶ Building frontend..." -ForegroundColor Green
Set-Location frontend
try {
    npm run build:prod
    if (Test-Path "dist" -and (Get-ChildItem "dist" | Measure-Object).Count -gt 0) {
        Write-Host "✓ Frontend build successful" -ForegroundColor Green
        
        # Show build size
        Write-Host ""
        Write-Host "Build sizes:" -ForegroundColor Cyan
        $distSize = (Get-ChildItem -Path "dist" -Recurse | Measure-Object -Property Length -Sum).Sum / 1MB
        Write-Host "  Total: $([math]::Round($distSize, 2)) MB" -ForegroundColor Cyan
    } else {
        Write-Host "✗ Frontend build failed" -ForegroundColor Red
        exit 1
    }
} catch {
    Write-Host "✗ Frontend build failed" -ForegroundColor Red
    exit 1
}
Set-Location ..
Write-Host ""

# Step 8: Verify builds
Write-Host "▶ Verifying builds..." -ForegroundColor Green

if (Test-Path "backend\functions\lib\index.js") {
    Write-Host "✓ Backend entry point found" -ForegroundColor Green
} else {
    Write-Host "✗ Backend entry point missing" -ForegroundColor Red
    exit 1
}

if (Test-Path "frontend\dist\index.html") {
    Write-Host "✓ Frontend entry point found" -ForegroundColor Green
} else {
    Write-Host "✗ Frontend entry point missing" -ForegroundColor Red
    exit 1
}
Write-Host ""

# Step 9: Summary
Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Cyan
Write-Host "✓ Production build completed successfully!" -ForegroundColor Green
Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Cyan
Write-Host ""
Write-Host "Next steps:" -ForegroundColor Yellow
Write-Host "1. Review the build outputs:"
Write-Host "   - Backend: backend/functions/lib/"
Write-Host "   - Frontend: frontend/dist/"
Write-Host ""
Write-Host "2. Test locally:"
Write-Host "   cd frontend && npm run preview"
Write-Host ""
Write-Host "3. Deploy:"
Write-Host "   cd backend && firebase deploy --only functions,firestore"
Write-Host "   cd frontend && firebase deploy --only hosting"
Write-Host ""

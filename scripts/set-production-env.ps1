# PowerShell script to set production environment variables for Firebase Functions

$ErrorActionPreference = "Stop"

Write-Host "🔧 Setting Production Environment Variables for Firebase Functions" -ForegroundColor Cyan
Write-Host ""

# Check if Firebase CLI is installed
try {
    firebase --version | Out-Null
} catch {
    Write-Host "✗ Firebase CLI not found. Install with: npm install -g firebase-tools" -ForegroundColor Red
    exit 1
}

# Check if logged in
try {
    firebase projects:list | Out-Null
} catch {
    Write-Host "⚠ Not logged in to Firebase. Logging in..." -ForegroundColor Yellow
    firebase login
}

# Get current project
$currentProject = firebase use 2>&1 | Select-String -Pattern "Using (.+)" | ForEach-Object { $_.Matches.Groups[1].Value }
if (-not $currentProject) {
    Write-Host "⚠ No project selected. Please select a project:" -ForegroundColor Yellow
    firebase projects:list
    $projectId = Read-Host "Enter project ID"
    firebase use $projectId
} else {
    Write-Host "✓ Using project: $currentProject" -ForegroundColor Green
}

Write-Host ""
Write-Host "Enter your production frontend URL(s):"
Write-Host "Example: https://your-domain.com,https://www.your-domain.com"
$allowedOrigins = Read-Host "ALLOWED_ORIGINS"

if ([string]::IsNullOrWhiteSpace($allowedOrigins)) {
    Write-Host "✗ ALLOWED_ORIGINS is required" -ForegroundColor Red
    exit 1
}

Write-Host ""
$maxInstances = Read-Host "MAX_INSTANCES (default: 10)"
if ([string]::IsNullOrWhiteSpace($maxInstances)) {
    $maxInstances = "10"
}

Write-Host ""
Write-Host "Setting environment variables..." -ForegroundColor Cyan
Write-Host ""

Set-Location backend

# Set environment variables using Firebase Functions config
firebase functions:config:set `
    app.allowed_origins="$allowedOrigins" `
    app.node_env="production" `
    app.max_instances="$maxInstances"

Write-Host ""
Write-Host "✓ Environment variables set successfully!" -ForegroundColor Green
Write-Host ""
Write-Host "Current configuration:"
firebase functions:config:get
Write-Host ""
Write-Host "Next steps:"
Write-Host "1. Rebuild: cd functions && npm run build"
Write-Host "2. Deploy: cd .. && firebase deploy --only functions"
Write-Host ""

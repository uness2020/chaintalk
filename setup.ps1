# ChainTalk B2B - Windows Setup Script
# Run: powershell -ExecutionPolicy Bypass -File setup.ps1

$ErrorActionPreference = "Stop"

Write-Host ""
Write-Host "  ChainTalk B2B - Setup Script" -ForegroundColor Cyan
Write-Host "  ============================================" -ForegroundColor DarkGray
Write-Host ""

# Check Node.js
try {
    $nodeVersion = (node -v).Replace("v","").Split(".")[0]
    if ([int]$nodeVersion -lt 18) {
        Write-Host "X  Node.js v18+ required. Install from https://nodejs.org" -ForegroundColor Red
        exit 1
    }
    Write-Host "OK  Node.js $(node -v)" -ForegroundColor Green
} catch {
    Write-Host "X  Node.js not found. Install from https://nodejs.org" -ForegroundColor Red
    exit 1
}

# Check npm
try {
    $npmVer = npm -v
    Write-Host "OK  npm $npmVer" -ForegroundColor Green
} catch {
    Write-Host "X  npm not found" -ForegroundColor Red; exit 1
}

# Check Docker
$dockerAvailable = $false
try {
    docker -v | Out-Null
    Write-Host "OK  Docker available" -ForegroundColor Green
    $dockerAvailable = $true
} catch {
    Write-Host "!   Docker not found - you'll need PostgreSQL running manually" -ForegroundColor Yellow
}

Write-Host ""
Write-Host "  Installing dependencies..." -ForegroundColor DarkGray
Write-Host "  -----------------------------------------" -ForegroundColor DarkGray

npm install --silent
Set-Location frontend; npm install --silent; Set-Location ..
Set-Location backend;  npm install --silent; Set-Location ..
Set-Location contracts; npm install --silent; Set-Location ..

Write-Host "OK  All dependencies installed" -ForegroundColor Green
Write-Host ""

# Environment setup
Write-Host "  Setting up environment..." -ForegroundColor DarkGray
Write-Host "  -----------------------------------------" -ForegroundColor DarkGray

if (-not (Test-Path "backend\.env")) {
    Copy-Item "backend\.env.example" "backend\.env"
    Write-Host "OK  Created backend\.env" -ForegroundColor Green
    Write-Host "!   Edit backend\.env with your database URL and secrets" -ForegroundColor Yellow
} else {
    Write-Host "OK  backend\.env already exists" -ForegroundColor Green
}

if (-not (Test-Path "frontend\.env")) {
    Copy-Item "frontend\.env.example" "frontend\.env"
    Write-Host "OK  Created frontend\.env" -ForegroundColor Green
} else {
    Write-Host "OK  frontend\.env already exists" -ForegroundColor Green
}

Write-Host ""

if ($dockerAvailable) {
    Write-Host "  Starting PostgreSQL with Docker..." -ForegroundColor DarkGray
    docker-compose up -d
    Write-Host "OK  PostgreSQL running on localhost:5432" -ForegroundColor Green
    Start-Sleep -Seconds 2

    Write-Host ""
    Write-Host "  Running database migrations and seed..." -ForegroundColor DarkGray
    Set-Location backend
    npm run db:migrate
    npm run db:seed
    Set-Location ..
    Write-Host "OK  Database ready" -ForegroundColor Green
}

Write-Host ""
Write-Host "  ============================================" -ForegroundColor DarkGray
Write-Host "  Setup complete!" -ForegroundColor Green
Write-Host "  ============================================" -ForegroundColor DarkGray
Write-Host ""
Write-Host "  Start the app:  npm run dev" -ForegroundColor Yellow
Write-Host ""
Write-Host "  Frontend  ->  http://localhost:5173" -ForegroundColor Cyan
Write-Host "  Backend   ->  http://localhost:3001" -ForegroundColor Cyan
Write-Host ""
Write-Host "  Demo login:" -ForegroundColor DarkGray
Write-Host "  Email     ->  alex@alexcorp.io" -ForegroundColor White
Write-Host "  Password  ->  password123" -ForegroundColor White
Write-Host ""

# Mohamed SaaS Boilerplate — full local setup (Windows PowerShell)
$ErrorActionPreference = "Stop"
$Root = Split-Path -Parent $PSScriptRoot
Set-Location $Root

Write-Host "==> Installing dependencies..." -ForegroundColor Cyan
npm install

if (-not (Test-Path ".env")) {
  Write-Host "==> Creating .env from .env.example..." -ForegroundColor Cyan
  Copy-Item ".env.example" ".env"
  $secret = [Convert]::ToBase64String((1..32 | ForEach-Object { Get-Random -Maximum 256 }) -as [byte[]])
  (Get-Content ".env") -replace 'BETTER_AUTH_SECRET=""', "BETTER_AUTH_SECRET=`"$secret`"" | Set-Content ".env"
  Write-Host "    Edit DATABASE_URL in .env before continuing." -ForegroundColor Yellow
}

if ($env:DATABASE_URL) {
  Write-Host "==> Using DATABASE_URL from environment." -ForegroundColor Cyan
} elseif ((Get-Content ".env" -Raw) -match 'USER:PASSWORD') {
  Write-Host "ERROR: Set DATABASE_URL in .env (Neon or local PostgreSQL)." -ForegroundColor Red
  Write-Host "  Neon: https://console.neon.tech" -ForegroundColor Yellow
  exit 1
}

Write-Host "==> Generating Prisma client..." -ForegroundColor Cyan
npm run db:generate

Write-Host "==> Applying database schema..." -ForegroundColor Cyan
npx prisma db push

Write-Host "==> Seeding database..." -ForegroundColor Cyan
npm run db:seed

Write-Host "==> Typecheck + build..." -ForegroundColor Cyan
npm run typecheck
npm run build

Write-Host "==> Installing Playwright browsers..." -ForegroundColor Cyan
npx playwright install chromium

Write-Host "==> Running e2e smoke tests..." -ForegroundColor Cyan
npm run test:e2e

Write-Host ""
Write-Host "Setup complete." -ForegroundColor Green
Write-Host "  npm run dev" -ForegroundColor White
Write-Host "  Login: admin@example.com / ChangeThisPassword123" -ForegroundColor White

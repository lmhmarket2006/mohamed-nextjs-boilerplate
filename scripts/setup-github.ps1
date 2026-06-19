# Create GitHub repo and push (requires: gh auth login)
$ErrorActionPreference = "Stop"
$Root = Split-Path -Parent $PSScriptRoot
Set-Location $Root

$RepoName = "mohamed-nextjs-boilerplate"
$Owner = "lmhmarket2006"

if (-not (Get-Command gh -ErrorAction SilentlyContinue)) {
  Write-Host "Install GitHub CLI: winget install GitHub.cli" -ForegroundColor Red
  exit 1
}

gh auth status 2>$null
if ($LASTEXITCODE -ne 0) {
  Write-Host "Run first: gh auth login" -ForegroundColor Yellow
  exit 1
}

Write-Host "==> Creating public template repository..." -ForegroundColor Cyan
gh repo create "$Owner/$RepoName" --public --description "Arabic RTL Next.js SaaS boilerplate: auth, RBAC, orgs, Stripe, Resend" --source . --remote origin --push 2>$null
if ($LASTEXITCODE -ne 0) {
  Write-Host "Repo may exist — pushing to origin..." -ForegroundColor Yellow
  git remote remove origin 2>$null
  git remote add origin "https://github.com/$Owner/$RepoName.git"
  git push -u origin main
}

if (-not (git tag -l "v1.0.0")) {
  git tag -a v1.0.0 -m "First stable SaaS boilerplate release"
}
git push origin v1.0.0 2>$null

Write-Host "==> Enable Template repository manually:" -ForegroundColor Cyan
Write-Host "  https://github.com/$Owner/$RepoName/settings" -ForegroundColor White
Write-Host "  General -> Template repository -> check" -ForegroundColor White

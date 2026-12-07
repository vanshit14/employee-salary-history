
$ErrorActionPreference = "Stop"

Write-Host "================================"
Write-Host " Employee Portal Setup"
Write-Host "================================"

# Check Node.js
if (-not (Get-Command node -ErrorAction SilentlyContinue)) {
    Write-Host "Node.js is not installed."
    Write-Host "Install Node.js 20.19+ or 22.12+ and retry."
    exit 1
}

# Check npm
if (-not (Get-Command npm -ErrorAction SilentlyContinue)) {
    Write-Host "npm is not installed."
    exit 1
}

Write-Host "Node version:"
node -v

Write-Host "npm version:"
npm -v

Write-Host ""
Write-Host "Installing dependencies..."

npm install

Write-Host ""
Write-Host "Setup completed successfully!"
Write-Host "Run: npm run dev"

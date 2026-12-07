
#!/usr/bin/env bash

set -e

echo "================================"
echo " Employee Portal Setup"
echo "================================"

# Check Node.js
if ! command -v node >/dev/null 2>&1; then
    echo "Node.js is not installed."
    echo "Install Node.js 20.19+ or 22.12+ and retry."
    exit 1
fi

# Check npm
if ! command -v npm >/dev/null 2>&1; then
    echo "npm is not installed."
    exit 1
fi

echo "Node version: $(node -v)"
echo "npm version: $(npm -v)"

# Install dependencies
echo ""
echo "Installing dependencies..."

npm install

echo ""
echo "Setup completed successfully!"
echo ""
echo "Run the following command to start:"
echo "npm run dev"

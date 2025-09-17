#!/bin/bash

# MIRA Development Server Startup Script

echo "🚀 Starting MIRA Slide Show Viewer Development Server"
echo "======================================================="

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js first."
    exit 1
fi

# Check if npm is installed
if ! command -v npm &> /dev/null; then
    echo "❌ npm is not installed. Please install npm first."
    exit 1
fi

# Navigate to project root
cd "$(dirname "$0")/.."

# Install dependencies if node_modules doesn't exist
if [ ! -d "node_modules" ]; then
    echo "📦 Installing dependencies..."
    npm install
fi

# Build the application
echo "🔨 Building application..."
npm run build:dev

# Check if build was successful
if [ $? -eq 0 ]; then
    echo "✅ Build successful!"
    echo ""
    echo "🌐 Starting development server..."
    echo "   Server will be available at: http://localhost:8080"
    echo "   Press Ctrl+C to stop the server"
    echo ""

    # Start the development server
    npm run serve
else
    echo "❌ Build failed. Please check the error messages above."
    exit 1
fi
#!/bin/bash

# MIRA Quick Review System - Installation Script
# Version: 2.0.0
# Date: September 2025

set -e  # Exit on error

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Banner
echo -e "${BLUE}"
echo "╔═══════════════════════════════════════════════════════════╗"
echo "║         MIRA Quick Review System Installation              ║"
echo "║                    Version 2.0.0                           ║"
echo "╚═══════════════════════════════════════════════════════════╝"
echo -e "${NC}"

# Function to print colored messages
print_status() {
    echo -e "${BLUE}[*]${NC} $1"
}

print_success() {
    echo -e "${GREEN}[✓]${NC} $1"
}

print_error() {
    echo -e "${RED}[✗]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[!]${NC} $1"
}

# Check Node.js version
print_status "Checking Node.js version..."
if ! command -v node &> /dev/null; then
    print_error "Node.js is not installed!"
    echo "Please install Node.js 16.x or higher from https://nodejs.org/"
    exit 1
fi

NODE_VERSION=$(node -v | cut -d'v' -f2 | cut -d'.' -f1)
if [ "$NODE_VERSION" -lt 16 ]; then
    print_error "Node.js version 16 or higher is required (found: $(node -v))"
    exit 1
fi
print_success "Node.js $(node -v) detected"

# Check npm version
print_status "Checking npm version..."
if ! command -v npm &> /dev/null; then
    print_error "npm is not installed!"
    exit 1
fi

NPM_VERSION=$(npm -v | cut -d'.' -f1)
if [ "$NPM_VERSION" -lt 8 ]; then
    print_warning "npm version 8 or higher is recommended (found: $(npm -v))"
fi
print_success "npm $(npm -v) detected"

# Check if package.json exists
print_status "Verifying project structure..."
if [ ! -f "package.json" ]; then
    print_error "package.json not found!"
    echo "Please run this script from the MIRA project root directory"
    exit 1
fi
print_success "Project structure verified"

# Check for required video files
print_status "Checking video files..."
VIDEO_DIR="videos/slideshow"
REQUIRED_VIDEOS=(
    "Denton-Margaret_OLR_automation.mp4"
    "Long-Henry_OLR_automation.mp4"
    "Pearlman-Samuel_OLR_automation.mp4"
    "Peltz-Reginald_OLR_automation.mp4"
    "create_FR_task.mp4"
)

MISSING_VIDEOS=()
for video in "${REQUIRED_VIDEOS[@]}"; do
    if [ ! -f "$VIDEO_DIR/$video" ]; then
        MISSING_VIDEOS+=("$video")
    fi
done

if [ ${#MISSING_VIDEOS[@]} -gt 0 ]; then
    print_warning "Missing video files in $VIDEO_DIR:"
    for video in "${MISSING_VIDEOS[@]}"; do
        echo "  - $video"
    done
    echo ""
    echo "The application will run but some features may not work properly."
    echo "Please add the missing video files to continue."
    echo ""
    read -p "Continue anyway? (y/N) " -n 1 -r
    echo
    if [[ ! $REPLY =~ ^[Yy]$ ]]; then
        exit 1
    fi
else
    print_success "All video files present"
fi

# Check for avatar images
print_status "Checking avatar images..."
AVATAR_DIR="development/frontend/examples"
REQUIRED_AVATARS=(
    "DENTON_headshot.png"
    "LONG_headshot.jpg"
    "PEARLMAN_headshot.png"
    "PELTZ_headshot.png"
)

MISSING_AVATARS=()
for avatar in "${REQUIRED_AVATARS[@]}"; do
    if [ ! -f "$AVATAR_DIR/$avatar" ]; then
        MISSING_AVATARS+=("$avatar")
    fi
done

if [ ${#MISSING_AVATARS[@]} -gt 0 ]; then
    print_warning "Missing avatar images in $AVATAR_DIR:"
    for avatar in "${MISSING_AVATARS[@]}"; do
        echo "  - $avatar"
    done
    echo "Default avatars will be used for missing images."
else
    print_success "All avatar images present"
fi

# Clean previous installation
print_status "Cleaning previous installation..."
if [ -d "node_modules" ]; then
    print_warning "Removing existing node_modules..."
    rm -rf node_modules
fi
if [ -f "package-lock.json" ]; then
    rm -f package-lock.json
fi
print_success "Clean up complete"

# Install dependencies
print_status "Installing dependencies..."
npm install
if [ $? -eq 0 ]; then
    print_success "Dependencies installed successfully"
else
    print_error "Failed to install dependencies"
    exit 1
fi

# Create necessary directories
print_status "Creating necessary directories..."
mkdir -p dist
mkdir -p test
mkdir -p data/cache
print_success "Directories created"

# Build production version
print_status "Building production version..."
npm run build
if [ $? -eq 0 ]; then
    print_success "Production build complete"
else
    print_error "Build failed"
    exit 1
fi

# Installation complete
echo ""
echo -e "${GREEN}════════════════════════════════════════════════════════════${NC}"
echo -e "${GREEN}       Installation completed successfully!${NC}"
echo -e "${GREEN}════════════════════════════════════════════════════════════${NC}"
echo ""
echo "To start the application:"
echo ""
echo "  Development mode:"
echo -e "    ${BLUE}npm run dev${NC}"
echo "    Then open http://localhost:8080"
echo ""
echo "  Production build:"
echo -e "    ${BLUE}npm run build${NC}"
echo "    Deploy the 'dist' folder to your web server"
echo ""
echo "Default demo password: gbs2022"
echo ""
echo "For more information, see README.md"
echo ""

# Optional: Start dev server
read -p "Would you like to start the development server now? (y/N) " -n 1 -r
echo
if [[ $REPLY =~ ^[Yy]$ ]]; then
    echo ""
    print_status "Starting development server..."
    echo "Opening http://localhost:8080 in your browser..."
    echo ""
    npm run dev
fi
# MIRA Quick Review System

## 📋 Overview

MIRA (Medical Image Review Application) is a web-based slideshow viewer designed for radiation oncologists to efficiently review and triage IGRT (Image-Guided Radiation Therapy) treatment cases. The system streamlines the review process by presenting patient treatment videos in an interactive slideshow format with keyboard controls for rapid classification.

![MIRA Logo](development/frontend/examples/logo.svg)

## ✨ Key Features

- **Interactive Slideshow Review**: Full-screen video playback with adjustable speed controls
- **Two-Phase Workflow**: Image Review Triage → Task Setting Agent
- **Keyboard-Driven Interface**: Rapid classification with arrow keys
- **Batch Approval**: Approve multiple "Acceptable" cases with single signature
- **Patient Avatar Support**: Visual patient identification with headshot photos
- **Annotation System**: Add timestamped notes during review
- **Medlever Theme**: Professional purple and white color scheme

## 🚀 Quick Start

### Prerequisites

- Node.js 16.x or higher
- npm 8.x or higher
- Modern web browser (Chrome, Firefox, Safari, or Edge)
- 8GB RAM minimum
- 1GB free disk space

### Installation

1. **Clone the repository**
```bash
git clone https://github.com/your-org/MIRA.git
cd MIRA
```

2. **Install dependencies**
```bash
npm install
```

3. **Start the development server**
```bash
npm run dev
```

4. **Open your browser**
Navigate to http://localhost:8080

The application will automatically redirect to the slideshow page and display the play button to begin.

## 📁 Project Structure

```
MIRA/
├── development/          # Development code
│   ├── frontend/
│   │   ├── simple-app.js        # Main application entry
│   │   ├── index.html           # HTML template
│   │   ├── styles/              # SCSS stylesheets
│   │   │   ├── app.scss
│   │   │   ├── slideshow-viewer.scss
│   │   │   └── medlever-theme.scss
│   │   └── examples/            # Patient avatar images
│   │       ├── DENTON_headshot.png
│   │       ├── LONG_headshot.jpg
│   │       ├── PEARLMAN_headshot.png
│   │       └── PELTZ_headshot.png
│   └── backend/                 # (Placeholder for future)
├── videos/
│   └── slideshow/               # Patient review videos
│       ├── Denton-Margaret_OLR_automation.mp4
│       ├── Long-Henry_OLR_automation.mp4
│       ├── Pearlman-Samuel_OLR_automation.mp4
│       ├── Peltz-Reginald_OLR_automation.mp4
│       └── create_FR_task.mp4
├── REQUIREMENTS/                # Documentation
│   ├── MIRA_requirements.md
│   └── MIRA_implementation_requirements.md
├── dist/                        # Production build (generated)
├── package.json                 # Node dependencies
├── webpack.dev.js               # Development config
├── webpack.prod.js              # Production config
└── README.md                    # This file
```

## 👥 Demo Patients

The system includes four demonstration patients:

| Patient | Cancer Type | Video File |
|---------|------------|------------|
| Margaret Denton | Head & Neck | Denton-Margaret_OLR_automation.mp4 |
| Henry Long | Tonsil | Long-Henry_OLR_automation.mp4 |
| Samuel Pearlman | Prostate | Pearlman-Samuel_OLR_automation.mp4 |
| Reginald Peltz | Colon | Peltz-Reginald_OLR_automation.mp4 |

## ⌨️ Keyboard Controls

### Playback Control
- **Spacebar**: Pause/Resume toggle
- **→ Right Arrow**: Speed up (10% per press, max 4.0x)
- **← Left Arrow**: Slow down (10% per press)

### Classification
- **↑ Up Arrow**: Mark as "Acceptable" (for batch approval)
- **↓ Down Arrow**: Mark as "Full Review" (requires detailed examination)

### Navigation & Features
- **Escape**: Open navigation dialog (undo, restart, navigate, exit)
- **A**: Add annotation at current timestamp

## 🔄 Workflow

### Phase 1: Image Review Triage
1. Click play button to start slideshow
2. 3-second countdown displays patient info
3. Review patient treatment video
4. Classify using arrow keys (↑ Acceptable, ↓ Full Review)
5. Auto-advances to next patient
6. Unclassified cases default to Full Review

### Phase 2: Task Setting
1. After all cases reviewed, summary appears
2. Click "Approve Acceptable Sessions"
3. Enter password (demo: `gbs2022`)
4. System creates Full Review tasks
5. Header changes to "Task Setting Agent"
6. Generic task creation video plays for each FR case

## 🛠️ Development

### Available Scripts

```bash
# Start development server with hot reload
npm run dev

# Build for production
npm run build

# Run tests (if configured)
npm test

# Lint code (if configured)
npm run lint
```

### Configuration Files

- `webpack.dev.js` - Development webpack configuration
- `webpack.prod.js` - Production webpack configuration
- `package.json` - Dependencies and scripts
- `.babelrc` - Babel transpilation settings

### Technology Stack

- **Frontend Framework**: AngularJS 1.6.1
- **Video Player**: Video.js 8.8.0
- **Styling**: SASS with Medlever theme
- **Build Tool**: Webpack 5
- **Package Manager**: npm

## 🎨 Customization

### Theme Colors

Edit `development/frontend/styles/medlever-theme.scss`:

```scss
$medlever-primary: #6B5B95;     // Main purple
$medlever-primary-dark: #5A4A7D; // Darker purple
$medlever-accent: #9B8EC1;      // Light purple
```

### Patient Data

Edit `development/frontend/simple-app.js` (lines 395-458):

```javascript
vm.quickReviewCases = [
  {
    caseId: 'CASE_001',
    patientName: 'Margaret Denton',
    treatmentSite: 'Head & Neck',
    videoPath: 'videos/slideshow/Denton-Margaret_OLR_automation.mp4',
    avatarPath: 'development/frontend/examples/DENTON_headshot.png',
    // ... other properties
  }
  // ... more patients
];
```

### Video Files

Place video files in `/videos/slideshow/` directory with naming convention:
`{Lastname}-{Firstname}_OLR_automation.mp4`

### Avatar Images

Place avatar images in `/development/frontend/examples/` with naming:
`{LASTNAME}_headshot.{png|jpg}`

## 🚢 Deployment

### Production Build

```bash
# Create optimized production build
npm run build

# Output will be in dist/ directory
# Deploy contents of dist/ to your web server
```

### Environment Variables

Create `.env` file for environment-specific settings:

```bash
NODE_ENV=production
API_URL=https://your-api-endpoint.com
```

### Web Server Configuration

Example nginx configuration:

```nginx
server {
    listen 80;
    server_name your-domain.com;
    root /var/www/mira/dist;

    location / {
        try_files $uri $uri/ /index.html;
    }

    location /videos {
        alias /var/www/mira/videos;
    }
}
```

## 🔧 Troubleshooting

### Common Issues

1. **Videos not playing**
   - Check video files exist in `/videos/slideshow/`
   - Verify video codec compatibility (H.264 recommended)
   - Check browser console for errors

2. **Avatar images not showing**
   - Verify images are in `/development/frontend/examples/`
   - Check file paths in patient data configuration
   - Ensure webpack is copying images (check webpack.dev.js)

3. **Keyboard controls not working**
   - Click on video area to ensure focus
   - Check browser console for JavaScript errors
   - Verify AngularJS is loading correctly

4. **Build failures**
   - Delete `node_modules/` and run `npm install`
   - Clear webpack cache: `rm -rf node_modules/.cache`
   - Check Node.js version (16+ required)

### Debug Mode

Enable debug logging in browser console:

```javascript
localStorage.setItem('debug', 'true');
```

## 📚 Documentation

- [Implementation Requirements](REQUIREMENTS/MIRA_implementation_requirements.md)
- [Original Requirements](REQUIREMENTS/MIRA_requirements.md)
- [API Documentation](docs/api.md) (if applicable)
- [User Guide](docs/user-guide.md) (if applicable)

## 🤝 Support

For issues or questions:
1. Check the [Troubleshooting](#-troubleshooting) section
2. Review the [Documentation](#-documentation)
3. Contact the development team

## 📄 License

Copyright © 2025 Medlever. All rights reserved.

## 🙏 Acknowledgments

- Medlever team for design and requirements
- Video.js community for the video player
- AngularJS community (legacy but reliable!)

---

**Version**: 2.0.0
**Last Updated**: September 22, 2025
**Status**: Production Ready
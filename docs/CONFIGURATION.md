# MIRA Configuration Guide

## Environment Configuration

### Development Environment

The application uses webpack configuration files to manage environment-specific settings:

- **Development**: `webpack.dev.js`
- **Production**: `webpack.prod.js`

### Port Configuration

Default development server port: **8080**

To change the port, edit `webpack.dev.js`:

```javascript
devServer: {
    port: 8080,  // Change this value
    hot: true,
    open: true
}
```

## Application Configuration

### Patient Data Configuration

Patient data is configured in `/development/frontend/simple-app.js` (lines 395-458):

```javascript
vm.quickReviewCases = [
    {
        caseId: 'CASE_001',
        patientId: 'DENTON_001',
        patientName: 'Margaret Denton',
        treatmentSite: 'Head & Neck',
        treatmentDate: '2025-09-22',
        shiftX: 0.2,
        shiftY: -0.1,
        shiftZ: 0.3,
        videoPath: 'videos/slideshow/Denton-Margaret_OLR_automation.mp4',
        avatarPath: 'development/frontend/examples/DENTON_headshot.png',
        shiftVectors: [...],
        reviewDuration: 30,
        priority: 'HIGH'
    }
    // Additional patients...
];
```

#### Required Fields:
- `caseId`: Unique identifier for the case
- `patientId`: Unique patient identifier
- `patientName`: Display name (First Last format)
- `treatmentSite`: Anatomical treatment location
- `videoPath`: Path to OLR automation video
- `avatarPath`: Path to patient avatar image
- `shiftX/Y/Z`: Shift coordinates in mm
- `priority`: HIGH, MEDIUM, or LOW

### Video Configuration

Videos must be placed in `/videos/slideshow/` with naming convention:
- Patient videos: `{Lastname}-{Firstname}_OLR_automation.mp4`
- Task creation: `create_FR_task.mp4`

Supported formats:
- MP4 (H.264 codec recommended)
- WebM
- OGG

### Avatar Images

Avatar images go in `/development/frontend/examples/` with naming:
- Format: `{LASTNAME}_headshot.{png|jpg}`
- Recommended size: 200x200px minimum
- Aspect ratio: 1:1 (square)

## Theme Configuration

### Colors

Edit `/development/frontend/styles/medlever-theme.scss`:

```scss
// Primary brand colors
$medlever-primary: #6B5B95;        // Main purple
$medlever-primary-dark: #5A4A7D;   // Darker purple
$medlever-primary-light: #8575A3;  // Lighter purple
$medlever-accent: #9B8EC1;         // Accent purple
```

### Typography

Font stack is defined in `/development/frontend/styles/app.scss`:

```scss
font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
```

## Authentication Configuration

### Demo Password

The demo password is hardcoded in `/development/frontend/simple-app.js`:

```javascript
// Line 1420
if (vm.approvalPassword === 'gbs2022') {
    // Approval logic
}
```

To change the password, modify this line and rebuild the application.

### Future Integration

For production deployment with real authentication:

1. Remove hardcoded password
2. Integrate with authentication service
3. Add user session management
4. Implement role-based access control

## Playback Configuration

### Speed Settings

Maximum playback speed is configured in the component:

```javascript
// Maximum speed: 4.0x
const MAX_PLAYBACK_SPEED = 4.0;
const SPEED_INCREMENT = 0.1;  // 10% per arrow key press
```

### Keyboard Shortcuts

Keyboard controls are defined in the slideshow component:

| Key | Action |
|-----|--------|
| Space | Pause/Resume |
| → | Increase speed |
| ← | Decrease speed |
| ↑ | Mark as Acceptable |
| ↓ | Mark as Full Review |
| Escape | Open navigation menu |
| A | Add annotation |

## Session Configuration

### Auto-Classification Timeout

Cases not manually classified default to "Full Review" after video ends.

To change this behavior, modify the video ended event handler:

```javascript
// Line 1330
videojs(player).on('ended', function() {
    if (!vm.currentCase.classified) {
        vm.currentCase.classification = 'FULL_REVIEW';
    }
    vm.nextCase();
});
```

### Countdown Timer

3-second countdown before each video. To modify:

```javascript
// Line 850
vm.countdownDuration = 3;  // seconds
```

## Build Configuration

### Webpack Settings

#### Development Mode
- Source maps enabled
- Hot module replacement
- No minification
- Development server with auto-reload

#### Production Mode
- Minification enabled
- Source maps disabled
- Asset optimization
- Bundle splitting

### Output Configuration

Production build outputs to `/dist` directory:

```javascript
output: {
    path: path.resolve(__dirname, 'dist'),
    filename: '[name].[contenthash].js',
    clean: true
}
```

## Data Persistence

### Local Storage

Annotations are stored in browser localStorage:

```javascript
localStorage.setItem(`annotations_${videoPath}`, JSON.stringify(annotations));
```

### Session State

Session state is maintained in memory and cleared on page refresh.

## Performance Tuning

### Video Preloading

Videos are not preloaded by default. To enable preloading:

```javascript
videojs(player, {
    preload: 'auto'  // or 'metadata' for lighter preload
});
```

### Memory Management

For large video files, consider:
1. Implementing video chunking
2. Using adaptive bitrate streaming
3. Clearing video cache between patients

## Logging and Debugging

### Debug Mode

Enable debug logging in browser console:

```javascript
localStorage.setItem('debug', 'true');
```

### Error Reporting

Errors are logged to console. For production, integrate with error tracking service:

```javascript
window.onerror = function(msg, url, line, col, error) {
    // Send to error tracking service
    console.error('Error:', {msg, url, line, col, error});
};
```

## Security Considerations

### Content Security Policy

For production deployment, implement CSP headers:

```
Content-Security-Policy:
    default-src 'self';
    script-src 'self' 'unsafe-inline';
    style-src 'self' 'unsafe-inline';
    media-src 'self' blob:;
```

### CORS Configuration

If serving videos from different domain:

```javascript
videojs(player, {
    crossOrigin: 'anonymous'
});
```

## Browser Requirements

### Minimum Versions
- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

### Required APIs
- HTML5 Video
- LocalStorage
- ES6+ JavaScript support
- CSS Grid/Flexbox

## Troubleshooting Configuration Issues

### Common Issues

1. **Videos not playing**
   - Check video codec compatibility
   - Verify file paths in patient data
   - Check browser console for errors

2. **Avatars not displaying**
   - Verify webpack copies examples directory
   - Check image file paths
   - Ensure images are in correct format

3. **Styles not updating**
   - Clear webpack cache: `rm -rf node_modules/.cache`
   - Restart development server
   - Check for CSS compilation errors

4. **Build failures**
   - Delete node_modules and reinstall
   - Check Node.js version (16+ required)
   - Verify all dependencies in package.json
# MIRA Troubleshooting Guide

## Quick Diagnostics

Run this command to check system status:
```bash
npm run check-system
```

## Common Issues and Solutions

### 🎥 Video Playback Issues

#### Problem: Videos not playing
**Symptoms:** Black screen, loading spinner, or error message

**Solutions:**
1. **Check video files exist:**
   ```bash
   ls -la videos/slideshow/
   ```
   Required files:
   - Denton-Margaret_OLR_automation.mp4
   - Long-Henry_OLR_automation.mp4
   - Pearlman-Samuel_OLR_automation.mp4
   - Peltz-Reginald_OLR_automation.mp4
   - create_FR_task.mp4

2. **Verify video codec:**
   ```bash
   ffprobe videos/slideshow/*.mp4 2>&1 | grep "Video:"
   ```
   Should show H.264 codec

3. **Check browser console:**
   - Press F12 → Console tab
   - Look for media errors
   - Common error: "MEDIA_ERR_SRC_NOT_SUPPORTED"

4. **Test with different browser:**
   - Chrome/Edge usually work best
   - Safari may require different video format

#### Problem: Videos play but are choppy
**Solutions:**
1. Close other browser tabs
2. Check system resources (CPU/RAM usage)
3. Try reducing playback quality
4. Clear browser cache

---

### 🖼️ Avatar Image Issues

#### Problem: Avatar photos show initials instead of images
**Symptoms:** Circular badges with initials (MD, HL, SP, RP)

**Solutions:**
1. **Check image files exist:**
   ```bash
   ls -la development/frontend/examples/
   ```
   Required files:
   - DENTON_headshot.png
   - LONG_headshot.jpg
   - PEARLMAN_headshot.png
   - PELTZ_headshot.png

2. **Verify webpack configuration:**
   Check `webpack.dev.js` includes:
   ```javascript
   {
       from: 'development/frontend/examples',
       to: 'development/frontend/examples',
       noErrorOnMissing: true
   }
   ```

3. **Restart dev server:**
   ```bash
   npm run dev
   ```

4. **Check image paths in code:**
   Review `simple-app.js` lines 395-458

---

### ⌨️ Keyboard Controls Not Working

#### Problem: Arrow keys don't classify cases
**Solutions:**
1. Click on video area to focus
2. Check if modal dialogs are open (press Escape)
3. Verify JavaScript is enabled
4. Check browser console for errors

#### Problem: Spacebar doesn't pause video
**Solutions:**
1. Click on video first to focus
2. Check if annotation dialog is open
3. Try clicking play/pause button with mouse first

---

### 🎨 Styling/Display Issues

#### Problem: Text not visible (light text on light background)
**Symptoms:** Missing text in completion dialogs

**Solutions:**
1. **Force refresh styles:**
   ```bash
   rm -rf node_modules/.cache
   npm run dev
   ```

2. **Check SCSS compilation:**
   Look for errors in terminal where npm run dev is running

3. **Verify color variables:**
   Check `/development/frontend/styles/app.scss`:
   - `--text-muted` should be `#3a3a3a`
   - `.completion-message` color should be `#3a3a3a`

#### Problem: Purple theme not showing
**Solutions:**
1. Clear browser cache (Ctrl+Shift+R)
2. Check medlever-theme.scss is imported
3. Rebuild: `npm run build`

---

### 🚀 Startup Issues

#### Problem: npm install fails
**Error:** "npm ERR! code ERESOLVE"

**Solutions:**
1. **Clear npm cache:**
   ```bash
   npm cache clean --force
   ```

2. **Delete and reinstall:**
   ```bash
   rm -rf node_modules package-lock.json
   npm install
   ```

3. **Use legacy peer deps:**
   ```bash
   npm install --legacy-peer-deps
   ```

#### Problem: "Cannot find module" error
**Solutions:**
1. Reinstall dependencies:
   ```bash
   npm install
   ```

2. Check Node version:
   ```bash
   node -v  # Should be 16.x or higher
   ```

3. Update npm:
   ```bash
   npm install -g npm@latest
   ```

---

### 🔄 Navigation Issues

#### Problem: Direct navigation to /slideshow doesn't load cases
**Symptoms:** Empty slideshow page, no patients visible

**Solutions:**
1. **Verify data loading:**
   - Check browser console for errors
   - Look for "quickReviewCases" in console

2. **Check route configuration:**
   - Verify default route is '/slideshow'
   - Check $onChanges lifecycle hook exists

3. **Test with home page first:**
   - Navigate to http://localhost:8080
   - Should auto-redirect to slideshow

---

### 🔐 Authentication Issues

#### Problem: Password not accepted
**Default password:** `gbs2022`

**Solutions:**
1. Check caps lock is off
2. Clear browser autofill
3. Type password manually (no copy/paste)
4. Check console for JavaScript errors

---

### 📊 Session Completion Issues

#### Problem: "Full Review Tasks Created" dialog text invisible
**Solutions:**
1. This has been fixed in latest version
2. Run test to verify:
   ```bash
   node test/fr-completion-contrast-test.js
   ```
3. If still broken, check app.scss line 214

#### Problem: Tasks not creating after approval
**Solutions:**
1. Check FR cases were marked correctly
2. Verify create_FR_task.mp4 exists
3. Check browser console for errors
4. Try restarting the demo

---

### 🛠️ Build Issues

#### Problem: npm run build fails
**Solutions:**
1. **Check for syntax errors:**
   ```bash
   npm run lint  # if configured
   ```

2. **Clear build cache:**
   ```bash
   rm -rf dist
   npm run build
   ```

3. **Check webpack config:**
   - Verify webpack.prod.js syntax
   - Check all file paths are correct

#### Problem: Production build doesn't work
**Solutions:**
1. Serve from web server (not file://)
2. Check all assets copied to dist/
3. Verify index.html in dist/
4. Check browser console for 404 errors

---

## Debug Mode

### Enable Detailed Logging

1. **In browser console:**
   ```javascript
   localStorage.setItem('debug', 'true');
   location.reload();
   ```

2. **Check video events:**
   ```javascript
   videojs.log.level('debug');
   ```

3. **Monitor network requests:**
   - F12 → Network tab
   - Look for failed requests (red)

### Check Component State

In browser console:
```javascript
// Get Angular scope
angular.element(document.querySelector('slideshow-viewer')).scope().$ctrl

// Check current case
angular.element(document.querySelector('slideshow-viewer')).scope().$ctrl.currentCase

// Check all cases
angular.element(document.querySelector('slideshow-viewer')).scope().$ctrl.quickReviewCases
```

---

## Performance Optimization

### Slow Loading
1. Check network speed
2. Optimize video files:
   ```bash
   ffmpeg -i input.mp4 -c:v h264 -crf 23 -preset medium output.mp4
   ```
3. Enable video preloading (see CONFIGURATION.md)

### High Memory Usage
1. Close unused browser tabs
2. Clear browser cache
3. Restart browser
4. Consider smaller video files

---

## Getting Help

### Collect Diagnostic Information

When reporting issues, include:

1. **Browser info:**
   ```
   Chrome/Firefox/Safari version
   Operating System
   ```

2. **Console errors:**
   - F12 → Console
   - Copy any red error messages

3. **Network errors:**
   - F12 → Network
   - Look for failed requests

4. **Node/npm versions:**
   ```bash
   node -v
   npm -v
   ```

5. **Recent changes:**
   - What were you doing when error occurred?
   - Any recent code changes?

### Support Channels

1. Check this troubleshooting guide
2. Review README.md and CONFIGURATION.md
3. Search existing GitHub issues
4. Create new issue with diagnostic info

---

## Emergency Recovery

### Complete Reset

If nothing else works:

```bash
# Backup your changes
git stash

# Clean everything
git clean -fdx
rm -rf node_modules dist

# Fresh install
npm install
npm run build
npm run dev
```

### Restore Default Configuration

```bash
# Reset to original state
git checkout -- development/frontend/simple-app.js
git checkout -- development/frontend/styles/
npm run dev
```

---

## Known Limitations

1. **Browser Support:**
   - IE not supported
   - Older browsers may have issues

2. **Video Formats:**
   - MP4 (H.264) works best
   - WebM support varies
   - Large files may cause issues

3. **Screen Resolution:**
   - Optimized for 1920x1080
   - Mobile not fully supported

4. **Concurrent Users:**
   - Single user session only
   - No multi-user support

---

## Preventive Measures

### Regular Maintenance

1. **Clear cache weekly:**
   ```bash
   rm -rf node_modules/.cache
   ```

2. **Update dependencies monthly:**
   ```bash
   npm update
   ```

3. **Check for errors regularly:**
   - Browser console
   - Terminal output
   - Build logs

### Best Practices

1. Always run from project root
2. Keep videos under 100MB
3. Use recommended browsers
4. Maintain stable network connection
5. Close unused applications
6. Regular backups of patient data
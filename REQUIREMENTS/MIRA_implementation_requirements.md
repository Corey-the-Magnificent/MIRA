# **Software Requirements Specification (SRS) - As Implemented**

## **MIRA Quick Review System**

**Document Version:** 2.0
**Date:** September 22, 2025
**Project:** MIRA Quick Review - Image Review Triage Agent

---

## **1. INTRODUCTION**

### **1.1 Purpose**

This document describes the actual implementation of the MIRA Quick Review system, a web-based application that enables radiation oncologists to efficiently review and triage IGRT treatment cases through an interactive slideshow interface.

### **1.2 Implemented Scope**

The MIRA Quick Review system as implemented:
- Provides a web-based slideshow viewer for reviewing patient treatment videos
- Implements a two-phase workflow: Image Review Triage followed by Task Setting
- Supports four demonstration patients with pre-recorded OLR automation videos
- Includes interactive playback controls and classification features
- Provides batch approval functionality for acceptable cases
- Creates Full Review tasks for cases requiring detailed examination

### **1.3 System Architecture**

#### **Technology Stack**
- **Frontend Framework:** AngularJS 1.6.1 with modern JavaScript
- **Video Player:** Video.js 8.8.0 with seek buttons plugin
- **Styling:** SASS with Medlever purple theme (#6B5B95)
- **Build System:** Webpack 5 with hot module replacement
- **Development Server:** Webpack Dev Server on port 8080

### **1.4 Patient Data**

The system includes four demonstration patients:
1. **Margaret Denton** - Head & Neck cancer
2. **Henry Long** - Tonsil cancer
3. **Samuel Pearlman** - Prostate cancer
4. **Reginald Peltz** - Colon cancer

Each patient has:
- Avatar photo displayed in the header
- OLR automation video for review
- Shift vector data (X, Y, Z coordinates)
- Treatment site information
- Priority status

---

## **2. USER INTERFACE**

### **2.1 Application Header**

**REQ-UI-001:** The application header displays:
- Purple background (#6B5B95) with white text
- Dynamic title that switches between:
  - "Quick Review - Image Review Triage Agent" (during review)
  - "Quick Review - Task Setting Agent" (during task creation)
- Welcome message for Dr. Zankowski, Radiation Oncologist

### **2.2 Navigation Flow**

**REQ-NAV-001:** The application automatically redirects to the slideshow page on launch

**REQ-NAV-002:** No home page is displayed - users start directly with the slideshow

### **2.3 My Review Tasks Sidebar**

**REQ-SIDEBAR-001:** Left sidebar displays patient tasks with:
- Purple header matching main application header
- Task icons with video indicator
- Patient names and treatment sites
- Date stamps (09/22/2025)
- Status indicators (FR for Full Review)

**REQ-SIDEBAR-002:** Tasks are sorted by shift magnitude (highest first)

---

## **3. SLIDESHOW VIEWER**

### **3.1 Initial State**

**REQ-PLAY-001:** Large play button overlay on black background
- 250px diameter circular button
- Purple background with white play icon
- "Click to Start Slideshow Review" instruction text

### **3.2 Countdown Timer**

**REQ-COUNTDOWN-001:** 3-second countdown before each patient video
- Displays patient name and anatomy
- Large countdown numbers (3, 2, 1)
- Can be skipped with spacebar

### **3.3 Video Playback**

**REQ-VIDEO-001:** Full-screen video playback of OLR automation recordings
- Displays OIS interface captures
- Shows treatment planning data and images

### **3.4 Patient Information Header**

**REQ-HEADER-001:** During playback, displays:
- Patient avatar photo (circular, 50px)
- Patient name in uppercase
- Anatomy/treatment site
- Shift coordinates (X, Y, Z)
- Case/Task counter:
  - "Case X of 4" during initial review
  - "Task X of Y" during FR task creation

### **3.5 Playback Controls**

**REQ-CONTROLS-001:** Video control bar includes:
- Play/pause button
- Seek bar with progress indicator
- -10s / +10s seek buttons
- Current time / total time display
- Volume control
- Speed indicator (4.0x max)

---

## **4. KEYBOARD CONTROLS**

### **4.1 Playback Control**

**REQ-KEY-001:** Spacebar toggles pause/resume
**REQ-KEY-002:** Right arrow increases speed by 10% (up to 4.0x)
**REQ-KEY-003:** Left arrow decreases speed by 10%

### **4.2 Classification**

**REQ-KEY-004:** Up arrow marks case as "Acceptable"
**REQ-KEY-005:** Down arrow marks case as "Full Review"

### **4.3 Navigation**

**REQ-KEY-006:** Escape key opens navigation modal with options:
- Undo last classification
- Navigate to specific patient
- Restart session
- Exit slideshow

### **4.4 Annotations**

**REQ-KEY-007:** 'A' key opens annotation dialog
- Text input for annotation
- Timestamps annotation to current video time
- Displays in annotation panel below video

---

## **5. CLASSIFICATION WORKFLOW**

### **5.1 Classification Options**

**REQ-CLASS-001:** Each case can be classified as:
- **Acceptable:** Suitable for batch approval
- **Full Review:** Requires detailed examination

### **5.2 Auto-Classification**

**REQ-CLASS-002:** Cases not manually classified within video duration default to "Full Review"

### **5.3 Visual Feedback**

**REQ-CLASS-003:** Classification triggers visual notification:
- Green checkmark for "Acceptable"
- Orange warning for "Full Review"
- Fade-in/fade-out animation

---

## **6. SESSION COMPLETION**

### **6.1 Completion Summary**

**REQ-COMPLETE-001:** After all cases reviewed, displays:
- Purple modal with trophy icon
- Statistics: X Acceptable, Y Full Review
- Total cases reviewed
- Session duration
- "Approve Acceptable Sessions" button

### **6.2 Batch Approval**

**REQ-APPROVE-001:** Approval dialog includes:
- List of cases marked as Acceptable
- Password field for authentication
- "Approve" and "Cancel" buttons
- Auto-focus on password field

**REQ-APPROVE-002:** Password validation:
- Accepts "gbs2022" for demonstration
- Shows error for incorrect password
- Clears field on error

### **6.3 Full Review Task Creation**

**REQ-FR-001:** After approval, system:
- Filters to show only Full Review cases
- Plays generic create_FR_task.mp4 video for each
- Updates header to "Task Setting Agent"
- Shows "Task X of Y" counter

**REQ-FR-002:** Completion shows:
- "Full Review Tasks Created" modal
- Number of tasks created
- "Restart Demo" button

---

## **7. VISUAL DESIGN**

### **7.1 Color Scheme**

**REQ-THEME-001:** Medlever purple theme:
- Primary: #6B5B95 (purple)
- Background: #000000 (black)
- Text: #FFFFFF (white on dark)
- Text: #3A3A3A (dark grey on light)

### **7.2 Typography**

**REQ-FONT-001:** System font stack:
- 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif
- Header: 1.2rem, weight 600
- Body text: Various sizes with proper contrast

### **7.3 Layout**

**REQ-LAYOUT-001:** Responsive flexbox layout:
- Sidebar: Fixed width (~300px)
- Video area: Flexible, maintains aspect ratio
- Modals: Centered with backdrop

---

## **8. DATA MANAGEMENT**

### **8.1 Patient Data Structure**

**REQ-DATA-001:** Each patient case includes:
```javascript
{
  caseId: string,
  patientId: string,
  patientName: string,
  treatmentSite: string,
  treatmentDate: string,
  shiftX: number,
  shiftY: number,
  shiftZ: number,
  videoPath: string,
  avatarPath: string,
  shiftVectors: array,
  reviewDuration: number,
  priority: string
}
```

### **8.2 Session State**

**REQ-STATE-001:** Session tracks:
- Current case index
- Classifications for each case
- Annotations with timestamps
- Session start/end times
- Playback speed
- FR task creation progress

### **8.3 Persistence**

**REQ-PERSIST-001:** Annotations stored in localStorage
- Keyed by video path
- Includes timestamp and text
- Persists across sessions

---

## **9. FILE STRUCTURE**

### **9.1 Videos**

**REQ-FILES-001:** Video files location: `/videos/slideshow/`
- Patient videos: `{Lastname}-{Firstname}_OLR_automation.mp4`
- Task creation: `create_FR_task.mp4`

### **9.2 Images**

**REQ-FILES-002:** Avatar images: `/development/frontend/examples/`
- Format: PNG or JPG
- Naming: `{LASTNAME}_headshot.{ext}`

### **9.3 Application Files**

**REQ-FILES-003:** Main application structure:
- Entry point: `development/frontend/simple-app.js`
- Styles: `development/frontend/styles/app.scss`
- HTML: `development/frontend/index.html`

---

## **10. BROWSER COMPATIBILITY**

**REQ-BROWSER-001:** Supports modern browsers:
- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

**REQ-BROWSER-002:** Requires:
- JavaScript enabled
- HTML5 video support
- LocalStorage API

---

## **11. PERFORMANCE**

**REQ-PERF-001:** Video playback:
- Supports up to 4.0x speed
- Smooth seeking with 10-second jumps
- No buffering delays for local files

**REQ-PERF-002:** UI responsiveness:
- Immediate keyboard response
- Smooth animations (300ms transitions)
- No lag during classification

---

## **12. DEVELOPMENT ENVIRONMENT**

### **12.1 Setup**

**REQ-DEV-001:** Development server:
```bash
npm install
npm run dev
```
- Runs on http://localhost:8080
- Hot module replacement enabled
- Automatic compilation on save

### **12.2 Build**

**REQ-DEV-002:** Production build:
```bash
npm run build
```
- Outputs to `/dist` directory
- Minified and optimized
- Includes all assets

---

## **13. KNOWN LIMITATIONS**

1. Fixed set of 4 demonstration patients
2. No backend integration (frontend only)
3. Password hardcoded for demo purposes
4. No actual OIS integration
5. No real-time data updates
6. Single user session only

---

## **14. FUTURE ENHANCEMENTS**

Potential areas for expansion:
- Backend API integration
- Real patient data from OIS
- Multiple user sessions
- Configurable thresholds
- Export functionality
- Reporting dashboard
- Mobile responsive design
- Touch gesture support

---

**End of Implementation Requirements Document**
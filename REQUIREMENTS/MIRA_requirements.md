# **Software Requirements Specification (SRS)**

## **IGRT Image Review Triage Agent**

**Document Version:** 1.0
**Date:** August 12, 2025
**Project:** IGRT Image Review Triage Agent

---

## **1\. INTRODUCTION**

### **1.1 Purpose**

This Software Requirements Specification (SRS) defines the functional and non-functional requirements for the Image-Guided Radiation Therapy (IGRT) Image Review Triage Agent. The system will automate the initial review and triage of IGRT images, improving clinical workflow efficiency and allowing radiation oncologists to focus on cases requiring expert attention.

### **1.2 Scope**

The IGRT Image Review Triage Agent is an automated system that: \- Integrates with existing Oncology Information Systems (OIS) \- Performs automated analysis of couch shift data from both 3DoF and 6DoF treatment couches \- Implements a three-tier triage system (Acceptable (within 90% of acceptable limits), Quick Review (greater than 90% of acceptable limits), Full Review (RO explicitly requests Full Review in the OIS)) \- Provides streamlined review workflows including batch approval galleries and interactive Slide Shows \- Captures and stores image sequences for quality assurance review \- Supports any type of treatment couch configuration (3DoF or 6DoF) \- Incorporates machine learning for threshold optimization based on radiation oncologist decisions

### **1.3 MIRA Process Flow Overview**

The MIRA system processes all patient treatment cases through a comprehensive three-tier triage workflow designed to optimize clinical efficiency while maintaining patient safety:

#### **Stage 1: Automated Initial Triage**
1. **System retrieves** completed treatment case data including couch shift vectors from the OIS
2. **System compares** shift vectors against configured action level thresholds for the patient's treatment site and couch configuration (3DoF or 6DoF)
3. **Automatic classification** occurs based on the 90% threshold:
   - **≤ 90% of action level threshold** → Classified as "**Acceptable**" (proceed to Stage 4)
   - **> 90% of action level threshold** → Classified as "**Quick Review**" (proceed to Stage 2)
   - **RO explicitly requests Full Review** → Classified as "**Full Review**" (proceed to Stage 3)

#### **Stage 2: Slide Show Review Process**
1. **System creates Slide Show** for each Quick Review case using screen captures from the OIS review tool
2. **Reviewer launches Slide Show review** by selecting Quick Review status filter in MIRA interface
3. **Slide Show playback** presents cases in order of complexity (highest shift magnitude first)
4. **Reviewer assessment** during Slide Show:
   - **No intervention** → Default classification: "**Full Review**" (fault-tolerant, proceeds to Stage 3)
   - **Up Arrow pressed** → Manual classification: "**Acceptable**" (proceeds to Stage 4)
   - **Down Arrow pressed** → Manual classification: "**Full Review**" (proceeds to Stage 3)
   - **Escape key** → Opens Patient Navigation Dialog for session control and undo options
5. **System records** reviewer decision and proceeds to next case

#### **Stage 3: Full Review Queue**
1. **Cases requiring Full Review** are routed to traditional OIS Image Review Tool queue
2. **Radiation Oncologist performs** detailed examination using specialized OIS tools
3. **Final approval** completed in OIS with full documentation and audit trail

#### **Stage 4: Batch Approval Process**
1. **Acceptable cases** are compiled into configurable NxM gallery layouts
2. **Radiation Oncologist reviews** gallery showing representative images with overlaid patient ID, treatment site, and shift magnitudes
3. **Single signature** approves entire batch, meeting billing compliance requirements
4. **System generates** billing documentation and audit records

#### **Decision Points Summary**
- **90% Threshold**: Automatic borderline between Acceptable and Quick Review
- **Slide Show Review**: Human decision point for Quick Review cases
- **Default Behavior**: Fault-tolerant default to Full Review ensures patient safety
- **Final Approval**: All cases ultimately reviewed and approved by Radiation Oncologist

### **1.4 Document Conventions**

* **Shall:** Indicates mandatory requirements

* **Should:** Indicates desirable requirements

* **May:** Indicates optional requirements

* **RO:** Radiation Oncologist

* **OIS:** Oncology Information System - comprehensive patient management system that manages treatment schedules, patient records, and treatment session data

* **3DoF:** Three Degrees of Freedom (left-right, in-out, up-down)

* **6DoF:** Six Degrees of Freedom (3DoF \+ pitch, yaw, rotate CW-CCW)

* **IGRT:** Image-Guided Radiation Therapy

* **Couch Shifts:** Patient positioning adjustments made by the treatment couch system

* **Review:** General term for any examination or assessment of patient case data

* **Acceptable:** A case status indicating the shift vector is small (within 90% of action level threshold) and the treatment position was identified sufficiently accurately so that no changes are needed; these cases are candidates for batch approval

* **Quick Review:** A case status indicating borderline cases (shift vector greater than 90% of action level threshold) that require assessment through the Slide Show process to determine final classification as either Acceptable or Full Review

* **Full Review:** A case status indicating complex cases that require detailed examination in the Offline Review (OLR) application by a radiation oncologist

* **Slide Show:** The interactive video loop process used to rapidly review Quick Review cases, created from screen captures of the OIS review tool with configurable playback timing and keyboard controls

* **90% Threshold:** The borderline threshold used to determine case triage; cases with shift vectors at or below 90% of the action level threshold are automatically classified as "Acceptable," while cases above this threshold are classified as "Quick Review" and require Slide Show assessment by a reviewer

* **Review Tasks:** A purple-themed sidebar interface displaying user review tasks with status indicators, appearing on the first and last pages of MIRA to maintain consistency with Medlever's visual design language

### **Keyboard Shortcuts Reference**

**MIRA Slide Show employs a context-aware keyboard control system optimized for fast clinical workflow:**

**Playback Control:**
- **Spacebar:** Pause/resume playback toggle
- **Right Arrow:** Speed up playback (10% per press)
- **Left Arrow:** Slow down playback (10% per press)
- **Multiple Left Arrow or Long Press (>2s):** Reverse to start

**Manual Video Advance (when paused):**
- **Right Arrow:** Next second
- **Left Arrow:** Previous second

**Classification (any time during playback):**
- **Up Arrow:** Mark "Acceptable" → Batch Approval
- **Down Arrow:** Mark "Full Review" → OIS Queue

**Annotation System:**
- **Spacebar + Any Key:** Begin annotation
- **Ctrl+Enter:** Save annotation
- **Spacebar:** Resume after annotation

**Session Control:**
- **Escape:** Patient Navigation Dialog (undo, restart, navigate, exit)

### **1.5 Intended Audience**

* Software Development Team

* System Integrators

* Clinical Staff (Radiation Oncologists)

* Quality Assurance Team

* Project Stakeholders

---

## **2\. OVERALL DESCRIPTION**

### **2.1 Product Perspective**

The IGRT Image Review Triage Agent operates as an integrated component within the existing radiation therapy workflow, interfacing with multiple systems including the OIS, treatment scheduling systems, and image review tools.

### **2.2 Product Functions**

* Automated polling and job processing

* Treatment data retrieval and analysis

* Three-tier triage classification with adaptive thresholds

* Batch approval gallery creation and management

* Interactive Slide Show review with keyboard controls

* Machine learning-based threshold optimization

* Direct integration with OIS vendor review tools

### **2.3 User Classes and Characteristics**

* **Primary Users:** Radiation Oncologists \- Medical professionals requiring efficient review of IGRT data

* **System Administrators:** IT personnel responsible for system configuration and maintenance

* **Clinical Support Staff:** Personnel involved in treatment planning and quality assurance

### **2.4 Operating Environment**

* Integration with existing OIS infrastructure

* Windows/Linux server environment

* Network connectivity to treatment systems

* Secure access to patient data systems

---

## **3\. SYSTEM FEATURES**

### **3.1 Job Queue Management**

#### *3.1.1 Description*

The system shall provide automated job initiation and queue management capabilities.

#### *3.1.2 Functional Requirements*

* **REQ-010:** The system shall poll for new jobs every 5 minutes

* **REQ-020:** The system shall receive and process job notifications from the JobQueue

* **REQ-030:** The system shall maintain job status tracking throughout the workflow

### **3.2 Data Access and Retrieval**

#### *3.2.1 Description*

The system shall access treatment schedules, couch shift data, and configuration parameters from multiple source systems.

#### *3.2.2 Functional Requirements*

* **REQ-040:** The system shall access scheduled and completed treatments for specified date ranges

* **REQ-050:** The system shall retrieve couch shift information from the shift data system

* **REQ-060:** The system shall support both 3DoF couch systems (left-right, in-out, up-down) and 6DoF couch systems (3DoF \+ pitch, yaw, rotate CW-CCW)

* **REQ-070:** The system shall automatically detect and adapt to the couch configuration type (3DoF or 6DoF)

* **REQ-080:** The system shall access configured patient-specific and general shift limits for the appropriate couch type

* **REQ-090:** The system shall handle secure authentication and authorization for all data access

### **3.3 Analysis and Triage**

#### *3.3.1 Description*

The system shall implement a three-tier triage system to categorize couch shift data and optimize review workflows for any couch configuration.

[![][image1]](https://docs.google.com/presentation/d/1999YZw170wICO65wb-RYTRATMI31pvUdY4vMuvgR0rA/edit?slide=id.p#slide=id.p)

#### *3.3.2 Functional Requirements*

* **REQ-100:** The system shall compare couch shift values against configured limits for the appropriate couch type

* **REQ-110:** The system shall implement a three-tier triage system: "Acceptable (within 90% of acceptable limits)," "Quick Review (greater than 90% of acceptable limits)," and "Full Review (RO explicitly requests Full Review in the OIS)"

* **REQ-120:** The system shall apply appropriate analysis algorithms for 3DoF couch shifts (left-right, in-out, up-down)

* **REQ-130:** The system shall apply appropriate analysis algorithms for 6DoF couch shifts (3DoF \+ pitch, yaw, rotate CW-CCW)

* **REQ-140:** The system shall access threshold configuration settings from the OIS including general and individual patient-specific settings

* **REQ-150:** The system shall categorize cases as "Acceptable (within 90% of acceptable limits)" for batch approval processing

* **REQ-160:** The system shall categorize cases as "Quick Review" for Slide Show review

* **REQ-170:** The system shall categorize cases as "Full Review (RO explicitly requests Full Review in the OIS)" for traditional OIS queue processing

* **REQ-180:** The system shall support nullable elements and error handling for edge cases

### **3.4 Batch Approval Gallery for Acceptable Cases**

#### *3.4.1 Description*

For treatments within Acceptable limits, the system shall create a batch approval gallery enabling single-signature approval while meeting billing requirements.

#### *3.4.2 Functional Requirements*

* **REQ-190:** The system shall create a configurable NxM gallery layout with default size of 3x2 (6 images)

* **REQ-200:** The system shall display one representative image per patient setup for billing compliance

* **REQ-210:** The system shall overlay patient ID, treatment site, and shift magnitudes on each gallery image

* **REQ-220:** The system shall enable batch approval with a single RO signature for all gallery cases

* **REQ-230:** The system shall sort gallery cases by complexity (shift magnitude) in ascending order

* **REQ-240:** The system shall organize cases by treatment site when gallery exceeds NxM capacity to reduce cognitive overhead

* **REQ-250:** The system shall provide navigation controls for multiple gallery pages when needed

### **3.5 Slide Show Review for Quick Review Cases**

#### *3.5.1 Description*

For treatments categorized as "Quick Review" cases, the system shall create interactive Slide Shows for rapid triage decisions.

#### *3.5.2 Functional Requirements*

* **REQ-260:** The system shall create Slide Shows scrolling through relevant image views from the OIS Image Review Tool

* **REQ-270:** The system shall implement user-configurable video timing with default of 10 seconds per loop

* **REQ-280:** The system should modulate playback speed based on shift magnitude (larger shifts get longer review times)

* **REQ-290:** The system should adapt playback speed based on oncologist behavioral patterns

#### *3.5.3 MIRA-bot Full Review Task Creation*

* **REQ-290.1:** After bulk approval completion, the system shall display the session completion celebration screen and close the bulk approval dialog

* **REQ-290.2:** The sidebar shall display only patients with "Full Review" (FR) status after bulk approval

* **REQ-290.3:** The system shall display a "Create Task" button at the bottom of the sidebar when Full Review patients are present

* **REQ-290.4:** When the "Create Task" button is clicked, the system shall play a pre-recorded video demonstrating MIRA-bot creating Full Review tasks in the Varian system

* **REQ-290.5:** The MIRA-bot video shall use the existing Slide Show viewer with standard playback controls (pause, speed adjustment, navigation)

#### *3.5.4 Countdown Timer and Automatic Playback*

* **REQ-291:** The system shall display a 3-second countdown timer (3, 2, 1) when initiating a Slide Show session before automatically starting the first patient's video playback

* **REQ-292:** The system shall display the patient name prominently below the countdown timer during the countdown sequence to clearly identify which patient is about to be reviewed

* **REQ-293:** The system shall display an inter-patient countdown timer (3, 2, 1) between each patient case in the review queue, with the next patient's name displayed below the countdown

* **REQ-294:** The system shall automatically play all patient videos in succession without user intervention if no keyboard or mouse interactions occur (default continuous playback mode)

* **REQ-295:** When a reviewer classifies a case (Acceptable or Full Review), the system shall:
  * **REQ-295.1:** Immediately begin the countdown timer for the next patient upon classification confirmation
  * **REQ-295.2:** Display the next patient's name during the countdown
  * **REQ-295.3:** Automatically start the next patient's video playback when the countdown reaches zero
  * **REQ-295.4:** Continue this pattern until all cases are reviewed or the reviewer exits the session

* **REQ-296:** The countdown timer shall be visually prominent with:
  * **REQ-296.1:** Large, centered numeric display (e.g., 72pt font)
  * **REQ-296.2:** Patient name in clear, readable font below the countdown (e.g., 24pt font)
  * **REQ-296.3:** Optional subtle animation or fade effect during countdown
  * **REQ-296.4:** Background dimming or overlay to focus attention on the countdown

* **REQ-297:** The system shall allow the reviewer to skip the countdown by pressing ANY key to immediately start playback
  * **REQ-297.1:** All keyboard inputs during countdown shall only skip the countdown and shall NOT trigger any other actions (classifications, annotations, navigation, etc.)
  * **REQ-297.2:** The countdown timer component shall use event capture phase to intercept keys before other handlers
  * **REQ-297.3:** No video playback actions shall be possible while countdown is visible

* **REQ-298:** The countdown timer shall be configurable in system settings with a default of 3 seconds and adjustable range of 1-5 seconds

* **REQ-299:** The system shall delay video loading until AFTER countdown completes or is skipped
  * **REQ-299.1:** Video source shall NOT be loaded during countdown to prevent premature playback
  * **REQ-299.2:** Video player shall remain inactive during countdown phase
  * **REQ-299.3:** Video loading and playback shall begin only after countdown timer is dismissed

* **REQ-299.1:** The countdown timer with patient name display shall be implemented as a reusable component that can be:
  * **REQ-299.1.1:** Used at session start, between patients, and in other contexts requiring timed transitions
  * **REQ-299.1.2:** Configured with custom countdown duration, patient information, and callback functions
  * **REQ-299.1.3:** Styled consistently across all usage contexts while allowing minor customizations
  * **REQ-299.1.4:** Tested independently as a standalone component
  * **REQ-299.1.5:** Reused in future MIRA modules or other Medlever applications requiring similar functionality

* **REQ-300:** The system shall implement comprehensive keyboard controls:

  **Playback Control:**
  * Space bar: pause video when playing, resume video when paused (only if no alphanumeric key was pressed)
  * Right arrow: speed up playback (10% increase per press)
  * Left arrow: slow down playback (10% decrease per press)
  * Multiple Left arrows or Long press Left arrow (>2s): return to the start

  **Manual Video Advance (when paused):**
  * Right arrow: next second (when paused)
  * Left arrow: previous second (when paused)
  * Space bar: resume playback (only if no alphanumeric key was pressed since last pause)

  **Classification Actions:**
  * Up arrow: initiate "Acceptable" classification - pause playback and show confirmation dialog
  * Down arrow: initiate "Full Review" classification - pause playback and show confirmation dialog
  * Confirmation: press same arrow again or Enter to confirm, opposite arrow to cancel and resume playback

  **Annotation System:**
  * Space bar: pause video when playing, resume video when paused (only if no alphanumeric key was pressed since last pause)
  * Any alphanumeric key (a-z, 0-9): pause video and begin annotation mode immediately with that key pre-filled (single character, no duplication)
  * Space bar during annotation: treated as text input (space character), does not resume playback
  * Arrow keys during pause: navigation only (not annotation mode), space bar after arrow keys will resume playback
  * Ctrl+Enter (Windows) / CMD-Enter (Mac): save annotation with captured video timestamp and automatically resume playback
  * Annotation timestamp capture: timestamp is captured at the moment annotation mode begins and remains fixed throughout the annotation process
  * Annotation persistence: annotations saved per video and persist across sessions
  * Annotation panel positioning: panel positioned BELOW the video player window with top edge touching bottom of video player
  * Annotation display: permanent panel always visible below video player, new annotation input at top, existing annotations listed below sorted by video timestamp
  * Annotation styling: translucent background for text visibility, bold timestamps, normal weight text, smaller font for annotation content
  * Annotation interaction: click existing annotation to jump to its timestamp (panel stays open)
  * Annotation editing: pen and trash icons right-justified at end of each annotation line
  * Timeline indicators: visual tick marks on progress bar show annotation timestamps
  * Annotation layout: maximum 3 visible annotations with scrollbar for additional entries

  **Session Control:**
  * Escape key: open Patient Navigation Dialog with options to restart current patient, jump to previous patients, undo classifications, or exit Slide Show mode

* **REQ-310:** The system shall provide visual feedback for all user interactions

* **REQ-315:** The system shall implement a two-step confirmation process for classification actions:
  * **REQ-315.1:** First press of Up arrow: pause playback and display "Acceptable. Press up-arrow again or enter to confirm. Press down-arrow to cancel and resume playback."
  * **REQ-315.2:** First press of Down arrow: pause playback and display "Full Review. Press down-arrow again or enter to confirm. Press up-arrow to cancel and resume playback."
  * **REQ-315.3:** Confirmation dialog styling: classification text ("Acceptable" / "Full Review") displayed prominently, confirmation instructions in smaller, more subtle font within the same notification window
  * **REQ-315.4:** Confirmation actions: same arrow key or Enter key confirms classification, opposite arrow key cancels and resumes playback

* **REQ-320:** The system shall sort Quick Review cases by complexity (shift magnitude) in descending order

* **REQ-330:** The system shall highlight shift vectors or areas of concern during Slide Show playback

* **REQ-340:** The system shall provide undo functionality for misclicks or rapid decisions

* **REQ-350:** The system shall provide a Patient Navigation Dialog accessible via Escape key that allows reviewers to: restart current patient review, navigate to any previous patient case from the current session with decision history displayed, undo previous classification decisions, and exit Slide Show mode

### **3.6 Review Tasks Sidebar Interface**

#### *3.6.1 Description*

The Review Tasks sidebar provides real-time visibility and tracking of all patient cases during Slide Show review sessions, maintaining synchronization with the video viewer and providing visual feedback on review progress.

#### *3.6.2 Functional Requirements*

* **REQ-360:** The system shall display a Review Tasks sidebar on the left side of the Slide Show viewer with a fixed width of 280 pixels

* **REQ-361:** The sidebar shall display all cases in the current review session with the following information for each case:
  - Review date (MM/DD/YYYY format)
  - Patient name (displayed in uppercase)
  - Anatomic treatment site
  - Calculated shift magnitude in centimeters
  - Current review status (QR/FR/A)

* **REQ-362:** The sidebar shall use a compact card-based layout with:
  - Video/camera icon on the left side of each task card
  - Date displayed in small bold font on the top line
  - "Review {Anatomy}" in larger normal font on the second line
  - Patient name in small uppercase font on the bottom line
  - Status indicator right-aligned with color coding

* **REQ-363:** The system shall implement real-time synchronization between the sidebar and video viewer:
  - Currently playing video case shall be visually highlighted with a left border accent
  - Active case background color shall change to indicate current focus
  - Status updates shall reflect immediately when classifications are made

* **REQ-364:** The sidebar shall implement the following color coding for status indicators:
  - Quick Review (QR): Purple/Indigo (#6366a3)
  - Full Review (FR): Red (#dc3545)
  - Acceptable (A): Green (#4caf50)

* **REQ-365:** The sidebar header shall display "My Review Tasks" with a purple background (#6366a3) consistent with Medlever design language

* **REQ-366:** The system shall automatically sort cases by shift magnitude (highest first) to prioritize review of cases with larger shifts

* **REQ-367:** The sidebar shall maintain scroll position and visibility of the active case during review navigation

* **REQ-368:** When a case classification is changed, the sidebar shall:
  - Immediately update the status indicator and color
  - Apply visual feedback (opacity change) for completed cases
  - Maintain the highlight on the current active case

* **REQ-369:** The sidebar shall be responsive to window resizing while maintaining its fixed width and ensuring the video viewer adjusts to the remaining space

### **3.7 Full Review Queue for Full Review Cases**

#### *3.7.1 Description*

For treatments requiring Full Review, the system shall route cases to the traditional OIS queue while maintaining workflow integration.

#### *3.7.2 Functional Requirements*

* **REQ-360:** The system shall annotate items as "Full Review (RO explicitly requests Full Review in the OIS)" when RO requires it

* **REQ-370:** The system shall route "Full Review" cases to the traditional OIS Image Review Tool queue

* **REQ-380:** The system shall provide navigation links for RO access to Full Review

* **REQ-390:** The system shall maintain case tracking and audit trails for Full Review cases

* **REQ-400:** The system shall support both sufficient and insufficient link scenarios based on configuration

### **3.8 Automated Slide Show Preparation**

#### *3.8.1 Description*

The system shall automatically monitor for newly completed treatment sessions and prepare Slide Shows in advance of reviewer access, optimizing clinical workflow efficiency.

#### *3.8.2 Functional Requirements*

* **REQ-1000:** The system shall poll OIS treatment records every 10 minutes to identify newly completed treatment sessions requiring Slide Show preparation

* **REQ-1010:** The system shall maintain a preparation queue for newly identified treatment sessions requiring Quick Review status evaluation

* **REQ-1020:** The system shall process Slide Show preparation requests sequentially, preparing one Slide Show at a time to manage system resources

* **REQ-1030:** The system shall implement retry logic for failed Slide Show preparations, attempting up to 3 times before marking the case as failed preparation

* **REQ-1040:** The system shall classify cases with failed Slide Show preparation using fallback logic: if shift vector data is available, apply standard 90% threshold logic to determine "Acceptable" or "Full Review" status; if insufficient data, default to "Full Review" for patient safety

* **REQ-1050:** The system shall log all preparation queue activities, including successful preparations, retry attempts, and final fallback classifications for audit and monitoring purposes

* **REQ-1060:** The system shall provide configuration options for polling intervals, retry attempts, and fallback classification logic

### **3.9 Machine Learning and Adaptive Thresholds**

#### *3.9.1 Description*
N
The system may implement machine learning capabilities to optimize triage decisions based on radiation oncologist feedback and decision patterns.

#### *3.9.2 Functional Requirements*

* **REQ-410:** The system shall track radiation oncologist decisions and correlate with case characteristics

* **REQ-420:** The system may implement a learning algorithm to adjust triage thresholds based on RO decision patterns

* **REQ-430:** The system may maintain separate learning models for different oncologists if configured

* **REQ-440:** The system should provide administrative controls for enabling/disabling adaptive thresholds

* **REQ-450:** The system shall log all threshold adjustments with timestamps and rationale for audit purposes

* **REQ-460:** The system shall implement safeguards to prevent threshold drift beyond clinically acceptable ranges

### **3.10 Session Completion and Approval Workflow**

#### *3.10.1 Description*

Upon completing all case reviews, the system shall provide an intelligent approval workflow that differentiates between sessions with Acceptable cases requiring batch approval and sessions without, supporting both clinical requirements and demonstration scenarios.

#### *3.10.2 Functional Requirements*

* **REQ-500:** The system shall display a session completion overlay with golden trophy icon upon reviewing all cases

* **REQ-501:** The completion overlay shall display comprehensive session statistics including:
  - Total cases reviewed
  - Number of Acceptable classifications
  - Number of Full Review classifications
  - Completion percentage with animated progress bar
  - Total session review time

* **REQ-502:** The system shall implement conditional button logic based on case classifications:
  - If NO cases are classified as "Acceptable": Display "Return to Queue" button
  - If AT LEAST ONE case is classified as "Acceptable": Display "Approve all 'Acceptable' sessions" button

* **REQ-503:** When "Approve all 'Acceptable' sessions" is selected, the system shall display an approval dialog containing:
  - List of all patients marked as Acceptable with their details (name, anatomy, shift magnitude)
  - Static user display showing "User: radonc@medlever.com"
  - Password input field for authentication
  - Approve and Cancel action buttons

* **REQ-504:** Upon successful approval authentication:
  - All cases classified as "Acceptable" shall be removed from the Review Tasks sidebar
  - Cases classified as "Quick Review" or "Full Review" shall remain in the sidebar
  - A "Return to Queue" button shall appear at the bottom of the sidebar
  - The approval dialog and completion overlay shall close

* **REQ-505:** The sidebar "Return to Queue" button shall:
  - Appear only after approval process is complete
  - Navigate back to the home page (/#!/)
  - Support demonstration reset functionality

* **REQ-506:** The "Return to Queue" button in the completion overlay (when no Acceptable cases exist) shall navigate directly to the home page (/#!/)

### **3.11 Review Tool Integration and Navigation**

#### *3.11.1 Description*

The system shall integrate with OIS vendor review tools for seamless workflow and automated navigation.

#### *3.11.2 Functional Requirements*

* **REQ-507:** The system shall perform agentic computer use for driving OIS review tools

* **REQ-508:** The system shall identify appropriate image views for Slide Show creation

* **REQ-509:** The system shall navigate to reasonable starting points for all review workflows

* **REQ-510:** The system shall capture and process images for gallery and Slide Show creation

* **REQ-511:** The system shall maintain session state and navigation context across different review modes

---

## **4\. EXTERNAL INTERFACE REQUIREMENTS**

### **4.1 User Interfaces**

* **REQ-520:** The system shall provide a web-based interface for RO review and sign-off

* **REQ-530:** The system shall display batch approval galleries with configurable NxM layout

* **REQ-540:** The system shall provide interactive Slide Show playback with comprehensive keyboard controls

* **REQ-550:** The system shall display clear visual indicators for the three-tier triage categories

* **REQ-560:** The system shall provide progress indicators showing remaining cases in each review queue

* **REQ-570:** The system shall implement responsive design for various screen sizes and resolutions

#### **4.1.1 Review Tasks Interface**

* **REQ-571:** The system shall implement a purple-themed task list sidebar consistent with Medlever's visual design language with compressed headers for maximum video focus
  * **REQ-571.1:** Main header shall display "Quick Review - Image Review Triage Agent"
  * **REQ-571.2:** Welcome message shall show "Welcome Dr. Zankowski, Radiation Oncologist"
  * **REQ-571.3:** Video header shall display minimal text "(Case X of Y)" instead of verbose descriptions

* **REQ-572:** The task list shall appear on the first page (login/dashboard) and last page (session completion) of the MIRA application

* **REQ-573:** The task list shall display the following columns: Task, Type, Status, and Due Date

* **REQ-574:** The task list shall use the Medlever purple color scheme (#6B5B95 primary, with appropriate gradient variations)

* **REQ-575:** Each task item shall display appropriate status icons (checkmark for completed, in-progress indicator for active tasks)

* **REQ-576:** The task list shall support the following task types: Review {anatomy} Session (e.g., Review Lung Session, Review Brain Session)

* **REQ-577:** The task list shall display provider names (e.g., SHANNON FLEMING, COREY GARDNER, FELIPE BOWEN) associated with each task

* **REQ-578:** The review tasks header shall display "My Review Tasks" with appropriate user context

* **REQ-579:** The task list shall maintain consistent styling with existing Medlever UI components including fonts, spacing, and visual hierarchy

#### **4.1.2 Data Propagation and Review Tasks Integration**

* **REQ-580:** Each task in the task list (accessed via #!) shall correspond to a specific patient case with associated video in the Slide Show review

* **REQ-581:** The system shall propagate patient information from the task list to the Slide Show, including:
  - Patient Name
  - Treatment Site/Anatomy (e.g., Brain, Lung, Thoracic)
  - Due Date

* **REQ-582:** The Slide Show viewer shall display the patient name and anatomy from the originating task list entry throughout the review process

* **REQ-583:** The system shall maintain data consistency as patient information flows from task list → Slide Show → summary page

#### **4.1.3 Summary Page Interface**

* **REQ-584:** The summary page (accessed via #!/summary) shall maintain visual consistency with the task list, using the same Medlever purple theme and layout structure

* **REQ-585:** The summary page shall display the same columns as the task list (Task, Type, Status, Due Date) but with status values reflecting actual user classifications:
  - Original "Quick Review" status replaced with "Acceptable" or "Full Review" based on user decision
  - Visual indicators updated to show completed review (green checkmark) or pending Full Review (warning icon)

* **REQ-586:** The summary page shall include:
  - Session completion statistics (total reviewed, acceptable count, full review count)
  - Average review time per case
  - Count of annotated cases
  - Export functionality for session report

* **REQ-587:** Each row in the summary page shall display:
  - Patient name carried over from task list
  - Treatment site/anatomy from original task
  - Final classification status (Acceptable/Full Review)
  - Review duration for that specific case
  - Annotation indicator if notes were added

* **REQ-588:** The summary page shall maintain the same purple gradient header with "Review Session Summary" title

* **REQ-589:** The summary page shall provide navigation options to:
  - Return to task list/queue
  - Export session data as CSV
  - Start new review session

### **4.2 Hardware Interfaces**

* **REQ-590:** The system shall interface with existing treatment delivery systems

* **REQ-591:** The system shall support standard network protocols for data exchange

* **REQ-592:** The system shall support keyboard input for Slide Show navigation controls

### **4.3 Software Interfaces**

* **REQ-610:** The system shall not integrate with TreatmentScheduleSystem and limit interaction with software systems only

* **REQ-620:** The system shall interface with CouchShiftSystem for shift data retrieval

* **REQ-630:** The system shall connect to OIS ConfigurationSystem for threshold parameters (general and patient-specific)

* **REQ-640:** The system shall integrate with OISVendorReviewTool for image navigation and capture

* **REQ-650:** The system shall interface with WorkQueueReplayTool for batch approval workflows

* **REQ-660:** The system may connect to machine learning data storage for decision tracking

### **4.4 Communication Interfaces**

* **REQ-670:** The system shall use secure, encrypted communication protocols

* **REQ-680:** The system shall support HTTPS for web-based interfaces

* **REQ-690:** The system shall implement appropriate authentication mechanisms

* **REQ-700:** The system shall support real-time updates for collaborative review workflows

---

## **5\. NON-FUNCTIONAL REQUIREMENTS**

### **5.1 Performance Requirements**

* **REQ-710:** The system shall process job queue items within 2 minutes of notification

* **REQ-720:** The system shall complete Slide Show creation within 3 minutes per case

* **REQ-730:** The system shall generate batch approval galleries within 30 seconds

* **REQ-740:** The system shall default to "Full Review" classification when no user action is taken at the end of Slide Show playback, with optional configuration to allow "Acceptable" as the default behavior

* **REQ-750:** The system shall maintain response times under 100ms for keyboard controls during Slide Show playback

* **REQ-760:** The system shall support smooth Slide Show playback at configurable speeds from 0.5x to 4x normal speed

### **5.2 Safety Requirements**

* **REQ-770:** The system shall implement fail-safe mechanisms defaulting to Full Review queue

* **REQ-780:** The system shall auto-classify videos as "Full Review" when playback ends without user decision
  * **REQ-780.1:** Display a 2-second notification that the case will be auto-classified
  * **REQ-780.2:** Allow user to intervene during the 2-second window
  * **REQ-780.3:** Automatically progress to next patient after auto-classification

* **REQ-781:** The system shall display visual speed change indicators
  * **REQ-781.1:** Show permanent speed indicator in the control bar
  * **REQ-781.2:** Apply rainbow pulse animation when speed changes
  * **REQ-781.3:** No popup or transient notifications for speed changes

* **REQ-782:** The system shall track and display session review metrics
  * **REQ-782.1:** Track total review time from session start to completion
  * **REQ-782.2:** Count cases classified as "Acceptable" vs "Full Review"
  * **REQ-782.3:** Display summary statistics on session completion page
  * **REQ-782.4:** Show "Review Time" as total session duration in seconds

* **REQ-783:** The system shall not prevent manual override of automated triage decisions

* **REQ-790:** The system shall maintain comprehensive audit logs of all automated and manual decisions

* **REQ-800:** The system shall implement safeguards against accidental batch approvals

* **REQ-810:** The system shall provide confirmation dialogs for irreversible actions

### **5.3 Security Requirements**

* **REQ-820:** The system shall comply with HIPAA requirements for patient data protection

* **REQ-830:** The system shall implement role-based access control for different user types

* **REQ-840:** The system shall encrypt all patient data in transit and at rest

* **REQ-850:** The system shall maintain secure session management with automatic timeouts

* **REQ-860:** The system shall log all user activities for security audit purposes

### **5.4 Software Quality Attributes**

* **REQ-870:** The system shall achieve 99.5% uptime during operational hours

* **REQ-880:** The system shall provide comprehensive error logging and monitoring

* **REQ-890:** The system shall support scalable architecture for future expansion

* **REQ-900:** The system shall maintain data integrity across all integrated systems

* **REQ-910:** The system shall implement graceful degradation when external systems are unavailable

---

## **6\. OTHER REQUIREMENTS**

### **6.1 Legal and Regulatory Requirements**

* **REQ-920:** The system shall comply with FDA regulations for medical device software

* **REQ-930:** The system shall meet relevant healthcare data protection regulations

* **REQ-940:** The system shall support clinical audit trail requirements for all triage decisions

* **REQ-950:** The system shall maintain billing compliance documentation for batch approvals

### **6.2 Training and Documentation Requirements**

* **REQ-960:** The system shall include comprehensive user documentation for all three review workflows

* **REQ-970:** The system shall provide interactive training materials for keyboard controls and navigation

* **REQ-980:** The system shall include technical documentation for maintenance and configuration

* **REQ-990:** The system shall provide configuration guides for threshold settings and machine learning parameters

---

## **7\. ASSUMPTIONS AND DEPENDENCIES**

### **7.1 Assumptions**

* Existing OIS infrastructure supports required integration points

* Clinical staff will receive appropriate training on new workflows

* Network infrastructure can support additional data traffic

* Current security frameworks are adequate for integration

* **OIS Treatment Record Polling (TO BE VERIFIED):** The OIS treatment records can be polled to identify newly completed treatment sessions that require Slide Show preparation - the specific API endpoint, data structure, and polling mechanism need to be confirmed during integration phase

* **Treatment Session Completion Detection (TO BE VERIFIED):** The OIS provides a reliable method to determine when a treatment session has been completed and is ready for MIRA processing - the exact completion criteria and data availability timing need to be established

### **7.2 Dependencies**

* Availability of OIS vendor APIs and documentation

* Cooperation from existing system vendors for integration

* Clinical workflow approval and validation

* Regulatory approval for automated review processes

---

## **8\. APPENDICES**

### **8.1 Glossary**

* **3DoF:** Three Degrees of Freedom \- couch movements in left-right, in-out, and up-down directions

* **6DoF:** Six Degrees of Freedom \- 3DoF movements plus rotational movements (pitch, yaw, rotate CW-CCW)

* **Batch Approval:** Single-signature approval process for multiple cases within Acceptable limits

* **Couch Shifts:** Patient positioning adjustments made by the treatment couch system to align the patient for radiation therapy

* **IGRT:** Image-Guided Radiation Therapy \- radiation treatment using real-time imaging

* **OIS:** Oncology Information System \- comprehensive patient management system

* **Three-Tier Triage:** Classification system using "Acceptable (within 90% of acceptable limits)," "Quick Review (greater than 90% of acceptable limits)," and "Full Review (RO explicitly requests Full Review in the OIS)"

* **Slide Show Review:** Interactive Slide Show playback system for rapid case assessment with keyboard controls

* **Review Tasks:** A purple-themed sidebar interface component displaying pending review tasks, consistent with Medlever's visual design, appearing on the first and last pages of the application

### **8.2 References**

* FDA Guidance for Medical Device Software

* HIPAA Security Rule Requirements

* HL7 FHIR Standards for Healthcare Interoperability

---

**Document Control:** \- **Author:** System Requirements Team \- **Reviewed By:** Clinical Stakeholders, IT Architecture Team \- **Approved By:** Project Sponsor \- **Next Review Date:** \[To be determined\]

[image1]: <data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAnAAAAEwCAYAAAA3o0xSAAAwNElEQVR4Xu3dB9wU1b3/cUWxpajEa42aiyUmGr22xKh/xVjyv5ZgihrMldg1McYYTSzYogkaTJQuRRAEBJEmRWlKlS5S/OcmxvREioLC88ADTzt/fzM5u7Mzu/vszuzMmfJ5v16/1+6emS0Ic/zOnDMzuygAAAAkyi7uBgAAAMQbAQ4AACBhCHAAAAAJQ4ADAABIGAIcAABAwhDgAAAAEoYABwAAkDAEOAAAgIQhwAEAACQMAQ4AACBhCHAAAAAJQ4ADAABIGAIcAABAwhDgAAAAEoYABwAAkDAEOAAAgIQhwAEAACQMAQ4AACBhCHAAAAAJQ4ADAABIGAIcAABAwhDgAAAAEoYABwAAkDAEOADwYdPvKFMFgAAHAFVralDq1Xs/UnN7b6Iirqf4vxZgYVMAgCrpAPf2iveoiIsAB9jYFACgSgQ4c0WAA2xsCgBQJQKcuSLAATY2BQCoEgHOXBHgABubAgBUiQBnrghwgI1NAQCqRIAzVwQ4wBZ4U3jzTaU6XdCciup4dKv7jwcAHgQ4c0WAA2yBN4W1a5Va8uctqSgCHIBKEODMFQEOsAXeFAhwALLGZICb139TQS0c+oFau9S7Xq1q8aj31ZKxGz3tpooAB9gCbwoEOABZYzLASYApVkO/1OhZt1RJ4JP3uNuL1fAzdqjRF2/3tJsqAhxgC7wpEOAAZI3pADev36ai7WsWrfO0F6vVC9cR4ICEC7wpEOAAZE1cA9z8AR942pdP3qBWTNtQ0FYqwK1d9p5a+OwHas3ifBB0BjhpXzG18LOiLgIcYAu8KRDgAGRN3AKcBC93INNDq8NO26n6H9hsPV8xxQ5f+nX/g5rV2Mu3WW3DTt1pr3+6/TjwyCarXQLc4GMaVd8OLarXnq2q9z6t1nL5Tvdvi6IIcIAt8KZAgAOQNaYDXLFyHhkb/d/b1dCTdha87/kzd6ihJ9pt7iNwa97wHpGT16vnr7MCnDyf89Tm3DIJcZOurytYP6oiwAG2wJsCAQ5A1pgOcLO7f6jefHWDVcsmblRTfrTVap/b2zu0unLWejXjgY+sI2iDjrKPqrkD3PT7P1L9Pl7ufq+UBDgd/JxtEhLd60ZRBDjAFnhTIMAByBrTAc49hColgUqHspUz1+eOzPU7oEVN7FqnXvr2tpIBTua4DTm++FmsxU5iIMAB5gXeFAhwALImjgFuzKXb1dO72aHs6V2VmnLb1oLlgzo25ea1uQPcrMc+VE+3KxxClc+a12cTAQ6IqcCbgp8AN33FVnXOhU0Fbe12a/tzvnn1Tk9bLYsAB6ASpgOcDJnO67vJqjk9N6kXv7HNap/f3w52EsYGH9toBTV5vWDQB9byvvvnh0nl9Vuvr1er5trryOuZj3xoPX9j2Pu5gEeAA+Ip8KbgJ8BJ7bJL4fuOO6HZepz/v1vU6Bl1nvUXvuP9jPFz69SidwvbZq7cqhb/ybtuJUWAA1AJ0wHOWb32brXOIJX5cHqdtUves9r1OmO/uU2tml941O3Z4xqt13JCgvWeZe+pPvu2WG0927da60s7AQ6Ip8Cbgt8Ad92PdqiJ8+2gdtV1O9Vra7aqgw5pUU8P3aYmLahThx7eoub9bou65DuN6rNHtqiut+7IHYG76LJG1X4PpSbMq1Onn9mknh1fr6Yu3qr2+rjDGvBivepwQGvRwNdWEeAAaKNHj7aqGJMBLutVLsCV+vsC0qjMplAZvwFOwtetd++wnu/XodV67PT1/LCqLBv7Wp0V4AaPq7fadIC75NuN6sf3N1jPZdm9v2qwAtxZ59nvl2UvzvIexWurCHAANAkDnTt3th7XSkfnQIAzV6UCXLdu3ay/LyArSmwKlfMb4KT0MOrnjm6xHu/5ZYPV1r69Ul8+u0mNmFZvBTi9vg5wz4ypV8d+sVntuqtSF1zaqO580A5wd//CDnW/HrBNDZ1oh75qigAHQNMBzln6CA8Bzlw5A5wObc4CssJogLui6051/xPbrZMa5LVzXtz5Fzeq514uHuBkvcd6bbee/+zRBnX7fQQ4xFexIEAlu+6/rxsBzlBJgCsW3KhkF6pnNMBJOUNblxt2Wq/ljNSRr9Srm+/cUTTAPdhjuzr6uGZrXZn/dtpXmwhwiC3m5SSTO3hLaNA4Ameu3EOo7r8nJI9z20LljAe4OBUBDmEgwCWT/L2V+h8LAc5cuQOcU6m/L8Qbf2/+lNkUKkOAA8ojwKVPVAFuXv9NavUC+3IelF3lAhySiQDnT+BNgQAHlEeAS58oAtzrPTZbd0PQt7+i7CLApQ8Bzp/AmwIBDiiPAJc+UQQ4uZvC4tH5OyJQdhHg0ocA50/gTYEAB5RHgEufKAKcDm5yV4Qptxfe11TustD/wGY1/up6az0Je29OX1+wXO6sUG75yln2De9l2bJJ9l0cxnex15d6+eb8d8r6w7+yo+A3jDyvQY36WkPu9cAjmqx7sMp7x1wS3l0aCHDpQ4DzJ/CmQIADyiPApU/YAW7BYPvepfJcQtKAw5oLlsuy3p+wb5X1wkXbVc/dlRpyQmPB8hcubCi7fMTZO3Jhbc3idWrZxI3W82cOaVb9Oti31HrzFTvYWUFvV+/N7md3t++dKrfVknX6fvy+wUc3Wc8XjXy/YP1aFQEufQhw/gTeFAhwQHkEuPQJM8DJPUjliNfkW+0jYGuX5o/G6dLB6+3lhW0Lh36Qez74mMayy4ccnw90uk2Co34946GPct/70re3Ff0N8vjWbPtInnPZypnetloVAS59CHD+BN4UCHBAeQS49AkzwA09cacn/MjrSTfUFbx2rzPynAb14mX20KUsW/Hvo2ells/tvcnzHc7X7rZBHZvUhGvqrecTr6vLnVwhz/vs26Jef3JzQRX7vFoUAS59CHD+BN4UCHBAeQS49AkzwOlwVqyc6/Tas7XgfWO/tc0Kf3q5+3Pdy1dMywe81QvXFX2Ps815VE0e5bU8H3HWDms+3phLt3tq1dzaXwKFAJc+BDh/Am8KBDigPAJc+oQV4F7/rX3kas7ThUfHpKR96fiNuefuwCUhaubD9pw0WTZ/QH44tNhyZ4DTbc7XchKEu01er1lUGPZevecj60QI53pSMgTrbqtFEeDShwDnT+BN4Z13lLriu63pqKsIcKg9Alz6hBXg5MSAcVfaw5TueubQZtXn0y3Wcx3gJl1vD6vKcKgzVFWy3B3gZIi0/0H5kyX6fKrFOrrmXGfC/9RbYU3ObnW2y+fJnD0JffJ6xDn2CRTOdWpVBLj0IcD5w6YAhIwAlz5hBbhyoUcCl16uA9roi+2zP3vt1Wqd/OD8HLmGXLnl7gAnpdeXGndV8SBZ9Dcuf0/1O8A+c1Vq8LGFJ0jUsghw6UOA84dNAQgZAS59wgpwlZYOSu5253J9bbe0FQEufQhw/rApACEjwKUPAc5cEeDShwDnD5sCEDICXPoQ4MwVAS59CHD+sCkAISPApY/pAJflIsClDwHOn8CbQmOdUosfa01FLe3e4v7jAYER4NKHAGeuCHDpQ4DzJ/Cm8MHa0ofxk1bPdiTAofYIcOlDgDNXBLj0IcD5E3hTIMAB5RHg0ocAZ64IcOlDgPMn8KZAgAPKI8ClDwHOXBHg0ocA50/gTYEAB5RHgEufXIBb/h4VcRHg0ocA50/gTYEAB5RHgEunlU9TpgrpQoDzhwDnKAIcwkCAA4DSCHD+EOAcRYBDGAhwAFAaAc4fApyjCHAIAwEOAEojwPlDgHMUAQ5hIMABQGkEOH8IcI4iwCEMBDgAKI0A50/oAe6Vu7eoNW+sK2ib8dBHasmLGz3rFqu5vTdZj/P62o9hFgEOYSDAAUBpBDh/Qg9wcs2eFy5sKGjruUermn5/ZRfBfOGi7dbj6IvtxzCLAIcwEOAAoDQCnD+RBDgp/Xrp2I1q9uObcwHuuZN3Wssndq3LrTO920dW26Tr6zwB7sXO26xlT7dTauXM9erN6evVpBvy7x1yfKP1+MyhzdZ6ffZtsV6vmLIh97nu36iLAIcwEOAAoDQCnD+RBLjJt25Vqxfaw6gDj2hSi1943wpwk2/ZmhsaHX91vVoxbYMVwJ79gh3CZJjVGeAWDPpATbwuH9Z0GNOPL99cp1bNWa+GnbbTetTrDTyyyQpww7+yw/P7nEWAQxgIcABQGgHOn0gCnDy+cEGDmtC1Xg09aWcuwA06qkn1P7A5VzN/8aG1/rSfbsm93xngxl1ZX7C+lCwb36VerV1SGOjc61lH4O4rP2xLgEMYCHAAUBoBzp/IApxz2FMHuInX1qnXf7vZWi6hbfnkDWrYKTvVoI5NVtvylzcUBLh5fTZZR+r0Zw/8nL2e1JhLtltDrvJ86Jca1Vuz80fgRpy9ww5wbcy7I8AhDAQ4ACiNAOdPZAFuyBcb1fAz7CFMHeDeen296n9ws1o2aYN1YoMsWzj0A+u5tMlQqnsOXK+9W615dHOe2pwLelISDpdNtM9slaHWISc0WnPt5KjfrEc/JMDBGAIcAJRGgPMn9ABXSUlYc7fJfDh3W279CRutIVN3u7vkaJ+7rVwR4BAGAhwAlEaA8ycWAS4uRYBDGAhwAFAaAc4fApyjCHAIAwEOAEojwPlDgHMUAQ5hIMABQGkEOH8IcI4iwCEMBDgAKI0A5w8BzlEEOISBAAcApRHg/CHAOYoAhzAQ4ACgNAKcPwQ4RxHgEAYCHACURoDzhwDnKAIcwkCAA4DSCHD+EOAcRYBDGAhwAFAaAc6fmgS4KT+oS0UR4BAGAhwAlEaA8ydwgANQHgEOAEojwPlDgANCRoADgNIIcP4Q4ICQEeAAoDQCnD8EOCBkBDgAKI0A5w8BDggZAQ4ASiPA+UOAA0JGgAOA0ghw/hDggJAR4ACgNAKcPwQ4IGQEOAAojQDnDwEOCBkBDgBKI8D5Q4ADQkaAA4DSCHD+EOCAkBHgAKA0Apw/BDggZAQ4ACiNAOcPAQ4IGQEOAEojwPlDgANCRoADgNIIcP4Q4ICQEeAAoDQCnD8EOCBkBDgAKI0A5w8BDggZAQ4ASiPA+UOAA0JGgAOA0ghw/hDggJBJgCPEAUBxnTt3djehAgQ4IETSMS1cuFANGTLEek6QAwDb2rVrrX7x/ffft/pIjsRVhwAHhEA6op///OdWx+QsHeQAIMukj5T+0N1HsqNbOQIcUEPOPcpyJeGOTgpA1ki/11YfyYhFZQhwQA3oTqnYHmW5kvdI6AOANJM+UnZcZUqJux8sVYxYlEeAAwLS89zcnU+lRScFIK30qETQPpKjcV4EOMCnUvPc/BZDBgDShD4yXAQ4wIdK5nH4KTooAGmgh0zdfVyQkqN4jFbkEeCAKgUdDqikCHIAkqgWQ6ZtlR5Szfr8YQIcUKFaDwe0VcyNA5AUEqboI6NFgAPaIJ1SGMOllRZH4wDEmfRR1Z6BX8vKah9JgANKqPSablFVlvc0AcRPWHOB/VQWj8YR4IAiTO9RlipuNwMgDsKe5+a3snTJEQIc4BDGmVNhlHSeWdvbBGBe1PPc/Jb0j2k/yYEAB6hozpwKo7I69wNAtOI2paSSSvstuQhwyDQTZ07VurI49wNANHRwi+OUkkorrX0kAQ6ZJht1ksObrrR2UADMSerIRLFK4/xhAhwyKelH3UpVmocLAERH+sgkH3UrVWnqIwlwyJQkzuOotjgaB8Av+sjkIMAhM5I+j6PaSksnBSAaaRkurbSSfjQucIB7q49SvfdppWpYM29w/1dGEHG62KSJSuPcD9OaGuj3TNVTgf+vBbe0TimptJJ67bjAm4IEuLVL3lNvr6BqUUOOb1Qzb3T/V4YfOrhlaY+yXCV9bzNOJMC9eu9Hnu2XCr8IcLWjgxt9pF1J6yMDbwoEuNoWAS64NJ05VetiWLU2CHDmigAXXBbmufmtJPWRgTcFAlxtiwAXTFrPnKp1yV53kvY044YAZ64IcMFkbS6w30rC0bjAmwIBrrZFgPOHPUp/lYROKo4IcOaKAOdPUm4TGKeK+9G4wJsCAa62RYCrHkOm/kt3UIS46hDgzBUBrnrs4PqvOPeRgTcFAlxtiwBXHYZMa1MSfuO8pxk3BDhzRYCrnD6Riz4yeMXxaFzgTYEAV9siwFWGPcpwKqmn00eNAGeuCHCVYVQinIrT/OHAmwIBrrZFgCtPz+OgYwq34jpkEBcEOHNFgCsv69d0i6ricDQu8KZAgKttEeBKY48y2orjkEFcEODMFQGuOEYloi/TfWTgTaGWAa7v/i3Wxvnqz70d4+Rbt1rL3O3ukt9S6jOiqNndP/S0VVMEOC/2KM2WdFAmO6k4Mh7glr9n9XHS1+mS/nPV/HXedcuUvK/fZ1o87e7S3+FuN1EEOC/mApstUyMWgTeFWgY42TCf3rV4R1FpgBtx9g41/up6a90Fgz/wLA+zVi9cV9FvLFcEuDz2KONVzI/LMxng1i7LB6ql4zfm2sdduc1qW/HKBs97StXUO7ao6fe1/ecgwMWTPknBva1S0ZeJs1UDbwq1CnBTfrRV9fuPZqtTlA105az1BcsrDXB6HXns2b7Vs1xqxdQNauXMws8vqI/3bt8Y/r633VHLJm1QaxYX7u0S4GqHM6fiW/J3I+E6y0wGOOnXBv5nk1q71Lts+Jd3BO6DVs1dp954rrD/I8DFC3OB41tRntEfeFOoVYCTjXLhs/YRs1Ffa1ADDmsuWF5JgJMjbnod+Qx5LnurznWebqdUr71a1aCOTdbzkec2qL775YcQ+nVoUU/vpnId4UtXbMstm3LbVjXiHPtz5f3yKOvLspGdGlT/A5uttv4HFf72airrAU7+4ZsaLl2zZo36yle+4mkPo9atW+dpc1afPn3UkiVLPO0XXXSRp81EmZ77YZrJANdWPyjL1yyydy4nXltnhT33cudz5xBqzz1arf5v6JcarWX6z+gMcBIc5flrT2z2fHcUJd+dVaaveTlq1Cj1jW98w9MeRr3zzjueNmedd955nrb169eru+66y9NuoqIYsQi8KdQywOnnc57a7OmkKglwL162XQ043O6s9GfM7b0pt3z55A1W26p5ducmIVFe6wCnj6AtfckelpjyQ/s7X/u13VFJgJPXr9y9xXo98bq6gt/EEbhgTM/jkO/fddddPe1h1Be+8AVPm7Puvfde9dprr3naO3To4GkzVVF0UHEV9wAnIwTyvJoAJ0Ov1nsn2P3f82fusHZy9Xr6fS9ctL3k6EYUJb8jq0yGN6lOnTqpXXbZxdNe65oyZUqbfd0nP/lJT9t7772nLrvsMk+7qQp7SDXwplCLADfjgY+suW/ONtlIV0zLz+WoJMBZ75mSf8+E/6nPdUBS0lHJdznfI52RDnD9D25W466s93ym/l4d4NzL9XMCnD9xmcchHVP37t3ViBEjPMtWr17taVu2bJmn7fe//72nTertt98ueO3uBN966y21YcOG3Gsd4Nzvc3dqS5cuLXhtorI4pGoqwK2as77NPkaWz+1l77hWE+AksI39Vn7EQUofZdP94JiLt1sjGO7vjLKyGOD0kKl724u6pN+65JJLPP3cxo0b1bvvvutZv9gowsqVKz1tUn/+859zzx9//HFPH+n+LB3gVqxYkWtzB7i//e1vxvvIMIdUA28KtQhwskFKp9C3Q0uurI7lgPyh/bYCnBw1k+XOz9Cfo3+fPHfPfZv9+OZcgNOdVLGS5RLgZJ6e8/3O30SAq57pPUpd0nmcccYZ1vN27drl2m+++WbVtWtX9dJLL6kjjjhC/fWvf1X/+Mc/1F577aUmTpyo9t57b2u9Hj16WB3OY489pr773e+qW265xWqXtlNOOUVNnTrV+twxY8ZYwU/aBw0aZHU4n/jEJ9TYsWPVaaedpn7yk59Y75MAt9tuu1nfe/DBB6v58+db7TrAHX744WqPPfawPu+ggw4qGjCjLBMTeE0yFeCk2upjrD7v31NHqglw8lwHP3fpflCGV9v6/rBLvj8rTA+ZOmv8+PHW8OS//vUvdeSRR+baTz/9dPXAAw+ou+++O9cfSmj67Gc/a/VrOojJn+Pss89WAwcOtN4zfPhwq12WS58pO84HHHCA1SavpX3o0KFqwYIF6uijj7b6Qun35FHWkdGS9u3bq0mTJll9ofwuZ4CTtttuu8363fLcuYNsosIYsQi8KQQNcHo+xdKxGwtq0cj3CzqKtgKczEUbeU6D53NkTsew03da68j7FwwqPDN18g+2FgS42b8qfRkQCXAyz83ZRoDzJ26XBjn11FPVX/7yF+v5fvvtZ3UG8ty9FygdxIUXXmjtccprCXPyXNa74447cuvp9znff9999xVtl3kb8iid9Oc//3nruQS4CRMm5NaRkCePOsBJR/nHP/4xt3z//ffPPTdZWZkbZzrATf3x1oI2ffmQhUPz84ClZJrHgCMqC3ASzqZ3K/wz6RMldICT59Knjjq/oWC9KCsrAS5OfaQcXdtzzz1zr539l3NUQPeHzuHNP/zhD573OF8728855xzrsdgROKnnn39eXX/99dZzCW///Oc/refSX8v8YB3g5PfKDrF+3+9+9zt16aWXej7PREn/WKs+MvCmEDTASeiS6xe526VkQ5VLgsjztgKcLCt2Vtb8Z/Id2oRr6lWfT+W/a37/TdYyHeBe7LzNMzzg7LjaCnA6jDqXV1tpD3BxvTSIdBbHHXecVccee2zuaFyxTmTffff1tMl6V199tXr00Udz5X5/3759PZ2WnDghe5Ly3rlz56pjjjnGapcA5xw+1etLZyl7koccckjBd+nvi0ul/WicyQA3r6/dbw05oTHXJuFL+jFpn/lwfidU5us6p5G4A54zwI3vUq9675Pv/+Qse72usx/U/Zx7NCOqku9OM/0/ePc2ZbJOOukktfvuu+f6SDm6pk8WOPnkkz3rF+s3pa1Yn+Vct0uXLlb4cga4cePGWUfQbrrpJjV58mR17bXXWu1HHXVUwecff/zxuQAnIx5nnnlmwXc99dRTnt9ksmrRRwbeFIIGONkYS12ywxnaygU42RsttUzK2anpM0Wl5GxRffaoXlc6sJ67KzXi/9hnocqJDm9OtzuqtgKcfu1uq6bSGuB0cDN5kkKpGjZsWG7IU5c7aElJ53HFFVeo22+/XY0cOdJqu+eee1TPnj2tIVU5clfs/fqM00MPPdTq+JzLzzrrLLVq1Srref/+/XNDExLgZOhWns+ePdsaUpDnem9X3v/www9bz994443Izp6ttmq1pxk3JgOclMzllRMJpK/ptaf9qEtOvnKuK20yx7jPp1usaSnO/kmeO89ClR3YXnu35s62n/Wo3W+6+7WJXQtP4Iqy5HvTKC5zgYuV9Ddy9Mvd5nyU0v2hTBuRo17SJsOmy5cvL1hPjtTpUQNnuz6J7De/+U2uXaaS6OXf+973rJ1d/T4ZjpXnEtDkzH3nEKrzc3v16pWbnhKnCjpiEXhTCBrgTNe4q+rV0BPtIVZdsocpe7lr3qjuqua6lk3MX1yz2kpjgIvLHI5iJUe5nB2ELjlVXvbY/v73v1t7f9IZ6KNjUnKoX9rOP//8XJt0XNImc9308Ka8lnAlHZOzA5S5GbJMOjJ5lJI5dfIoJy9IgNPzR0488cTc+3SAk9B3wQUXWMsPO+wwz++PU0knJcNBSVPuxAzTAU6X9FXzB3yglo7L9zmDj/m4D3mkcCqIzBGWKR7u9xcruQSJfKa7PS6VxgAX5z5Stt/rrrvO0y5zb+XEAjkpQfo3d3/YsWNHq02OnMlrPXdY2vSUECndh0k/u3jxYqtN+t1zzz3XWibz6eRR+mk5YUH3gXImf+/eva1l+tImzgA3bdq0XN8qU2Tcvz9O5Xd+XOBNIUkBTq4NJ2ea6tcv32TvRZaauGuikhLg9GH+cv/o4nLmlMmSzsPdltWq5dyPKOgjIsX+ncclwGWxkhLgSv3bcYrTPDdTRR+ZL/n3Um7H0S3wppCkACclwwh6OEDmjUy6sc6zjslKWoBzlu6o4nTmlOlq63pvWay2/qcWF84A5/53ToAzV79t1+z+q4ol978bKf0/57jOBTZR9JGFVc0Z/ZkLcHGv3if/TT3WZZR1xWtdMvTmfB2HcndMumSPUv7hxXGuGxWP0tdFcv+bilvdf//9nn/fula9uZYAZ6juOXyu5+8qKX2k9I8S3kxftJyKd+l/K20hwMWsknoETndMzuV0UJS7dHirZpjAlGJH4HSnyhE4c5W0IVT3vx3ncvpIyl0ypF7J0TcReFMgwNW2khTg3B2SG8MElC4d3CrtmOJABzj3zokgwJmrJAW4tvpI/W/Mvb1Q2Ss/Z6QG3hQIcLWtpAS4amR5SHWfffaxLvwr1yyS6yXpCwRnqZIW3CpBgDNXSQlw1cjykKqcxCCXB5GzS+XON+7lWSjpI907iZUIvCnUOsDNeOij3EkG7pJl7vX9lqlrGLVVaQxwmh5KcP/jTWvJffjk1i/6tXRUl19+uWe9tFZSLx9SiagCnFyr0t0PSo04a4daOas2F9KV63DGtT8sVmkMcFqW+kcpuS2WXFtTv87aGakyXBqkjwy8KYQV4OQ2WM72ub3tq4+7b0bvt6bescXTFodKc4DTsjj3Q27TJdeHmzFjhmdZGsvvHmVSRBngXrig8LZVcmFxuTCv9If6nqdB6s0Z62PbHxarNAc4oYdVs9ZHyj1PDzzwQE97GqtWN7gPvClEFeCkZK/TeasXXXJLl1rc1mX1/HVq+eQNnvYoKwsBTmRt7kdW9iyD7lEmhckAJ7XoefuomTt4SV+8ZIy37/RTctstd1scKu0BTstSHyn3S3XePzWtVeu5wIE3hSgDnNzTb9ip+bsmrHhlg7XugM82q2cOsYca3nrdDnKyrntYYPDRTeqlb2+znjuX6Xv79e3QYq0jzxeNtG/vJc+d6465ZHvBa7liudzc2fk9QSorAU7Lwvw4CTRpvyaeBLda7FEmhekAN/Zb26x+aMGgfMiSW2vJDq7cWUaWzfxF/m4M7r7w9R6bc/dIdQ+hPvuFRuv181+1byf43H/l+1znerKza/W5s/M7z8+dslNNuj7ca2vKd2ZJFo7GderUydOWtgpjVCLwphBWgHv2uEar45DS4UyGDZzrStucnvm7KMgdFXSnNLv7h9Zy55E5Z+fjfC43uJ/QtT73Wt6jl8sN7t3vk+/QnzvwiCY1vVvtOvKsBThN/nGnPeSksfycOZUGUQY4uUm97gsHH2uHK6lnDs3fVea5k3eqoV/K39xeStZ54aLt1vOBn2tS467M93ES9l57YrP13Bng5ve3p6q4P2fJi/YOtTzXR+bkzjZyr+iXvmPvFM/+ld3nvr3c++eoZcl3ZA1n9Ce3wpwLHHhTCCvAyc2Sp/10i3WvUnm9YLD3cL60v/7k5oJydj4vXbFNPftFu1OTe5vKnRec763kc+T+gXKz6Hl97KAo7bL3O/Zy75G8WlRWA5xI69yPSy+9VE2aNMnTnvQKY48yKaIMcBLapC98+Wb71n8yCuBeT9rl97j7MN0/ybw5d5+nnzsDnBy9G3bKzoLPkZ3pMRfb3ym/QQdFeY/Mn9Pv1Xe5cf+2Wpd8R1aldcRC3980TRXFNS8DbwphBTjnEOqQExpzR9acpTsod+nli0bkO6bR/71djTgnPxTh7syKlb6Z/ciP3zf+e/XWTZ7ld8x+fLO15+n+nFpUlgOcyNK8jyRXNRebTKMoA5xzCHXWY/ZRrlXzC29M7+67nOVcRx6XTdxY0O4McHK0z/1+KR3aFo96P9cX6/c4H2U0w/m7wij5nixL405uGivs8CYCbwpRBDgpOeQvc9Scbc5OqFQ5Oxfn73S+t63P0UOqE6+ry83vkNev/XqzGtSxybN+kMp6gNMkHGT9Js9xrKwOmbqZCnBSL1zYkOuPdJu8lqNs7vc7S8LZrEc/tHY+5YiebncGODnaJyMM7vc6S9ZdvWCd1Sfr1/pRD8uGWVkPcEIPqRLk4ldhDpm6Bd4Uogpw+kQD2QPVbe4OQ+ZpuMPYyPMa1Pir7WFYZ7vztXREMtyqX8uRtmLryxCsLNOv++7fYp0N5lwvaBHgCtFJxaei2KNMCpMBTkr6H6k1i+3+aOCRTWrwMd45cDKsqV8vHv2+NR3E3bc5A5wEPPdymXs85batuddyosTITg1q8i12mwy7ynfLVQKc7wurCHCFmD8cj9InckXZRwbeFKIKcFLjuxQGMVlHXsuJBP0PtE90cJ6VJaWD3ys/Kzzd3vk5Ms9NXvf7TEtukvCU2/MdlpSc6ep8z7DT7DO9nOvUoghwXgyrmis9jyOqPcqkMB3gVkzbYAUpfRRMSoKWtOm+SaaMSP/nfJ/Vz7lGMtxnocoROnk98lz7SJ/7LHsd8vRnS58rr2txKadKSr4LhegjzVWtrunmR+BNodYBzk+tmLrBmu/mbq+23nptvVo4xHuyRJRFgCuNo3HRVlau6eZHVAGu2pKdUTmT1B3c/NS8fpvUqjnRhLJqigBXGn1ktCX/vU3OBQ68KcQhwKWpCHBto5MKt0zuUSZFXANcFooAVx5H48KvuMwFDrwpEOBqWwS4yhHkal9Rz+FIKgKcuSLAVSatlxwxXXHqIwNvCgS42hYBrjrsbdamojxzKg0IcOaKAFcdzugPXjIqEccpJYE3BQJcbYsA5w9H4/yViTOn0oAAZ64IcP7QR/qrOF/zMvCmQICrbRHg/KODqq70PA7CW/UIcOaKAOcfoxXVVRyPujkF3hQIcLUtAlwwDKlWVgS3YAhw5ooAFwxDqm1XFLfBqoXAmwIBrrZFgKsNjsYVr7jvUSYFAc5cEeBqgz6yeMV5yNQt8KZAgKttEeBqRzZCCSt0UlwapNYIcOaKAFc7esSCPjKZfWTgTWHNQO+Nj6lgNfdO939lBJXlYVX5sydljzIpmhu82y0VXaG2sjz1JMlzgdkUkBlZ66Tkz5q0PUoA5mTt2nFJDW4aAQ6Zk/YhA+a5AQiCPjIZCHDIpDQejUvKmVMA4i/NfWRaEOCQabIXloZOKklnTgFIjrQcjUvjXGACHDIv6XuaaRkOABBP0j8m+dpxae0jCXDAvyVtT5MhUwBRSlofqW8VmFYEOMBBwlDcj8bp4Ja24QAA8ZeEEQt9aZC0I8ABRcT1dHqCG4A4iOtF0rM0KkGAA8qIy5CB/IY0zuEAkGxxORqX1nlu5RDggDaYvt1MlvYoASSPyT4ybZcGqQYBDqhQ1HM/srhHCSC5ouwjJbhl/fJJBDigSmHPj8vyHiWA5Av7aByjEjYCHOCTdCISttydi9/SZ05leY8SQDqEcUY/c4ELEeAAn2o5XMBRNwBpQx8ZLgIcEFDQIdWsz+MAkG5Bh1QZMi2OAAfUiISwam43k5WLTQKAHlKtJsgxZFoeAQ6osUo6KfYoAWRVW/OH9S2w6CPLI8ABISg290Of9s4eJYCsK9VHMipROQIcECJ9NI7gBgBeuo+UR+YCV4cABwAAjLnrrrvcTagAAQ4AABjTo0cPdxMqQIADAADG/PKXv3Q3oQIEOAAAYMxDDz3kbkIFCHAAAMAYTvDyhwAHAACMuemmm9xNqAABDgAAGHPNNde4m1ABAhwAADDmyiuvdDehAgQ4AABgDHdf8IcABwAAjCHA+UOAAwAAxhDg/CHAAQAAYwhw/hDgAACAMQQ4fwhwAADAGAKcPwQ4AABgDAHOHwIcAAAwhgDnDwEOAAAYQ4DzhwAHAACMIcD5Q4ADAADGEOD8IcABAABjvvnNb7qbUAECHAAAMKZLly7uJlSAAAcAAIy59tpr3U2oAAEOAAAYc+ONN7qbUAECHAAAMKZbt27uJlSAAAcAAIx55JFH3E2oAAEOAAAY0717d3cTKkCAAwAAxjz55JPuJlSAAAcAAIzp1auXuwkVIMABAABjevfu7W5CBQhwAADAmIEDB7qbUAECHAAAMGb48OHuJlSAAAcAAIwZNWqUuwkVIMABAABjxo0b525CBQhwAADAiObmZjV16lR3MypAgAMAAEbU19erWbNmuZtRAQIcAACI1Nq1a1Xnzp0LavTo0e7VUAYBDgAARM4d4FAdAhwAAIhct27dCHABEOAAAEDknMOo8hzVIcABAAAjOPrmHwEOAAAYIcOonLzgDwEOAAAYIUOnBDh/CHAAACSYjECedx5lovr1c/9tRIcABwBAgh10kFJL/ryFMlAPPuj+24gOAQ4AgAQjwJkrAhwAAPCFAGeuCHAAAMAXApy5IsABAABfCHDm6oEH3H8b0SHAAQCQYAQ4c0WAAwAAvhDgzBUBDgAA+EKAM1cEOAAA4AsBzlwR4AAAgC/VBrg+I7aVLPe6xWrxn+zPcD8vVu7Pl3p+ar1nvSAlnzdqep2nPYoiwAEAAF+qDXC7fPx//lLlXrdYLfi9/Rnu58VKlh10SIs67Ih8tWtnf9f3f7DDs76f+mqnJnXhZY2e9iiKAAcAAHzxE+Bu+LH/8FRtgBs9w3t07OU36sq+LylFgAMAAL7UOsAt+MMWtfc+rQVtM97cmmurRYDTy5yvr/vRjtyRwAMOalWL3rXbb7+vQe23f+HvueOBBuv3yG/t9PUmdcl38kfgnp9Sr9q3tz+n/R5KjZlpf3+fkdsK/lyTF9VZr793085c27kXNakuN+Rft1UEOAAA4IufAHftD3dY4cdZi/5oLy8WyqZ/HOCKhbZi67q/yx3gFr6zRR1wYGvB+ySE7dchH66eHrqtYLn7O3TQk+fOIVQJb9I+662t1us5b9u/e9JC+zc4P+eij98jr3fdtfB75Pc5v6tcEeAAAIAvfgJcsbr6RvvIU7FQFiTAFasvn93kWc/93oMPbVE332kfKfzUvq3qzgcbrOcSNGV9OTInr50BTtof77+94HMe6LFd7b67/fntdlOq/wv2SRey7hXf31nw3cV+R7kiwAEAAF/8BLiyQ6hFQlmQAOc8Ajd7tf05D/YoDFnOcOesE05utpYPm2wfWZPnX+/cqM4+Px8A3QGuVMlyGXr9/An2Z0rbK8vs3yNz8m756Q51ZqfCYNlWEeAAAIAvkQS4FbUJcFJHHtVizVFzr3fJtxs91fXW/O/U3yPz1p54Jn/pEneAc3+GLlk+fm6dNWQ69/9tzR2VO+rzLerBJ7er4/+rWd3X3T6qV2ndf7/7byM6BDgAABKs1gFOru3mDmU9h+XnpAUNcLr9jHPzR7uKfcbDv92uRr2af68ErhHT8kfidLkD3K8HFF6XbtycOmtOnfO7JBjq/wZPfbzsPw4unJNXaRHgAACAL7UOcHqdx3rZw5yXd7HniRULbX4D3NCJdhCToVl5feKpzerT++VPYnjuZXu5nP2q237z7DZrDtuxx9tDoLqcAa7383bQnLnSft+sVfaRw2tvy/95OxxghzU5cUO3Of981RQBDgAA+BJGgJMjXzLUKOv+8Of2usVCm98AJyUnKTjf+51r8kFRqtgdG9yhTsp9IV85SUH/dqk7uhUOi/5mcOEZrvpz5cxc9/e1VQQ4AADgS7UBjqpdEeAAAIAvBDhzRYADAAC+EODMFQEOAAD4QoAzVwQ4AADgCwHOXBHgAACALwQ4c0WAAwAAvkQZ4NyX3/BTHY+xLx+iSy4f4lyuLxos13Rzv1dK7qbgfL+zrrqu8LPCLgIcAADwJcoAp28g76c6f9e+ztuRHVtybXJvVLlmW/s98n+GSgPczx4t/C1y7Tppl3ulut8TVhHgAACAL1EGuGIl9xWdtrTw4rruWvSuffTuU/vm77bgLFn2kwfsQOY3wEn96N4Ga5m7PawiwAEAAF+iDHDOcCTP99hT5e6oIHXzncXvZnDr3Tus5a8sKx70zuzUlPvsIAHuqGNbVPv20f33IMABAABfTAY4ZyCTe5WWOvp1wsnN1tw3d7uuJ57ZXnWAO+yIFnXSac1WHXlUPkTKEUH3e8IqAhwAAPDFZIBzLnvjj942XUf8Z4vnJvTO6jEwH/4qDXDn/d9GdccDDer7P7CP7t31iPeIXNhFgAMAAL7EJcCVapPSIWvSwuI3tr/sika1227VBTjnEOriP9nfHeQkCz9FgAMAAL4kIcDpZe3+HdLcJcueeMYObH4CnNQzY+qt9lmrGEIFAAAxl5QAJyc8yPLnXq4vaNdH5/RrvwFOStq/cRWXEQEAADGXlAAn1fM5O5xJ7f+Z1tzzmSvzR810gCtWsrxcgPv1APu98//X+91hFAEOAAD4EmWAq1VNXbxVPTV0m3p9bXTDnWEUAQ4AAPiSxACXliLAAQAAXwhw5ooABwAAfCHAmSsCHAAA8IUAZ64IcAAAwBcCnLkiwAEAAF8IcOaKAAcAAHwhwJmrBx90/21EhwAHAECCEeDMFQEOAAD4IgHuaxc3UgaKAAcAAICKEeAAAAAShgAHAACQMAQ4AACAhCHAAQAAJAwBDgAAIGEIcAAAAAlDgAMAAEgYAhwAAEDCEOAAAAAShgAHAACQMAQ4AACAhCHAAQAAJAwBDgAAIGEIcAAAAAlDgAMAAEiY/w93/p8xu6D+CQAAAABJRU5ErkJggg==>
## **Definitions**

**MIRA** \= Medlever Image Review Application

**IGRT** \= Image guided radiation therapy

**OLR** \= Offline Review

**OIS**\= Oncology Information System

**Acceptable** \= Status for cases for which the shift vector is small and for which it is determined that the final treatment position was identified sufficiently accurately so that no changes are needed.

**Quick Review** \= Initial status for pre-screened cases that do not meet the **Acceptable** standard. Cases in need of **Quick Review** will be reviewed by the oncologist in MIRA to classify as “Acceptable” or as in need of “**Full Review**” in **OLR**.

**Full Review** \= Status of cases assigned by the oncologist after **Quick Review** in **MIRA** indicating the case requires thorough inspection in **OLR**.

## **Use Case 1: Quick Review – Classify and Annotate Cases**

**Primary Actor:** Reviewer

**Goal:** Efficiently review and classify cases as “Full Review” or “Acceptable,” adding annotations when needed.

**Scope:** MIRA

**Level:** User-goal level

**Trigger:** Reviewer selects the **Quick Review** category from the Active Patient List.

**Pre-condition:** MIRA has already triaged the OLR active patient list into “Acceptable” and “Quick Review” categories.

**Assumptions:** MIRA has access to enough meta data (specifics TBD) to make an accurate initial assessment of “Acceptable” cases.

---

### **Main Flow**

1. Reviewer logs into **MIRA**.

2. **MIRA** displays the **Active Patient List** divided into “Acceptable” and “Quick Review,” sorted by decreasing complexity within each category.

3. Reviewer selects the **Quick Review status filter** in MIRA.

4. **MIRA** launches the **Slide Show** mode for the most complex case from the **Quick Review** list.

5. **MIRA** begins the **Slide Show** for the selected case.

6. Reviewer detects a notable discrepancy in patient setup.

7. Reviewer presses the **Down Arrow** key to classify the current case as needing "**Full Review**" in **OLR**.

8. **MIRA** records the case classification as “**Full Review**” and immediately begins the **Slide Show** for the next case appearing on the **Quick Review** list.

9. Reviewer presses the **Spacebar** to pause **Slide Show** playback.

10. Reviewer uses the arrow keys to navigate to the specific view where the discrepancy was detected.

11. Reviewer adds an annotation to the selected view.

12. Reviewer presses **Spacebar** again to resume **Slide Show**.

13. Reviewer presses **Down Arrow** to classify the case as "**Full Review**."

14. **MIRA** records the “**Full Review**” classification and moves to the next patient case in the list.

**Alternate Flows**

* **AF1 – Cancel Classification:**

  If the reviewer changes their mind before moving to the next patient, they may press **Escape** to open the Patient Navigation Dialog and revert the classification. **MIRA** will return to the paused state for that case.

* **AF2 – Annotation Only (No Classification Change):**  
  If the reviewer adds an annotation but does not change the classification, **MIRA** retains the original category and moves to the next patient automatically at the end of the current patient **Slide Show**.

---

### **Postconditions**

* Case statuses are updated in both the **MIRA** Active Patient List and **OLR/OIS**.

* All annotations are stored in **MIRA** and **OLR** and linked to the specific view/frame within the case.

* Audit log records user actions and timestamps.

## **Use Case 2: Quick Review – Classify Without Annotation**

**Primary Actor:** Reviewer

**Goal:** Reviewer efficiently classifies cases as “**Full Review**” or “**Acceptable**” without pausing or annotating.

**Scope:** **MIRA**

**Trigger:** Reviewer continues **Slide Show process** after completing a previous case.

### **Main Flow**

1. The **Slide Show** for the current patient begins automatically.

2. The **Slide Show** plays to completion without reviewer intervention.

3. At the end of **Slide Show** playback, system displays a prompt:  
   *"Case had no comments. Press 'Up Arrow' to mark as Acceptable, or case will be marked as Full Review."*  
   The message includes a 2-second countdown.

4. Reviewer takes **no action**, allowing the countdown to complete.

5. System classifies the case as “**Full Review**” and starts **Slide Show** for the next patient.

6. Reviewer adjusts **Slide Show** playback speed using **Left/Right Arrow** keyboard shortcuts (Left=slower, Right=faster) but does not annotate or change classification.

7. At the end of **Slide Show** playback, the same countdown message appears.

8. Reviewer again takes no action, and the case is classified as "**Full Review**."

9. **MIRA** advances **Slide Show** to the next patient.

**Postconditions**

* Updated classifications are reflected in **MIRA** and **OLR/OIS**.

* Playback speed adjustments are not persisted between cases unless configured in user preferences.

* All actions are recorded in the audit log.

### **Notes for Development**

* Both Use Cases rely heavily on keyboard shortcuts (**Left/Right Arrow** for playback speed, **Up/Down Arrow** for classification, **Spacebar** for pause/resume, **Escape** for session control).

* Must ensure **low latency** between classification input and system action to maintain review flow.

* The **2-second countdown** prompt must be interruptible by key input.

* Annotations must be timestamped and linked to a specific frame/view for clinical review.

---

## **Use Case 3: Automated Slide Show Preparation (System Use Case)**

**Primary Actor:** MIRA System (automated background process)

**Secondary Actor:** OIS (external system providing treatment completion data)

**Goal:** Automatically detect newly completed treatment sessions and prepare Slide Shows in advance of reviewer access to optimize clinical workflow efficiency.

**Scope:** MIRA Background Processing

**Level:** System-goal level

**Trigger:** Scheduled polling timer (every 10 minutes) or system startup

**Pre-condition:** 
- MIRA system is running and has network connectivity to OIS
- OIS contains completed treatment sessions not yet processed by MIRA
- Slide Show preparation queue has available capacity

**Assumptions:** 
- OIS treatment records can be polled to identify completed sessions (TO BE VERIFIED)
- OIS provides reliable completion detection method (TO BE VERIFIED)

---

### **Main Flow**

1. **MIRA** polling timer triggers every 10 minutes.

2. **MIRA** queries OIS treatment records for newly completed treatment sessions since last polling cycle.

3. **OIS** returns list of completed treatment sessions with patient identifiers and completion timestamps.

4. **MIRA** evaluates each completed session using standard triage logic:
   - Retrieves couch shift data for the session
   - Applies 90% threshold analysis
   - Cases ≤ 90% → Classified as "**Acceptable**" (no Slide Show needed)
   - Cases > 90% → Added to Slide Show preparation queue as "**Quick Review**"

5. **MIRA** begins sequential processing of preparation queue (one Slide Show at a time).

6. For each Quick Review case, **MIRA**:
   - Launches OIS review tool with patient context
   - Captures screen images of relevant views
   - Creates Slide Show with configured timing
   - Marks case as "Slide Show Ready" 

7. **MIRA** logs successful preparation and removes case from preparation queue.

8. **MIRA** continues until preparation queue is empty, then waits for next polling cycle.

### **Alternate Flows**

* **AF1 – Slide Show Preparation Failure:**
  1. If Slide Show creation fails (network error, OIS unavailable, capture failure):
  2. **MIRA** logs the failure and increments retry counter
  3. If retry count < 3: **MIRA** re-queues case for next preparation cycle
  4. If retry count ≥ 3: **MIRA** applies fallback classification:
     - If shift vector data available: Apply 90% threshold (Acceptable or Full Review)
     - If insufficient data: Default to "**Full Review**" for patient safety
  5. **MIRA** logs final classification and removes case from preparation queue

* **AF2 – No New Treatment Sessions:**
  1. If OIS query returns no new completed sessions:
  2. **MIRA** logs "no new cases" and waits for next polling cycle

* **AF3 – OIS Connection Failure:**
  1. If OIS is unavailable during polling:
  2. **MIRA** logs connection failure and waits for next polling cycle
  3. System continues attempting connection every polling cycle

---

### **Postconditions**

* All newly completed treatment sessions have been evaluated and classified
* Quick Review cases have Slide Shows prepared and ready for reviewer access
* All preparation activities are logged with timestamps for audit trail
* System is ready for next polling cycle or immediate reviewer access

### **Notes for Development**

* Slide Show preparation is resource-intensive - process only one at a time
* Retry logic ensures reliability while preventing infinite retry loops
* Fallback classification prioritizes patient safety (defaults to Full Review when uncertain)
* Polling interval is configurable but defaults to 10 minutes for balance between responsiveness and system load
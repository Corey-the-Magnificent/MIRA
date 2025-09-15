# **Introduction**

This document outlines the key user stories for the MIRA project. These user stories are derived directly from the detailed requirements specified in the MIRA\_requirements.md document **\[1\]** and the practical use case scenarios described in the MIRA\_use\_cases.md document **\[2\]**. Each story represents a discrete step or cognitive decision a user, primarily a Radiation Oncologist or Reviewer, will make while interacting with the MIRA system. To improve clarity and alignment with agile development practices, the stories are grouped into thematic epics. Each epic corresponds to a major workflow or system capability (Active Patient List & Categorization, Quick Review, Default Handling, Batch Approval, Video Loop Review, Full Review, Learning & Adaptation, and Integration & Audit). By organizing the stories this way, developers can more easily plan and execute work in structured sprints, ensuring logical progression through the system’s features.

Once complete, the User Stories can be assembled into Use Cases, and the MIRA\_requirements will be updated for consistency.

# **References**

**\[1\]** \= MIRA Requirements Document (MIRA\_requirements.md)  
**\[2\]** \= MIRA Use Cases Document (MIRA\_use\_cases.md)  
**\[UC-010\]** \= Quick Review - Classify and Annotate Cases  
**\[UC-020\]** \= Quick Review - Classify Without Annotation  
**\[UC-030\]** \= Automated Slide Show Preparation

# **Definitions**

# **Active Patient List \-** List of active patients. This term typically refers to patients in the Medlever system, and the requirements add a prefix when referring to any other system, e.g., *OLR Active Patient List*.

**Slide Show** \- A video loop created from a combination of screen shots and video captures of the OLR system in action used to create a consistent method for quickly reviewing cases needing Quick Review.

**Playback** \- The process of running through the Slide Show.

**Record** \- The process of creating the Slide Show.

**Complexity** \- a measure of complexity of a case based on the shift vector, and/or other attributes of the patient setup.

**Acceptable** \- status assigned by MIRA to cases with shift vectors smaller than or equal to 90% of the action level threshold

**Quick Review** \- status assigned by MIRA to cases with shift vectors greater than 90% of the action level threshold

**Full Review** \- status assigned by the Radiation Oncologist during Playback of the Slide Show indicating that the case must be reviewed in OLR.

# **Epics and User Stories**

# **Epic 1: Active Patient List & Case Categorization**

* **US-1010:** As a System, I want to automatically **categorize cases in the Active Patient List** into 'Acceptable,' and 'Quick Review,' based on configured thresholds \[1\].  
* **US-1020:** As a Reviewer, I want to **review the categorized cases in the Active Patient List** \[2\].  
* **US-1030:** As a System, I want to **sort cases by complexity** (shift magnitude) within each category \[1\].

# **Epic 2: System Recording in Preparation for Quick Review**

*(Focus: what the system does automatically to prepare the cases and environment before human review begins)*

* **US-2010:** As a System, I want to **automatically Record a Slide Show** for each case categorized as needing 'Quick Review' \[1\].  
* **US-2020:** As a System, I want to **Record Slide Shows with configurable** Playback timing \[1\].  
* **US-2030:** As a System, I want to **identify and note shift vectors or areas of concern** for easy recall during Playback \[1\].  
* **US-2040:** As a System, I want to **highlight shift vectors or areas of concern** so the Radiation Oncologist can notice them clearly \[1\].

# **Epic 3: Interactive Quick Review Workflow**

*(Focus: what the reviewer/oncologist does while interacting with the system)*

* **US-3010:** As a Reviewer, I want to **view only complex cases in OLR** for full review \[2\]\[1\].  
* **US-3020:** As a Reviewer, I want to **select the 'Slide Show review' option** to Playback cases marked as 'Quick Review' in the Active Patient List \[UC-010\]\[UC-020\].  
* **US-3030:** As a System, I want to **launch a Slide Show for the most complex case** in Quick Review \[UC-010\]\[UC-020\].  
* **US-3040:** As a Reviewer, I want to **review Quick Review cases through Playback of the Slide Show** \[1\].  
* **US-3050:** As a Reviewer, I want to **detect discrepancies in patient setup** while reviewing the Slide Show \[UC-010\].  
* **US-3060:** As a Reviewer, I want to **classify a case as needing 'Full Review'** using a keyboard shortcut \[UC-010\] or GUI control.  
* **US-3070:** As a Reviewer, I want to **classify a case as 'Acceptable'** using a keyboard shortcut \[1\] or GUI control.  
* **US-3080:** As a Reviewer, I want to **pause Slide Show Playback** to investigate a detail \[UC-010\] using a keyboard shortcut \[1\] or GUI control.  
* **US-3090:** As a Reviewer, I want to **navigate to a specific frame or view in the Slide Show** \[2\].  
* **US-3100:** As a Reviewer, I want to **add annotations to the Slide Show** linked to a specific view or frame \[2\].  
* **US-3110:** As a Reviewer, I want to **resume Slide Show Playback** after making notes \[2\] using a keyboard shortcut \[1\] or GUI control.  
* **US-3120:** As a Reviewer, I want to **adjust Slide Show Playback speed** using keyboard shortcuts \[2\]\[1\] or GUI control.  
* **US-3130:** As a Reviewer, I want to **undo a classification** using the Escape key to access Patient Navigation Dialog \[2\].  
* **US-3140:** As a Reviewer, I want to **undo misclassifications** made during rapid playback decisions using the Escape key \[1\].  
* **US-3150:** As a Reviewer, I want to **control Playback** with keyboard shortcuts (Spacebar=pause/resume, Left/Right arrows=speed control, Up/Down arrows=classification) \[1\].
* **US-3160:** As a Reviewer, I want to **add annotations** by pausing with Spacebar, typing annotation text, and saving with Ctrl+Enter \[2\].
* **US-3170:** As a Reviewer, I want to **access Patient Navigation Dialog** with Escape key to restart cases, review decision history, and navigate between patients \[system\].  
* **US-3180:** As a Reviewer, I want the system to remember Playback adjustments within a session \[2\].  
* **US-3190:** As a Reviewer, I want to **notice and assess shift vectors and areas of concern** during Playback \[1\].

# **Epic 4: Default Case Handling**

* **US-4010:** As a System, I want to **prompt the Reviewer for classification** if no action is taken at the end of Playback \[2\].  
* **US-4020:** As a Reviewer, I want the system to **classify a case as 'Full Review' by default** if I allow the timer to run down \[2\].  
* **US-4030:** As a System, I want to automatically **advance to the next patient case** after classification \[2\] of the current patient.  
* **US-4040:** As a System, I want to **enable configuration of the default behavior when the timer runs down**.

# **Epic 5: Batch Approval Gallery (Acceptable Cases)**

* **US-5010:** As a Radiation Oncologist, I want to **batch approve all 'Acceptable' cases** with a single signature \[1\].  
* **US-5020:** As a Radiation Oncologist, I want to **review a gallery layout** showing a representative image from each 'Acceptable' case \[1\].  
* **US-5030:** As a System, I want to **overlay patient ID, treatment site, and shift magnitudes on gallery images** for billing compliance \[1\].  
* **US-5040:** As a System, I want to **organize batch gallery cases** by treatment site when the number of cases exceeds the gallery default size \[1\].  
* **US-5050:** As a System, I want to **provide pagination controls for multiple gallery pages** \[1\].

# **Epic 6: Full Review (Complex Cases)**

*(Focus: user interaction within MIRA to launch and complete OLR sessions)*

* **US-6010:** As a Radiation Oncologist, I want to **see all cases marked as needing 'Full Review' in the Active Patient List** so I can review them efficiently.  
* **US-6020:** As a Radiation Oncologist, I want to **select one patient at a time for Full Review** so I can concentrate on that case.  
* **US-6030:** As a System, I want to **launch the OLR application directly from the MIRA Active Patient List with the selected patient's context** so the oncologist does not need to manually open OLR or search for the case.  
* **US-6040:** As a Radiation Oncologist, I want to **conduct the detailed review inside the OLR application** so I can use its specialized review tools.  
* **US-6050:** As a Radiation Oncologist, I want to **close the OLR session when the review is complete** so the case can be finalized.  
* **US-6060:** As a System, I want to **return the user to the Active Patient List after the OLR session is closed** so the next 'Full Review' case can be launched seamlessly.  
* **US-6070:** As a System, I want to **maintain audit trails and case tracking for all Full Review cases** so the process remains accountable and compliant \[2\]\[1\].

# **Epic 7: System Learning & Adaptation**

* **US-7010:** As a System, I want to **track actual oncologist classification decisions** to improve threshold settings \[1\].  
* **US-7020:** As a System, I want to **adjust the triage thresholds** (from the default 90%) based on oncologist decision patterns when adaptive learning is enabled \[1\].  
* **US-7030:** As an Administrator, I want to **configure whether adaptive learning is enabled** and set safeguards against unsafe threshold drift \[1\].

# **Epic 8: Integration & Audit**

* **US-8010:** As a System, I want to **update case status consistently** in MIRA, OLR, and OIS \[2\]\[1\].  
* **US-8020:** As a System, I want to **store all annotations and link them** to specific frames (maintain context between annotation and image) \[2\].  
* **US-8030:** As a System, I want to **log all reviewer and system actions** with timestamps for auditing \[2\]\[1\].

# **Epic 9: Session & Workflow Control**

* **US-9010:** As a Reviewer, I want to **log into MIRA securely** so that only authorized users can access patient data \[1\].  
* **US-9020:** As a Reviewer, I want to **resume my review session where I left off** so I don't need to start again if interrupted \[1\].  
* **US-9030:** As a Reviewer, I want to **see progress indicators showing the number of cases in each status category** (Active, Quick Review, Full Review, Approved) so I can manage my workload \[1\].

# **Epic 10: Annotation Management & Audit Enhancements**

* **US-10010:** As a Reviewer, I want to **edit or delete annotations before finalizing a case** so I can correct mistakes \[2\].  
* **US-10020:** As a System, I want to **timestamp and author-tag all annotations** so they can be tracked reliably in audits \[1\].  
* **US-10030:** As a System, I want to **transmit annotations from MIRA to OLR** so the Radiation Oncologist can view them during Full Review.

# **Epic 11: Error Handling & Safety**

* **US-11010:** As a System, I want to **default cases to Full Review if an error occurs** so no case is lost due to technical issues \[1\].  
* **US-11020:** As a Reviewer, I want to **confirm irreversible actions (e.g., batch approval)** so I don't make critical mistakes \[1\].

# **Epic 12: Adaptive System Features**

* **US-12010:** As an Administrator, I want to **enable or disable adaptive threshold learning per oncologist** so that training data is controlled \[1\].  
* **US-12020:** As a System, I want to **notify reviewers when thresholds have been adjusted by the learning system** so that decisions are transparent \[1\].

# **Epic 13: Integration & Compliance**

* **US-13010:** As a System, I want to **encrypt all patient data in transit and at rest** so that MIRA complies with HIPAA \[1\].  
* **US-13020:** As a Reviewer, I want to **access OIS-linked cases directly from MIRA** so I can switch seamlessly between systems \[1\].  
* **US-13030:** As a System, I want to **generate billing-compliance documentation** when batch approvals are signed \[1\].


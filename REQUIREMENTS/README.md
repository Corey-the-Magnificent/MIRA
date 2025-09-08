**Medlever Image Review Agent (MIRA) Project**

This directory contains key documentation for the **MIRA** **Project**. The project aims to streamline the initial review and triage of IGRT sessions into case ‘acceptable’ and case needs ‘full review’ categories. MIRA should enhance clinical workflow efficiency and enable radiation oncologists to prioritize complex cases.

**Directory Structure and File Descriptions**

This directory is organized to provide a clear overview of the system's requirements, visual representations, and specific use case scenarios.

* **README** (This file): Provides an overview of the project and describes the purpose and interrelationships of the files within this directory.

* **MIRA\_requirements.md**: This is the core Software Requirements Specification (SRS) document for MIRA. It details the functional and non-functional requirements of the system, including its purpose, scope, product functions, user classes, operating environment, and various system features (e.g., job queue management, data access, analysis and triage, batch approval, video loop review, machine learning, and integration). This document serves as the authoritative source for the system's technical specifications.

* **MIRA\_diagrams.pptx**: This is a PowerPoint presentation intended to house visual representations and diagrams to improve understanding of the MIRA requirements. This file is crucial for understanding the high-level architecture and workflows at a glance, complementing the detailed textual descriptions in MIRA\_requirements.

* **MIRA\_use\_cases.md**: This document provides detailed use cases for MIRA, specifically focusing on the "Quick Review" process within Medlever. It defines key terms like "Acceptable," "Quick Review," and "Full Review," and outlines the step-by-step interactions for classifying and annotating cases. This document is essential for understanding user interactions and validating the system's functionality from a user perspective.

* **MIRA\_user\_stories.md**: This document provides detailed user stories, each describing a specific cognitive task a user will encounter while interacting with MIRA. These stories break down the user journey into actionable steps, offering a granular view of user needs and expectations, which complements the broader use cases by focusing on individual interactions and motivations.

**How These Files Support One Another**

These documents are designed to work together to provide a comprehensive understanding of the MIRA Project:

1. **MIRA\_requirements.md** **as the Foundation:** This document is the primary source of truth for all system requirements. It meticulously outlines what the system *shall* or *should* do.

2. **MIRA\_user\_stories.md** **as Building Blocks for User Journeys:** This document delves into the granular, specific cognitive tasks users will perform. These individual user stories act as the fundamental building blocks that can be assembled and sequenced to form the larger, more comprehensive use cases outlined in MIRA\_use\_cases.md. Each user story is directly supported by and traceable back to the functional and non-functional requirements detailed in the MIRA\_requirements.md, ensuring that every user interaction addresses a defined system need.

3. **MIRA\_diagrams.pptx** **for Visual Clarity:** The diagrams in this PowerPoint presentation visually represent the workflows and system architecture described in the MIRA\_requirements.md. These visuals help to quickly grasp complex concepts and provide a high-level overview before delving into the granular details.

4. **MIRA\_use\_cases.md** **for Detailed User Interaction:** This document expands upon specific functional requirements outlined in the MIRA\_requirements.md.

**Inter-relationship Summary:**

* The **MIRA\_requirements.md** defines *what* needs to be built.

* The **User Stories (MIRA\_user\_stories.md)** provide a detailed, granular perspective on individual user tasks and motivations, directly informing the development of the larger use cases and ensuring alignment with the MIRA\_requirements.md.

* The **Diagrams (MIRA\_diagrams.pptx)** provide visual summaries and architectural overviews of the concepts described in the MIRA\_requirements.md.

* The **Use Cases (MIRA\_use\_cases.md)** elaborate on *how* users will interact with specific functionalities detailed in the MIRA\_requirements.md, offering concrete examples of the user experience.

Together, these documents form a robust set of resources for the development, testing, and deployment of the MIRA Project.


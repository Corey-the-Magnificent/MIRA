# MIRA Terminology Review

## Analysis Summary

After analyzing all documentation, I've identified several terminology inconsistencies that need standardization. The analysis is based on the newly added standard definitions in MIRA_requirements.md.

## Standard Definitions (Reference)
- **Review:** General term for any examination or assessment of patient case data
- **Acceptable:** Case status (within 90% of action level threshold) - candidates for batch approval
- **Quick Review:** Case status (borderline cases >90% threshold) - requires Slide Show assessment
- **Full Review:** Case status (complex cases) - requires detailed examination in OLR
- **Slide Show:** The interactive video loop process for reviewing Quick Review cases

## Terminology Inconsistencies Found

### 1. Video Loop vs Slide Show vs Triage Slide Show

| Term Used | Document | Line/Context | Potentially Conflicts With | Suggested Fix |
|-----------|----------|--------------|---------------------------|---------------|
| "video loops" | MIRA_requirements.md | Line 19, 81, 165, 193, 197 | "Slide Show" (standard term) | Replace with "Slide Show" | ACCEPT
| "Video Loop Review" | MIRA_requirements.md | Section 3.5 title | "Slide Show" process | Change to "Slide Show Review" | ACCEPT
| "Triage Slide Show" | MIRA_user_stories.md | Line 16, 42-67 (multiple) | "Slide Show" (standard term) | Replace with "Slide Show" | ACCEPT
| "interactive video loops" | MIRA_requirements.md | Line 19 | "Slide Show" process | Replace with "Slide Show" | ACCEPT
| "video loop creation" | MIRA_requirements.md | REQ-047, REQ-049, REQ-071 | "Slide Show" creation | Replace with "Slide Show creation" | ACCEPT
| "video loop cases" | MIRA_requirements.md | REQ-032 | "Quick Review cases" | Replace with "Quick Review cases" | ACCEPT
| "video playback" | MIRA_requirements.md | REQ-033, REQ-074, REQ-075 | "Slide Show playback" | Replace with "Slide Show playback" | ACCEPT

### 2. Review Status Inconsistencies

| Term Used | Document | Line/Context | Potentially Conflicts With | Suggested Fix |
|-----------|----------|--------------|---------------------------|---------------|
| "review (greater than 90%...)" | MIRA_requirements.md | REQ-011, REQ-016 | "Quick Review" (standard status) | Replace with "Quick Review" | ACCEPT
| "borderline cases" | MIRA_requirements.md | Line 197 | "Quick Review cases" | Replace with "Quick Review cases" |  ACCEPT
| "Review Cases" | MIRA_requirements.md | Section 3.5 title | "Quick Review" | Change to "Quick Review Cases" | ACCEPT
| "complex cases" | MIRA_requirements.md | Line 231 | "Full Review cases" | Replace with "Full Review cases" | ACCEPT
| "detailed review" | MIRA_requirements.md | REQ-035, REQ-037, REQ-038, etc. | "Full Review" | Replace with "Full Review" | ACCEPT
| "needs detailed review" | MIRA_requirements.md | REQ-030 keyboard shortcut | "needs Full Review" | Replace with "needs Full Review" | ACCEPT
| "Complex Cases" | MIRA_requirements.md | Section 3.6 title | "Full Review Cases" | Change to "Full Review Cases" | ACCEPT
| "Detailed Review Queue" | MIRA_requirements.md | Section 3.6 title | "Full Review Queue" | Change to "Full Review Queue" | ACCEPT

### 3. Process vs Status Confusion

| Term Used | Document | Line/Context | Potentially Conflicts With | Suggested Fix |
|-----------|----------|--------------|---------------------------|---------------|
| "Quick Review sequence" | MIRA_use_cases.md | Line 92 | Process vs status confusion | Use "Slide Show process" | ACCEPT
| "Quick Review option" | MIRA_use_cases.md | Line 41, 52 | Process vs status confusion | Use "Slide Show review" or "Quick Review status filter" | ACCEPT
| "review borderline cases" | MIRA_user_stories.md | Line 54 | Process description | Use "review Quick Review cases" | ACCEPT

### 4. Use Case Logic Issues

| Term Used | Document | Line/Context | Potentially Conflicts With | Suggested Fix |
|-----------|----------|--------------|---------------------------|---------------|
| Step 5 vs Step 8 logic | MIRA_use_cases.md | Use Case 2, lines 106-112 | Contradictory defaults | Clarify: Step 5 should mark as "Acceptable" by default, Step 8 is different case |
| "Full Review" then "Acceptable" | MIRA_use_cases.md | Use Case 2 flow | Inconsistent logic | Fix logic: default should be consistent | MAKE THE DEFAULT FAULT-TOLERANT, SO DEFAULT TO "Full Review".  Add a requirement that the default setting is "Full Review" but the user may configure the system to default behavior to "Acceptable".

### 5. External Reference Issues

| Term Used | Document | Line/Context | Potentially Conflicts With | Suggested Fix |
|-----------|----------|--------------|---------------------------|---------------|
| Google Docs links | MIRA_user_stories.md | Lines 3, 10 | Document self-containment | Remove external links or embed content | REMOVE EXTERNAL LINKS
| "MIRA_requirements.docx" | MIRA_user_stories.md | Line 3 | Actual filename | Replace with "MIRA_requirements.md" | ACCEPT

### 6. Capitalization Inconsistencies

| Term Used | Document | Line/Context | Potentially Conflicts With | Suggested Fix |
|-----------|----------|--------------|---------------------------|---------------|
| "full review" (lowercase) | MIRA_requirements.md | Multiple requirements | "Full Review" (capitalized) | Standardize capitalization | ACCEPT
| "acceptable" (lowercase) | MIRA_requirements.md | Multiple requirements | "Acceptable" (capitalized) | Standardize capitalization | ACCEPT

### 7. Keyboard Shortcut Terminology

| Term Used | Document | Line/Context | Potentially Conflicts With | Suggested Fix |
|-----------|----------|--------------|---------------------------|---------------|
| "Undo keybinding" | MIRA_use_cases.md | Line 69 | Unspecified shortcut | Define specific key combination |
| "keybindings" vs "keyboard shortcuts" | Multiple | Various | Inconsistent terminology | Standardize on "keyboard shortcuts" |

## Implementation Status

### ✅ COMPLETED (2025-09-08)

**All terminology standardization has been successfully implemented across all documents:**

1. **✅ Standardize Process Terms**: Replaced all "video loop", "Triage Slide Show" with "Slide Show" - COMPLETED
   - 16 requirements updated in MIRA_requirements.md
   - 13 user stories updated in MIRA_user_stories.md
   - Section headers and glossary updated

2. **✅ Fix Status Names**: Use "Quick Review", "Acceptable", "Full Review" consistently - COMPLETED
   - 12 requirements standardized
   - Three-tier triage definition updated
   - All section headers corrected

3. **✅ Resolve Use Case Logic**: Fix contradictory steps in Use Case 2 - COMPLETED
   - Added REQ-073 for fault-tolerant default behavior
   - Fixed Use Case 2 logic to consistently default to "Full Review"
   - Updated prompt messaging

4. **✅ Standardize Capitalization**: Use consistent capitalization for all status terms - COMPLETED
   - All status references now properly capitalized
   - Glossary and requirements updated

5. **✅ Fix Section Headers**: Update section titles to use standard terminology - COMPLETED
   - "Video Loop Review" → "Slide Show Review"
   - "Detailed Review Queue" → "Full Review Queue"
   - All section headers updated

6. **✅ Remove External Links**: Embed content or remove Google Docs references - COMPLETED
   - All Google Docs links removed from MIRA_user_stories.md
   - References updated to point to local .md files

7. **✅ Standardize Input Terms**: Use "keyboard shortcuts" consistently - COMPLETED
   - "keybindings" replaced with "keyboard shortcuts"

8. **✅ Define Comprehensive Keyboard Shortcuts**: Specify exact key combinations - COMPLETED
   - Complete keyboard shortcut system designed and implemented
   - Context-aware shortcuts (playback vs navigation modes)
   - REQ-030 updated with full shortcut specification  
   - REQ-035A added for Patient Navigation Dialog
   - Keyboard Shortcuts Reference section added to requirements
   - All use cases and user stories updated

### ⏳ DEFERRED

*No items currently deferred*

## Original Priority Recommendations (COMPLETED)

### High Priority (Critical for Development)
1. **Standardize Process Terms**: Replace all "video loop", "Triage Slide Show" with "Slide Show"
2. **Fix Status Names**: Use "Quick Review", "Acceptable", "Full Review" consistently
3. **Resolve Use Case Logic**: Fix contradictory steps in Use Case 2

### Medium Priority (Important for Clarity)
4. **Standardize Capitalization**: Use consistent capitalization for all status terms
5. **Fix Section Headers**: Update section titles to use standard terminology
6. **Define Keyboard Shortcuts**: Specify exact key combinations

### Low Priority (Documentation Quality)
7. **Remove External Links**: Embed content or remove Google Docs references
8. **Standardize Input Terms**: Use "keyboard shortcuts" consistently

## Affected Requirements

The following requirements contain terminology that should be updated:
- REQ-011, REQ-015, REQ-016, REQ-017 (status terminology)
- REQ-026, REQ-030, REQ-032, REQ-033 (process terminology)
- REQ-035, REQ-037, REQ-038 (detailed review → Full Review)
- REQ-047, REQ-049, REQ-071, REQ-074, REQ-075 (video loop → Slide Show)

## Implementation Notes

When implementing these changes:
1. Update all documents simultaneously to maintain consistency
2. Review section headers and titles after terminology changes
3. Ensure keyboard shortcuts are clearly defined with specific key combinations
4. Verify that status names match exactly across all documents
5. Test that use case logic flows correctly after fixes
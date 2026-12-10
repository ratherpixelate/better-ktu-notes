# Contributing to BetterKTUNotes

Thank you for helping improve syllabus-aligned notes for the **KTU 2024 Scheme (B.Tech)**!

## How You Can Contribute

1. **Reporting Errors & Missing Topics**:
   - Open an issue using the structured templates under `.github/ISSUE_TEMPLATE/` (or click **Report an Error** directly from any module note page):
     - **Report Wrong Content / Typo** (`wrong-content.yml`) for formula mistakes, OCR typos, or diagram fixes.
     - **Report Missing Syllabus Topic** (`missing-topic.yml`) when a KTU 2024 Scheme syllabus line is missing.
     - **Request New Semester or Subject** (`new-subject-request.yml`) to prioritize upcoming semesters (`S1`–`S8`) and branches.
2. **Data & Content Structure**:
   - Per-semester metadata (subjects, branch tags, credits, sources, `lastUpdated`, `syllabusVersion`, and module entries) lives in `content/semesters/s1.json` through `s8.json`.
   - Module HTML fragments live in `content/notes-html/` with grouped TOC definitions in `content/toc-data.json`.
   - Run `node scripts/build-search-index.mjs` (also executed via `prebuild`) after updating module content.
3. **Format Guidelines**:
   - Keep notes concise, syllabus-aligned, and free of textbook filler or personal/course-specific notes.
   - Use crisp, readable ASCII/SVG block diagrams where applicable.
   - Mark University PYQs and formal definitions clearly.

## Rights & Ownership

All published notes, diagrams, and site source code remain **All Rights Reserved** by BetterKTUNotes (`ratherpixelate`). See [LICENSE](LICENSE) for details. By submitting a pull request or issue suggestion, you agree that any accepted contribution may be published under the same project terms.

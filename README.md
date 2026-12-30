# PU Grading System — v1.3

A free, independent GPA (SGPA), CGPA, target CGPA and CGPA-to-percentage calculator for Pokhara University students.

**Production site:** [pu-grading-system.netlify.app](https://pu-grading-system.netlify.app)

## What's new in v1.3

- Simple entry-mode controls: **Manual entry** or **By programme**. Programme, curriculum and semester are separate selections; the curriculum selector only appears for programmes with multiple published versions.
- Expanded coverage: 96 semester presets across 9 undergraduate programmes and 12 published curriculum versions.
- CGPA and Target CGPA tabs within the existing CGPA page. Linking a completed CGPA uses full internal precision rather than its rounded display. While linked, current values automatically follow the calculation. Unlink to enter transcript figures manually.
- Suggests next-semester credits when a complete, consecutive curriculum preset is linked. Suggestions remain editable.
- Partial GPA/CGPA clearly labelled; an incomplete (I) course is not treated as a zero-point F. Fill all rows or remove unused rows before copying a complete result.
- Confirmations protect entered grades and customised rows before replacement, deletion or reset. Changing selections or entry mode alone does not replace rows.
- Stable semester numbers; adding a semester fills the first missing semester number. Shared programme preference without automatically overwriting drafts on another calculator.
- More compact result cards, sticky desktop results, labelled mobile subject rows, compact mobile result bar, accessible native inputs, theme support and simplified CSS.
- Existing calculator drafts, theme, published conversion data and SEO-friendly routes are preserved.

## Calculators

- [GPA Calculator](https://pu-grading-system.netlify.app/): credit-weighted semester GPA. **Add to CGPA** sends a completed SGPA and its credits to the CGPA page.
- [CGPA Calculator](https://pu-grading-system.netlify.app/cgpa/): cumulative, credit-weighted GPA and target SGPA calculator.
- [CGPA to Percentage Converter](https://pu-grading-system.netlify.app/cgpa-to-percentage/): published equivalence table, 2.00–4.00.

HTML, CSS and JavaScript only. No account, backend, third-party runtime dependencies or database required. Inputs and theme are stored locally in the browser.

## Programme and semester presets

All eight semesters are included for each listed curriculum. The version labels distinguish the actual published course tables, not a guarantee of the curriculum applicable to a particular admission year.

| Programme | Published curriculum | Credits |
|---|---|---:|
| [BE Computer Engineering](https://pu.edu.np/becomputer/) | Earlier MTH 112 table | 137 |
| [BE Software Engineering](https://pu.edu.np/besoftware/) | Earlier MTH 112 table | 133 |
| [BE Civil Engineering](https://pu.edu.np/becivil/) | Earlier MTH 112 table | 136 |
| [BE Civil Engineering](https://soe.pu.edu.np/wp-content/uploads/sites/3/2025/11/BE-Course-Code-2022.xlsx-BE-Civil.pdf) | 2022 curriculum | 129 |
| [BE Electrical & Electronics Engineering](https://pu.edu.np/beele/) | Earlier MTH 112 table | 137 |
| [BE Electrical & Electronics Engineering](https://soe.pu.edu.np/wp-content/uploads/sites/3/2025/11/BE-Course-Code-2022.xlsx-Ele.pdf) | 2022 curriculum | 129 |
| [BE Information Technology](https://soe.pu.edu.np/wp-content/uploads/sites/3/2025/11/BE-Course-Code-2022.xlsx-BEIT.pdf) | 2022 curriculum | 129 |
| [BE Mechanical Engineering](https://soe.pu.edu.np/wp-content/uploads/sites/3/2025/11/Mechanical-Engineering_Course-Structure.pdf) | 2024 curriculum | 130 |
| [BBA](https://sob.pu.edu.np/index.php/?id=9&r=programs%2Fprogramdetails) | Earlier ENG 101 table | 120 |
| [BBA](https://sob.pu.edu.np/images/publication/publication1753093518.pdf#page=16) | 2025 prospectus, ENG 110 | 120 |
| [BBA Banking & Insurance](https://sob.pu.edu.np/index.php/?id=10&r=programs%2Fprogramdetails) | Earlier ENG 101 table | 120 |
| [BBA Finance](https://sob.pu.edu.np/images/publication/publication1753093518.pdf#page=19) | 2025 prospectus, ENG 110 | 120 |

The associated curriculum source is linked in the preset panel. Check subject and credit details against your transcript; elective titles and all credit values can be edited. Manual entry supports other programmes, unlisted revisions (including newer Computer/Software revisions not included here) and graduate students.

The School of Engineering’s [2022 Computer Engineering PDF](https://soe-dev.pu.edu.np/wp-content/uploads/sites/3/2025/11/BE-Course-Code-2022.xlsx-Comp.pdf) lists 17 credits in Semester VII course rows but prints a 14-credit subtotal. That conflicting revision is deliberately not offered as a preset until its credits can be confirmed.

For the earlier BE Computer Engineering course table, first-semester Mechanical Workshop is 1 credit and the semester comprises 16 credits. The reported student case with 39.10 honor points yields 2.44 SGPA, and is covered by an automated regression test.

## Target CGPA method

Required next-semester SGPA = (desired CGPA × (completed credits + upcoming credits) − current honor points) ÷ upcoming credits.

The calculator rounds a feasible minimum upward to two decimals and reports an unreachable target if even a 4.00 SGPA is insufficient. Manual example: 2.80 current CGPA, 60 completed credits, 18 upcoming credits and 3.00 target requires at least 3.67 SGPA.

When linked, the calculator uses the unrounded average from the entered semester SGPAs and counted credits. For instance, a 2.44 SGPA at 16 credits and a 3.11 SGPA at 17 credits yield a displayed 2.79 CGPA; with 16 upcoming credits and a 3.00 target, the required next SGPA is 3.45, not 3.44.

The calculation remains an estimate: semester SGPAs may themselves have been rounded on the transcript. Retakes, excluded courses, grade replacement and university progression rules can change official results.

## Run locally

Open the project folder in VS Code and serve the root using Live Server (or another static HTTP server). Start at the root URL. Direct calculator paths require a static HTTP server.

## Deployment

Use the existing GitHub repository and Netlify project. Production branch: main. No build command. Publish directory: `.`. Copy release files into the existing checkout without replacing its `.git` directory. Review changes, commit and push to trigger continuous deployment.

## Tests

With Node.js installed, run the dependency-free automated suites:

```bash
node tests/calculations.test.js
node tests/render-smoke.test.js
node tests/seo.test.js
node tests/presets-target.test.js
node tests/presets-ui.test.js
```

These verify grading, all 201 percentage table entries, all semester credit totals, user-reported 2.44 result, rounding/target precision, incomplete grades, data preservation, shared preferences, routes and metadata. DOM-stub tests verify event logic rather than visual rendering.

Optional real-browser check (development only; Playwright is not needed to deploy the website):

```bash
npm install --no-save --no-package-lock playwright
npx playwright install chromium
node tests/browser-smoke.js
```

This checks Chromium workflows, viewport overflow, mobile navigation and dark mode. A browser executable was unavailable in the build environment, so this optional suite is included for local execution and has not yet been run there. Test real transcripts and Safari/Android/iOS layouts before public release.

## Academic references

- [Pokhara University Academic System](https://pu.edu.np/examination/academic-system/)
- [CGPA to Percentage Conversion Table](https://sob.pu.edu.np/images/publication/publication1596020277.pdf)
- Programme-specific curriculum sources above.

Independent student tool. For academic reference only. Not an official result.

**Developer: [Bishal Roka](https://github.com/bishal-roka1010)**

© 2026 Bishal Roka. All rights reserved.

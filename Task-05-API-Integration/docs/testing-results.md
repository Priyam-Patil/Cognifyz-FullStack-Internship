# Taskly testing results

Verification date: **2 December 2026**. Results below describe actual executions, not a proposed checklist. The repeatable browser script records its completion timestamp, runtime and browser version in [browser-results.json](browser-results.json).

## Automated tests

Command: `npm test` — Node.js built-in test runner, native Fetch and assertions. **9 tests passed; 0 failed, skipped or cancelled.** Five tests exercise actual HTTP behavior; four test validation functions. Each HTTP fixture creates its own array and listens on an ephemeral local port. Tests close their servers afterward.

The final run output is saved in [automated-test-results.txt](automated-test-results.txt). The final browser run completed **26 grouped checks** successfully; [browser-results.json](browser-results.json) contains the exact checks, responses and 15 audit results.

| Test                                                                                              | Result |
| ------------------------------------------------------------------------------------------------- | ------ |
| Full HTTP CRUD lifecycle, unique IDs, preserved identity and creation date, advancing update date | Pass   |
| HTTP validation rejects invalid types, fields, enums, dates, malformed and oversized bodies       | Pass   |
| HTTP missing resources, invalid IDs, malformed URL encoding and unknown routes                    | Pass   |
| Unexpected server exception returns safe JSON 500                                                 | Pass   |
| A fresh server store restores seeds and discards earlier mutations                                | Pass   |
| Text normalization and optional fields                                                            | Pass   |
| Missing, wrong-type, unknown and out-of-range fields                                              | Pass   |
| Strict calendar dates and UUID format                                                             | Pass   |
| Status-only patch validation                                                                      | Pass   |

The intentional 500 test logs `Unexpected server error: Private implementation details` on the server. Its HTTP response is checked to contain only the generic public error envelope; that log is expected test evidence, not a failed test.

## Endpoint verification with actual HTTP requests

All rows below are exercised against listening Express servers, using JSON request and response bodies. These tests do not call route functions directly.

| Request / condition                                                    | Observed status | Result                                                  |
| ---------------------------------------------------------------------- | --------------- | ------------------------------------------------------- |
| GET `/api/tasks`                                                       | 200             | Array in success envelope                               |
| GET `/api/tasks/:id`                                                   | 200             | Matching task object                                    |
| POST valid task                                                        | 201             | Generated unique UUID and ISO timestamps                |
| PUT valid full editable task                                           | 200             | Editable values changed; ID and creation date preserved |
| PATCH status to Completed and back to Pending                          | 200             | Status changed; other editable data preserved           |
| DELETE existing task                                                   | 200             | ID and confirmation message; subsequent GET is 404      |
| GET, PUT, PATCH, DELETE nonexistent valid UUID                         | 404             | Consistent error envelope                               |
| GET, PUT, PATCH, DELETE invalid ID                                     | 400             | Invalid-ID message                                      |
| POST/PUT missing fields, blank/long title, wrong description type      | 400             | Rejected without changing stored data                   |
| POST/PUT unsupported priority, category or status                      | 400             | Field validation errors                                 |
| POST/PUT impossible dates, including non-leap February 29 and April 31 | 400             | Invalid-date error                                      |
| POST/PUT unknown fields, including attempted ID injection              | 400             | Unsupported fields rejected                             |
| PATCH missing/invalid/non-string status or extra title field           | 400             | Status-only contract enforced                           |
| Missing JSON body or text/plain mutation payload                       | 400             | JSON object/content type required                       |
| Malformed JSON                                                         | 400             | Safe parse-error response                               |
| Body larger than 16 KB                                                 | 413             | Size-limit response                                     |
| Unknown API route                                                      | 404             | JSON route-not-found response                           |
| Invalid URL percent encoding                                           | 400             | Safe invalid-encoding response                          |
| Deliberately throwing store getter                                     | 500             | Generic JSON error; no internal detail or stack         |

Successful calls consistently return `{ success: true, data: ... }`. Errors consistently return `{ success: false, message, errors }`. Tests verify these structures and status codes. Separate create calls return different IDs. PUT and PATCH timestamps are checked to advance even for closely spaced requests.

## Actual browser workflows

Command: `npm run test:browser`. Executed in **headless Microsoft Edge (Chromium), version 151.0.4129.59**, on Windows, using Playwright. Installed application/test versions: Node.js **26.13.1**, Express **5.3.0**, Playwright **1.65.2**, axe helper **4.14.1**. The lockfile records the resolved dependencies.

The browser script starts the application on port 3005 and stops it in `finally`, including when an assertion fails. It exercises:

| Workflow                             | Actual result                                                                                                      |
| ------------------------------------ | ------------------------------------------------------------------------------------------------------------------ |
| Initial GET and dashboard            | 4 API tasks, 3 pending, 1 complete, 25% completion                                                                 |
| Blank form submission                | Error displayed and title marked invalid; no task created                                                          |
| Create                               | POST followed by GET; new task appears; total becomes 5                                                            |
| Edit                                 | PUT followed by GET; updated title appears                                                                         |
| Complete and return to pending       | PATCH calls; completed count becomes 2 then 1                                                                      |
| Browser refresh                      | Current edited server data reloads                                                                                 |
| Search, filters and sorting          | Description search, priority/status filters, no-match state, clear filters, due date and oldest-first verified     |
| Delete cancellation and confirmation | Cancel keeps the task; confirmed DELETE removes it; total returns to 4                                             |
| Keyboard/dialog interaction          | Enter opens, Tab/Shift+Tab remain in dialog, Escape closes, focus returns to opener                                |
| Slow GET                             | Visible loading indicator; refresh disabled while request is pending                                               |
| Failed fetch and create              | Deliberately aborted browser requests show errors, preserve existing cards and entered form values; retry succeeds |
| Failed edit/status/delete            | Controlled HTTP 400 responses preserve the rendered tasks and edit values; errors remain visible                   |
| Empty workspace                      | Controlled empty GET response shows the fresh-start state and zero totals                                          |
| Safe user text                       | HTML-like title is rendered literally; no image/script element is inserted                                         |
| Real stopped server                  | Stopping the process produces a connection error; restarting and retrying recover                                  |
| Actual process restart               | A newly created sentinel disappears; four fresh seed tasks and different UUIDs return                              |
| Network/JSON inspection              | GET, POST, PUT, PATCH and DELETE successful requests and response bodies captured                                  |
| Console and assets                   | No unexpected JavaScript console errors, uncaught page errors or failed assets                                     |
| Links and icon                       | Header link, skip link and local favicon resolve                                                                   |

Expected console errors from deliberately aborted requests, refused connections and rejected writes are excluded from the unexpected-error assertion. The controlled empty response and rejection tests exercise frontend behavior; actual server validation is covered separately by HTTP tests.

## Responsive browser results

These are actual browser viewport tests, not resized image exports. All five full-page screenshots were also visually inspected. The script checks page overflow, dialog width, reachable submit controls and footer non-overlap at each size. Additional assertions verify the exact footer text, bottom placement on an empty short page and the initial completion progress value. All nine automated tests and 26 grouped browser checks were preserved.

| Viewport    | Dashboard                                                    | Task and delete dialogs            | Screenshot                            |
| ----------- | ------------------------------------------------------------ | ---------------------------------- | ------------------------------------- |
| 1440 × 1100 | 4 summary columns, 3 task columns; no horizontal overflow    | Fits, keyboard usable              | [1440px](screenshots/taskly-1440.png) |
| 1024 × 1100 | 4 summary columns, 2 task columns; toolbar wraps             | Fits, keyboard usable              | [1024px](screenshots/taskly-1024.png) |
| 768 × 1100  | 4 summary columns, 2 task columns; no horizontal overflow    | Fits, keyboard usable              | [768px](screenshots/taskly-768.png)   |
| 390 × 900   | 2 summary columns, 1 task column; full-width new-task button | Fits, actions reachable            | [390px](screenshots/taskly-390.png)   |
| 320 × 900   | 2 summary columns, 1 task column; text wraps                 | Fits, internal scrolling available | [320px](screenshots/taskly-320.png)   |

Additional capture: [390px task dialog](screenshots/taskly-dialog-390.png). Full-page image heights exceed the viewport height because they include the scrollable document.

## Accessibility verification

axe scans use WCAG 2.0/2.1 A and AA tags on the dashboard, task dialog and delete dialog at each viewport: **15 scans, zero reported violations**. This does not establish complete WCAG conformance.

Keyboard tests cover dialog opening, focus cycling in both directions, Escape and restoration to New task after closing and after successful form submissions. Labels, live regions, text status names, progress semantics, focus CSS and the skip link are present. The stylesheet disables animation and transitions for `prefers-reduced-motion`; browser runs use the reduced-motion preference.

Measured contrast uses WCAG relative luminance calculations. axe also checks rendered text contrast.

| Foreground / background              | Ratio   | Threshold |
| ------------------------------------ | ------- | --------- |
| Heading `#0F172A` / white            | 17.85:1 | 4.5:1     |
| Page secondary `#5B6B82` / `#F4F8FC` | 5.08:1  | 4.5:1     |
| Card secondary `#64748B` / white     | 4.76:1  | 4.5:1     |
| White / ocean blue `#0369A1`         | 5.93:1  | 4.5:1     |
| White / hover blue `#075985`         | 7.56:1  | 4.5:1     |
| Success `#047857` / `#ECFDF5`        | 5.21:1  | 4.5:1     |
| Pending `#B45309` / `#FFF7ED`        | 4.73:1  | 4.5:1     |
| White / delete `#DC2626`             | 4.83:1  | 4.5:1     |
| Blue tag `#0369A1` / `#F0F9FF`       | 5.57:1  | 4.5:1     |

Form-control boundaries use the darker `#7B8DA5` rather than decorative card-border gray; they measure **3.39:1** against white, exceeding the 3:1 non-text contrast threshold.

Earlier implementation checks corrected low contrast of secondary text on the page (4.45:1), accessible names missing visible status words, and backward keyboard focus cycling at the dialog boundary. Final quality verification preserved these improvements and found no new application defects.

## Limits and repeatability

- No manual NVDA, JAWS, VoiceOver, speech-control or braille review was performed. Live announcements and screen-reader experience need human verification.
- Responsive tests emulate desktop viewport sizes. Physical touch devices, iOS Safari, Firefox and other browsers were not tested.
- Browser zoom, high-contrast operating-system modes, large-volume performance and multi-user concurrency were not tested.
- The loading check delays a real request; empty and selected rejection states use controlled HTTP responses. A separate actual process-stop test verifies a real unavailable server.
- The app is deliberately temporary and shared. Persistence, accounts and conflict resolution are outside the internship scope.
- The final local preview server was stopped. The application has not been deployed. Git history records the repository submission separately from these local test results.

To repeat: stop any manual preview, run `npm test`, then `npm run test:browser`. Inspect the regenerated JSON and screenshots before updating claims in this report.

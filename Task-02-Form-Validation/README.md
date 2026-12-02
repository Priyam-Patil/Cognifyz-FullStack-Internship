# Gather — Event Registration System

Cognifyz Technologies · Full Stack Development Internship · Level 1, Task 2.

A light indigo-and-white event registration app built with Node.js, Express, EJS, CSS and vanilla JavaScript. All events and listed participants are fictional. Use fictional details for demonstrations.

## Run locally

Install Node.js 22 or newer (includes npm), then open a terminal in this folder:

```powershell
npm ci
npm start
```

Open http://127.0.0.1:3002 (or http://localhost:3002). Port 3002 keeps this project separate from other local projects that may use 3000. Stop with `Ctrl+C`. `npm install` can be used for the first installation; `npm ci` installs the exact versions in the committed lockfile. To restart automatically while editing, use `npm run dev`.

## Project structure

```text
Task-02-Form-Validation/
├── data/
│   └── demo-participants.js
├── lib/
│   └── validation.js
├── docs/screenshots/
├── public/
│   ├── css/styles.css
│   └── favicon.svg
├── test/
│   └── registration.test.js
├── views/
│   ├── partials/
│   │   ├── header.ejs
│   │   └── footer.ejs
│   ├── register.ejs
│   ├── participants.ejs
│   ├── success.ejs
│   └── message.ejs
├── .gitignore
├── package.json
├── package-lock.json
├── README.md
└── server.js
```

`node_modules/` appears after installation and is excluded from Git.

## How it works

1. `GET /` renders the registration form using EJS. Reusable CSS supplies the layout; small inline `style` attributes demonstrate inline CSS.
2. The inline `<script>` in `register.ejs` gives feedback as fields are edited or left, without showing errors for untouched fields. Valid fields display a check mark and “Looks good.” Submitting checks all seven fields and focuses the first invalid input. The `novalidate` attribute allows these custom messages to replace browser-native popups. Required attributes, semantic labels and accessible error associations remain in the markup.
3. `POST /register` always runs the independent validator in `lib/validation.js`. Browser JavaScript is convenience, never the security boundary. This validator also rejects arrays and objects instead of trusting crafted request data.
4. Invalid requests receive HTTP 422 and the same form with escaped, preserved values, field errors and a summary. Unsupported event/mode choices are rejected and cannot be added to the select/radio options. Correct ordinary values, including selected options and terms acceptance, remain selected.
5. Valid requests are appended to an in-memory JavaScript array inside `createApp()` in `server.js`. A 303 redirect opens `/success/:id`, so refreshing the confirmation does not resubmit the form. Each confirmation has a random UUID.
6. `GET /participants` uses only the five fictional fixtures in `data/demo-participants.js`. It never renders actual submitted registrations. Its live successful registration count comes from the array; demo rows do not count as submissions.

The array and confirmation URLs disappear when the server restarts. Nothing is saved to a database or disk. Each Node process has its own separate memory. This is deliberately a local internship demo, without authentication, real ticket booking or email delivery. Avoid real personal details; email, phone and age exist only in process memory until restart, and are never displayed on the participants page. No passwords or secrets are collected.

## Validation rules

| Field | Accepted input |
| --- | --- |
| Full name | 2–80 characters; Unicode letters/marks, spaces, apostrophes, periods and hyphens; at least one letter |
| Email | Up to 254 characters; unquoted ASCII local part up to 64 characters, no leading/trailing or consecutive dots; dotted domain with 1–63 character alphanumeric/hyphen labels, no leading/trailing hyphens; format check only |
| Phone | 10–15 digits; optional leading `+`, spaces, parentheses and hyphens; up to 30 total characters; format check, not number verification |
| Age | Whole number from 16 to 100 |
| Event | One of the three configured event IDs |
| Participation | `in-person` or `online` |
| Terms | Exact checkbox value `accepted` |

These are demonstration business rules. Inputs are trimmed on both the client and server. EJS `<%=` escapes every submitted value; `<%- include(...) %>` is used only for trusted template partials. The server limits form bodies to 10 KB and 20 parameters and avoids caching response pages.

## Demonstration script

1. Open the form and click **Confirm registration** with empty fields. Explain the inline JavaScript and field-specific messages.
2. Enter `Alex Morgan`, `alex@example.com`, `+91 98765 43210`, age `22`, an event, a mode and accept the terms.
3. Submit and show the confirmation. Refresh it: the count does not increase.
4. Open Participants. Explain the live count and the separate **DEMO DATA** fixtures. Actual submitted names do not appear in the table.
5. Disable JavaScript in browser developer tools and submit invalid details. Express still returns field errors and preserves the submitted values. Re-enable JavaScript afterward.
6. Stop and restart the server. Show the count returning to zero and the old confirmation becoming unavailable; the five fictional fixtures remain.
7. Resize the browser to desktop, tablet and mobile. Mobile places the form before the event cards; the participants table scrolls within its own container.

## Automated tests

```powershell
npm test
```

Tests use Node's built-in test runner and actual HTTP requests against ephemeral local servers; there are no test-only dependencies. The suite preserves the original 20 tests and adds regression coverage for malformed email parts, duplicate parameters across all seven fields, precise value preservation, malformed route encoding, unsupported request bodies, excessive parameters, page links, the favicon, keyboard table access, and confirmation refreshes. Direct requests do not execute browser JavaScript and check that server validation cannot be bypassed.

The actual inline script also runs in isolated tests with small DOM substitutes to verify feedback before submission, error correction, focus and submission behavior. A shared-footer test covers registration, participants, confirmation, missing and expired pages. Rendered layout and keyboard behavior are checked separately in the browser.

## Verification performed — December 2, 2026

- Automated suite: **29 passed, 0 failed, 0 skipped**, preserving all previous tests and adding three checks for real-time feedback, submission behavior and the exact shared footer.
- Browser interaction: empty submission displayed seven errors and focused Full name; a short phone number blocked submission; corrected details reached the confirmation page and increased the count to 1.
- Browser navigation: form, confirmation and demo participants pages worked; the demo table remained separate from the submitted guest.
- Actual server stop/start: count changed from 1 to 0 and the previous confirmation displayed “Confirmation unavailable.” The automated tests also verify storage isolation with a fresh app instance.
- Desktop (1440 × 900), laptop (1024 × 768), tablet (768 × 1024) and mobile (390 × 844 and 320 × 740) layouts were visually checked. Below 381px, phone/age fields, participation choices and statistic cards stack vertically. The refined 320px form and participants page both measured 305px of content inside a 305px document viewport (the remaining 15px is the scrollbar), with no horizontal page overflow.
- The participants table was focused with keyboard input and scrolled with the right arrow key. Its internal scroll offset increased while the surrounding page stayed within the viewport.
- The minimal footer reads only “Gather — Event Registration System.” On the short 404 page, its bottom aligned with the viewport and stayed below the content at all five requested widths. Longer registration, participants and confirmation pages keep the footer below their content.
- Inline validation, field error focus styling and participation selection were checked in the browser. No browser warning/error logs were reported during the checked interaction session.
- Bypassing client validation was tested through direct HTTP submissions, without executing any browser JavaScript; invalid requests returned HTTP 422 and did not increase the count.
- All declared stylesheet, favicon and page links returned 200 in HTTP tests. Intentional unknown routes and expired confirmations returned 404. Browser logs had no unexpected warnings or errors during the successful interaction checks; the deliberate missing-page check was performed separately.
- The local preview server was stopped after testing. Package dependencies and the lockfile were unchanged.

## Light interface

The shared CSS uses reusable tokens for surfaces, text, states, borders, shadows and transitions. The existing Gather identity and page structure are preserved. Lavender event cards, indigo navigation and buttons, green success feedback and lightweight shadows keep the form and supporting pages consistent. The footer uses normal flex-page flow rather than a fixed overlay.

| Role | Color |
| --- | --- |
| Page / card | `#F5F7FF` / `#FFFFFF` |
| Primary / button hover | `#4F46E5` / `#4338CA` |
| Lavender accents | `#EEF2FF` |
| Headings / secondary text | `#0F172A` / `#64748B` |
| Borders | `#E2E8F0` |
| Success / error | `#059669` / `#DC2626` |

Secondary text uses `#475569` on tinted surfaces to maintain contrast. Small success text uses `#047857`; the success accent remains `#059669`. No external fonts or new dependencies are required.

## Screenshots

Captured from the running application after the light-theme refinement:

- [Desktop registration](docs/screenshots/registration-desktop.jpg)
- [Mobile registration](docs/screenshots/registration-390.jpg)
- [Demo participants](docs/screenshots/participants-1440.jpg)

## Official Task 2 mapping

| Requirement | Implementation |
| --- | --- |
| Complex forms and user interactions | Text, email, telephone, number, select, radio, checkbox; navigation and confirmation |
| Inline JavaScript validation | Inline script in `views/register.ejs`, messages and focus management |
| Independent server validation | `lib/validation.js` called on every POST in `server.js` |
| Temporary server storage | Private in-memory `registrations` array, reset on restart |
| Inline styling | Small inline styles in form and participants templates, alongside reusable external CSS |

## Endpoint behavior

| Request | Result |
| --- | --- |
| `GET /` | 200; registration form and live count |
| `POST /register` with valid URL-encoded data | 303; redirect to the saved confirmation |
| `POST /register` with invalid, missing, forged or duplicate data | 422; preserved form and field-specific errors |
| `GET /success/:id` | 200 for a stored registration; 404 for an unknown or expired confirmation |
| `GET /participants` | 200; five fictional participants and the live count |
| `GET /css/styles.css`, `GET /favicon.svg` | 200; local static assets |
| Unknown routes or missing static assets | 404; return-to-form link |
| Malformed route encoding | 400; safe error page |
| URL-encoded body over 10 KB or over 20 parameters | 413; safe error page |

The form endpoint accepts URL-encoded fields. Unsupported bodies, including JSON, have no parsed form fields and return 422 without storing a registration. Email checking verifies format only; it does not verify ownership or deliverability and does not support quoted or internationalized mailbox syntax.

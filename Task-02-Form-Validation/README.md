# Gather — Event Registration System

Cognifyz Technologies · Full Stack Development Internship · Level 1, Task 2.

A blue-and-white event registration app built with Node.js, Express, EJS, CSS and vanilla JavaScript. All events and listed participants are fictional. Use fictional details for demonstrations.

## Run locally

Install Node.js 22 or newer (includes npm), then open a terminal in this folder:

```powershell
npm ci
npm start
```

Open http://127.0.0.1:3002 (or http://localhost:3002). Port 3002 keeps this project separate from other local projects that may use 3000. Stop with `Ctrl+C`. `npm install` can be used for the first installation; `npm ci` installs the exact versions in the committed lockfile. To restart automatically while editing, use `npm run dev`.

To use another port in PowerShell:

```powershell
$env:PORT = '3001'
npm start
```

## Project structure

```text
Task-02-Form-Validation/
├── data/
│   └── demo-participants.js
├── lib/
│   └── validation.js
├── public/
│   └── css/styles.css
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
2. The inline `<script>` in `register.ejs` validates every field before submission, shows messages beside each field and focuses the first invalid input. The `novalidate` attribute allows these custom messages to replace browser-native popups. Required attributes, semantic labels and accessible error associations remain in the markup.
3. `POST /register` always runs the independent validator in `lib/validation.js`. Browser JavaScript is convenience, never the security boundary. This validator also rejects arrays and objects instead of trusting crafted request data.
4. Invalid requests receive HTTP 422 and the same form with escaped, preserved values, field errors and a summary. Unsupported event/mode choices are rejected and cannot be added to the select/radio options. Correct ordinary values, including selected options and terms acceptance, remain selected.
5. Valid requests are appended to an in-memory JavaScript array inside `createApp()` in `server.js`. A 303 redirect opens `/success/:id`, so refreshing the confirmation does not resubmit the form. Each confirmation has a random UUID.
6. `GET /participants` uses only the five fictional fixtures in `data/demo-participants.js`. It never renders actual submitted registrations. Its live successful registration count comes from the array; demo rows do not count as submissions.

The array and confirmation URLs disappear when the server restarts. Nothing is saved to a database or disk. Each Node process has its own separate memory. This is deliberately a local internship demo, without authentication, real ticket booking or email delivery. Avoid real personal details; email, phone and age exist only in process memory until restart, and are never displayed on the participants page. No passwords or secrets are collected.

## Validation rules

| Field | Accepted input |
| --- | --- |
| Full name | 2–80 characters; Unicode letters/marks, spaces, apostrophes, periods and hyphens; at least one letter |
| Email | Up to 254 characters, no whitespace, one `@`, and a dotted domain; basic format check, not mailbox verification |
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

Tests use Node's built-in test runner and actual HTTP requests against ephemeral local servers; there are no test-only dependencies. They cover valid and missing submissions, invalid email/phone/name/age, forged event/mode/terms, Unicode names, value preservation, HTML escaping, duplicate parameters, count changes, demo-data privacy, reset with a new app instance, confirmation expiry, routes and body-size limits. Direct requests do not execute the browser script, so they explicitly check bypass resistance. Browser layout and interaction checks must be performed separately; test execution output is the source of truth for pass/fail results.

## Verification performed — December 2, 2026

- `npm install`: installed 73 packages; npm reported 0 vulnerabilities at installation time.
- Final `npm test`: **20 passed, 0 failed, 0 skipped**.
- Browser interaction: empty submission displayed seven errors and focused Full name; a short phone number blocked submission; corrected details reached the confirmation page and increased the count to 1.
- Browser navigation: form, confirmation and demo participants pages worked; the demo table remained separate from the submitted guest.
- Actual server stop/start: count changed from 1 to 0 and the previous confirmation displayed “Confirmation unavailable.” The automated tests also verify storage isolation with a fresh app instance.
- Desktop (approximately 1265 × 712), tablet (768 × 1024) and mobile (390 × 844) layouts were visually inspected. The mobile form appears before event cards. The participants table has internal horizontal scrolling; the measured page did not overflow horizontally at tablet/mobile sizes.
- Inline validation, field error focus styling and participation selection were checked in the browser. No browser warning/error logs were reported during the checked interaction session.
- Bypassing client validation was tested through direct HTTP submissions, without executing any browser JavaScript; invalid requests returned HTTP 422 and did not increase the count.

## Official Task 2 mapping

| Requirement | Implementation |
| --- | --- |
| Complex forms and user interactions | Text, email, telephone, number, select, radio, checkbox; navigation and confirmation |
| Inline JavaScript validation | Inline script in `views/register.ejs`, messages and focus management |
| Independent server validation | `lib/validation.js` called on every POST in `server.js` |
| Temporary server storage | Private in-memory `registrations` array, reset on restart |
| Inline styling | Small inline styles in form and participants templates, alongside reusable external CSS |

No React, external database, Tasks 3–5, Git commits or pushes are needed.

# SecureFlow — Interactive Account Registration System

Cognifyz Technologies · Full Stack Development Internship · Level 2 · Task 4

A polished, responsive frontend demonstration of complex form validation, dynamic DOM manipulation and hash-based routing. Built with HTML5, CSS3 and vanilla JavaScript. No backend, database, third-party requests or runtime dependencies.

## Run locally

From this folder, with Python 3 installed:

```powershell
python -m http.server 4173 --bind 127.0.0.1
```

Open `http://127.0.0.1:4173/`. Stop the server with **Ctrl+C**. If the port is occupied, choose another port and update the URL. Serve over HTTP because JavaScript modules do not reliably work with `file://`.

With Node.js installed, `npm start` runs the same Python server and `npm test` runs the dependency-free tests. There is no `npm install` step. Node is a test runner only, not an application backend.

## Project structure

```text
Task-04-Dynamic-DOM-Manipulation/
├── index.html
├── assets/
│   └── favicon.svg
├── css/
│   └── styles.css
├── js/
│   ├── app.js
│   ├── router.js
│   └── validation.js
├── tests/
│   └── validation.test.js
├── docs/
│   ├── screenshots/
│   ├── accessibility-results.json
│   ├── contrast-results.json
│   └── responsive-results.json
├── .gitignore
├── package.json
├── README.md
├── IMPLEMENTATION_GUIDE.md
└── TESTING_REPORT.md
```

`index.html` contains the accessible shell, brand, journey indicator and live announcement region. `styles.css` defines the violet, lavender and slate visual system, form states, responsive layouts and reduced-motion behavior. `app.js` renders views, binds events, updates the interface and manages temporary state. `validation.js` exports reusable pure validation functions and password rules. `router.js` handles hash navigation, guards, titles and heading focus. `validation.test.js` exercises validation boundaries and route guards using Node’s built-in test runner. The favicon is local; no external font or image is loaded. `package.json` only provides convenient commands. `.gitignore` excludes common local output.

## Features

- Welcome, registration, profile review, confirmation and friendly invalid-route views.
- Seven required fields, explicit JavaScript submission validation and live feedback on input and blur.
- Four password strength states, a five-rule checklist, exact confirmation matching and independent show/hide buttons.
- Per-field errors, text and color indicators, valid-field progress and first-invalid-field focus.
- Safe profile rendering with `createElement`, `textContent` and `append`.
- Edit, back, continue, confirm, reset, brand navigation and a functional terms dialog.
- Browser back/forward support; guarded review and success routes; refresh safely clears the in-memory workflow.
- Labels, described errors, `aria-invalid`, live submission announcements, keyboard focus, skip navigation, native dialog keyboard behavior and responsive layouts down to 320px.

## Final interface and verification

The light theme uses violet actions, lavender accents, rounded white cards and clear input boundaries. The shared footer contains only **SecureFlow — Account Registration Demo**.

Final verification: **43 automated tests passed**, JavaScript syntax checks passed, and nine axe-core scans reported zero automated violations. Fourteen measured color pairs passed their applicable contrast thresholds. Browser checks and screenshots cover 1440, 1024, 768, 390 and 320px. See the testing report for limitations.

[View screenshots](docs/screenshots/README.md).

## Privacy and security

**This is a frontend demonstration, not a real authentication system. Use fictional data only and never use an existing password.** No information is transmitted to external services. No data is stored in localStorage, sessionStorage, cookies or files. Passwords are never logged, copied into application state or shown on review/success views. Password inputs are cleared after validation and when leaving a view/document. Browsers and JavaScript control their own internal memory; this application does not claim cryptographic memory erasure.

Non-sensitive profile values and workflow flags exist only in a JavaScript object until refresh, tab closure or reset. Navigating away from registration clears password inputs; returning retains profile values but requires a new password. Reset clears the whole object.

Client-side validation alone is **not sufficient for real-world authentication security**: users can alter or bypass JavaScript. A production system needs server-side validation, HTTPS, secure password hashing, rate limiting, secure session handling and appropriate account verification. This project deliberately does not implement Task 5 or real account creation.

## Internship requirement mapping

| Official Task 4 requirement supplied in the brief | Implementation |
| --- | --- |
| Enhance complex form validation, including password strength | `validation.js`; live checklist and strength meter in `app.js` |
| Dynamically update the DOM based on interactions | Input/blur/submit/click listeners, progress, inline messages, review and success rendering |
| Implement client-side routing without reloads | `router.js`; `#/welcome`, `#/register`, `#/review`, `#/success`, fallback and guards |

All three supplied mandatory Task 4 requirements are implemented. See [implementation and demonstration guide](IMPLEMENTATION_GUIDE.md) and [actual testing report](TESTING_REPORT.md) for details and verification limits.

## Future GitHub Pages compatibility

All assets use relative paths. Deploy this folder as the static site root when you choose to publish. Hash routes keep requests on `index.html`, including inside a repository subpath. No commit, push or deployment is required to run locally.

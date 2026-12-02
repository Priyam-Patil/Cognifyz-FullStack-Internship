# Cognifyz Technologies — Full Stack Development Internship

A collection of practical projects completed during my Full Stack Development Internship at Cognifyz Technologies. Each task lives in its own folder with its source code, setup instructions, and task-specific documentation.

## Internship progress

**5 out of 5 selected tasks completed.**

## Completed projects

| Task | Project | Technologies | Status |
| --- | --- | --- | --- |
| [Task 01](Task-01-Basic-Server-Interaction/) | Student Registration System | HTML5, CSS3, Node.js, Express.js, EJS | Completed |
| [Task 02](Task-02-Form-Validation/) | Gather — Event Registration System | HTML5, CSS3, Vanilla JavaScript, Node.js, Express.js, EJS, in-memory storage | Completed |
| [Task 03](Task-03-Responsive-Design/) | Wanderly — Travel and Tourism Website | HTML5, CSS3, Bootstrap 5.3.8, Vanilla JavaScript | Completed |
| [Task 04](Task-04-Dynamic-DOM-Manipulation/) | SecureFlow — Account Registration Demo | HTML5, CSS3, Vanilla JavaScript | Completed |
| [Task 05](Task-05-API-Integration/) | Taskly — Smart Task Management System | HTML5, CSS3, Vanilla JavaScript, Fetch API, Node.js, Express.js, in-memory storage | Completed |

### Task 01: HTML Structure and Basic Server Interaction

A responsive student registration application that introduces server-side rendering and HTML form submissions. Students enter their full name, email address, phone number, and course selection. Express validates the submission, and EJS renders a confirmation page with safely escaped values.

Features include input validation, helpful error messages, a return-to-form button, responsive styling, and automated HTTP integration tests. This learning demonstration does not store submissions or use a database.

For a detailed explanation and demonstration guide, see the [Task 01 README](Task-01-Basic-Server-Interaction/README.md).

### Task 02: Inline Styles, Basic Interaction, and Server-Side Validation

Gather is a responsive event registration system with full name, email, phone, age, event selection, participation mode, and terms acceptance. Inline JavaScript provides immediate field-specific feedback; Express independently validates every submission and preserves entered values when validation fails.

Validated registrations are stored in a server-side JavaScript array. The app includes confirmation pages, a live successful-registration count, and a participants page displaying only fictional demo data. Temporary registrations and confirmation URLs reset when the server restarts. Inline CSS examples complement reusable external styling, accessible labels, keyboard focus indicators, and desktop, tablet, and mobile layouts.

For setup, validation rules, architecture, testing results, and a presentation script, see the [Task 02 README](Task-02-Form-Validation/README.md).

### Task 03: Advanced CSS Styling and Responsive Design

Wanderly is a frontend-only travel inspiration website with a deep-teal, warm-white, and subtle-orange identity. It includes responsive navigation, a photographic hero, destination cards with inspiration guides, a CSS Grid experience mosaic, brand principles, an about section, labeled fictional traveler reviews, a call-to-action section, and a professional footer.

Bootstrap 5 supplies responsive containers, rows, columns, utilities, navbar collapse, and modals. External CSS customizes the design using custom properties, Flexbox, Grid, fluid typography, hover transitions, image zoom, keyframe animation, and scroll reveals. Vanilla JavaScript handles guide content and lightweight interactions. Keyboard focus, semantic HTML, image descriptions, and reduced-motion support are included.

All travel images and Bootstrap assets are stored locally. Image credits and Bootstrap's MIT license are preserved. The project has no backend, database, booking, or payment functionality. The unnecessary footer copyright line and generic social-platform placeholder links have been removed.

Rendered-browser checks cover 1440px, 1024px, 768px, 390px, and 320px. Navigation, CTAs, all guide triggers, modal closing, asset loading, horizontal overflow, console errors, and automated accessibility were checked. See the [Task 03 README](Task-03-Responsive-Design/README.md), [implementation guide](Task-03-Responsive-Design/docs/implementation-guide.md), and [actual testing results and screenshots](Task-03-Responsive-Design/docs/testing-results.md).

### Task 04: Complex Form Validation and Dynamic DOM Manipulation

SecureFlow is a frontend-only account registration demonstration with welcome, registration, profile review, confirmation and invalid-route views. Its light violet interface includes live field validation, four password-strength states, a dynamic requirements checklist, show/hide controls, accessible validation feedback and field-completion progress.

Vanilla JavaScript handles safe DOM updates, temporary profile state and guarded hash-based routing without full page reloads. Passwords are cleared after validation, never displayed in review and never persisted. Use fictional details only; no real account is created and no submitted data is transmitted.

See the [Task 04 README](Task-04-Dynamic-DOM-Manipulation/README.md), [implementation and demonstration guide](Task-04-Dynamic-DOM-Manipulation/IMPLEMENTATION_GUIDE.md), and [actual testing report](Task-04-Dynamic-DOM-Manipulation/TESTING_REPORT.md). The project includes 43 automated tests, accessibility results, measured contrast checks and screenshots at five viewport widths.

### Task 05: API Integration and Front-End Interaction

Taskly is a responsive task management dashboard with a premium light ocean-blue theme. Its Express REST API supports creating, reading, editing, completing and deleting task objects stored in a temporary JavaScript array. Server-generated UUIDs and timestamps identify each task; restarting the server restores four fictional demonstration tasks.

Vanilla JavaScript communicates with the same-origin API using Fetch and async/await. The dashboard includes counts, completion progress, search, status and priority filters, sorting, accessible dialogs, loading indicators, notifications and retry recovery. Independent client-side and server-side validation, safe DOM rendering and consistent JSON error responses support reliable interaction.

Final verification includes nine automated tests using Node's built-in runner and actual HTTP requests, 26 grouped Edge browser checks, and 15 accessibility scans across the dashboard and both dialogs at 1440px, 1024px, 768px, 390px and 320px. See the [Task 05 README](Task-05-API-Integration/README.md), [implementation and demonstration guide](Task-05-API-Integration/docs/implementation-guide.md), and [actual testing results and screenshots](Task-05-API-Integration/docs/testing-results.md) for details and testing limitations.

## Run Task 05 locally

Use Node.js 22.12 or newer, then run from the repository root:

```sh
cd Task-05-API-Integration
npm ci
npm start
```

Open http://localhost:3005 and stop the server with Ctrl+C. Changes are temporary and reset on server restart. Run `npm test` for automated validation and HTTP tests. With Microsoft Edge installed and the manual server stopped, run `npm run test:browser` for browser workflows, accessibility scans and screenshot capture. The application has not been deployed.

## Run Task 04 locally

```sh
cd Task-04-Dynamic-DOM-Manipulation
python -m http.server 4173 --bind 127.0.0.1
```

Open http://127.0.0.1:4173 and stop the server with Ctrl+C. No installation or build is required. Run `npm test` with Node.js to execute the validation and routing tests. The project has not been deployed.

## Run Task 03 locally

From the repository root, run:

```sh
cd Task-03-Responsive-Design
python -m http.server 8000 --bind 127.0.0.1
```

Open http://127.0.0.1:8000 and stop the server with Ctrl+C. On Windows, `py` can replace `python`. No npm installation, build step, or backend is required. Relative asset paths support future GitHub Pages deployment; the application has not been deployed.

## Run Task 02 locally

Install Node.js 22 or newer, then run from the repository root:

```sh
cd Task-02-Form-Validation
npm ci
npm start
```

Open http://127.0.0.1:3002. Stop the server with Ctrl+C. Use fictional details for this learning demonstration; no real event booking or confirmation email is provided.

Run the Task 02 automated tests from its folder:

```sh
npm test
```

## Run Task 01 locally

Install Node.js 20 or newer, then run:

```sh
git clone https://github.com/Priyam-Patil/Cognifyz-FullStack-Internship.git
cd Cognifyz-FullStack-Internship/Task-01-Basic-Server-Interaction
npm install
npm start
```

Open http://localhost:3000 in your browser. Stop the server with Ctrl+C.

Run the automated tests:

```sh
npm test
```

## Repository structure

```text
Cognifyz-FullStack-Internship/
├── .gitignore
├── README.md
├── Task-01-Basic-Server-Interaction/
│   ├── public/css/styles.css
│   ├── test/server.test.js
│   ├── views/
│   ├── .gitignore
│   ├── package.json
│   ├── package-lock.json
│   ├── README.md
│   └── server.js
├── Task-02-Form-Validation/
│   ├── data/demo-participants.js
│   ├── lib/validation.js
│   ├── public/css/styles.css
│   ├── test/registration.test.js
│   ├── views/
│   │   ├── partials/header.ejs
│   │   ├── partials/footer.ejs
│   │   ├── register.ejs
│   │   ├── participants.ejs
│   │   ├── success.ejs
│   │   └── message.ejs
│   ├── .gitignore
│   ├── package.json
│   ├── package-lock.json
│   ├── README.md
│   └── server.js
├── Task-04-Dynamic-DOM-Manipulation/
│   ├── index.html
│   ├── css/styles.css
│   ├── js/
│   ├── assets/favicon.svg
│   ├── tests/validation.test.js
│   ├── docs/screenshots/
│   ├── package.json
│   ├── README.md
│   ├── IMPLEMENTATION_GUIDE.md
│   └── TESTING_REPORT.md
├── Task-03-Responsive-Design/
│   ├── .gitignore
│   ├── index.html
│   ├── README.md
│   ├── assets/
│   │   ├── css/style.css
│   │   ├── js/main.js
│   │   ├── images/
│   │   └── vendor/bootstrap/
│   └── docs/
│       ├── implementation-guide.md
│       ├── testing-results.md
│       └── screenshots/
└── Task-05-API-Integration/
    ├── server.js
    ├── routes/tasks.js
    ├── lib/validation.js
    ├── data/task-store.js
    ├── public/
    ├── tests/
    ├── scripts/browser-check.mjs
    ├── package.json
    ├── package-lock.json
    ├── README.md
    └── docs/
```

All five selected tasks (01–05) are completed and included. Tasks 06, 07 and 08 are not part of this selection. Dependencies, `.local/` development tools, environment secrets, caches, logs, generated build output, and unfinished task folders are excluded from Git. Each project keeps its own setup instructions; server-based projects include their dependency lockfiles.

## Author

[Priyam Patil](https://github.com/Priyam-Patil)

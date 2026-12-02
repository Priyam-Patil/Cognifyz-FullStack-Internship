# Cognifyz Technologies — Full Stack Development Internship

A collection of practical projects completed during my Full Stack Development Internship at Cognifyz Technologies. Each task lives in its own folder with its source code, setup instructions, and task-specific documentation.

## Internship progress

**3 out of 5 tasks completed.** Tasks 4 and 5 are not included in this repository.

## Completed projects

| Task | Project | Technologies | Status |
| --- | --- | --- | --- |
| [Task 01](Task-01-Basic-Server-Interaction/) | Student Registration System | HTML5, CSS3, Node.js, Express.js, EJS | Completed |
| [Task 02](Task-02-Form-Validation/) | Gather — Event Registration System | HTML5, CSS3, Vanilla JavaScript, Node.js, Express.js, EJS, in-memory storage | Completed |
| [Task 03](Task-03-Responsive-Design/) | Wanderly — Travel & Tourism Website | HTML5, CSS3, Bootstrap 5.3.8, Vanilla JavaScript | Completed |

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
└── Task-03-Responsive-Design/
    ├── .gitignore
    ├── index.html
    ├── README.md
    ├── assets/
    │   ├── css/style.css
    │   ├── js/main.js
    │   ├── images/
    │   └── vendor/bootstrap/
    └── docs/
        ├── implementation-guide.md
        ├── testing-results.md
        └── screenshots/
```

Only completed Tasks 01, 02, and 03 are included. Dependencies, `.local/` development tools, environment secrets, caches, logs, generated build output, and unfinished task folders are excluded from Git. Each project keeps its own setup instructions; server-based projects include their dependency lockfiles.

## Author

[Priyam Patil](https://github.com/Priyam-Patil)

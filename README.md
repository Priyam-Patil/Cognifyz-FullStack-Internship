# Cognifyz Technologies — Full Stack Development Internship

A collection of practical projects completed during my Full Stack Development Internship at Cognifyz Technologies. Each task lives in its own folder with its source code, setup instructions, and task-specific documentation.

## Internship progress

**2 out of 5 tasks completed.** Tasks 3–5 are not implemented in this repository.

## Completed projects

| Task | Project | Technologies | Status |
| --- | --- | --- | --- |
| [Task 01](Task-01-Basic-Server-Interaction/) | Student Registration System | HTML5, CSS3, Node.js, Express.js, EJS | Completed |
| [Task 02](Task-02-Form-Validation/) | Gather — Event Registration System | HTML5, CSS3, Vanilla JavaScript, Node.js, Express.js, EJS, in-memory storage | Completed |

### Task 01: HTML Structure and Basic Server Interaction

A responsive student registration application that introduces server-side rendering and HTML form submissions. Students enter their full name, email address, phone number, and course selection. Express validates the submission, and EJS renders a confirmation page with safely escaped values.

Features include input validation, helpful error messages, a return-to-form button, responsive styling, and automated HTTP integration tests. This learning demonstration does not store submissions or use a database.

For a detailed explanation and demonstration guide, see the [Task 01 README](Task-01-Basic-Server-Interaction/README.md).

### Task 02: Inline Styles, Basic Interaction, and Server-Side Validation

Gather is a responsive event registration system with full name, email, phone, age, event selection, participation mode, and terms acceptance. Inline JavaScript provides immediate field-specific feedback; Express independently validates every submission and preserves entered values when validation fails.

Validated registrations are stored in a server-side JavaScript array. The app includes confirmation pages, a live successful-registration count, and a participants page displaying only fictional demo data. Temporary registrations and confirmation URLs reset when the server restarts. Inline CSS examples complement reusable external styling, accessible labels, keyboard focus indicators, and desktop, tablet, and mobile layouts.

For setup, validation rules, architecture, testing results, and a presentation script, see the [Task 02 README](Task-02-Form-Validation/README.md).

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
└── Task-02-Form-Validation/
    ├── data/demo-participants.js
    ├── lib/validation.js
    ├── public/css/styles.css
    ├── test/registration.test.js
    ├── views/
    │   ├── partials/header.ejs
    │   ├── partials/footer.ejs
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

Only completed Tasks 01 and 02 are included. Dependencies, environment secrets, logs, generated output, and unfinished task folders are excluded from Git. Each project keeps its own setup instructions and lockfile.

## Author

[Priyam Patil](https://github.com/Priyam-Patil)

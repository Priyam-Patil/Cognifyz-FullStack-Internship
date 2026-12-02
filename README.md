# Cognifyz Technologies — Full Stack Development Internship

A collection of practical projects completed during my Full Stack Development Internship at Cognifyz Technologies. Each task lives in its own folder with its source code, setup instructions, and task-specific documentation.

## Completed projects

| Task | Project | Technologies | Status |
| --- | --- | --- | --- |
| [Task 01](Task-01-Basic-Server-Interaction/) | Student Registration System | HTML5, CSS3, Node.js, Express.js, EJS | Completed |

### Task 01: HTML Structure and Basic Server Interaction

A responsive student registration application that introduces server-side rendering and HTML form submissions. Students enter their full name, email address, phone number, and course selection. Express validates the submission, and EJS renders a confirmation page with safely escaped values.

Features include input validation, helpful error messages, a return-to-form button, responsive styling, and automated HTTP integration tests. This learning demonstration does not store submissions or use a database.

For a detailed explanation and demonstration guide, see the [Task 01 README](Task-01-Basic-Server-Interaction/README.md).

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
└── Task-01-Basic-Server-Interaction/
    ├── public/css/styles.css
    ├── test/server.test.js
    ├── views/
    │   ├── partials/
    │   │   ├── header.ejs
    │   │   └── footer.ejs
    │   ├── register.ejs
    │   ├── confirmation.ejs
    │   └── message.ejs
    ├── .gitignore
    ├── package.json
    ├── package-lock.json
    ├── README.md
    └── server.js
```

Only completed Task 01 is included in this revision. Dependencies, environment secrets, logs, and unfinished task folders are excluded from Git.

## Author

[Priyam Patil](https://github.com/Priyam-Patil)

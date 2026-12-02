# Taskly — Smart Task Management System

A light, responsive task dashboard built for **Cognifyz Technologies, Full Stack Development Internship — Task 5: API Integration and Front-End Interaction (Level 3)**. Manage tasks through a real Express REST API and see each change reflected in the browser.

**Storage is temporary:** four fictional tasks are generated on startup. Created tasks, edits and deletions disappear when the server restarts. There is no database, file persistence, authentication or localStorage task store.

## Official requirement mapping

| Task 5 requirement                                   | Implementation                                                                     | Evidence                                                                             |
| ---------------------------------------------------- | ---------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------ |
| Create RESTful CRUD endpoints                        | Six routes in `routes/tasks.js`                                                    | Actual HTTP integration tests in `tests/api.test.js`                                 |
| Connect the frontend to the application's server API | Async Fetch calls in `public/js/api.js`                                            | Browser POST, PUT, PATCH and DELETE requests recorded in `docs/browser-results.json` |
| Fetch and display API data                           | Initial GET and fresh GET after each mutation; DOM rendering in `public/js/app.js` | API-loaded cards, counts and progress; browser refresh test                          |

## Features

- Total, pending and completed counts, plus completion percentage and progress bar.
- Create and edit tasks, toggle completion, and confirm or cancel deletion.
- Search titles and descriptions; filter by status and priority; sort newest, oldest or by due date. Undated tasks sort last when sorting by due date.
- Responsive cards, labeled forms, keyboard focus, accessible dialogs and reduced-motion support.
- Loading indicators, duplicate-request prevention, success/error messages and retry after fetch failure.
- Independent client and server validation, safe DOM rendering and a 16 KB JSON request limit.
- Server-authoritative data: failed mutations leave the displayed task state intact; failed reloads show a stale-data warning.

## Run locally

Use **Node.js 22.12 or later** and npm. Open a terminal in this project folder:

```powershell
npm ci
npm start
```

Open [Taskly locally](http://localhost:3005). Use `npm install` instead of `npm ci` when deliberately changing dependencies. Stop the server with **Ctrl+C**.

```powershell
npm run dev       # Restart automatically when server source changes
npm test          # Node built-in runner: validation + real HTTP tests
npm run test:browser  # Edge browser workflows, axe audits and screenshots
```

The browser verification script expects Microsoft Edge installed and port 3005 free. It starts and stops its own server, so stop any manually running Taskly instance first. Browser tooling is development-only; Express is the only runtime dependency. To use another port in PowerShell:

```powershell
$env:PORT = "3006"
npm start
```

## Stack and architecture

HTML5, CSS3, vanilla JavaScript modules, Fetch and JSON on the frontend; Node.js and Express on the backend. Tests use `node:test`, `node:assert`, native HTTP Fetch, Playwright and axe. No frontend framework or database is required.

```text
Browser event → api.js Fetch → Express middleware → task router
                                                    ↓
                                          validation → task-store array
                                                    ↓
Browser DOM ← app.js ← fresh GET /api/tasks ← JSON response
```

Express serves both static frontend files and `/api` from the same origin. `createApp()` constructs an app without opening a listening port. Tests inject a fresh store and listen on an operating-system-assigned port to avoid sharing state.

## Folder structure and important files

```text
Task-05-API-Integration/
├── server.js                    App factory, middleware, static files, startup
├── package.json                 Commands and dependency declarations
├── package-lock.json            Exact dependency versions and integrity hashes
├── .gitignore                   Dependencies, secrets, caches and logs excluded
├── README.md
├── public/
│   ├── index.html               Semantic dashboard and native dialogs
│   ├── css/styles.css           Tokens, layout, responsive and focus styles
│   ├── js/api.js                Fetch wrapper, CRUD methods and request errors
│   ├── js/app.js                State, validation, events and safe DOM rendering
│   └── assets/favicon.svg       Local Taskly checkmark icon
├── routes/tasks.js              REST routes and common response handling
├── lib/validation.js            Server validation and UUID/date checks
├── data/task-store.js           Fresh array of fictional seed task objects
├── tests/
│   ├── api.test.js              Actual HTTP requests on isolated servers
│   └── validation.test.js       Validation rules and normalization tests
├── scripts/browser-check.mjs    Repeatable real-browser verification
└── docs/
    ├── implementation-guide.md  Rebuild instructions, interviews and demo script
    ├── testing-results.md       Actual test results, contrasts and limitations
    ├── automated-test-results.txt Recorded Node test output
    ├── browser-results.json     Browser checks, audits and HTTP JSON evidence
    └── screenshots/             Five dashboard widths and a mobile dialog
```

## REST API

| Method | Endpoint                | Operation                     | Success |
| ------ | ----------------------- | ----------------------------- | ------- |
| GET    | `/api/tasks`            | Read all tasks                | 200     |
| GET    | `/api/tasks/:id`        | Read one task                 | 200     |
| POST   | `/api/tasks`            | Create a task                 | 201     |
| PUT    | `/api/tasks/:id`        | Replace editable fields       | 200     |
| PATCH  | `/api/tasks/:id/status` | Change only completion status | 200     |
| DELETE | `/api/tasks/:id`        | Remove a task                 | 200     |

Send JSON with `Content-Type: application/json` for POST, PUT and PATCH. IDs must be version-4 UUIDs. Missing valid IDs return 404; incorrectly formatted IDs return 400. Unknown API paths or unsupported route methods return JSON 404.

### Editable task payload (POST and PUT)

```json
{
  "title": "Prepare the internship demonstration",
  "description": "Walk through API requests and dashboard interactions.",
  "category": "Work",
  "priority": "High",
  "status": "Pending",
  "dueDate": "2026-12-10"
}
```

| Field         | Rules                                                                       |
| ------------- | --------------------------------------------------------------------------- |
| `title`       | Required string, trimmed, 1–100 characters                                  |
| `description` | Optional string, trimmed, at most 1,000 characters; defaults to `""`        |
| `category`    | Required: `Work`, `Personal`, `Learning`, `Health`                          |
| `priority`    | Required: `Low`, `Medium`, `High`                                           |
| `status`      | Required: `Pending`, `Completed`                                            |
| `dueDate`     | Optional `YYYY-MM-DD` calendar date or `""`; omitted values default to `""` |

Enum values are case-sensitive. PUT sends all required editable fields; optional fields omitted from PUT become empty strings. Clients cannot set `id`, `createdAt` or `updatedAt`. Unknown properties, wrong types and impossible dates are rejected.

Successful creation returns **201**, a `Location` header and:

```json
{
  "success": true,
  "data": {
    "title": "Prepare the internship demonstration",
    "description": "Walk through API requests and dashboard interactions.",
    "category": "Work",
    "priority": "High",
    "status": "Pending",
    "dueDate": "2026-12-10",
    "id": "232f3a10-9e8a-43b4-b342-a4c2caa36ca1",
    "createdAt": "2026-12-02T08:00:00.000Z",
    "updatedAt": "2026-12-02T08:00:00.000Z"
  }
}
```

This is an illustrative response; IDs and UTC timestamps are generated at runtime. GET-all returns the same envelope with an array in `data`. GET-one, PUT and PATCH return one object.

PATCH accepts exactly:

```json
{ "status": "Completed" }
```

DELETE returns:

```json
{
  "success": true,
  "data": { "id": "232f3a10-9e8a-43b4-b342-a4c2caa36ca1" },
  "message": "Task deleted."
}
```

Every API error follows this envelope (field errors are included when available):

```json
{
  "success": false,
  "message": "Please check the task details.",
  "errors": { "title": "Title must contain 1–100 characters." }
}
```

| Status | Meaning                                                      |
| ------ | ------------------------------------------------------------ |
| 200    | Successful read, update, status change or deletion           |
| 201    | Task created                                                 |
| 400    | Invalid ID, JSON, encoding, content type or submitted data   |
| 404    | Task or API route not found                                  |
| 413    | JSON request exceeds 16 KB                                   |
| 500    | Unexpected server failure; internal details are not returned |

## CRUD, storage and frontend communication

Each task is a JavaScript object. A server-side array holds those objects. Create uses `push`; read uses the array or `find`; update uses `Object.assign` after validation; delete uses `splice`. `crypto.randomUUID()` generates IDs. Updates preserve the ID and creation timestamp while advancing `updatedAt`. `createTaskStore()` generates a new array and new seed IDs every time a server instance starts.

The frontend keeps only the last fetched snapshot in a module variable. An event calls `api.js`, which awaits Fetch, parses JSON and checks `response.ok`. A successful mutation triggers another GET before rendering the new cards and totals. `textContent` and DOM creation keep user text from becoming executable HTML. Network errors are caught; forms retain their values. If a write succeeds but the subsequent GET fails, the message distinguishes the saved write from the failed refresh.

Client validation helps people correct mistakes early. Server validation repeats the rules independently because requests can bypass the interface. Middleware handles malformed JSON, unsupported payloads, body limits, unknown routes and unexpected errors.

## Final color palette

| Use                       | Hex                               |
| ------------------------- | --------------------------------- |
| Page / cards              | `#F4F8FC` / `#FFFFFF`             |
| Ocean blue / hover        | `#0369A1` / `#075985`             |
| Light blue accent         | `#E0F2FE`                         |
| Headings                  | `#0F172A`                         |
| Secondary on white        | `#64748B`                         |
| Secondary on page         | `#5B6B82` (contrast adjustment)   |
| Borders                   | `#E2E8F0`                         |
| Form control boundaries   | `#7B8DA5`                         |
| Success / warning / error | `#047857` / `#B45309` / `#DC2626` |

## Testing and demonstration

See [actual testing results](docs/testing-results.md) for HTTP coverage, browser evidence, accessibility ratios and known test limits. See the [implementation guide](docs/implementation-guide.md) for a from-scratch rebuild and the step-by-step internship demonstration.

![Taskly desktop dashboard](docs/screenshots/taskly-1440.png)

## Known limitations

- Restarting the process resets all data. Multiple server processes would each have separate arrays.
- This is a single shared demo workspace without accounts, authorization, collaboration or persistence.
- Tasks are all fetched at once; there is no pagination. Open tabs need Refresh to see another tab's changes.
- Editing uses last-write-wins behavior. There are no version checks or automatic conflict resolution.
- A request timeout does not guarantee the server cancelled the write. Refresh before retrying an uncertain mutation.
- Browser evidence covers desktop Edge with emulated viewport widths, not physical devices or every browser. Screen-reader announcements still need manual assistive-technology testing.
- Dependencies retain their upstream licenses in `node_modules` and lockfile metadata. No third-party artwork or external fonts are bundled.

## Learning references

- [Express API documentation](https://expressjs.com/en/api/)
- [Node.js built-in test runner](https://nodejs.org/api/test.html)
- [MDN: Using Fetch](https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API/Using_Fetch)

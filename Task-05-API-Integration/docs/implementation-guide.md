# Taskly implementation guide

## Rebuild from scratch

1. Open the Task 5 folder, run `npm init -y`, set `"type": "module"`, and install Express with `npm install express`. Use Node.js 22.12 or newer. Create `public`, `routes`, `lib`, `data`, `tests` and `docs` directories.
2. Add `start`, `dev` and `test` scripts: `node server.js`, `node --watch server.js` and `node --test`. Keep the generated lockfile. Ignore `node_modules`, secrets, caches and logs.
3. Define the editable fields and their rules in `lib/validation.js`. Return an error object keyed by field, plus normalized valid data. Validate date components through an ISO round trip so February 30 cannot silently become March 2.
4. Build `createTaskStore()` in `data/task-store.js`. Return an object containing a `tasks` array. Create fictional seed objects with UUIDs and ISO timestamps. A function allows each test server to get independent state.
5. Create an Express router. Add GET-all, GET-one, POST, PUT, PATCH-status and DELETE. Check ID format and task existence. Validate the body before mutation. Use consistent success and error envelopes.
6. Export `createApp()` from `server.js`. Attach headers, JSON parsing with a size limit, API routes, static frontend serving, unknown-route handling and final error middleware, in that order. Listen on 3005 only when the file runs directly.
7. Create semantic HTML for the header, overview, task controls, list, feedback and footer. Use native `<dialog>` elements for the task form and deletion confirmation. Associate labels and field errors with controls.
8. Define CSS custom properties for colors, then lay out the summary and cards using Grid. Use Flexbox for card actions and toolbar controls. Add mobile breakpoints, visible focus, scrollable dialogs and reduced-motion rules.
9. Write a single Fetch wrapper in `public/js/api.js`. Serialize outgoing objects using `JSON.stringify`, parse replies with `response.json`, check `response.ok`, and expose one function per API operation.
10. In `public/js/app.js`, load data on startup, store the fetched snapshot, derive totals and filtered results, and create DOM nodes with `textContent`. Add handlers for each form and button. Refresh from the server after successful writes.
11. Validate on the client, disable submission while pending, catch errors and keep entered values. Keep displayed data unchanged when the mutation fails. Offer retry for failed reads.
12. Add isolated Node tests using an ephemeral HTTP port. Add browser tooling with `npm install --save-dev playwright @axe-core/playwright` if repeating this project's browser verification. Run both test commands, inspect screenshots and document the results honestly.

Read the project files in that same order: validation → store → routes → server → HTML → API wrapper → DOM code → CSS → tests.

## How a request reaches the data

Express receives an HTTP request and passes it through middleware in registration order. The `/api` parser converts a JSON body to `req.body` and rejects oversized or malformed input. The task router matches both the method and path. Its ID middleware looks up one task, while its validation middleware checks editable data. The route changes the array and calls `res.json()` to serialize a response. If middleware calls `next(error)` or a handler throws, the final error handler returns a safe response.

Static files use the same origin as the API. The browser asks for `/`, `/css/styles.css` and the JavaScript modules; Express serves them from `public`. A request to `/api/tasks` reaches the router instead of the file server.

## REST and CRUD

REST uses resource-oriented URLs and HTTP methods. `/api/tasks` represents the collection; `/api/tasks/:id` represents one task. The API is stateless in the HTTP sense: every request includes its own path, method and necessary payload. The task records themselves remain in server memory.

| CRUD operation | Request                  | Array operation                                         |
| -------------- | ------------------------ | ------------------------------------------------------- |
| Create         | POST `/api/tasks`        | Create an object and `push` it                          |
| Read           | GET collection or one ID | Return the array or `find` one object                   |
| Update         | PUT one task             | Assign validated editable values to the existing object |
| Partial update | PATCH status             | Assign only the validated status                        |
| Delete         | DELETE one task          | Find the object and remove it with `splice`             |

PUT is for a complete editable form; PATCH accepts only status. The server owns IDs and timestamps. A client cannot change the original ID or `createdAt`; `updatedAt` advances on updates, including two updates within one millisecond.

## Arrays and objects

An object groups one task's named values, such as `task.title` and `task.status`. The array groups all task objects. `store.tasks.find(task => task.id === id)` returns the matching object by reference. Updating that object changes the record in the array. Deleting removes its array entry.

The browser also has a `tasks` array, but it is only a snapshot returned by GET. It does not create task IDs or replace the backend. The server array disappears when its process ends; startup constructs new seed records. Nothing is saved in localStorage or to disk.

## Fetch and JSON

The form produces a plain JavaScript object. JSON is the text format used to carry it across HTTP. `JSON.stringify(task)` produces the request body. `Content-Type: application/json` tells Express how to interpret it. `res.json()` produces JSON in the reply; `await response.json()` converts it back to a browser object.

```js
const response = await fetch("/api/tasks", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify(task),
});
const result = await response.json();
if (!response.ok) throw new Error(result.message);
```

Fetch does not reject merely because the server returns 400 or 404. The wrapper must check HTTP success explicitly. Network failures and timeouts are caught separately. The application uses a 15-second timeout and shows a meaningful message rather than exposing a raw browser exception.

## DOM updates and interaction

`render()` derives summary counts from the current API snapshot, then filters and sorts a separate array of matching records. It builds cards with `document.createElement`, assigns user values using `textContent`, attaches event handlers and replaces the list children. A title such as `<script>` is shown as literal text.

Submission validates the form, disables buttons and fields, and awaits a mutation. On success the dialog closes and GET reloads current server data. On failure the form stays open with its values preserved. The UI never pretends a failed write succeeded. A write that succeeded followed by a failed reload produces a specific refresh warning.

The global pending guard prevents duplicate requests from the interface. Native dialogs make background content inert; a small Tab handler cycles between the dialog's first and last controls. Escape closes idle dialogs. Browsers restore focus to the opener; if rerendering removed that opener, focus falls back to New task.

## Validation and error handling

Client validation makes feedback immediate. It checks title/description limits, enum choices and calendar dates and focuses the first invalid field. Server validation repeats those checks because browser code can be bypassed with a direct HTTP request.

The server also checks version-4 UUIDs, unknown properties, content types and object-shaped JSON. Text is trimmed. Optional description and due date default to empty strings. The 16 KB parser limit protects the demo from excessively large JSON bodies. Missing resources and unknown API routes return 404. Malformed input returns 400; oversized bodies return 413. Unexpected failures return 500 without a stack trace. These controls support a local demonstration; they do not replace production authentication, rate limiting or durable storage.

## Design and accessibility choices

The blue-and-white palette, consistent spacing, restrained shadows and rounded cards establish a quiet workspace. Grid reduces card columns as space narrows. Dialogs have viewport-limited height and internal scrolling. The footer is part of a flex-column page and stays below content.

All statuses have readable text, not just color. Buttons have visible focus indicators and accessible names that include their visible words. Field errors and notifications use live-region semantics. The secondary page text uses `#5B6B82` because the requested `#64748B` measures only 4.45:1 against `#F4F8FC`; the requested gray remains on white cards at 4.76:1. Automated checks do not replace a screen-reader review.

## Explain it in an interview

“Taskly is a task dashboard served by Express. The browser loads tasks through GET, renders cards and derives counts. The form sends POST for creation and PUT for editing; completion uses PATCH and deletion uses DELETE. The server validates every request and stores task objects in an array. Successful changes trigger a fresh GET so the server remains authoritative. Each app instance has its own temporary store, which makes tests isolated and demonstrates why a real database is needed for persistence.”

Be ready to explain:

- **Why validate twice?** Client checks help usability; server checks protect data correctness.
- **Why use UUIDs?** Tasks need stable unique identifiers independent of their array positions.
- **Why not use array indexes as IDs?** Deletion and sorting change indexes.
- **Why check `response.ok`?** Fetch can resolve successfully at the network level even when HTTP reports an error.
- **Why separate modules?** Routes handle HTTP, validation handles rules, storage handles records, and frontend modules handle transport and presentation.
- **What changes for production?** Add persistent storage, access control, pagination, conflict handling and operational monitoring according to actual requirements.
- **What happens after restart?** All mutations are lost and four fresh fictional seed tasks are created.

## Internship demonstration script

1. Run `npm ci`, then `npm test`. Show the passing validation and HTTP tests.
2. Run `npm start` and open `http://localhost:3005`. Explain the temporary storage notice. Point out 4 total, 3 pending, 1 completed and 25% completion.
3. Open browser developer tools → Network → Fetch/XHR. Refresh. Inspect GET `/api/tasks`: 200 and `{ success: true, data: [...] }`.
4. Choose New task, try an empty title and show validation. Create “Prepare internship demo” with category Work, priority High and a valid due date. Inspect POST: 201, generated UUID and timestamps. Confirm the following GET and updated counts.
5. Edit the task's title and description. Inspect PUT: 200. Show that `id` and `createdAt` remain unchanged while `updatedAt` advances.
6. Mark the task Completed, then Pending. Inspect PATCH requests and show counts and progress changing each time.
7. Search by part of its title or description. Combine status and priority filters. Try an unmatched search and clear filters. Compare newest, oldest and due-date ordering.
8. Choose Delete, then Keep task. Confirm it remains. Delete again and confirm. Inspect DELETE: 200, followed by GET and updated counts.
9. Open New task using the keyboard. Tab through the form and close with Escape. Show focus returning to New task. Demonstrate the layout at 390 and 320 pixels using responsive developer tools.
10. To demonstrate a real connection failure, leave the page open and stop the server with Ctrl+C. Choose Refresh and show the warning. Open a form, enter a title and try to save; the values remain. Restart the server, close the form and choose Try again.
11. Create another task, refresh the browser and show that it remains while the server is running. Restart the server and show that it disappears and the four demonstration tasks return.
12. Stop the manual server. Optionally run `npm run test:browser` to repeat browser verification and regenerate screenshots. The script stops its server automatically.

Reference the README endpoint table and `docs/testing-results.md` while discussing response codes and test limits. Rehearse these steps and modify a validation rule yourself so you can explain the implementation confidently.

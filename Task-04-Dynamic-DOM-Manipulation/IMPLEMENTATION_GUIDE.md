# Implementation and demonstration guide

## Understand the application

Read `index.html`, `validation.js`, `router.js`, then `app.js`. The shell stays mounted while JavaScript replaces only the main view. System fonts and CSS-built artwork keep the application self-contained. CSS tokens define the violet light theme; the shared footer stays beneath every view.

### Validation

`validateField(name, value, values)` returns an empty string when valid or a field-specific error. `validateForm(values)` runs all seven validators and returns a map of messages. These pure functions can be tested without a browser.

- Full name: 2–80 characters, Unicode letters/marks, with single spaces, apostrophes or hyphens between name segments. Mononyms are accepted. Repeated spaces and digits are rejected. This deliberately simplified demo rule is not a universal model of names.
- Username: 3–20 ASCII letters, numbers or underscores; first character must be a letter.
- Email: practical format validation with a dotted domain; rejects whitespace, malformed domain labels and repeated/edge dots in the local part. This is not exhaustive RFC validation or proof an address exists.
- Phone: 10–15 digits, optional leading `+`, single spaces/hyphens between number groups. Letters, repeated separators and misplaced plus signs fail. This checks formatting, not country-specific numbering or ownership.
- Password: 8–128 characters, at least one uppercase ASCII letter, lowercase ASCII letter, digit and non-letter/non-digit/non-whitespace special character. Passwords are never trimmed; confirmation uses exact equality.
- Terms: must be boolean `true`.

`passwordRules` is the shared source for the checklist and validation. Strength counts satisfied requirements: 1–2 rules is Weak, 3–4 is Fair, all five is Strong, and all five with at least 12 characters is Very Strong. Empty input is “Not entered.” The meter is an educational heuristic, not an entropy calculation or breached-password check. The shared length rule enforces 128 characters, so an overlength password cannot receive Strong or Very Strong.

### DOM manipulation

`querySelector` finds elements; `addEventListener` handles `input`, `focusout`, `submit`, `click`, `hashchange` and document lifecycle events. `input` covers typing and paste. `classList` changes valid/invalid styles and completed checklist items. `textContent` updates messages, strength text, progress counts and profile values. `setAttribute` synchronizes accessible validation states. The native `progress` element shows how many fields currently pass validation.

Templates use `innerHTML` only for developer-authored static markup and fixed field configuration. User-controlled values are assigned through input `.value` or `.textContent`; review rows use `createElement` and `append`. Never interpolate a form value into a template string used as HTML.

The error summary has `role="alert"`; failed submission focuses the first invalid input, whose described error is exposed to assistive technology. The global polite live region announces milestones. The terms dialog uses an explicit Tab/Shift+Tab loop for its single action and native Escape handling. Keyboard focus is visible on controls.

### Routing and state

`createRouter` handles initial load and the `hashchange` event. Ordinary changes to `location.hash` create browser history entries without reloading the document. The router resolves the hash, applies guards, renders, updates `document.title`, then focuses the view’s `h1`.

The temporary state has four keys: `profile`, `terms`, `reviewReady`, and `completed`. It contains no password. Review requires `reviewReady`; success requires `completed`. Rejected deep links are replaced using `history.replaceState`, avoiding extra invalid entries. Unknown routes render the fallback.

Entering registration invalidates previous review/completion milestones. Valid submission clears password inputs, then marks review ready. Confirmation marks completion. Editing or going back to registration requires password re-entry. Back/forward follows the same guards, so returning to an old history entry cannot bypass invalidated steps. Refresh starts with empty state and redirects protected routes to registration. Reset clears everything and returns to welcome.

The skip link prevents its default fragment navigation, focuses `main` and scrolls it into view; otherwise `#main` would conflict with the hash router.

## Step-by-step demonstration

1. Start the local HTTP server using the README command. Open the site and explain the frontend-only notice.
2. Select **Get started**. Point out the current journey step and field completion count.
3. Select **Review my details** with an empty form. Show the seven-field summary and first-field focus.
4. Use fictional values: `Alex Morgan`, `alex_morgan`, `alex@example.com`, `+1 202 555 0147`.
5. Temporarily enter `bad-email` and `123` for email/phone. Show the inline errors, then correct them.
6. Demonstrate password states with `abc` (Weak), `abcdef12` (Fair), `Abcdef1!` (Strong), and `DemoPassword123!` (Very Strong). These are public demonstration strings; never use them for a real account.
7. Show the checklist changing on each keystroke or paste. Toggle **Show/Hide** on each password field.
8. Enter a different confirmation; show the mismatch error. Correct it to `DemoPassword123!`.
9. Open and close the demonstration terms dialog, accept the checkbox and show **7 of 7 fields complete**.
10. Continue to review. Explain that profile text is inserted safely and passwords are absent and already cleared.
11. Select **Edit details**. Show that profile values remain while passwords are empty. Re-enter both passwords and continue.
12. Confirm the registration. Explain that this is a local success state, not account creation.
13. Use browser Back and Forward. Point out the changed URL, title, focused heading and journey indicator.
14. Refresh on success: the protected view redirects to registration because temporary state was cleared.
15. Enter `#/review` or `#/success` in a fresh page. Show that guards prevent skipping steps.
16. Enter `#/missing`. Use the fallback’s **Back to welcome** or **Reset demonstration** action.
17. Complete the flow again and choose **Start a new registration**. Show that all old profile values are gone.
18. Use responsive browser tools at 1440, 1024, 768, 390 and 320px. Show the compact journey bar and single-column mobile form. Tab through controls and use Enter/Space where applicable.
19. Run `npm test` and explain why pure validators and route resolution can be tested separately from the DOM.
20. Stop the local server with **Ctrl+C**.

## Rebuild or modify it yourself

Start with the HTML shell, then implement and test pure validators. Add static views, wire the form’s `input` and `submit` events, and add state only for the profile and milestones. Finally connect the router and responsive CSS. To change a password requirement, update `passwordRules`, its error text and tests together. To add a field, extend the field configuration, validator, profile capture/review and progress count. To add a route, update route names, guards, render branch and title mapping together.

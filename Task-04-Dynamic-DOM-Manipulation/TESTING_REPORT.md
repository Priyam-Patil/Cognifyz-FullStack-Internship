# SecureFlow — final testing report

Verified on 2 December 2026 using Node.js's test runner and the Chromium-based in-app browser. All data was fictional. No deployment was performed.

## Automated tests and code quality

`npm test`: **43 passed, 0 failed**. All original 36 tests remain, plus seven regression tests. `node --check` passed for app.js, validation.js and router.js. No runtime dependencies, framework or backend endpoints were added.

Coverage includes empty/valid submissions; name and username boundaries; valid/invalid email and phone formats; each password rule; confirmation; terms; protected routes; 7/8/11/12/128-character password boundaries; email local-part/domain-label limits; missing values; and invalidated edit milestones.

## Issues fixed

- Overlength passwords could receive Very Strong: the shared checklist/strength length rule now enforces 8–128 characters.
- Email components lacked individual limits: local parts now allow up to 64 characters; domain labels up to 63.
- Missing values could throw: validators now default missing values to empty strings.
- Progress had no accessible name: it now references the field-completion label.
- Terms label contained a button: checkbox label and Read terms action are now separate.
- Tab could leave the single-action dialog: Tab/Shift+Tab now retain action focus; Escape closes and restores trigger focus.
- Inactive journey text had 4.26:1 contrast: darker text now provides 4.80:1.
- Brand link had a visible/accessibility name mismatch: its name now comes from visible content.
- Review grid percentages plus gap exceeded row width: fractional tracks now include the gap in the available width.

## Actual browser functional checks

| Area | Observed results |
| --- | --- |
| Empty submission | Seven field errors, summary and first-invalid-field focus |
| Name and username | Invalid examples rejected; sequential typing updated validation |
| Email | Valid example.com/subdomain addresses accepted; malformed, repeated-dot and invalid-domain examples rejected |
| Phone | International formatted and hyphenated examples accepted; short, repeated-plus and 16-digit examples rejected |
| Password | Weak, Fair, Strong and Very Strong appeared for abc, abcdef12, Abcdef1! and DemoPassword123!; checklist updated |
| Confirmation and visibility | Mismatch detected and corrected; both independent Show/Hide controls worked |
| Paste | Clipboard paste updated password strength immediately |
| Terms and progress | Missing terms blocked submission; Space checked acceptance; progress reached 7 of 7 |
| Values | Non-sensitive values survived failed submissions and edit; both passwords were empty after returning from review |
| Review and success | Correct fictional profile appeared; passwords never appeared; confirmation worked |
| History and guards | Back/Forward restored review/success; old review history after edit was guarded; direct protected URLs and success refresh redirected to registration |
| Reset | Success/fallback reset returned to welcome; later registration values were empty |
| Navigation | Get started, Back, brand home, fallback Back to welcome, Edit, Review and Confirm worked |
| Dialog | Read terms, Understood, Escape, focus restoration, Tab and Shift+Tab worked |
| Titles and focus | Titles changed by view; headings received navigation focus; skip link focused main without changing route |
| Client-side routing | Hash navigation retained the workflow without full reloads; explicit refresh reset state |
| Console | Final captured warning/error list was empty |

All application resources returned HTTP **200**: index.html, stylesheet, three JavaScript modules and favicon. Paths are relative and no external assets are required. The temporary audit wrapper initially requested a default `/favicon.ico` (404); this was separate from the application's correctly loaded SVG favicon. The final application console had no captured errors.

## Responsive checks and screenshots

Rendered layouts were checked at **1440, 1024, 768, 390 and 320px**, at a 1100px viewport height. Registration screenshots were saved at every width. Welcome, review and success were also measured at every width. No tested view exceeded the viewport width; every footer began at or below the end of main content.

| Width | Registration scroll width | Result |
| --- | --- | --- |
| 1440 | 1425 | No horizontal overflow |
| 1024 | 1009 | No horizontal overflow |
| 768 | 753 | No horizontal overflow |
| 390 | 375 | No horizontal overflow |
| 320 | 305 | No horizontal overflow |

The 15px difference is the vertical scrollbar. Mobile form/review layouts stack; password requirements remain readable; the terms dialog fits with internal scrolling available. Full-page images include the footer. See [screenshots](docs/screenshots/README.md) and [responsive measurements](docs/responsive-results.json).

## Accessibility and measured contrast

**Axe-core 4.14.1: nine final scans, zero automated violations.** Scans covered desktop welcome, registration, errors, terms, review, success and fallback, plus mobile errors and terms. Requested rules covered WCAG 2 A/AA, WCAG 2.1 A/AA and best practices. The audit tool is local-only, not an application dependency. See [scan results](docs/accessibility-results.json).

Fourteen WCAG relative-luminance color-pair calculations passed: text was checked against 4.5:1; input boundaries and focus against 3:1.

| Pair | Ratio |
| --- | --- |
| Heading / page | 15.00:1 |
| Secondary / white | 4.76:1 |
| Journey / sidebar | 4.80:1 |
| White / primary | 5.70:1 |
| White / button hover | 7.10:1 |
| Violet / lavender | 4.83:1 |
| Error / pale error | 4.58:1 |
| Input boundary / white | 3.03:1 |

See [all measurements](docs/contrast-results.json). Pale decorative borders are not the sole identifier of inputs. Labels, described errors, aria-invalid, live updates, alerts, focus indicators and modal keyboard behavior were inspected. The reduced-motion media rule disables transitions, animations and smooth scrolling.

Limitations: axe marked some contrast cases incomplete for manual review; measured pairs supplement these results but are not a pixel-by-pixel audit. No full screen-reader audit, Safari/Firefox audit, physical-device test, OS reduced-motion emulation or exhaustive keyboard traversal of every possible state was performed. Automated scans do not certify complete WCAG conformance.

## Privacy, repository and teardown

Source review found no submitted-data requests, persistent-storage calls or password logging. Passwords are absent from application state and are cleared before review, on view changes and on pagehide. User values use input values, textContent and DOM creation, never HTML interpolation. Refresh/reset clear temporary state. This is a frontend learning demo, not authentication.

Only Task 04 and necessary root README/.gitignore changes belong to this task's commit. Existing/concurrent Tasks 01–03 work is preserved and excluded. Required screenshots/test evidence are included; temporary audit tools/caches are ignored. The owned preview server is stopped after verification. The application is not deployed.

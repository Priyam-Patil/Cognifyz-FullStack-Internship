# Actual testing results

**Date:** 2 December 2026

**Environment:** Windows, Microsoft Edge 151.0.4129.59 (Chromium), automated through Playwright. Static files were served with Python's HTTP server at `http://127.0.0.1:8080`. Each viewport was 900 CSS pixels high. Screenshots were visually inspected, including the complete section flow at mobile widths.

## Footer refinement and final functionality verification

The final refinement removed the copyright symbol and the complete “2026 Wanderly. Made with curiosity.” text. Its wrapper and the now-unused year-update script were removed, so no blank footer item or missing-element JavaScript access remains. The bottom row naturally redistributes its two remaining items; mobile stacking retains its existing spacing. The logo, typography, colors, navigation, photography credit, and Back to top link remain.

Generic Instagram, Pinterest, and YouTube homepage links were removed because they were not Wanderly profiles. Their accompanying note, unused SVG symbols, and CSS were also removed. No replacement placeholder links were introduced.

### Navigation and CTA checks

At **each of 1440, 1024, 768, 390, and 320 pixels**, all **17 internal links** were clicked, including brand links, main navigation, CTAs, experience links, footer links, and Back to top. Each reached its expected hash. The skip link was tested separately using Tab and Enter. All HTML and SVG anchor targets resolved, IDs were unique, and no empty, `#`-only, or JavaScript placeholder links remained.

On all three collapsed-menu widths, the menu was opened before each navigation selection, and each selection closed it with `aria-expanded="false"`. The normal-motion collapse transition was additionally retested at 390px.

### Destination guides and modal closing checks

All **five guide triggers** (four distinct content variants) were tested at each width. Each showed the correct title and three ideas. Forward and backward Tab remained inside the dialog, and focus returned to the opening control. Escape, the close icon, Keep exploring, and backdrop clicks all dismissed the modal. No stale backdrop or body scroll lock remained.

### Local assets and deployment-path checks

All **11 unique HTML-referenced local assets** returned HTTP 200: six photographs, the favicon, two CSS files, and two JavaScript files. Every rendered image loaded. During local browser interactions there were **zero failed network requests, HTTP 404/other error responses, browser JavaScript errors, or error-level console messages**.

Asset references are relative, with no root-absolute asset paths. A simulated `/wanderly-preview/` repository prefix loaded the page and retained prefixed asset resolution; this is a path simulation, not a deployment. The remaining external footer destination, the Unsplash license page, was opened separately and resolved successfully.

### Responsive and accessibility checks

The page width equaled the viewport width at all five sizes. Updated full-page screenshots below were captured with reduced motion enabled so every revealed section is visible. Footer close-ups were visually inspected at all five widths: the removed text and its symbol are absent, and the remaining footer has no empty item or gap reserved for them.

Fresh axe-core WCAG 2 A/AA and 2.1 AA scans returned **zero automated violations** at every size. Hero keyframes, image hover zoom, scroll reveals, and live switching to reduced motion were additionally verified at 390px. These checks preserve the existing multi-section layout, advanced CSS, and actual Bootstrap usage required by Task 3.

The local preview server was stopped after testing. No backend or API endpoint was introduced, and the application was not deployed.

## Final pre-commit verification

Before preparing the Task 3 commit, the full five-width functionality and asset check was repeated, along with a normal-motion mobile check. Results matched the refinement results above: 17 internal links, all five guide triggers, 11 unique local assets, all modal dismissal methods, no horizontal overflow, no failed requests or console errors, and zero automated accessibility violations at each width. Screenshots were refreshed. The deleted footer text and copyright symbol remain absent. Bootstrap files, their MIT license, and image attribution are retained. Local development tools and caches are excluded from staging.

## Responsive layouts

| Viewport   | Layout observed                                                                                                           | Page width | Results | Screenshot                            |
| ---------- | ------------------------------------------------------------------------------------------------------------------------- | ---------- | ------- | ------------------------------------- |
| 1440 × 900 | Expanded navigation, three destination columns, editorial experience mosaic, two-column about layout                      | 1440px     | Passed  | [Desktop](screenshots/1440px.png)     |
| 1024 × 900 | Expanded navigation, three destination columns, adjusted typography and image crops                                       | 1024px     | Passed  | [Laptop](screenshots/1024px.png)      |
| 768 × 900  | Hamburger navigation, three narrower destination columns, two-column experience grid and principles, stacked about layout | 768px      | Passed  | [Tablet](screenshots/768px.png)       |
| 390 × 900  | Hamburger navigation, single-column cards and experiences, stacked principles, two footer link columns                    | 390px      | Passed  | [Mobile](screenshots/390px.png)       |
| 320 × 900  | Narrow-mobile type wrapping, single-column cards, experiences, principles, and footer                                     | 320px      | Passed  | [Small mobile](screenshots/320px.png) |

For every width:

- `document.documentElement.scrollWidth` equaled `window.innerWidth`: no horizontal page overflow.
- All seven rendered image instances loaded successfully after scrolling; each had a positive `naturalWidth`.
- No browser JavaScript errors, error-level console messages, or HTTP responses of 400 or above were observed during the test.
- All internal hash links resolved to existing section IDs.
- All four inspiration guide variants opened with the correct heading and content.
- The modal kept Tab focus inside, closed with Escape, restored focus to its trigger, and closed through the Keep exploring button.
- The final CTA reached Destinations and Back to top reached Home.
- axe-core scans using WCAG 2 A, 2 AA, and 2.1 AA rules reported **zero automated violations**.

At 768px, 390px, and 320px, the hamburger opened and updated `aria-expanded`. Selecting Experiences closed the menu, moved focus to the target section, and scrolled there.

## Interaction and accessibility checks

| Check                     | Actual result                                                                                                             |
| ------------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| First Tab from page load  | Skip to content received focus with a visible 3px outline.                                                                |
| Enter on skip link        | Focus moved to the main landmark.                                                                                         |
| Hero CTA                  | Navigated to `#destinations`.                                                                                             |
| Destination card hover    | Image transform applied; visual zoom stayed within the cropped image wrapper.                                             |
| Dialog keyboard operation | Repeated Tab stayed inside; Escape closed; focus returned to the opening button.                                          |
| Scroll reveal             | Pending reveal elements became visible after scrolling; observed via CSS state classes.                                   |
| Reduced-motion emulation  | Smooth scrolling became `auto`, hero animation became `none`, reveal content stayed opaque, and hover zoom became `none`. |
| Static source checks      | JavaScript syntax check passed; all local HTML asset references existed; no duplicate HTML IDs were found.                |
| Final visual review       | Inspected desktop, laptop, tablet, both mobile layouts, and close-up mobile CTA captures.                                 |

## Issues found and corrected

1. **Mobile overflow:** the About row used a 48px Bootstrap gutter against a 20px mobile container inset, extending the page by 4px. Changed to `g-4 g-lg-5`: smaller gutters below desktop and generous gutters on large screens. Retested at all five widths.
2. **Text contrast:** destination location labels and the destination footnote fell just below 4.5:1. Darkened both text colors and repeated the accessibility scans with no remaining automated violations.
3. **Dialog Tab boundary:** repeated Tab could leave the dialog at the final button in the tested browser. Added explicit first/last-button wrapping and verified repeated Tab, Escape, and trigger-focus restoration at each width.
4. **Mobile CTA decoration:** the decorative ring could paint over heading text. Added a local stacking context and placed the ring behind the content. Visually checked both mobile CTA crops; repeated CTA navigation, overflow, accessibility scans, and updated all five screenshots.
5. **Image descriptions:** corrected the Kyoto and About alt text after inspecting the actual photographs.

## Scope and limits

These are real rendered-browser checks using viewport emulation, not tests on physical phones or tablets. Safari, Firefox, iOS browser chrome, screen-reader output, were not tested. The remaining external photography-license link was checked separately during refinement. Automated accessibility checks do not establish full WCAG conformance. Tasks 1 and 2 were not inspected, so visual difference from those projects was not directly compared. Website implementation was confined to this Task 3 folder. Repository publication also updates the root README and ignore rules; completed Tasks 1 and 2 are excluded from the Task 3 commit. The application was not deployed.

## Recheck manually

1. Start the server using the README instructions and open the page in a browser.
2. Set device-tool viewport widths to 1440, 1024, 768, 390, and 320 pixels.
3. Scroll the entire page and check card alignment, image loading, text wrapping, and section spacing.
4. Open the hamburger where shown; choose a section; confirm that the menu closes.
5. Open each destination guide. Tab and Shift+Tab through its controls, then close using Escape or the button.
6. Reload and use only the keyboard to reach the skip link, navigation, cards, and footer.
7. Emulate `prefers-reduced-motion: reduce` in the browser Rendering panel; reload and scroll again.
8. Inspect Console and Network for errors. Compare `document.documentElement.scrollWidth` with `window.innerWidth` in the console.

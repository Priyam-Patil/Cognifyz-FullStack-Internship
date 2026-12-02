# Wanderly testing report

**Date:** 2 December 2026

**Environment:** Windows, Microsoft Edge 151.0.4129.59 (Chromium), automated with Playwright. The static website was served at `http://127.0.0.1:8080`. Viewports were 900 CSS pixels high. Tests cover the refined light coastal UI.

## Responsive browser checks

| Width  | Layout verified                                                                                                         | Page width | Result | Screenshot                            |
| ------ | ----------------------------------------------------------------------------------------------------------------------- | ---------- | ------ | ------------------------------------- |
| 1440px | Expanded navbar; three destination columns; three-column experience mosaic; two-column About; compact horizontal footer | 1440px     | Passed | [Desktop](screenshots/1440px.png)     |
| 1024px | Expanded navbar; three destination columns; adjusted image crops and typography                                         | 1024px     | Passed | [Laptop](screenshots/1024px.png)      |
| 768px  | Hamburger navbar; three narrower destination columns; two-column experience mosaic; stacked About                       | 768px      | Passed | [Tablet](screenshots/768px.png)       |
| 390px  | Hamburger navbar; stacked hero controls, cards, experiences and principles; compact footer                              | 390px      | Passed | [Mobile](screenshots/390px.png)       |
| 320px  | Narrow-screen text wrapping; single-column content; wrapping footer links; scrollable guide body                        | 320px      | Passed | [Small mobile](screenshots/320px.png) |

Every width was rendered and checked for horizontal overflow: `document.documentElement.scrollWidth` equaled `window.innerWidth`. All responsive page screenshots were refreshed. Screenshots use reduced motion after the interaction checks so every reveal element is visible.

## Navigation and CTAs

At each width, all **17 internal links** were clicked, including the navbar, both brand links, hero controls, experience links, final CTA, and footer navigation. Each reached its expected hash. The skip link was checked separately with Tab and Enter.

The link count remains 17: the old Back to top footer control was removed for the minimal footer, and the hero gained an Our travel philosophy link to About. Former footer destinations remain reachable through the existing main navigation. The four footer links now point to `#home`, `#destinations`, `#experiences`, and `#about`.

All HTML and SVG anchor targets resolved, IDs were unique, and no empty, `#`-only, or JavaScript placeholder links remained. The section observer updated `aria-current="location"` when About entered view at each width.

At 768px, 390px, and 320px, the hamburger was opened before each main-menu selection. Selections closed the menu and reset `aria-expanded`. Normal-motion collapse behavior was also checked separately.

## Destination guides and modal behavior

All **five guide triggers**, covering four content variants, opened with the expected heading and three suggestions at every width. The destination photograph loaded, and the enhanced dialog fit within the viewport with a scrollable body.

Escape, the close icon, Keep exploring, and backdrop clicks all closed the dialog. Forward and backward Tab stayed inside. The opening button regained focus, and no backdrop or body scroll lock remained. Keyboard Enter activation was tested at each width.

A [390px guide screenshot](screenshots/guide-390px.png) records the refined mobile dialog.

## Assets and path compatibility

All **11 unique referenced local assets** returned HTTP 200: six photographs, a favicon, two CSS files, and two JavaScript files. Reused card and guide image instances loaded successfully.

At every width, the browser reported **zero JavaScript errors, error-level console messages, failed requests, or HTTP 404/other error responses** during the full interaction run.

All asset references remain relative. A simulated `/wanderly-preview/` repository prefix loaded the page with prefixed script paths. This checks path resolution; it is not a GitHub Pages deployment. No backend or API endpoint was added.

Original JPEG photography and Bootstrap distribution files were retained. Image attribution, Bootstrap's MIT license, and the development disclosure are in the project documentation. The favicon colors were updated to match the palette.

## Motion and hover checks

- Hero keyframe animation was present in normal-motion mode.
- IntersectionObserver reveal states became visible while scrolling.
- Destination photographs zoomed within their rounded wrappers.
- Revealed cards lifted 4px on hover, and primary buttons lifted 2px while changing to `#115E59`.
- Switching to reduced motion disabled hero animation, smooth scrolling, card/button movement, and image zoom; all reveal content remained visible.
- These states were checked at all five widths. Active section indication uses its own observer without a continuous scroll handler.

## Accessibility checks

Fresh axe-core scans using WCAG 2 A, 2 AA, and 2.1 AA rules returned **zero automated violations** for both the page and the open guide dialog at every width.

The skip link, Enter activation, forward/backward Tab, Escape, modal focus restoration, and visible 3px focus outlines were exercised. The darker `#526477` secondary-text variant is used on tinted surfaces; `#64748B` remains the standard secondary text color on light neutral surfaces.

Automated results do not establish full WCAG conformance. Physical devices, Safari, Firefox, and screen-reader output were not tested.

## Issues corrected during refinement

- Corrected hero image/overlay positioning after a grouped-selector edit displaced the hero copy; the final photo, overlay, and text align correctly at all five widths.
- Resolved competing reveal and hover `transform` rules so the card lift works after scrolling and remains disabled with reduced motion.
- Restored the close button's right alignment while increasing its touch target to 44px.
- Removed obsolete footer layout rules, decorative rings, and unused peach-button styles. Credits and development information remain in documentation rather than the visible footer.

## Official Task 3 requirements

1. **Complex multi-section layout:** all existing content sections remain, including destinations, experiences, principles, About, fictional reviews, and CTA.
2. **Advanced CSS:** reusable tokens, Flexbox, Grid, fluid typography, pseudo-elements, transitions, hover zoom, keyframes, responsive queries, and reduced-motion rules remain active.
3. **Bootstrap framework:** local Bootstrap 5 grids, utilities, navbar collapse, buttons, and modal behavior remain in use.

## Repeat the checks

Run the static server using the README instructions. Inspect the five widths in browser device tools, click all section links and guides, test keyboard controls, emulate reduced motion, and check Console and Network. Stop the server with Ctrl+C after testing.

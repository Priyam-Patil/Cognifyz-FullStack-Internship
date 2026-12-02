# Understand and rebuild Wanderly

## How the three layers work together

**HTML describes the content.** Each major section has an ID for navigation and a heading linked with `aria-labelledby`. A destination uses an `article`, a review uses `figure`, `blockquote`, and `figcaption`, and the page has a header, main landmark, and footer. Buttons open dialogs; links move to another location.

**Bootstrap supplies the responsive foundation.** Inside a `.container`, a `.row` holds columns. `.col-md-4` means “use four of twelve columns from 768px upward.” Three such columns fit a row. Below that width they stack. `.navbar-expand-lg` switches the menu from collapsed to expanded at 992px. Bootstrap's local bundle powers collapse and modal behavior.

**External CSS gives the page its identity.** Because `style.css` loads after Bootstrap, its custom selectors can change the defaults. Colors live in `:root`; headings use a local serif font stack while body copy uses a system sans-serif. A shared section-space class keeps the rhythm consistent.

**JavaScript adds small interactions.** It updates one reusable modal from a plain data object, closes the mobile menu after a selection and observes reveal elements. There are no backend requests.

## Read the responsive grid

```html
<div class="row g-4">
  <div class="col-md-4">Destination card</div>
  <div class="col-md-4">Destination card</div>
  <div class="col-md-4">Destination card</div>
</div>
```

The gap comes from Bootstrap gutters rather than margins on individual cards. Using `height: 100%` on card content keeps equal-width siblings aligned. Custom media queries adjust image height and typography at intermediate sizes.

The experience section deliberately demonstrates another tool: **CSS Grid**. On a wide screen its first tile spans two rows and the beach tile spans two columns. At 991.98px the layout becomes two equal columns, and below 480px it becomes one column. Grid is useful here because both rows and columns matter.

## Why the animations stay subtle

The hero has one keyframe animation on load. Hover transforms run on cropped images and buttons. The scroll observer adds `.is-visible` when an element crosses a small visibility threshold, then stops observing it. This avoids running a handler for every scroll event.

`prefers-reduced-motion` is checked in both CSS and JavaScript. CSS disables animation, transitions, and hover movement. JavaScript avoids hiding reveal content, and listens for changes to the preference. Smooth scrolling also becomes instant.

## How the modal works

1. A card button has `data-bs-toggle="modal"` and `data-bs-target="#travelGuide"`.
2. Its `data-guide` value identifies a record in `guides` in `main.js`.
3. The `show.bs.modal` event reads that value and updates the heading, paragraph, and list.
4. `textContent` inserts plain text rather than interpreting HTML.
5. Bootstrap handles opening, closing, Escape, and returning focus. A small Tab-boundary handler keeps keyboard focus between the dialog's two buttons.

## Rebuild in this order

1. Create `index.html` with language, viewport, title, and description metadata. Add the external Bootstrap stylesheet before your custom CSS.
2. Add the semantic section skeleton and anchor IDs before writing visual styles.
3. Build Bootstrap rows and columns with simple placeholder content. Resize the page to understand where they stack.
4. Define a small palette, font stacks, section-spacing token, and reusable container and button rules.
5. Add the hero image and text overlay. Keep text contrast readable across the full crop.
6. Build one destination card, then reuse its structure for the others. Add `object-fit: cover` to prevent stretching.
7. Create the experience Grid and its tablet and mobile arrangements.
8. Finish the principles, about, testimonials, CTA, and footer using the same spacing and colors.
9. Add the reusable modal and vanilla JavaScript. Test every trigger before adding reveal effects.
10. Add hover transitions, hero keyframes, IntersectionObserver, and reduced-motion support.
11. Test keyboard operation, actual image loading, console output, and horizontal overflow at all five widths.

## Make common changes

| Change                      | Edit                                                                    |
| --------------------------- | ----------------------------------------------------------------------- |
| Brand colors                | CSS `:root` custom properties.                                          |
| Destination text or image   | The corresponding destination `article` in `index.html`.                |
| Destination panel content   | The matching entry in `guides` in `main.js`.                            |
| Section spacing             | `--space`; exceptional section spacing is near that section's rules.    |
| Experience tile arrangement | `.experience-grid` and its media-query overrides.                       |
| Menu links                  | Navbar anchors and matching section IDs.                                |
| Animation speed             | `hero-enter`, reveal transition duration, and hover transitions in CSS. |

## Short demonstration guide

**Opening, 20 seconds:** “Wanderly is a frontend travel inspiration concept for Cognifyz Task 3. I used HTML, external CSS, Bootstrap 5, and vanilla JavaScript. The design uses deep teal, warm white, and subtle orange.”

**Desktop, 40 seconds:** Show the hero, click Explore destinations, hover over a card, and open a guide. Explain that the dialog provides inspiration rather than pretending to process a booking. Press Tab, Shift+Tab, and Escape to demonstrate keyboard access.

**Layout, 30 seconds:** Show the experience mosaic and the about section. Explain that Bootstrap handles the responsive section columns while CSS Grid handles the mosaic and Flexbox handles smaller alignments.

**Responsive, 40 seconds:** In browser device tools, show 1440px, 1024px, 768px, 390px, and 320px. Open the hamburger below 992px, choose a section, and point out the stacking cards and changing mosaic.

**Accessibility, 30 seconds:** Reload and press Tab to expose the skip link and focus indicator. Use the browser's Rendering panel to emulate reduced motion. Reload to show that content stays visible and movement stops.

**Code, 30 seconds:** Show `:root`, `.experience-grid`, `@keyframes hero-enter`, the reduced-motion media query, and the IntersectionObserver. End by opening the testing report and local image credits.

## A useful interview explanation

“I chose Bootstrap for a dependable responsive grid and accessible interactive components. I customized it through an external stylesheet so the website has its own visual identity. CSS Grid gives the experience section an editorial arrangement, and Flexbox aligns navigation and smaller groups. JavaScript handles only the interactions that need it. All site assets are local, and relative URLs make the project suitable for GitHub Pages.”

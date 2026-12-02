# Wanderly implementation guide

## How the three layers work together

**HTML describes the content.** Each major section has an ID for navigation and a heading linked with `aria-labelledby`. A destination uses an `article`, a review uses `figure`, `blockquote`, and `figcaption`, and the page has a header, main landmark, and footer. Buttons open dialogs; links move to another location.

**Bootstrap supplies the responsive foundation.** Inside a `.container`, a `.row` holds columns. `.col-md-4` means “use four of twelve columns from 768px upward.” Three such columns fit a row. Below that width they stack. `.navbar-expand-lg` switches the menu from collapsed to expanded at 992px. Bootstrap's local bundle powers collapse and modal behavior.

**External CSS gives the page its identity.** Because `style.css` loads after Bootstrap, its custom selectors can change the defaults. Colors, font sizes, spacing, radii, easing, and shadows live in `:root`. Georgia headings contrast with system sans-serif body text. White cards sit on warm-white and soft-aqua surfaces; peach and sunset orange provide accents. A shared section-space class keeps the rhythm consistent.

**JavaScript adds small interactions.** It updates one reusable modal from a plain data object, closes the mobile menu after a selection, observes reveal elements, and marks the section in view with `aria-current="location"`. A separate IntersectionObserver handles active navigation without a per-scroll event handler. There are no backend requests.

## Read the responsive grid

```html
<div class="row g-4">
  <div class="col-md-4">Destination card</div>
  <div class="col-md-4">Destination card</div>
  <div class="col-md-4">Destination card</div>
</div>
```

The gap comes from Bootstrap gutters. Each card uses `height: 100%` and a flex column body; `margin-top: auto` aligns its guide button at the bottom. Insets and `overflow: hidden` on the image wrapper retain rounded crops while the photo zooms. Custom media queries adjust image height and typography at intermediate sizes.

The experience section deliberately demonstrates another tool: **CSS Grid**. On a wide screen its first tile spans two rows and the beach tile spans two columns. At 991.98px the layout becomes two equal columns, and below 480px it becomes one column. Grid is useful here because both rows and columns matter.

## Why the animations stay subtle

The hero has one keyframe animation on load. Hover transforms run on cropped images and buttons. The scroll observer adds `.is-visible` when an element crosses a small visibility threshold, then stops observing it. This avoids running a handler for every scroll event.

`prefers-reduced-motion` is checked in both CSS and JavaScript. CSS disables animation, transitions, and hover movement. JavaScript avoids hiding reveal content, and listens for changes to the preference. Smooth scrolling also becomes instant.

## How the modal works

1. A card button has `data-bs-toggle="modal"` and `data-bs-target="#travelGuide"`.
2. Its `data-guide` value identifies a record in `guides` in `main.js`.
3. The `show.bs.modal` event reads that value and updates the heading, photograph, paragraph, and list.
4. `textContent` inserts plain text rather than interpreting HTML.
5. `modal-dialog-scrollable` keeps the body scrollable on small screens while close controls remain accessible. Bootstrap handles opening, closing, Escape, and returning focus. A small Tab-boundary handler keeps keyboard focus between the dialog's two buttons.

## Learn the implementation in this order

1. Create `index.html` with language, viewport, title, and description metadata. Add the external Bootstrap stylesheet before your custom CSS.
2. Add the semantic section skeleton and anchor IDs before writing visual styles.
3. Build Bootstrap rows and columns with simple placeholder content. Resize the page to understand where they stack.
4. Read the palette, font stacks, section-spacing, radius, shadow, and easing tokens before changing a component.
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

**Opening, 20 seconds:** “Wanderly is a frontend travel inspiration concept for Cognifyz Task 3. I used HTML, external CSS, Bootstrap 5, and vanilla JavaScript. The design uses ocean teal, warm white, soft aqua, and subtle orange.”

**Desktop, 40 seconds:** Show the hero, click Explore destinations, hover over a card, and open a guide. Explain that the dialog provides inspiration rather than pretending to process a booking. Press Tab, Shift+Tab, and Escape to demonstrate keyboard access.

**Layout, 30 seconds:** Show the experience mosaic and the about section. Explain that Bootstrap handles the responsive section columns while CSS Grid handles the mosaic and Flexbox handles smaller alignments.

**Responsive, 40 seconds:** In browser device tools, show 1440px, 1024px, 768px, 390px, and 320px. Open the hamburger below 992px, choose a section, and point out the stacking cards and changing mosaic.

**Accessibility, 30 seconds:** Reload and press Tab to expose the skip link and focus indicator. Use the browser's Rendering panel to emulate reduced motion. Reload to show that content stays visible and movement stops.

**Code, 30 seconds:** Show `:root`, `.experience-grid`, `@keyframes hero-enter`, the reduced-motion media query, and the IntersectionObserver. Show the active navigation state, then open the testing report and local image credits.

## A useful interview explanation

“I chose Bootstrap for a dependable responsive grid and accessible interactive components. I customized it through an external stylesheet so the website has its own visual identity. CSS Grid gives the experience section an editorial arrangement, and Flexbox aligns navigation and smaller groups. JavaScript handles only the interactions that need it. All site assets are local, and relative URLs make the project suitable for GitHub Pages.”

## Secondary buttons and the compact footer

The hero uses `.btn-teal` for the main destination action and `.btn-outline` for the About link. Both share touch-target size, radius, focus, and transition rules. Sunset orange is an accent rather than small body text, avoiding poor contrast on light surfaces.

The footer uses Flexbox to place the brand beside an ordinary navigation list. It stacks on narrow screens and lets links wrap. Its four targets are `#home`, `#destinations`, `#experiences`, and `#about`. Credits and the development disclosure are in the README rather than the visible footer.

## Motion and card hover specificity

Reveal state classes and hover styles can affect the same `transform` property. `.destination-card.is-visible:hover` keeps the card lift active after a scroll reveal. The reduced-motion block is last and includes that selector, so the more specific hover rule cannot re-enable movement.

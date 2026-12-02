# Wanderly — travel & tourism

**Cognifyz Technologies · Full Stack Development Internship · Level 2 · Task 3**

A responsive travel inspiration website built with HTML5, CSS3, Bootstrap 5.3.8, and vanilla JavaScript. A light coastal palette, ocean-teal controls, warm accents, editorial serif headings, and local travel photography give the fictional brand a consistent visual identity.

This is a frontend portfolio concept. Reviews are fictional and labeled on the page. The destination panels offer inspiration; there are no reservations, payments, accounts, forms, databases, or backend services. The footer contains only the brand and four working section links.

## Run locally

Open a terminal **in this Task-03-Responsive-Design folder** and run:

```powershell
python -m http.server 8000 --bind 127.0.0.1
```

Visit **http://127.0.0.1:8000**. Stop the server with **Ctrl+C**. If your machine uses the Python launcher, use `py -m http.server 8000 --bind 127.0.0.1` instead. VS Code's Live Server extension also works: right-click `index.html` and select **Open with Live Server**.

There is no build step or npm installation required to run this website. Python serves static files only. Bootstrap, photographs, icons, and styles are local; no CDN or font service is needed. Relative paths support a future GitHub Pages project URL. Deployment has not been performed.

## Project structure

```text
Task-03-Responsive-Design/
├── index.html
├── README.md
├── .gitignore
├── assets/
│   ├── css/
│   │   └── style.css
│   ├── js/
│   │   └── main.js
│   ├── images/
│   │   ├── favicon.svg
│   │   ├── hero-mountains.jpg
│   │   ├── bali.jpg
│   │   ├── dolomites.jpg
│   │   ├── kyoto.jpg
│   │   ├── beach.jpg
│   │   └── hiking.jpg
│   └── vendor/bootstrap/
│       ├── bootstrap.min.css
│       ├── bootstrap.bundle.min.js
│       └── LICENSE
└── docs/
    ├── implementation-guide.md
    ├── testing-results.md
    └── screenshots/
        ├── 1440px.png
        ├── 1024px.png
        ├── 768px.png
        ├── 390px.png
        ├── 320px.png
        └── guide-390px.png
```

`.local/` contains ignored development-only tools and intermediate captures. It is not part of the website and is not needed to run it.

## Important files

| File                           | Purpose                                                                                                                                                                           |
| ------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `index.html`                   | Semantic page structure, all nine requested sections, reusable SVG icon symbols, Bootstrap navigation, and a reusable inspiration dialog.                                         |
| `assets/css/style.css`         | Brand tokens, typography, hero, cards, CSS Grid mosaic, hover effects, keyframes, reveal states, media queries, and reduced-motion rules. Loaded after Bootstrap to customize it. |
| `assets/js/main.js`            | Destination inspiration data, dialog content, keyboard boundary handling, mobile menu closing, IntersectionObserver reveals, guide imagery, and active navigation states.         |
| `assets/images/`               | Local photographs plus an original vector favicon. Explicit image sizes reserve space; lower-page photos load lazily.                                                             |
| `assets/vendor/bootstrap/`     | Unmodified Bootstrap 5.3.8 CSS and JavaScript bundle, with its MIT license.                                                                                                       |
| `.gitignore`                   | Excludes temporary tools, editor settings, logs, and operating system files.                                                                                                      |
| `docs/implementation-guide.md` | Explanation, rebuild sequence, and presentation guide.                                                                                                                            |
| `docs/testing-results.md`      | Actual browser checks and their scope. Screenshots record the five tested layouts.                                                                                                |

## Coastal design system

| Token                           | Color                 |
| ------------------------------- | --------------------- |
| Main background                 | `#FAFAF7`             |
| Cards                           | `#FFFFFF`             |
| Ocean teal / button hover       | `#0F766E` / `#115E59` |
| Soft aqua                       | `#E6F5F2`             |
| Sunset accent / peach highlight | `#EA580C` / `#FDF0E7` |
| Headings / secondary text       | `#183B3B` / `#64748B` |
| Borders                         | `#E2E8E4`             |

`#526477` provides a darker secondary-text variant on tinted backgrounds. Shared radius, spacing, typography, easing, and shadow tokens keep components consistent. System sans-serif body text pairs with Georgia headings, so no font service is required.

Destination cards use inset photographs, rounded corners, a light border, and restrained shadows. The experience mosaic retains its Grid layout with aqua and peach surfaces. The About image keeps its editorial arch. Guide dialogs include destination photography in a scrollable body, with fixed close controls on small screens.

The compact footer contains **Wanderly** and **Explore · Destinations · Experiences · About**. All links point to existing sections. Copyright years, slogans, technology credits, and placeholder social links are absent. Image attribution and licenses remain in this document.

## Features

- Sticky branded navigation with Bootstrap hamburger collapse below 992px and section-aware active states.
- Photographic hero with fluid heading sizes, readable image overlay, and primary and secondary section CTAs.
- Three responsive destination cards with image-led Bootstrap inspiration dialogs.
- Mountain, beach, cultural, and adventure experiences in a custom CSS Grid mosaic.
- Four illustrated brand principles, an image-and-text story, labeled fictional reviews, a light aqua CTA, and a minimal navigation footer.
- Smooth anchor scrolling, button transitions, gentle image zoom, entrance keyframes, and one-time scroll reveals.
- Skip link, semantic landmarks, descriptive image alt text, visible keyboard focus, labeled controls, and dialog keyboard support.
- OS reduced-motion support, including changes made while the page is open.

## Bootstrap is used directly

The project follows Bootstrap's documented [grid](https://getbootstrap.com/docs/5.3/layout/grid/), [navbar](https://getbootstrap.com/docs/5.3/components/navbar/), [collapse](https://getbootstrap.com/docs/5.3/components/collapse/), and [modal](https://getbootstrap.com/docs/5.3/components/modal/) behavior.

| Component / utility                                            | Where it is used                                                                                                          |
| -------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| `.container`, `.row`, `g-4`, `g-5`                             | Consistent section width, column structure, and gutters.                                                                  |
| `.col-md-4`                                                    | Destination and testimonial columns: three across from 768px, stacked below.                                              |
| `.col-sm-6.col-lg-3`                                           | Principles: one column on small phones, two from 576px, four from 992px.                                                  |
| `.col-lg-6`, `.align-items-center`                             | About image and story: two balanced columns from 992px.                                                                   |
| `.navbar-expand-lg`, `.collapse`, `data-bs-*`                  | Accessible expanding/collapsing mobile navigation.                                                                        |
| `.modal`, `.modal-dialog-centered`, `.btn-close`               | One reusable travel inspiration dialog. Bootstrap manages its overlay, Escape behavior, and restoration of trigger focus. |
| `.d-none.d-sm-block`, `.d-none.d-lg-block`, `.visually-hidden` | Responsive line breaks and additional accessible link descriptions.                                                       |
| `.btn`, spacing/alignment utilities                            | Consistent controls, modified by external brand CSS.                                                                      |

## Advanced CSS

- **Custom properties:** `:root` shares colors, font stacks, spacing, radii, easing, and shadow levels across the page.
- **Flexbox:** navigation, section headings, metadata, review attribution, and footer alignment.
- **CSS Grid:** a three-column experience mosaic becomes two columns on tablet and one on phones.
- **Fluid sizing:** `clamp()` scales headings and section spacing between sensible limits.
- **Transitions:** buttons lift slightly; cards move subtly; cropped photos zoom inside `overflow: hidden` wrappers.
- **Keyframes:** `hero-enter` fades and lifts hero copy once on load.
- **IntersectionObserver + CSS:** JavaScript adds state classes; CSS animates opacity and translation. Elements are unobserved after entering view.
- **Progressive enhancement:** reveal content starts visible in the HTML and stays visible if IntersectionObserver is unsupported.
- **Accessibility media query:** `prefers-reduced-motion: reduce` disables CSS movement and smooth scrolling; JavaScript keeps reveal content visible.
- **Responsive media queries:** adjust typography, mosaic columns, image crops, footer flow, and spacing without hiding overflow as a workaround.

## Task 3 requirements

| Official requirement supplied in the task  | Implementation                                                                                                             |
| ------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------- |
| Complex layout with multiple sections      | Navigation, hero, destinations, experiences, principles, about, testimonials, CTA, footer.                                 |
| Advanced CSS, transitions, and animations  | Tokens, Flexbox, CSS Grid, fluid type, hover states, zoom, keyframes, scroll reveals, breakpoints, reduced-motion support. |
| Bootstrap 5 for a consistent responsive UI | Actual Bootstrap grids, responsive utilities, navbar/collapse, buttons, and modal, customized using external CSS.          |

All three mandatory Task 3 requirements remain satisfied. This folder contains only Task 3; see the testing report for the verification scope.

## Image attribution and licenses

Photographs were downloaded from **Unsplash** on **2 December 2026** and stored locally. The [Unsplash License](https://unsplash.com/license) permits free downloading and use, including commercial use, subject to its terms. These images are used within a designed website, not sold as standalone stock photographs. Ownership remains with the original photographers. Exact source image identifiers are preserved below; photographer names are not asserted where they could not be verified.

| Local file           | Original source                                                                               |
| -------------------- | --------------------------------------------------------------------------------------------- |
| `hero-mountains.jpg` | [Unsplash mountain landscape](https://images.unsplash.com/photo-1464822759023-fed622ff2c3b)   |
| `bali.jpg`           | [Unsplash Balinese temple](https://images.unsplash.com/photo-1537996194471-e657df975ab4)      |
| `dolomites.jpg`      | [Unsplash alpine lake and boat](https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1) |
| `kyoto.jpg`          | [Unsplash Kyoto street](https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e)         |
| `beach.jpg`          | [Unsplash tropical beach](https://images.unsplash.com/photo-1507525428034-b723cf961d3e)       |
| `hiking.jpg`         | [Unsplash mountain hikers](https://images.unsplash.com/photo-1551632811-561732d1e306)         |

Images were requested at widths of 900–2200 pixels with compression and are cropped responsively with CSS. Experience images illustrate a mood; they do not represent a guided tour or booked itinerary. The hiking photo is not claimed to depict the Italian Alps.

Bootstrap 5.3.8: [official project](https://getbootstrap.com/) · [MIT license](assets/vendor/bootstrap/LICENSE). Its distributed license header is retained. Logo, favicon, and inline SVG icons were drawn for this project. System fonts require no remote download.

## Development disclosure

AI assistance supported design, implementation, documentation, and browser-test scripts. This project is an assisted learning exercise; no claim of independent authorship is made.

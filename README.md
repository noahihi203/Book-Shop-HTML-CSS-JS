# Pages & Co. — Frontend Technical Test

An independent bookshop frontend built as a single-page application (SPA) using plain HTML, CSS, and JavaScript — no frameworks, no UI libraries.

## Project Structure

```
pages-co/
├── index.html        Single HTML file — all pages as hidden views
├── css/
│   └── style.css     All styles, organised by section (see TOC inside)
└── js/
    ├── data.js       Book catalogue (14 titles as a JS array)
    └── app.js        All app logic: routing, rendering, interactions
```

## Architecture decisions

**SPA without a router library** — Page navigation works by toggling `.is-active` on `.page-view` elements. This avoids a full page reload while keeping the code self-contained in one HTML file — appropriate for a static frontend test with no build step.

**CSS custom properties as the design system** — All colours, spacing, radii, and transitions live in `:root`. Changing a single token (e.g. `--accent-red`) updates every component that uses it. This is the same pattern used in production design systems, just without a preprocessor.

**Event delegation over individual listeners** — One `document.addEventListener('click')` handles all interactions. This is more performant than attaching hundreds of listeners to individual cards, and it works correctly for dynamically-rendered content (book cards built at runtime).

**BEM naming** — Classes follow `.block__element--modifier`. This makes the relationship between HTML and CSS explicit and avoids specificity conflicts without needing `!important`.

## Pages

| Page | Route trigger | Notes |
|------|--------------|-------|
| Home | default / `data-page="home"` | Hero slider, genre grid, 3 book sections |
| All Books | `data-page="list"` | Filter by genre, sort, search |
| Book Detail | clicking any book card | Renders from `BOOKS` data |
| Bag | `data-page="bag"` / Bag button | Quantity control, live totals |

## Features

- Hero slider — auto-advances every 5s, pauses on hover, keyboard-accessible dots
- Filter + sort on list page
- Live bag with quantity controls and shipping threshold ($35 = free shipping)
- Login modal — opens on Sign In / Checkout, closes on Escape or backdrop click
- Skeleton loading on home sections
- Scroll reveal animation via `IntersectionObserver`
- Toast notifications for bag and wishlist actions
- Fully responsive — 3 breakpoints (1024 / 768 / 480px)
- Semantic HTML throughout (`<header>`, `<nav>`, `<main>`, `<section>`, `<footer>`, `aria-*`)

## What I would add with more time

- Persist bag to `localStorage` so it survives a page refresh
- Animated page transitions between views
- A proper search with fuzzy matching (e.g. Fuse.js)
- CSS `@layer` to manage cascade more explicitly
- Automated accessibility audit (axe-core)

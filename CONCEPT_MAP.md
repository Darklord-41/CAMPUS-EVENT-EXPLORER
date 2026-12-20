# Campus Event Explorer — Workshop Concept Map

Speaker guide for the **GDG on Campus • Modern Frontend Engineering Workshop**, mapped directly to the final codebase and exact line numbers.

---

## 1. Frontend Development vs Frontend Engineering

- **Files & Lines:**
  - `src/services/eventsApi.js: L19–L46` — error handling, `AbortController` signal support, and data transformation layer
  - `src/App.jsx: L17–L53` — explicit async lifecycle (`isLoading`, `error`, `retryCount`, abort cleanup)
  - `package.json: L6–L11` & `.oxlintrc.json: L1–L8` — automated linting (`npm run lint`) and production bundling (`npm run build`)
  - `src/index.css: L2–L37` & `src/index.css: L63–L90` — design tokens, focus visibility, screen-reader utilities, reduced-motion support
- **Speaker Talking Point:** "Frontend *development* gets cards onto the screen; frontend *engineering* makes sure loading states, failed networks, accessibility, reusable architecture, and clean builds all hold up for real users."
- **Highlight On Screen / DevTools:** Open **DevTools → Network** and toggle **Offline** (or block the URL), then click **Live API** and **Retry**. Compare `src/App.jsx: L168–L204` handling graceful loading/error states instead of a blank crashed screen.

---

## 2. Evolution of Frontend (Declarative Components vs Imperative DOM)

- **Files & Lines:**
  - `src/App.jsx: L101–L114` — derives `filteredEvents` straight from state (`events`, `search`, `selectedCategory`)
  - `src/App.jsx: L168–L212` — declaratively describes *what* should render for loading, error, and populated states
  - `src/components/EventGrid.jsx: L29–L42` — renders cards with `.map()` instead of manual `document.createElement` / `appendChild` loops
  - `src/components/Navbar.jsx: L8–L13` — bookmark badge updates automatically when `bookmarkCount` changes
- **Speaker Talking Point:** "With imperative vanilla JS, you'd hunt down DOM nodes with `querySelector`, clear `innerHTML`, and manually update counters after every click. In React, we simply describe the UI for a given state and let React update the DOM for us."
- **Highlight On Screen / DevTools:** Click **Save event** on two cards and watch **DevTools → Elements** — only the toggled `<button>` text/class and the `Saved (2)` badge flash, not the entire page.

---

## 3. Modern Frontend Stack

- **Files & Lines:**
  - **React 19:** `package.json: L12–L15`, `src/main.jsx: L1–L12`
  - **Vite 8:** `package.json: L16–L22`, `vite.config.js: L1–L7`, `index.html: L11–L12`
  - **JavaScript (ES6+):** modules (`import`/`export`) in `src/App.jsx: L1–L10`, destructuring in `src/components/EventCard.jsx: L5–L15`, arrow functions & `.filter`/`.map` in `src/App.jsx: L87–L114`, `async`/`await` in `src/services/eventsApi.js: L28–L46`
  - **CSS3:** custom properties in `src/index.css: L2–L37`, CSS Grid/Flexbox/media queries in `src/App.css: L143–L166`, `src/App.css: L328–L332`, `src/App.css: L674–L708`
  - **Git & Linting:** `.gitignore: L1–L24` (keeps `node_modules` and `dist` out of version control), `.oxlintrc.json: L1–L8`
- **Speaker Talking Point:** "Notice we didn't install Tailwind or any heavy UI library — this entire app runs on five foundational tools you'll see in almost every modern web repo: React, Vite, ES6+, CSS3, and Git."
- **Highlight On Screen / DevTools:** Open `package.json` in the editor to show there are only **2 runtime dependencies** (`react` and `react-dom`). Run `npm run lint` and `npm run build` in the terminal to show `oxlint` and `vite build` output.

---

## 4. End-to-End Architecture Flow

`User -> Browser -> React -> API -> JSON -> UI Update`

- **Files & Lines:**
  - **User → Browser:** `src/App.jsx: L138–L153` (**Local Data / Live API** buttons) and `index.html: L11–L12` (browser entry point)
  - **Browser → React:** `src/App.jsx: L56–L67` (`handleDataSourceChange`) triggers `useEffect` at `src/App.jsx: L31–L53`
  - **React → API:** `src/services/eventsApi.js: L28–L33` (`fetch(API_URL, { signal })` + `response.ok` guard)
  - **JSON → Mapped State:** `src/services/eventsApi.js: L35–L45` (`response.json()` + `.map(...)`) returned to `setEvents(remoteEvents)` at `src/App.jsx: L38–L39`
  - **UI Update:** `src/App.jsx: L102–L114` recalculates `filteredEvents` and passes them into `EventGrid` (`src/App.jsx: L206–L211`) → `EventCard` (`src/components/EventCard.jsx: L17–L43`)
- **Speaker Talking Point:** "Follow one click from start to finish: user clicks **Live API**, React flips `isLoading` to `true`, calls our service layer, gets raw JSON over HTTP, reshapes it to match our local schema, and re-renders the exact same `EventCard` component."
- **Highlight On Screen / DevTools:** Open **DevTools → Network → Fetch/XHR**, click **Live API**, click the `posts?_limit=6` request, and step through **Headers** (`200 OK`) and **Response** (raw JSON) while pointing to `src/services/eventsApi.js: L37–L45`.

---

## 5. Thinking in & Analyzing React Components

```text
App (src/App.jsx)
├── Navbar (src/components/Navbar.jsx)
├── <main>
│   ├── HeroSection (src/components/HeroSection.jsx)
│   ├── Controls Toolbar (inline in src/App.jsx)
│   │   ├── SearchBar (src/components/SearchBar.jsx)
│   │   ├── Data Source Toggle (Local Data / Live API)
│   │   └── CategoryFilter (src/components/CategoryFilter.jsx)
│   ├── Loading Skeletons / Error Banner (conditional in src/App.jsx)
│   └── EventGrid (src/components/EventGrid.jsx)
│       └── EventCard × N (src/components/EventCard.jsx)
└── Footer (src/components/Footer.jsx)
```

- **Files & Lines:**
  - Root composition & state owner: `src/App.jsx: L122–L216`
  - Single-responsibility components: `src/components/Navbar.jsx: L3–L17`, `src/components/HeroSection.jsx: L2–L14`, `src/components/SearchBar.jsx: L2–L43`, `src/components/CategoryFilter.jsx: L4–L27`, `src/components/EventGrid.jsx: L5–L46`, `src/components/EventCard.jsx: L5–L45`, `src/components/Footer.jsx: L2–L12`
- **Speaker Talking Point:** "Draw boxes around the UI before writing code — every box becomes one focused component. State lives in `App` (the lowest common parent) so `Navbar`, `SearchBar`, `CategoryFilter`, and `EventGrid` stay cleanly in sync."
- **Highlight On Screen / DevTools:** Show **App.jsx: L122–L216** side-by-side with the live browser page (or open the **React DevTools → Components** tab if installed) and hover over each component node.

---

## 6. React Essentials: JSX, Props & Component Composition

- **Files & Lines:**
  - **Teaching comments (JSX & Props):** `src/components/EventCard.jsx: L1–L4`
  - **Destructured props:** `src/components/EventCard.jsx: L5–L15` (`id`, `title`, `category`, `date`, `time`, `venue`, `description`, `isBookmarked`, `onToggleBookmark`)
  - **JSX dynamic expressions (`{}`):** `src/components/EventCard.jsx: L18–L26` and conditional text/class at `src/components/EventCard.jsx: L31–L41`
  - **Passing props down with `key`:** `src/components/EventGrid.jsx: L29–L42`
  - **Composing sections in `App`:** `src/App.jsx: L124`, `src/App.jsx: L126`, `src/App.jsx: L130`, `src/App.jsx: L158–L161`, `src/App.jsx: L206–L214`
- **Speaker Talking Point:** "JSX lets us write markup right inside JavaScript and inject live values with curly braces. Props are how a parent hands data and callbacks down to a child — notice `EventCard` never imports `INITIAL_EVENTS` or `fetchRemoteEvents`."
- **Highlight On Screen / DevTools:** Point directly to `src/components/EventGrid.jsx: L30–L40` and `src/components/EventCard.jsx: L5–L15` to show prop names matching 1-to-1, and emphasize why `key={event.id}` sits on `<EventCard>`.

---

## 7. Setting Up React with Vite & Folder Structure

- **Files & Lines:**
  - HTML entry & module script: `index.html: L7`, `index.html: L11–L12`
  - React mount point: `src/main.jsx: L8–L12` (`createRoot` + `StrictMode`)
  - Vite config & dev/build scripts: `vite.config.js: L1–L7`, `package.json: L6–L11`
  - Folder structure: `src/components/`, `src/data/events.js`, `src/services/eventsApi.js`, `src/App.jsx`, `src/App.css`, `src/index.css`, `src/main.jsx`
  - **Best HMR demo edit line:** `src/components/HeroSection.jsx: L6–L8` (change `"Find your next big idea."`) or `src/components/HeroSection.jsx: L9–L11` (subtitle)
- **Speaker Talking Point:** "Vite serves native ES modules directly to the browser so dev startup takes milliseconds. When you save a component edit, Hot Module Replacement swaps just that module without wiping out your search text or saved bookmarks."
- **Highlight On Screen / DevTools:** Type a search query or bookmark an event first, then edit `src/components/HeroSection.jsx: L7` and save — watch the headline update instantaneously while your bookmarks stay intact.

---

## 8. Responsive UI Design

- **Files & Lines:**
  - **CSS Custom Properties (GDG palette & tokens):** `src/index.css: L2–L37`
  - **CSS Grid (`auto-fit` / `minmax`):** `src/App.css: L328–L332`
    ```css
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 280px), 1fr));
    gap: 20px;
    ```
  - **Flexbox layouts:** `src/App.css: L47–L56` (`.navbar-inner`), `src/App.css: L152–L166` (`.controls-top` & `.controls-bottom`), `src/App.css: L335–L353` (`.event-card`), `src/App.css: L433–L450` (`.event-footer` & `.event-meta`), `src/App.css: L289–L293` (`.category-filter`)
  - **Fluid typography (`clamp()`):** `src/App.css: L127–L140` (`.hero-title`, `.hero-subtitle`)
  - **Category-scoped CSS variables:** `src/App.css: L371–L393` (`[data-category="..."]`)
  - **Mobile Media Query:** `src/App.css: L674–L708` (`@media (max-width: 640px)`)
- **Speaker Talking Point:** "One CSS Grid line handles 3 columns on desktop, 2 on tablet, and 1 on mobile — no framework required. Pairing `minmax(min(100%, 280px), 1fr)` prevents horizontal overflow even on tiny 320px phones."
- **Highlight On Screen / DevTools:** Toggle **DevTools → Device Toolbar** (`Ctrl+Shift+M`), drag the viewport width from `1280px` down to `360px`, and inspect `.event-grid` inside **DevTools → Elements → Layout** to show the grid tracks reflowing live.

---

## 9. Interactivity & State Update Loop

`(1) User Input -> (2) Event Handler -> (3) State Update -> (4) Re-render`

- **Files & Lines:**
  - Loop overview comment: `src/App.jsx: L14–L15`
  - **`useState` declarations:** `src/App.jsx: L18–L27` (`search`, `selectedCategory`, `bookmarkedIds`, plus API states)
  - **(1) User Input:** `src/components/SearchBar.jsx: L22–L29` (`onChange`), `src/components/SearchBar.jsx: L31–L40` (clear `×` button), `src/components/CategoryFilter.jsx: L14–L22`, `src/components/EventCard.jsx: L29–L42`
  - **(2) Event Handlers -> (3) State Updates:** `src/App.jsx: L76–L99` (`handleSearchChange`, `handleCategoryChange`, `handleToggleBookmark`, `handleResetFilters`)
  - **(4) Re-render (derived filtering):** `src/App.jsx: L101–L114` (`filteredEvents` case-insensitive match on `title`, `category`, `venue`)
  - **Live counts:** `src/App.jsx: L116–L120` (`Showing X of Y events`), `src/components/Navbar.jsx: L8–L13` (`Saved (n)`)
- **Speaker Talking Point:** "Every interaction in this app follows the exact same four-step loop. Notice we never mutate `bookmarkedIds` with `.push()` — we return a new array with `filter` or spread `[...prevIds, eventId]` so React knows the reference changed."
- **Highlight On Screen / DevTools:** Type `"lab"` in the search bar, click **Web Dev**, then clear search with `×` while pointing to `src/App.jsx: L77–L114`. Show why `filteredEvents` doesn't need its own `useState`.

---

## 10. Data & API Integration

- **Files & Lines:**
  - **Static local dataset:** `src/data/events.js: L3–L64` (`INITIAL_EVENTS`)
  - **Request–Response Lifecycle comments:** `src/services/eventsApi.js: L19–L27`
  - **`fetch` + `response.ok` + `response.json()` + mapping:** `src/services/eventsApi.js: L28–L46` (`id: \`api-${post.id}\`` avoids colliding with local bookmarks)
  - **`useEffect` with `AbortController`:** `src/App.jsx: L31–L53`
  - **Data Source toggle handlers:** `src/App.jsx: L56–L74` (`handleDataSourceChange`, `handleRetry`)
  - **Loading skeletons:** `src/App.jsx: L168–L188` and `src/App.css: L532–L604`
  - **Error banner + Retry button:** `src/App.jsx: L189–L204` and `src/App.css: L607–L652`
- **Speaker Talking Point:** "A subtle gotcha with `fetch()`: HTTP 404 or 500 responses do *not* throw automatically — that's why we check `response.ok`. And because `eventsApi.js` maps the API posts into the same shape as `INITIAL_EVENTS`, `EventCard` didn't need a single edit!"
- **Highlight On Screen / DevTools:** In **DevTools → Network**, set throttling to **Slow 3G** to let attendees actually see the shimmer skeletons (`src/App.jsx: L168–L188`), then switch to **Offline** and click **Retry** to demonstrate the error banner (`src/App.jsx: L189–L204`).

---

## 11. Production-Ready Best Practices

- **Files & Lines:**
  - **Semantic landmarks:** `<header>` (`src/components/Navbar.jsx: L5`), `<main>` (`src/App.jsx: L125`), `<section>` (`src/components/HeroSection.jsx: L4`, `src/App.jsx: L127`, `src/components/EventGrid.jsx: L8`, `src/components/EventGrid.jsx: L27`), `<article>` (`src/components/EventCard.jsx: L17`), `<footer>` (`src/components/Footer.jsx: L4`)
  - **Semantic buttons (zero clickable `<div>`s):** `src/components/SearchBar.jsx: L32`, `src/components/CategoryFilter.jsx: L16`, `src/components/EventCard.jsx: L30`, `src/components/EventGrid.jsx: L15`, `src/App.jsx: L138`, `src/App.jsx: L146`, `src/App.jsx: L196`
  - **Accessibility (`aria-*` & `<label>`):**
    - Visually hidden `<label htmlFor="event-search">` (`src/components/SearchBar.jsx: L5–L7`) + `.sr-only` (`src/index.css: L69–L79`)
    - `aria-label` on clear button (`src/components/SearchBar.jsx: L35`), filter group (`src/components/CategoryFilter.jsx: L9`), data source group (`src/App.jsx: L136`), bookmark button (`src/components/EventCard.jsx: L34–L38`)
    - `aria-pressed` on filter pills (`src/components/CategoryFilter.jsx: L19`), source toggle (`src/App.jsx: L142`, `src/App.jsx: L150`), and bookmark button (`src/components/EventCard.jsx: L33`)
    - `aria-live="polite"` on saved count (`src/components/Navbar.jsx: L10`) and result count (`src/App.jsx: L162`); `aria-busy="true"` during loading (`src/App.jsx: L172`); `role="alert"` on error banner (`src/App.jsx: L191`)
    - `:focus-visible` outline (`src/index.css: L63–L66`) and `prefers-reduced-motion` (`src/index.css: L82–L90`)
  - **Empty state with recovery action:** `src/components/EventGrid.jsx: L6–L24`
- **Speaker Talking Point:** "Before shipping, audit the invisible UX: real `<button>` tags work with Enter/Space for free, `aria-pressed` announces toggle states to screen readers, and an empty state always offers a clear next action like **Reset filters**."
- **Highlight On Screen / DevTools:** Press `Tab` across the page to show crisp blue focus rings (`src/index.css: L63–L66`). **DevTools Debugging Tip:** Open **DevTools → Lighthouse** (or **Elements → Accessibility** pane) to inspect a button's computed accessible name, role, and `pressed` state live.

---

## Live Hands-On Challenge Quick Solutions

| # | Challenge | Ready-to-Tweak Lines | Quick Live Solution |
|---|---|---|---|
| 1 | **Add a new category** (e.g., `"Mobile"`) | `src/components/CategoryFilter.jsx: L1`<br>`src/data/events.js: L3–L64`<br>`src/App.css: L371–L393` | Add `'Mobile'` to `CATEGORIES` in `CategoryFilter.jsx: L1`, add a matching event object in `src/data/events.js`, and optionally add a `.event-card[data-category='Mobile']` block in `src/App.css` after `L393`. |
| 2 | **Clear search** | `src/components/SearchBar.jsx: L31–L40`<br>`src/App.jsx: L77–L79` | Already wired! Typing shows the `×` button; clicking calls `onSearchChange('')`. Live tweak: change `×` on `L38` to `"Clear"` or clear category too inside `handleResetFilters` (`src/App.jsx: L96–L99`). |
| 3 | **Total / filtered count** | `src/App.jsx: L116–L120`<br>`src/App.jsx: L162–L164` | Already wired via `statusText` (`Showing X of Y events`). Live tweak: change the template literal on `src/App.jsx: L120` (e.g., add singular `"event"` vs `"events"` when `events.length === 1`). |
| 4 | **Bookmark counter** | `src/App.jsx: L27`, `L87–L93`, `L124`<br>`src/components/Navbar.jsx: L8–L13` | Already wired! `bookmarkedIds.length` passes straight into `<Navbar bookmarkCount={...} />`. Live tweak: customize `Saved ({bookmarkCount})` at `src/components/Navbar.jsx: L12` (e.g., add `♥`). |
| 5 | **Mobile responsiveness check** | `src/App.css: L328–L332`<br>`src/App.css: L674–L708` | Open **DevTools → Device Toolbar** (`Ctrl+Shift+M`) and test at `375px` width. Live tweak: change `280px` on `src/App.css: L330` (e.g., to `240px` or `320px`) and `gap: 20px` on `L331` to watch cards reflow instantaneously. |

# Direction A · "Mineral" — design handoff

**From:** a design session with Paulo de Assis (PI), 11 October 2026
**For:** implementation in this SvelteKit codebase (Claude Code, reviewed by Adam Łukawski)
**Live design canvas (comments live here):** https://claude.ai/artifact/2JMyFwXR9huNmykT3F1dAP
  - Tab **"Direction A · Mineral (full site)"**: the nine target pages (Home, About, Research Strands, Team, Events, Ethics, News, Foundations, Glossary)
  - Tab **"Round 1 · Explorations"**: the current site recreated + the six options Paulo chose between (A won)
**Reference markup:** `design/direction-a/*.dc.html`. One file per page, exported from the canvas. These are design mockups in the canvas's own format and are not Svelte. Read them for exact sizes, colours, spacing and copy. Don't import them.

---

## 1. The decision and why

Paulo chose **Direction A ("Mineral")**: a near-black ground, faint vertical column lines, light (300-weight) Satoshi headings, a single ember-orange accent, and a static particle field that gathers into clusters.

What he disliked about the current site, and must not come back:
- **Too much white.** The entrance page feels empty.
- **The animated four-line score (`AutonomousScore`)**. Four lines read as a "wrong" musical staff (a staff has five). Worse, its left-to-right accumulation suggests that AI = next-token generation. Paulo's view of AI for music is **structural: the whole picture at once, like a big canvas.** The new field is therefore **static and non-directional**. It shows particles, clusters and densities seen simultaneously, with no reading direction and no time axis.

What he explicitly liked in A:
- Menu **at the top, to the right** (horizontal), replacing the left vertical nav.
- **"ERC ADVANCED GRANT · 2026–2030"** as a small accent-coloured line above the title.
- Title set large and light, mixed case ("Posthuman Music"), not all-caps.
- Overall: "very powerful, very strong". Keep the restraint.

He wants **tweakability** (fast switching of accent/ground/density). In code, that means everything goes through CSS custom properties and a few props, so changes are one-line.

## 2. Ground rules for the implementation

- **Code health is already good. Don't refactor, re-architect or "clean up"** beyond what the restyle needs. Keep the existing tests green (`npm test`).
- Work on a branch, e.g. `design/direction-a`. Adam reviews and merges.
- Content stays exactly as it is in `src/lib/data/*` and the section components. This is a visual change only.
- Keep accessibility behaviour (skip link, focus-visible, `aria-current`, modal handling, reduced-motion checks).
- Keep the existing scroll/snap/scale logic in `src/routes/+page.svelte` unless it fights the new design. Ask Paulo before removing behaviour.

## 3. Design tokens

Put these in `src/app.css` as the new default theme. The current file has a `html[data-theme="light"]` block and `app.html` sets `data-theme="light"`. Either add a `data-theme="mineral"` block and switch `app.html`, or replace the light values. Prefer adding a theme so that the old one can be compared.

| Token | Value | Use |
|---|---|---|
| ground | `#0d0d0c` | page background (`--page-bg`, `--paper` role inverted) |
| ground alternatives (tweaks) | `#161614`, `#1d1c1a`, `#0e1420` | warmer graphite / night blue options |
| ink-strong | `#ebe8e1` | h1/h2, names, titles |
| ink | `#e4e1da` | body default, wordmark |
| ink-soft | `#d4d0c7` | list items, questions |
| ink-muted | `#bdb9b0` | paragraphs, nav links |
| ink-quiet | `#a9a59c` | subtitle under the hero title |
| ink-faint | `#8d897f` | meta lines, roles, footer text (≥4.5:1 on ground) |
| accent | `#e0562c` (ember) | eyebrow labels, active-nav underline, RS numbers, bullets, the one "hot" cluster |
| accent alternatives | `#c9a45c` brass, `#8fb8c9` pale blue, `#e4e1da` none | tweak options |
| particle | `#d8d4cb` | field dots |
| hairline (columns) | `rgba(228,225,218,0.07)` | 6 vertical column lines |
| rule | `rgba(228,225,218,0.18–0.22)` | separators between items |
| rule-footer | `rgba(228,225,218,0.12)` | footer top border |
| logo plate | `#f2efe8` | light plate behind the EU/ERC logo (its blue lettering is unreadable on dark) |

Type: **Satoshi** variable (already self-hosted in `static/fonts`). No new fonts.
- Hero h1: 104px / 300 / line-height .95 / letter-spacing −0.02em
- Page h1: 96px / 300 / .95 / −0.02em
- Section h2 (e.g. Advisory Board): 56px / 300
- Strand title: 34px / 400; event title 28px / 400; news lead title 36px / 400
- Lead paragraph (About): 32px / 300 / 1.38
- Body: 16–18px / 400 / 1.65–1.7, colour ink-muted
- Eyebrow: 14px / 500 / letter-spacing .12em / UPPERCASE / accent, format `01 — ABOUT`
- Meta / roles: 13px / 500 / .06–.12em, ink-faint
- Wordmark: 15px / 700 / .14em, `POSTHUMAN MUSIC`
- Nav: 14px / 500, gap 26px

Layout: side gutter 48px; a **6-column grid** of 1px hairlines across the full page, behind everything, from the top to the bottom of the page. Square corners everywhere (`--radius: 0` already).

## 4. Components to build or change

### 4.1 `SiteHeader.svelte` → top bar
- Left: wordmark link to `/`. Right: horizontal nav: About, Research Strands, Team, Events, Ethics, News, Foundations, Glossary. Padding 28px 48px; nav wraps on narrow screens.
- Active item: ink colour `#f2efe8` + `border-bottom: 1px solid var(--accent)`, `padding-bottom: 3px`, `aria-current="page"`. On the home page, use the existing `activeSection` store for the scroll-spy.
- The canvas folds **Advisory Board into the Team page**. In the code, `SHOW_ADVISORY_BOARD` already exists. Paulo hasn't confirmed dropping it from the menu, so treat it as an open question (§6).
- Mobile (≤900px): keep whatever mobile menu pattern exists, restyled dark.

### 4.2 New `HeroField.svelte` (replaces `AutonomousScore` on the home page)
- Full-bleed, absolutely positioned behind the hero, `aria-hidden="true"`, `pointer-events: none`.
- **Static.** Render once to an SVG (or a `<canvas>`) with a **seeded** PRNG so that every visit shows the same field. If any motion is ever added, it must be non-directional (e.g. very slow breathing of opacity) and off under `prefers-reduced-motion`. Default: no motion.
- Algorithm (port of the canvas logic; see `A0-Home.dc.html` script):
  - PRNG: Park–Miller `s = s * 16807 % 2147483647`, seed 11.
  - `gauss()` = (sum of 4 uniforms − 2) / 2.
  - Generate `density` points (default 900; tweak range 200–1600). 25% are uniform over the whole hero. The rest are drawn from Gaussian clusters, as % of width/height:
    `{x70,y38,σx9,σy13,w.26}`, `{x86,y22,σ5,6,w.10}`, `{x57,y62,σ12,7,w.16}`, `{x90,y66,σ4,9,w.10}`, `{x76,y50,σ2.2,2.6,w.07, ember}`, `{x40,y30,σ6,4,w.06}`. Positions are `centre + gauss() * σ * 2`. Drop anything outside 0–100.
  - Size: 4% of the points are "large" (3–6px), the rest 0.8–2.6px. Opacity 0.18–0.73. Colour `#d8d4cb`.
  - Points in the ember cluster use the accent colour at opacity 0.6–1.0.
  - The weight is to the right, so the title (bottom-left) stays clear.
- Props: `density`, `accent`, `seed`.

### 4.3 Home hero (`src/routes/+page.svelte`)
- Height 100vh (min 800px), dark ground, column hairlines, `HeroField`.
- Bottom-left stack (left 48px, bottom 56px, max-width 760px, gap 18px): eyebrow `ERC ADVANCED GRANT · 2026–2030` (accent) → h1 `Posthuman Music` → subtitle `Creative Practices after AI and Blockchain` (28px / 300 / ink-quiet) → text link `ENTER THE PLATFORM` (14px / 500 / .08em, underline 1px accent) to `#about`.
- Bottom-right: EU/ERC logo on a `#f2efe8` plate (padding 8px 12px, logo height 44px) + Orpheus **light** logo (`/images/logo_light.png`, height 60px).
- Remove the subtitle-tracking/measurement code once the subtitle is no longer stretched to the title width. It only existed for the old centred caps layout.

### 4.4 Inner sections and pages
Every section/page uses the same frame:
- Eyebrow `NN — SECTION` + h1, starting ~110px below the header.
- A **small corner field**, a 680×520 box at the top right with ~260–340 points and its own seed. It replaces `CornerAssemblage`, which can become a small-field variant of `HeroField` with a prop for this.
- A footer: `Orpheus Institute · Korte Meer 12, Ghent` (ink-faint, 13px) on the left (**Paulo to confirm the address line**). Logos on the right (ERC plate, height 34px; Orpheus light, height 46px). Top border rule-footer.

Per page (exact markup in the matching `.dc.html`):
- **About** (`A1`): lead paragraph at 32px light spanning ~4 of 6 columns. Second paragraph and grant note below, indented one third. A row of 4 strand links (top rule, accent `RS1…RS4`, title 18px).
- **Research Strands** (`A2`): one row per strand, separated by a top rule. Big accent number (76px / 300) | title + "LEAD · name" + summary | research questions as a list with 6px accent dots (toggleable).
- **Team** (`A3`): portrait grid `auto-fill minmax(240px,1fr)`, 4:5 crops, **greyscale by default** (`filter: grayscale(1) contrast(1.06)`, toggleable). Name 19px / 500 and role 13px faint, under a top rule. Advisory Board below: h2 56px, a 1:1 grid `minmax(190px,1fr)`.
- **Events** (`A4`): an "UPCOMING" block (shows "No upcoming events announced yet." when empty), then PAST rows: date (30px light) | type (accent caps) + title + location + summary | image 320px 16:10.
- **Ethics** (`A5`): the three questions pulled out as a large numbered list (30px light, `Q1–Q3` accent). Then three columns with small caps labels: Critical examination / Audits and guidelines / Sustainability. These labels are new copy, added in the design session.
- **News** (`A6`): the latest item is featured (image 4:3 left, text right). The rest go in a 2-column grid of cards with 16:9 images and accent date lines.
- **Foundations** (`A7`): cover grid (2:3 covers with a 1px hairline ring). Accent meta line (year · type), title 21px, authors faint, one-line summary.
- **Glossary** (`A8`): labelled search input (52px, 1px border, transparent, accent focus outline) that filters live; letter index A–W (44px targets); terms in 2 columns separated by rules.

### 4.5 Buttons, dialogs, cookie banner
Restyle existing components (`EventDialog`, `TeamProfileDialog`, `StrandDialog`, `FoundationDialog`, `CookieBanner`, `.button`) to the dark tokens: ground `#161614` panels, 1px rules, no shadows. Text links underlined in accent. Remove the hard offset box-shadows (`8px 8px 0`) from the old light theme.

## 5. Suggested order of work
1. Tokens + theme switch in `app.css`/`app.html`. Check contrast.
2. `SiteHeader` → top bar.
3. `HeroField` + new home hero; remove `AutonomousScore` from the page (keep the file until Paulo signs off).
4. Shared page frame (corner field + footer).
5. Pages in this order: About, Research Strands, Team, Events, Ethics, News, Foundations, Glossary.
6. Dialogs, banner, mobile pass (≤900px and 390px), `npm test`, `npm run build`.

After each step, run `npm run dev` and compare against the canvas frame for that page.

## 6. Open questions for Paulo (don't guess)
- Advisory Board: a separate menu item (current site), or folded into Team (canvas)?
- Footer address line: is "Orpheus Institute · Korte Meer 12, Ghent" right?
- Should the home page stay one long scroll with all sections (current) or become a short entrance with separate pages (canvas)? Both work with this design.
- Does any light theme remain (e.g. a toggle), or is the site dark only?

## 7. Feedback loop
Paulo is adding comments directly on the canvas, page by page. Before each step, re-read the canvas comments for that page. If the canvas link can't be read from this session, ask Paulo to paste the comments. Comments override this document.

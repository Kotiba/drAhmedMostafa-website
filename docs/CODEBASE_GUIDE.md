# Codebase Guide — Dr. Ahmed Mostafa Website

> Onboarding reference for engineers joining this project. It explains what the
> site is, how it is built, how content and requests flow, and where the
> sharp edges are. Read the **Suggested Learning Path** at the bottom first if
> you want a guided tour.

> ⚠️ **Read this before trusting `README.md`.** The repository's top-level
> `README.md` is the **original template's documentation** (the "DataNova" Astro
> template) and is **largely stale/inaccurate for this project**. It describes
> Keystatic CMS, Astro DB, Turso, a Vercel adapter, and SSR — **none of which
> are wired up here**. This site uses the **Cloudflare adapter with static
> output**, no database, and no CMS. Where the README and this guide disagree,
> trust this guide and the actual config files.

---

## Project Overview

### What the project does
This is a **bilingual (English / Arabic) marketing and informational website for
a medical practice** — "Dr. Ahmed Mostafa," presented as a Consultant
Gastroenterologist & Liver Specialist. It is a **static content site**: marketing
pages, a doctor bio, a service catalogue, an educational blog, an embedded-video
page, and lead capture that funnels appointment/contact requests to **WhatsApp**.

There is **no application backend, no database, and no authentication.** It is a
brochure-style site optimized for SEO and fast static delivery.

### Primary use cases
- Present the doctor's credentials, services, and locations to prospective patients.
- Let visitors **book an appointment** or **contact the practice** — both of which
  open a prefilled WhatsApp chat rather than submitting to a server.
- Publish educational health articles (a small blog backed by Markdoc files).
- Serve content in **English and Arabic** with correct **RTL** layout for Arabic.

### Target users
- **End users:** patients / prospective patients browsing on mobile or desktop.
- **Content editors / developers:** the site has no CMS, so content changes are
  made by editing `.mdoc` files and the i18n JSON translation files directly in
  the repo.

### High-level architecture summary
- **Astro 5** static-site generator. Pages are `.astro` files compiled to static
  HTML at build time.
- **Tailwind CSS v4** (via the Vite plugin) for styling, with a custom medical
  design-token theme defined in CSS.
- **File-based i18n**: two locale JSON dictionaries (`en`, `ar`) + a small set of
  helper functions; routing is locale-prefixed (`/en/...`, `/ar/...`).
- **Content Collections** (Astro's built-in, Markdoc-backed) power the blog.
- **No server runtime in practice** — `output: "static"`. The Cloudflare adapter
  is configured but the site builds to static assets suitable for Cloudflare Pages.
- **Lead capture via WhatsApp deep links** — the only "integration."

```mermaid
flowchart LR
  subgraph Build["Build time (astro build)"]
    MDOC[".mdoc articles<br/>(content collection)"]
    LOCALES["en.json / ar.json<br/>(i18n dictionaries)"]
    PAGES[".astro pages<br/>(en/ + ar/)"]
    SECTIONS["section + ui components"]
    CSS["global.css<br/>(Tailwind v4 + tokens)"]
    MDOC --> PAGES
    LOCALES --> SECTIONS
    SECTIONS --> PAGES
    CSS --> PAGES
    PAGES --> HTML["Static HTML/CSS/JS<br/>in dist/"]
  end
  HTML --> CF["Cloudflare Pages (static host)"]
  CF --> USER["Visitor browser"]
  USER -->|"Book / Contact click"| WA["WhatsApp (wa.me deep link)"]
```

---

## Technology Stack

| Layer | Technology | Notes |
|---|---|---|
| **Language** | TypeScript 5.9, Astro component syntax | `tsconfig` extends `astro/tsconfigs/strict` |
| **SSG / framework** | [Astro](https://astro.build) `^5.16` | `output: "static"`, `trailingSlash: "never"` |
| **Styling** | Tailwind CSS v4 (`@tailwindcss/vite`), `@tailwindcss/forms`, `@tailwindcss/typography` | Configured in CSS, not a JS config file |
| **UI utility lib** | [Preline UI](https://preline.co/) `^3.2` | `preline/variants.css` imported; used for the mobile-nav collapse behavior |
| **React** | `@astrojs/react`, React 19 | Integration is installed/enabled but **no `.tsx`/`.jsx` components exist** in `src` — currently unused |
| **Content** | `@astrojs/markdoc` + Astro Content Collections | Blog articles as `.mdoc` |
| **SEO** | `astro-seo`, `astro-seo-schema`, `schema-dts` | `<SEO>` + JSON-LD `<Schema>` in the base layout |
| **Images** | `astro:assets` + `sharp` | Optimized `<Image>` for hero/services/testimonials |
| **Fonts** | Google Fonts (Inter, Cairo, Kaisei Decol) via `@import` in CSS; `astro-font` is a dependency but **not imported** in code | See *Risks* |
| **Deploy adapter** | `@astrojs/cloudflare` `^12.6` | Static output → Cloudflare Pages |
| **Tooling** | Prettier (+ astro & tailwind plugins), `astro check` | |
| **Package manager** | Intended **pnpm** (README + `pnpm-lock.yaml`); a `package-lock.json` also exists | See *Risks* |

**Databases:** none. **Infrastructure:** static hosting only (Cloudflare Pages target). There is no CI workflow committed beyond a Dependabot config.

---

## Repository Structure

```text
.
├── astro.config.mjs          # Astro config: i18n, integrations, Cloudflare adapter, static output
├── tsconfig.json             # Strict TS + path aliases (@components, @i18n, @sections, …)
├── package.json              # Scripts + deps (note: build runs `astro check && astro build --remote`)
├── .env.template             # ⚠ leftover Astro DB / Turso vars — NOT used by this site
├── .prettierrc               # Prettier + astro + tailwind plugins
├── README.md                 # ⚠ STALE — original DataNova template docs (see warning at top)
├── public/                   # Served as-is: favicons, manifest, social.png, poster, guilloche.svg
└── src/
    ├── assets/
    │   ├── images/           # Optimized images (hero, organs, doctor, partner logos, …)
    │   │                     #   plus leftover DataNova images (charts/dashboards) — dead
    │   └── styles/global.css # Tailwind v4 entry + design tokens + component utilities
    ├── components/
    │   ├── sections/         # Page-level building blocks (Hero, Services, Footer, Navbar, …)
    │   ├── common/           # Mostly LEFTOVER template components (MegaMenu, Feature*, …) — dead
    │   └── ui/               # Buttons, LanguageSwitcher, Logos, forms, icons
    ├── content/
    │   ├── articles/en/      # English blog articles (.mdoc) — ACTIVE
    │   ├── articles/ar/      # Arabic blog articles (.mdoc) — ACTIVE
    │   └── articles/*.mdoc   # 8 leftover DataNova articles at root — see Risks
    ├── content.config.ts     # Content collection schema (articles)
    ├── i18n/
    │   ├── config.ts         # Languages, lang-from-URL, RTL/direction, alternate-URL helpers
    │   ├── utils.ts          # Translation lookup (getTranslations / t / useTranslations)
    │   ├── index.ts          # Barrel re-export
    │   └── locales/{en,ar}.json   # Translation dictionaries (the real content source)
    ├── layout/
    │   └── BaseLayout.astro   # Site shell: <head>/SEO/Schema, Navbar, <slot/>, Footer
    ├── pages/
    │   ├── index.astro        # Root "/" → language redirect
    │   ├── 404.astro          # Localized not-found page
    │   ├── robots.txt.ts      # Dynamically emits robots.txt (allow all)
    │   ├── en/                # English pages: index, about, services, videos, blog, contact, book
    │   ├── ar/                # Arabic mirror of the above
    │   ├── about.astro        # ⚠ leftover root template page (DataNova content) — dead
    │   └── contact.astro      # ⚠ leftover root template page (DataNova content) — dead
    └── utils/
        ├── navigation.ts      # ⚠ leftover nav array (not used by Navbar.astro) — dead
        ├── megaMenu/*.ts      # ⚠ leftover template data — dead
        ├── reading-time.ts    # Reading-time helper (currently unused by pages)
        └── utils.ts           # Misc helper(s)
```

**TL;DR on layout:** the **live application** is `src/pages/{en,ar}/*`, `BaseLayout`,
the components in `src/components/sections` + `src/components/ui`, the i18n
module, and the `articles/{en,ar}` content. A meaningful amount of everything
else (`components/common`, `utils/megaMenu`, root template pages, DataNova
articles/images) is **inherited template scaffolding that is not referenced** by
the live pages — see [Risks and Complexity Hotspots](#risks-and-complexity-hotspots).

---

## Application Architecture

### Architectural style
A **static, component-composed, presentation-only site**. There is no service
layer, no domain logic, and no persistence. "Architecture" here means: how pages
are composed from components, how localization is resolved, and how content is
loaded at build time.

### Core layers
1. **Routing / pages layer** (`src/pages`) — Astro file-based routing. Each locale
   has its own directory; each page sets `lang`, pulls translations, defines SEO,
   and composes section components inside `BaseLayout`.
2. **Layout layer** (`src/layout/BaseLayout.astro`) — the single HTML shell. Owns
   `<head>` (SEO, JSON-LD schema, icons, fonts/meta), `dir`/`lang` attributes,
   `<ClientRouter />` view transitions, and renders `Navbar` + `<slot/>` + `Footer`.
3. **Component layer** (`src/components`) — `sections/*` are the large page
   regions; `ui/*` are small reusable widgets (buttons, logos, language switcher,
   forms, icons).
4. **i18n layer** (`src/i18n`) — resolves the active language from the URL,
   supplies translation dictionaries, and computes direction + alternate URLs.
5. **Content layer** (`src/content` + `content.config.ts`) — Markdoc articles
   exposed through Astro's typed Content Collections API.
6. **Styling layer** (`src/assets/styles/global.css`) — Tailwind v4 theme tokens
   and custom `@utility` component classes (`btn-primary`, `card`, `section-padding`, …).

### Service boundaries
There are no internal services. The only **external boundary** is the **WhatsApp
deep-link** (`https://wa.me/<number>?text=...`) used by the booking form and the
contact/locations CTAs. There are no API calls, no fetch at runtime, no secrets.

### Major subsystems & dependency relationships

```mermaid
flowchart TD
  PAGE["Page (e.g. src/pages/en/index.astro)"] --> BL["BaseLayout.astro"]
  PAGE --> SEC["section components<br/>Hero / Services / Testimonials / Blog / Locations / …"]
  BL --> NAV["Navbar.astro"]
  BL --> FOOT["Footer.astro"]
  BL --> SEO["astro-seo + astro-seo-schema"]
  BL --> CSS["global.css (Tailwind v4 tokens)"]
  NAV --> LS["LanguageSwitcher.astro"]
  NAV --> LOGO["LogoEn / LogoAr"]
  SEC --> I18N["@i18n (getTranslations, t)"]
  BL --> I18N
  NAV --> I18N
  SEC --> ASSETS["astro:assets <Image>"]
  BLOG["BlogPreview / blog pages"] --> CC["Content Collection 'articles'"]
  CC --> CFG["content.config.ts (zod schema)"]
  I18N --> LOC["locales/en.json + ar.json"]
```

Everything ultimately depends on **two things**: the **i18n dictionaries** (the
real text content) and **`global.css`** (the design system). Master those and the
rest is composition.

---

## Execution Flow

### Application startup sequence
There is no long-running app. The "startup" is the **build**:

1. `astro check` type-checks the project.
2. `astro build` runs:
   - reads `astro.config.mjs` (i18n config, integrations, static output, Cloudflare adapter);
   - loads the `articles` Content Collection (globs `**/*.mdoc` under `src/content/articles`) and validates each against the zod schema in `content.config.ts`;
   - for each page (including `getStaticPaths` for dynamic `blog/[slug]`) renders HTML, optimizing images via `sharp`;
   - emits static assets to `dist/`.
3. `dist/` is deployed to a static host (Cloudflare Pages is the configured target).

> ⚠️ The build script is `astro check && astro build --remote`. The `--remote`
> flag exists to build against a **remote Astro DB**, but **this project has no
> Astro DB integration** configured. The flag is a leftover from the template and
> should likely be removed (see *Risks*).

### Request lifecycle (runtime)
Because output is static, a "request" is just a static file fetch:

```mermaid
sequenceDiagram
  participant U as Visitor
  participant CDN as Static host (Cloudflare Pages)
  participant WA as WhatsApp

  U->>CDN: GET /
  CDN-->>U: / index → language redirect to /en (or /ar)
  U->>CDN: GET /en
  CDN-->>U: Prerendered HTML (Navbar, sections, Footer) + CSS/JS
  Note over U: Preline JS enables mobile nav;<br/>ClientRouter handles in-site nav as view transitions
  U->>U: Fill booking form (client-side JS)
  U->>WA: window.open(wa.me/<number>?text=...) on submit
```

- **Root redirect** (`src/pages/index.astro`): reads the `accept-language`
  header, prefers Arabic if present, else English, and returns a 302 to
  `/en` or `/ar`. **⚠ Caveat:** under static output there is no per-request
  header, so this header check is effectively evaluated at build time and does
  not personalize per visitor — in practice it resolves to the default `/en`
  redirect for everyone. (See *Risks*.)
- **In-site navigation** uses Astro's `<ClientRouter />` (view transitions) plus
  `prefetch: true` for snappy page loads. A small inline script strips
  duplicate font `<link>` tags across transitions.
- **Mobile nav** toggles via a Preline `data-hs-collapse` button plus a small
  inline fallback script keyed on the `astro:page-load` event.

### Data flow
- **Text content** flows from `locales/{en,ar}.json` → `getTranslations(lang)` →
  `t.<key>` reads inside `.astro` components. Each page hard-codes its `lang`
  (`const lang = "en"` / `"ar"`), so the language is determined by **which page
  directory** the file lives in, not by runtime detection.
- **Blog content** flows from `.mdoc` files → Content Collection → `getCollection("articles")`
  (filtered by `en/` or `ar/` id prefix) → rendered via `render(article)` and
  `<Content />`.
- **Lead data** (name/phone/date/message) never leaves the browser as a POST; it
  is concatenated into a WhatsApp message string and handed off to `wa.me`.

### Authentication flow
**None.** There is no login, no session, no protected route, no auth provider.

### Background jobs / scheduled tasks
**None.**

---

## Key Components

> "Active" = reachable from the live `{en,ar}` pages. Components not listed here
> and living under `components/common` are mostly inherited template code — see
> *Risks*.

### `BaseLayout.astro` (`src/layout/`)
- **Purpose:** the single page shell wrapping every page.
- **Responsibilities:** sets `<html lang dir>`, builds `<SEO>` metadata + Twitter/OG
  tags, injects JSON-LD via `<Schema>` (defaults to a `WebPage`/`WebSite` schema
  built from translated `siteName`/`siteDescription`), wires `<ClientRouter />`,
  renders `Navbar`, page `<slot/>`, and `Footer`.
- **Props:** `seo?`, `schema?`, `lang?` (falls back to URL-derived lang).
- **Dependencies:** `@i18n`, `astro-seo`, `astro-seo-schema`, `schema-dts`, `global.css`.

### `Navbar.astro` (`src/components/sections/`)
- **Purpose:** top navigation, fixed, full-width.
- **Responsibilities:** builds locale-prefixed nav links from translations
  (`home/about/services/videos/blog/contact`), highlights the active route,
  renders the language switcher, the "Book Appointment" CTA, and the mobile menu.
- **Dependencies:** `@i18n`, `LanguageSwitcher`, `LogoEn`/`LogoAr`, Preline collapse.
- **Note:** It builds its own `navLinks` array inline — it does **not** use
  `src/utils/navigation.ts` (that file is dead).

### `Footer.astro` (`src/components/sections/`)
- **Purpose:** site footer with practice info / links / logos.
- **Dependencies:** `@i18n`, `LogoEn`/`LogoAr`. (Note: an alternate
  `FooterExpanded.astro` exists but is unused.)

### Homepage section components (`src/components/sections/`)
All take a `lang` prop and read from translations. Composed in order by both
`pages/en/index.astro` and `pages/ar/index.astro`:
- **`HeroSection`** — hero with optimized `Hero Image.png`, headline/sub/description, CTA.
- **`TrustIndicators`** — stat badges (15+ years, 10K+ patients, 5+ certifications).
- **`WhyChooseUs`** — value-proposition cards.
- **`ServicesOverview`** — service cards illustrated with organ images
  (Stomach/Intestine/Liver/Endoscopy); reads `t.services.items`.
- **`Testimonials`** — patient testimonials + partner logos (Vezeeta, CliniDo).
- **`BlogPreview`** — pulls the latest 3 articles from the collection (see data-hygiene note in *Risks*).
- **`LocationsSection`** — clinic locations with per-location WhatsApp links and working hours; tolerant of missing translation keys via fallbacks.

### `LanguageSwitcher.astro` (`src/components/ui/`)
- **Purpose:** toggles between EN and AR by computing the alternate URL
  (`getAlternateUrl`) — i.e. swapping the locale segment in the current path.

### i18n module (`src/i18n/`)
- **`config.ts`** — `languages`, `defaultLang`, `getLangFromUrl`, `getAlternateLang`,
  `getAlternateUrl`, `isRTL`, `getDirection`.
- **`utils.ts`** — `getTranslations(lang)` (returns the whole dictionary object),
  `t(lang, "dot.path")` (path lookup with fallback to default language then to the
  key string), and `useTranslations(lang)` (curried `t`).
- **Interaction:** consumed by virtually every page and section component.

### Blog pages (`src/pages/{en,ar}/blog/`)
- **`index.astro`** — lists articles for that locale (filters collection by `en/`/`ar/` id prefix).
- **`[slug].astro`** — `getStaticPaths` generates one route per locale article;
  renders the Markdoc body via `<Content />` inside a `prose` container.

### Forms (`book.astro`, `contact.astro`)
- **`book.astro`** — appointment form; on submit, client JS builds a formatted
  WhatsApp message and opens `wa.me/<whatsappNumber>`. **The number is hard-coded
  in the page** (`201234567890` placeholder).
- **`contact.astro`** — contact info cards + WhatsApp CTA + a **map placeholder**
  (Google Maps embed is a TODO). Contact details are hard-coded placeholders.

---

## Data Model

There is **no database** and **no ORM**. The only structured data is the **blog
content collection**, defined in `src/content.config.ts`:

```ts
const articles = defineCollection({
  loader: glob({ pattern: "**/*.mdoc", base: "./src/content/articles" }),
  schema: z.object({
    title:       z.string(),
    description: z.string(),
    date:        z.coerce.date(),
    author:      z.string().default("Dr. Ahmed Mostafa"),
    tags:        z.array(z.string()).optional(),
    image:       z.string().optional(),
  }),
});
```

- **Domain model:** a single `Article` entity (frontmatter above + Markdoc body).
- **Identity / "relationships":** an article's `id` is its path relative to
  `src/content/articles`. The **language is encoded by the subdirectory** (`en/…`
  or `ar/…`); there is no explicit cross-language link between an EN article and
  its AR counterpart — they are matched only by sharing the same filename slug.
- **Migrations / persistence:** none. Content is file-based and validated at build.
- **Leftover data:** the 8 root-level `*.mdoc` DataNova articles are still part of
  the collection because the glob has no language filter (see *Risks*).

The translation JSON files (`locales/en.json`, `locales/ar.json`) are effectively
the site's **content model for everything non-blog** — both must be kept key-for-key
in sync (they currently share the same 14 top-level keys: `siteName`,
`siteDescription`, `nav`, `hero`, `about`, `services`, `videos`, `blog`, `contact`,
`appointment`, `testimonials`, `footer`, `common`, `locations`).

---

## API Documentation

There is **no REST/GraphQL API** and no controllers. The only server-evaluated
endpoints are Astro file routes that emit text/redirects at build:

| Route | File | Behavior | Auth |
|---|---|---|---|
| `GET /robots.txt` | `src/pages/robots.txt.ts` | Returns `User-agent: * / Allow: /` | none |
| `GET /` | `src/pages/index.astro` | 302 redirect to `/en` or `/ar` (see lifecycle caveat) | none |
| `GET /en/*`, `/ar/*` | `src/pages/{en,ar}/*.astro` | Prerendered static HTML | none |
| `GET /en/blog/<slug>` | `src/pages/en/blog/[slug].astro` (+ ar) | Static page per article via `getStaticPaths` | none |

**Authentication/authorization:** not applicable — everything is public static content.

---

## Configuration

### `astro.config.mjs` — the source of truth for build behavior
- `site: "https://drahmedmostafa.com"` — used for absolute URLs, OG images, schema.
- `prefetch: true`, `trailingSlash: "never"`.
- **i18n:** `defaultLocale: "en"`, `locales: ["en","ar"]`,
  `routing.prefixDefaultLocale: true` (so even English lives under `/en`).
- **integrations:** `react()`, `markdoc()`.
- **vite.plugins:** `tailwindcss()` (Tailwind v4).
- **output:** `"static"`; **adapter:** `cloudflare()`.

### Environment variables
- **None are required by the live site.** `.env.template` contains
  `ASTRO_DB_REMOTE_URL` / `ASTRO_DB_APP_TOKEN`, but those are **leftover from the
  template's Astro DB feature, which is not present here.** They can be ignored
  (and the template file is a candidate for deletion).

### Secrets management
- No secrets. The WhatsApp numbers and contact details are **hard-coded
  placeholders in component/page source** and are public by nature.

### Runtime settings
- The active language is selected by page directory (`/en` vs `/ar`), RTL is
  derived from language in `getDirection`, and theme colors/fonts come from the
  `@theme` block in `global.css`.

### Path aliases (`tsconfig.json`)
`@/* @i18n/* @components/* @common/* @megaMenu/* @images/* @layout/* @ui/*
@sections/* @styles/* @utils/* @content/*` — use these instead of long relative
paths (most of the codebase does, though a few files use relative imports, e.g.
the logo SVG imports in `Testimonials.astro`).

---

## Testing Strategy

**There are currently no tests** — no test runner, no test files, no testing
dependencies in `package.json`. The only automated quality gate is:

- **`astro check`** (TypeScript + Astro diagnostics), run as the first half of the
  `build` script.
- **Prettier** (`.prettierrc`) for formatting (astro + tailwind plugins). No lint
  config beyond that.

**To run the existing checks:**
```bash
pnpm exec astro check     # type/diagnostics
pnpm exec prettier --check .   # formatting
```

If you add tests, there is no established convention to follow yet — you'd be
setting the precedent (Vitest is the common choice for Astro projects).

---

## Development Workflow

### Setup
```bash
pnpm install        # README and pnpm-lock.yaml indicate pnpm is the intended PM
```
> A `package-lock.json` is also committed alongside `pnpm-lock.yaml`. Pick one
> package manager for your team and delete the other lockfile to avoid drift
> (see *Risks*).

### Common commands (`package.json`)
| Command | What it does |
|---|---|
| `pnpm dev` / `pnpm start` | `astro dev` — local dev server (default `http://localhost:4321`) |
| `pnpm build` | `astro check && astro build --remote` — typecheck then build to `dist/` (⚠ `--remote` is a leftover, see *Risks*) |
| `pnpm preview` | `astro preview` — serve the built `dist/` locally |
| `pnpm astro` | Astro CLI passthrough |

### Local development loop
1. `pnpm dev`, open `/en` or `/ar`.
2. Edit **text** → change `src/i18n/locales/{en,ar}.json` (keep keys in sync).
3. Edit **blog** → add/modify `.mdoc` under `src/content/articles/{en,ar}/`.
4. Edit **layout/sections** → the `.astro` components in `src/components` / `src/pages`.
5. Edit **design tokens / utilities** → `src/assets/styles/global.css`.
6. Add a **new page** → create matching files under **both** `src/pages/en/` and
   `src/pages/ar/`, hard-set `const lang`, add the route to `Navbar.astro`'s
   `navLinks`, and add any new translation keys to both locale files.

### Build & deploy
- Build produces static assets in `dist/`.
- Deploy target is **Cloudflare Pages** (per the configured adapter). Build
  command would be `pnpm build` and output directory `dist/`. There is **no
  committed CI/CD workflow** — deployment is presumably wired in the Cloudflare
  dashboard or done manually.

---

## External Integrations

| Integration | How it's used | Where |
|---|---|---|
| **WhatsApp** (`wa.me` deep links) | Primary "conversion" mechanism — appointment + contact + per-location CTAs open a prefilled chat | `pages/{en,ar}/book.astro`, `contact.astro`, `LocationsSection.astro` |
| **Google Fonts** | Inter / Cairo / Kaisei Decol loaded via CSS `@import` | `assets/styles/global.css` |
| **schema.org / JSON-LD** | SEO structured data emitted in `<head>` | `BaseLayout.astro` via `astro-seo-schema` |
| **Cloudflare Pages** | Static hosting target | `astro.config.mjs` adapter |
| **Google Maps** | **Planned, not implemented** — `contact.astro` has a visible "Map embed placeholder" | `pages/{en,ar}/contact.astro` |
| **YouTube** | Educational videos page embeds YouTube IDs (currently **placeholder IDs**, e.g. `dQw4w9WgXcQ`) | `pages/{en,ar}/videos.astro` |

**No** authentication providers, webhooks, message queues, analytics, or
third-party APIs are integrated.

---

## Architectural Decisions

Patterns and conventions worth internalizing:

1. **Locale-by-directory, language-by-prop.** Each page lives twice (`/en`, `/ar`)
   and hard-codes `const lang`. The downside is duplication (two near-identical
   page trees); the upside is dead-simple static generation and zero runtime i18n.
2. **Content = data files, not a CMS.** All copy lives in `locales/*.json`; all
   blog posts are `.mdoc`. Editing content = editing the repo. (The README's
   Keystatic CMS story does **not** apply here.)
3. **Translation lookup with graceful fallback.** `t()` walks a dotted key path
   and falls back to the default language, then to the raw key, so a missing
   translation degrades to visible-but-safe text rather than throwing.
4. **Design system in CSS, not JS.** Tailwind v4 `@theme` tokens (medical blue +
   green + brand navy, surface tokens, WhatsApp green) and custom `@utility`
   classes (`btn-primary`, `btn-whatsapp`, `card`, `section-padding`,
   `gradient-hero`, `section-label`, …) centralize the look. Prefer these
   utilities over ad-hoc classes.
5. **RTL is first-class.** `dir` is set on `<html>` from language; CSS has
   `[dir="rtl"]` overrides (Arabic font swap to Cairo, `rtl-flip` utility).
6. **SEO-first shell.** Every page gets OG/Twitter/canonical + JSON-LD through one
   `BaseLayout`; pages only override `title`/`description`/`schema`.
7. **Progressive enhancement for interactivity.** No SPA framework drives the UI;
   small inline `<script>`s handle the mobile menu and the WhatsApp form. React is
   enabled but unused.
8. **View transitions** via `<ClientRouter />` + `prefetch` for perceived speed.

---

## Risks and Complexity Hotspots

> This project is small and low-complexity, so the main risks are **inherited
> template cruft** and a few **placeholder/config mismatches**, not algorithmic
> complexity. Treat these as a cleanup backlog.

### High-signal issues
1. **Stale `README.md`.** Describes Keystatic, Astro DB/Turso, Vercel, SSR — none
   of which exist here. Misleading for new engineers. **Replace it** (this guide
   can seed the rewrite).
2. **`build` script uses `--remote`** (`astro build --remote`) but there is **no
   Astro DB**. This can fail or warn depending on Astro version. Likely should be
   plain `astro build`.
3. **Root redirect can't read headers in static output.** `src/pages/index.astro`
   branches on `accept-language`, but with `output: "static"` there is no
   per-request header, so language auto-detection effectively doesn't work at
   runtime (everyone lands on the default). If real per-visitor detection is
   needed, this must move to an edge function / `_redirects` / middleware.
4. **`BlogPreview` surfaces leftover DataNova articles.** It calls
   `getCollection("articles")` and its filter intentionally includes articles with
   **no `en/`/`ar/` prefix** — which matches the 8 leftover DataNova root articles.
   Those can appear on the homepage, and clicking through links to
   `/en/blog/<slug>` which **`[slug].astro` does not generate** (it only builds
   `en/`-prefixed ids) → **404**. Fix by deleting the root `*.mdoc` files (and the
   `if (length>0 ? langArticles : allArticles)` fallback).
5. **Hard-coded placeholders that must be replaced before launch:**
   - WhatsApp numbers (`201234567890` in `book.astro`; `201044591549` fallback in
     `LocationsSection`) — **inconsistent** across files.
   - Contact info in `contact.astro` (phone/email/address/hours are dummy values).
   - YouTube video IDs in `videos.astro` are all the same placeholder.
   - Google Maps embed is a placeholder div.

### Dead / inherited code (safe-to-remove candidates, verify first)
- **`src/components/common/*`** — `AnnouncementBanner`, `Diagram`, `HeroContent`,
  `HeroVideo`, `PlatformOrbit`, `ContactInfo`, `FeatureCard`, and the whole
  `MegaMenu/*` set are **not referenced** by any live page.
- **`src/components/sections/*` template leftovers** — `CTA`, `CTASection`,
  `FeatureAnimated`, `FeatureBento`, `FeatureGrid`, `FeatureShowcase`,
  `FooterExpanded`, `TrustIndicators` is used but the `Feature*`/`CTA` set is not.
- **`src/utils/navigation.ts`** and **`src/utils/megaMenu/*.ts`** — not imported by
  the live Navbar/Footer.
- **Root template pages** `src/pages/about.astro` and `src/pages/contact.astro`
  still render **DataNova** content (and are reachable at `/about`, `/contact`).
- **Leftover assets** under `src/assets/images` (charts, dashboards, datanova,
  `if_*`, `reference/`, `articles/`) and the 8 root DataNova `.mdoc` articles.
- **Unused dependencies (verify before removing):** `@astrojs/react` + React
  (no components use it), `astro-font` (imported nowhere; fonts come via CSS
  `@import`), `reading-time` / `mdast-*` / `tailwind-merge` (no live usage found).

> ⚠️ Before deleting, grep for each symbol — some of the "dead" components import
> each other (e.g. several `Feature*` files import `CTA`/`Icon`/`Button`), so they
> form a self-referential cluster that *looks* used in a naive grep. Confirm there
> is no path from a live page (`pages/{en,ar}/*`, `BaseLayout`, `Navbar`,
> `Footer`) before removing.

### Other notes
- **Dual lockfiles** (`pnpm-lock.yaml` + `package-lock.json`) — standardize on one.
- **`.DS_Store` files** are committed in a few `src` subdirectories despite being
  git-ignored at root; consider removing the tracked ones.
- **Content duplication risk:** EN/AR pages and locale JSON must be kept in sync
  manually; there's no guard that a key added to `en.json` also exists in `ar.json`
  (the runtime fallback hides such gaps rather than flagging them).
- **`FUNDING.yml`** still points at the template author's Buy-Me-a-Coffee — update
  or delete.

---

## Suggested Learning Path

A recommended order for a new engineer to become productive quickly:

1. **This guide**, then skim `astro.config.mjs`, `tsconfig.json`, `package.json`
   to confirm the real stack (and ignore the stale README).
2. **`src/i18n/`** (config → utils → index) — the localization model underpins
   everything; understand `getTranslations`, `t`, `getDirection`, `getAlternateUrl`.
3. **`src/assets/styles/global.css`** — learn the design tokens and the custom
   `@utility` button/card/layout classes you'll reuse constantly.
4. **`src/layout/BaseLayout.astro`** — the page shell, SEO, and how `lang`/`dir`
   propagate.
5. **`src/pages/en/index.astro`** + the homepage **section components** it imports
   (`HeroSection`, `ServicesOverview`, `Testimonials`, `BlogPreview`,
   `LocationsSection`) — the canonical example of how a page is composed.
6. **`Navbar.astro` + `LanguageSwitcher.astro`** — navigation and language toggle.
7. **Content collection:** `content.config.ts` → an article in
   `content/articles/en/` → `pages/en/blog/index.astro` and `[slug].astro`.
8. **Forms / conversion:** `pages/en/book.astro` and `contact.astro` — the
   WhatsApp deep-link pattern and where the hard-coded numbers live.
9. **Compare `/en` vs `/ar`** for one page to internalize the duplicate-tree
   pattern and RTL handling.
10. **Finally, the *Risks* section** — so you don't mistake leftover template code
    for live functionality.

---

### Assumptions made in this document (explicitly flagged)
- **Deploy target is Cloudflare Pages** — inferred from the configured
  `@astrojs/cloudflare` adapter + static output. No committed CI/CD confirms the
  exact pipeline.
- **pnpm is the intended package manager** — inferred from `pnpm-lock.yaml` and the
  README, despite a competing `package-lock.json`.
- **React/`astro-font`/`reading-time` are unused** — based on a repo-wide search
  finding no imports from live pages; confirm with a fresh grep before removing.
- **The root-level DataNova articles, `components/common/*`, `utils/megaMenu/*`,
  and root `about.astro`/`contact.astro` are leftover template scaffolding** —
  inferred from zero references in the live `{en,ar}` page tree.

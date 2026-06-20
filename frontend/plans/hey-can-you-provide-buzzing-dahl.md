# InsightX — Landing Page + Rename Plan

## Context
The user provided a SaaS hero section design spec (from `src/imports/pasted_text/saas-landing-hero.tsx`) as the visual reference. The design uses a fullscreen video background, Framer Motion fade-up animations, Instrument Serif + Inter fonts, and a custom-coded inline dashboard mockup. All design/animations/colors must be kept exactly as specified; only the text and dashboard mockup content get replaced with InsightX product content.

Alongside the landing page, every visible "ROI Dashboard" string in the app gets renamed to **InsightX** with the subtitle "An ROI dashboard designed for institutional analytics".

---

## Routing Changes

| Route | Component | Notes |
|---|---|---|
| `/` | `Landing.tsx` (new) | Marketing landing page |
| `/upload` | `Home.tsx` (existing) | Move from `/` to `/upload` |
| `/dashboard` | `Template3.tsx` | Unchanged |

- `routes.tsx`: add `/` → Landing, change existing `/` → `/upload`
- `Home.tsx`: Back link inside already navigates to `/dashboard`; no changes needed to its logic
- `Template3.tsx`: Back button `<Link to="/">` → `<Link to="/upload">`

---

## Font Setup — `src/styles/fonts.css`
Add:
```css
@import url('https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=Inter:wght@400;500;600&display=swap');
```

---

## New File — `src/app/Landing.tsx`

Single file, full landing page. All animations import from `motion/react`.

### Design tokens (Tailwind utilities, no theme.css changes needed)
- Background: `bg-white`
- Foreground text: `text-[#1f2937]` (≈ `210 14% 17%`)
- Accent (indigo): `bg-indigo-500` / `text-indigo-500` for badge ring and accent details
- Muted text: `text-slate-400`
- Border: `border-slate-200`
- Font display: `font-[family-name:var(--font-display)]` — set via inline style or add Tailwind fontFamily extension

Since Tailwind 4 uses CSS `@theme`, add to `theme.css` under `@theme inline`:
```css
--font-display: 'Instrument Serif', serif;
--font-body: 'Inter', sans-serif;
```
Then use `font-[family-name:--font-display]` or add utility classes.
Simpler: use `style={{ fontFamily: "'Instrument Serif', serif" }}` inline for headings and `style={{ fontFamily: "'Inter', sans-serif" }}` for body — avoids touching theme.css.

### Section 1 — Navbar
Exact structure from reference, text replaced:
- Logo: `✦ InsightX` (bold, tracking-tight)
- Nav links: "Home" · "Features" · "How it Works" · "Get Started"
- CTA: `Upload Data →` → navigates to `/upload`

### Section 2 — Hero (h-screen, overflow-hidden, bg-video)
**Background video**: keep the same cloudfront URL from the reference —
`https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260319_015952_e1deeb12-8fb7-4071-a42a-60779fc64ab6.mp4`

All Framer Motion fade-up animations kept identical (y:10→0, y:16→0, y:30→0 with staggered delays).

Text replacements:
- **Badge**: `"Built for B.Tech CSE Institutions ✦"`
- **H1**: `"Curriculum intelligence,` *(newline)* `built for institutions."` — the word *intelligence* in Instrument Serif italic
- **Subheadline**: `"InsightX is an ROI dashboard designed for institutional analytics — giving deans and HoDs clear, visual insight into student performance and market alignment, without a data analyst."`
- **CTA primary**: `"Upload Your Data"` → `/upload`
- **CTA secondary**: play-button icon → `"See Live Demo"` → `/dashboard`

**Dashboard mockup** (custom React, pointer-events-none, text-[11px], select-none):

Replace the Nexora finance mockup with an InsightX analytics mockup:
- **Top bar**: `IX` logo box · `"InsightX"` · chevron | search `⌘K` | `"Analyse"` button · bell · avatar `"HoD"`
- **Sidebar** (w-40): Overview (active), ROI Analysis, DSA Proficiency, Technical Subjects, Gap Analysis, Recommendations — Section "Branches": CSE Core, CSE-AIML, CSE-DS, CSE-IoT
- **Main content**:
  - Greeting: `"Good morning, Dean"` — text-sm font-semibold
  - KPI row: 4 pill chips — `450 Students` · `80% Market Fit` · `GitHub 72` · `LeetCode 1450`
  - Two equal-width cards:
    - **ROI Card**: "Subject ROI Analysis" heading, a hand-crafted SVG bar chart (6 ascending bars in dark slate, reusing the area-chart slot from the reference), label "CSE Core"
    - **DSA Card**: "DSA Coverage" heading, a simple horizontal progress bar (bg-indigo-500 at ~67%), then 3 small level-distribution bars (Beginner/Intermediate/Advanced)
  - **Mini table**: "Performance Analysis" heading — 3 rows: Data Structures On Track (green) · System Design Critical Gap (red) · Cloud Computing Needs Attention (amber)

---

## Sections Below Hero (scroll area)

### Section 3 — "What is InsightX?"
Two-column layout:
- Left: H2 + 2 short paragraphs from product description
- Right: 3 stat cards — `450+ Students` · `4 Branches` · `6 Insight Sections`

### Section 4 — Key Features (3-col grid)
Six cards with lucide icons:
1. BarChart2 — **Subject ROI Analysis**
2. Brain — **DSA Proficiency Tracking**
3. TrendingUp — **Market Gap Detection**
4. Layers — **Branch-Specific Insights**
5. Table2 — **Auto-Status Performance Table**
6. Shield — **Zero Backend — Runs Locally**

### Section 5 — "How It Works" (4 numbered steps)
1. Upload `.xlsx` or `.csv` with student data
2. Select your branch from the dropdown
3. Read visual analytics instantly
4. Act on gap analysis and curriculum recommendations

### Section 6 — Requirements strip
Two horizontal cards matching the existing upload page style.

### Section 7 — Footer CTA + Footer bar
- CTA: `"Ready to analyse your institution?"` → `"Upload Your Data"` button
- Footer: `© 2025 InsightX` · `An ROI dashboard designed for institutional analytics`

---

## Rename Changes

| File | String | Replacement |
|---|---|---|
| `Home.tsx` line ~78 | `"ROI Dashboard · Institutional Analytics"` | `"InsightX · Institutional Analytics"` |
| `Template3.tsx` h1 | `"ROI Dashboard"` | `"InsightX"` |
| `Template3.tsx` subtitle | `"Clean insights for institutional decision-making"` | `"An ROI dashboard designed for institutional analytics"` |
| `package.json` name | `"@figma/my-make-file"` | `"insightx"` |
| `mockData.ts` top comment | `// Mock data for ROI Dashboard` | `// InsightX — mock dataset` |

---

## Verification
1. `/` loads the landing page — video background visible, hero animates in, navbar shows InsightX
2. "Upload Your Data" CTA navigates to `/upload`
3. "See Live Demo" navigates to `/dashboard`
4. `/upload` (Home.tsx) header reads InsightX, file upload works end-to-end
5. `/dashboard` h1 reads InsightX, subtitle is correct, Back button goes to `/upload`
6. No remaining `"ROI Dashboard"` visible in any UI

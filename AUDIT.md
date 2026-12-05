# Kinetix Scholar Audit Report

Evidence standard: Every finding below states whether it was **SAW in code** (`file:line`) or **not checked** (with the reason). Live rendered browser checks across the 18 routes were **not checked** because the browser subagent was canceled by the user before completing its run.

---

## Broken

1. **Missing Open Graph / Twitter share image (`og-image.png`)** — **SAW in code** ([index.html](file:///c:/Users/HP/OneDrive/vs%20code/kinetix-scholar/index.html#L23), [index.html](file:///c:/Users/HP/OneDrive/vs%20code/kinetix-scholar/index.html#L32))
   - `og:image` and `twitter:image` point to `https://kinetix-scholar.vercel.app/og-image.png`, but `public/` contains only `llms.txt`, `robots.txt`, and `sitemap.xml`. Sharing any URL on social apps or chat previews will produce a 404 image preview.

2. **Category-specific page title logic is dead / broken** — **SAW in code** ([useDocumentMeta.js](file:///c:/Users/HP/OneDrive/vs%20code/kinetix-scholar/src/hooks/useDocumentMeta.js#L4), [useDocumentMeta.js](file:///c:/Users/HP/OneDrive/vs%20code/kinetix-scholar/src/hooks/useDocumentMeta.js#L33-L34), [App.jsx](file:///c:/Users/HP/OneDrive/vs%20code/kinetix-scholar/src/App.jsx#L39), [Tools.jsx](file:///c:/Users/HP/OneDrive/vs%20code/kinetix-scholar/src/pages/Tools.jsx#L1-L35))
   - `useDocumentMeta(selectedCategory)` supports category-specific titles for `/ai-research-tools`, but `App.jsx:39` calls `useDocumentMeta()` with no arguments and `Tools.jsx` never calls `useDocumentMeta(selectedCategory)`, so `selectedCategory` is always `undefined`.

3. **Conference `coep-con-2027` official URL points to a general university homepage, not a conference page** — **SAW in code** ([ieeeIndia.js](file:///c:/Users/HP/OneDrive/vs%20code/kinetix-scholar/src/data/ieeeIndia.js#L83))
   - `coep-con-2027` sets `officialUrl` to `https://coeptech.ac.in/` (see Section 3 breakdown below).

4. **Internal links and redirects check (Check 2a)** — **SAW in code** ([App.jsx](file:///c:/Users/HP/OneDrive/vs%20code/kinetix-scholar/src/App.jsx#L63-L80))
   - All internal `<Link to=...>`, `<NavLink to=...>`, `navigate(...)`, and `<Navigate to=...>` paths in `Header.jsx`, `Footer.jsx`, `MobileMenu.jsx`, `CommandPalette.jsx`, `Home/*`, `Publish/*`, `ResearchLab/*`, `Saved.jsx`, and `NotFound.jsx` resolve to valid routes (`/`, `/ai-research-tools`, `/academic-templates`, `/academic-prompt-vault`, `/conferences-and-journals`, `/utilities`, `/utilities/deadline-tracker`, `/utilities/bibtex-cleaner`, `/utilities/word-counter`, `/utilities/csv-to-latex`, `/saved-instruments`, `/about`, `/privacy`, `/terms`, `/ai-use-policy`) or hash targets (`#ieee-india`, `#find-more`, `#search-string-builder`, `#pre-submission-checklist`). Zero dead internal routes found in code.

5. **External network requests & utility isolation (Checks 2e, 2j)** — **SAW in code**
   - Zero third-party font hosts, scripts, stylesheets, `<iframe` elements, `fetch`, `XMLHttpRequest`, or `axios` calls exist in `index.html`, `src/index.css`, or `src/`.
   - Checked `DeadlineTracker/*`, `BibtexCleaner/*`, `CsvToLatex/*`, `WordCounter/*`, `src/utils/bibtex/*`, `src/utils/csvLatex/*`, `src/utils/textStats.js`, `src/utils/deadlineStorage.js`, and `src/hooks/useDeadlines.js`: none make network requests, and none use `localStorage`, `sessionStorage`, `indexedDB`, cookies, or URL state except `deadlineStorage.js` using its documented key `kinetix_deadlines_v1` (plus temporary probe `'__kinetix_storage_probe__'`).

---

## Misleading or inconsistent

1. **`public/llms.txt` describes removed features, wrong counts, and non-existent localStorage sorting (Checks 2b, 2g)** — **SAW in code** ([llms.txt](file:///c:/Users/HP/OneDrive/vs%20code/kinetix-scholar/public/llms.txt#L20-L31), [Home.jsx](file:///c:/Users/HP/OneDrive/vs%20code/kinetix-scholar/src/pages/Home/Home.jsx#L9-L45), [categories.js](file:///c:/Users/HP/OneDrive/vs%20code/kinetix-scholar/src/data/categories.js#L3-L16))
   - `public/llms.txt:20-22` claims `/` has `"featured tools"` and `"a rotating Scientific Discovery Chronicle panel"`, neither of which is rendered in `Home.jsx:9-45` (`facts.js` is dead code).
   - `public/llms.txt:26` claims `"11 categories"`, whereas `src/data/categories.js:3-16` has **13** tool categories (`Qualitative & Survey Research` and `Open Science & Collaboration` are omitted from `llms.txt`).
   - `public/llms.txt:30-31` claims `"usage-ranked sorting (localStorage)"` on `/ai-research-tools`, which does not exist in `Tools.jsx` or `AppContext.jsx`.
   - `public/llms.txt` omits 6 active routes: `/conferences-and-journals`, `/saved-instruments`, `/about`, `/privacy`, `/terms`, `/ai-use-policy`.
   - Note on other hardcoded counts (Check 2g): `public/llms.txt:56` (`"12-item checklist"`) and `src/pages/Home/UtilitiesSection.jsx:14` (`"12 standard checks"`) match the 12 items in `src/data/audit.js:2-15`; `src/data/anchorToolsPart1.js:81` states `"250M+ global scholarly works"` inside OpenAlex's tool description.

2. **`public/sitemap.xml` omits `/saved-instruments` (Check 2b)** — **SAW in code** ([sitemap.xml](file:///c:/Users/HP/OneDrive/vs%20code/kinetix-scholar/public/sitemap.xml#L1-L102), [App.jsx](file:///c:/Users/HP/OneDrive/vs%20code/kinetix-scholar/src/App.jsx#L75))
   - `sitemap.xml` lists 14 routes (no stale/removed routes), but `/saved-instruments` is missing.

3. **Routes missing custom titles/descriptions in `useDocumentMeta` and static canonical tags (Check 2c)** — **SAW in code** ([useDocumentMeta.js](file:///c:/Users/HP/OneDrive/vs%20code/kinetix-scholar/src/hooks/useDocumentMeta.js#L8-L75), [index.html](file:///c:/Users/HP/OneDrive/vs%20code/kinetix-scholar/index.html#L16-L32))
   - **Default title fallback** (`"Kinetix Scholar: Free Research Tools, Prompts & Templates"`): `/`, `/ai-research-tools` (default/unfiltered and filtered because `selectedCategory` is unpassed), `/saved-instruments`, and unknown 404 routes (`*`).
   - **Default description fallback** (`"Free software tools, official IEEE and Springer LaTeX templates, Boolean query builders, and writing prompts for academic researchers."`): `/`, `/ai-research-tools`, `/academic-templates`, `/academic-prompt-vault`, `/utilities`, `/saved-instruments`, and `*`.
   - `<link rel="canonical">`, `og:url`, `og:title`, and `og:description` in `index.html:16-32` stay fixed at `/` across client-side route changes.

4. **Mismatched GitHub repository URL between `index.html` JSON-LD and `site.js`** — **SAW in code** ([index.html](file:///c:/Users/HP/OneDrive/vs%20code/kinetix-scholar/index.html#L53), [site.js](file:///c:/Users/HP/OneDrive/vs%20code/kinetix-scholar/src/config/site.js#L6))
   - `index.html:53` sets `sameAs` to `https://github.com/shiivammaurya/kinetix-scholar`, while `src/config/site.js:6` uses `https://github.com/Shivanshu455/kinetix-scholar`.

5. **Storage keys vs Privacy page comparison (Check 2d)** — **SAW in code** ([AppContext.jsx](file:///c:/Users/HP/OneDrive/vs%20code/kinetix-scholar/src/context/AppContext.jsx#L12-L13), [deadlineStorage.js](file:///c:/Users/HP/OneDrive/vs%20code/kinetix-scholar/src/utils/deadlineStorage.js#L7-L48), [Privacy.jsx](file:///c:/Users/HP/OneDrive/vs%20code/kinetix-scholar/src/pages/Privacy.jsx#L14))
   - Keys used in code: `kinetix_saved_v3` (saved tools), `kinetix_manuscript_audit_v1` (checklist progress), `kinetix_deadlines_v1` (deadline tracker entries), plus transient availability probe `'__kinetix_storage_probe__'` (`setItem` + `removeItem` in `deadlineStorage.js:31-32`). Zero cookies, `sessionStorage`, or `indexedDB`.
   - Matches `Privacy.jsx:14` (`"Saved tools, checklist progress and any deadlines you add are kept in your browser's local storage"`).

6. **Prompt Vault claims about results, acceptance, detectors, and plagiarism (Check 2k)** — **SAW in code** ([Prompts.jsx](file:///c:/Users/HP/OneDrive/vs%20code/kinetix-scholar/src/pages/Prompts.jsx#L46), [prompts.js](file:///c:/Users/HP/OneDrive/vs%20code/kinetix-scholar/src/data/prompts.js#L17-L238))
   - Page disclaimer ([Prompts.jsx](file:///c:/Users/HP/OneDrive/vs%20code/kinetix-scholar/src/pages/Prompts.jsx#L46)): `"Note: AI outputs can contain errors. Check every fact and citation against original sources, and follow your target journal's policy on AI assistance."`
   - Prompt catalog claims (`src/data/prompts.js`):
     - Line `17`: `"Zero-Budget, High-Acceptance Research Topic Generator (2025–2026)"`
     - Line `19`: `"Finds 5 latest, easy-to-execute research topics in your domain that require $0 hardware budget, use public datasets, and have high acceptance rates in IEEE/Springer/Scopus."`
     - Line `24`: `"3. HIGH ACCEPTANCE & LOW COMPLEXITY: Combine an established, reliable method with a fresh application domain, lightweight hybrid optimization, or explainability (XAI) angle so implementation takes 2–4 weeks."`
     - Line `53`: `"Perfect for students who want to publish a high-impact Review or PRISMA Survey paper without writing complex code or buying hardware."`
     - Line `55`: `"I am a {{LEVEL}} researcher and I want to write a high-acceptance Systematic Literature Review (SLR) or Comprehensive Survey paper for {{VENUE}} that requires ZERO lab budget and ZERO heavy coding."`
     - Line `98`: `"3. Suggest 1 simple, 30-minute additional test (such as a Wilcoxon signed-rank test, computational time comparison, or SHAP feature importance plot) that will immediately elevate the paper's novelty."`
     - Line `115`: `"...with a fixed random seed (seed=42) for 100% reproducibility."`
     - Line `177`: `"Rewrites rough drafts or AI-assisted paragraphs into natural, varied-burstiness scholarly prose. Always review the output yourself and follow your target journal's AI-use policy."`
     - Line `179`: `"Rewrite the following draft paragraph so it reads like authentic, human-authored scholarly prose written by a domain specialist, with varied sentence rhythm and natural academic prose:"`
     - Line `192`: `"Ethical Source Synthesis Paraphraser (Zero Patchwriting)"`
     - Line `194`: `"Prevents accidental plagiarism when citing other papers by restructuring ideas from the conceptual level instead of swapping synonyms."`
     - Line `196`: `"I want to cite the findings from the following original source text in my paper for {{VENUE}} without committing \"patchwriting\" or triggering Turnitin phrase-matching:"`
     - Line `202`: `"...with zero overlapping 4-word chains from the original text."`
     - Line `211`: `"Simulates a tough IEEE/Springer peer reviewer before you submit, spotting every weakness in your draft and giving you the exact sentences to fix them."`
     - Line `238`: `"Turns harsh reviewer comments into a polite, diplomatic, evidence-backed Response Letter that secures final acceptance."`
   - Note: `src/data/prompts.js:17,19,24,55,194,238` make strong efficacy claims (`"have high acceptance rates"`, `"Prevents accidental plagiarism"`, `"secures final acceptance"`) that conflict with the measured disclaimer at `Prompts.jsx:46` and `AiUsePolicy.jsx:33`.

7. **IEEE India conference entries & URL assessment (Check 3)** — **SAW in code** ([ieeeIndia.js](file:///c:/Users/HP/OneDrive/vs%20code/kinetix-scholar/src/data/ieeeIndia.js#L1-L100))
   - `icrcicn-2027` | `IEEE ICRCICN 2027 (Eighth IEEE International Conference on Research in Computational Intelligence and Communication Networks)` | `https://icrcicn.in/` | `checkedOn: 2026-11-18` -> Dedicated conference website.
   - `radarconf-2027` | `2027 IEEE Radar Conference (RadarConf'27)` | `https://radarconf2027.org/` | `checkedOn: 2026-11-18` -> Dedicated conference website.
   - `indiacom-2027` | `INDIACom 2027 (14th International Conference on Computing for Sustainable Global Development)` | `https://bvicam.ac.in/indiacom/` | `checkedOn: 2026-11-18` -> Conference-specific subpath on institute site (`bvicam.ac.in`).
   - `ieee-conecct-2027` | `IEEE CONECCT 2027 (13th IEEE International Conference on Electronics, Computing and Communication Technologies)` | `https://ieee-conecct.org/` | `checkedOn: 2026-11-18` -> Dedicated conference website.
   - `icetics-2027` | `ICETICS 2027 (2nd International Conference on Emerging Trends in Information, Communication & Systems)` | `https://bgibhopal.com/icetics-2027/` | `checkedOn: 2026-11-18` -> Conference-specific subpath on college/group site (`bgibhopal.com`).
   - `coep-con-2027` | `IEEE COEP CON 2027 (International Conference on Cutting-Edge Innovations, Research Advancements, and Sustainable Solutions in Multidisciplinary Engineering)` | `https://coeptech.ac.in/` | `checkedOn: 2026-11-18` -> **General college homepage** (not a conference-specific website or subpath).
   - `spert-2027` | `IEEE SPERT 2027 (IEEE International Conference on Smart Power, Energy, Renewables, and Transportation)` | `https://www.spert.in/` | `checkedOn: null` -> Dedicated conference website (currently hidden on `/conferences-and-journals` because `checkedOn` is `null`).

8. **Keyword & em-dash text audit across UI, data, and `public/` (Check 2f)** — **SAW in code**
   - Prose / copy / identifiers matching target list (`zero`, `100%`, `elevate`, `best`, `top`, `most`, `verified`, `comprehensive`, `bypass`, `instruments`, `\u2014`):
     - `zero`: `src/data/presets.js:11` (`zero missed`), `src/data/prompts.js:6,17,22,55,78,101,104,123,142,192,202`, `src/pages/ResearchLab/PicoBuilderSection.jsx:7` (`zero-day attack`).
     - `100%`: `src/data/anchorToolsPart1.js:81`, `src/data/prompts.js:44,115,186`.
     - `elevate`: `src/data/prompts.js:98`.
     - `verified`: `src/data/audit.js:13,14` (`checked and verified`, `verified directly`).
     - `best`: `src/data/prompts.js:126,131`, `src/hooks/useDocumentMeta.js:70`, `src/pages/CsvToLatex/ColumnSettingsPanel.jsx:43,68,85`, `src/pages/CsvToLatex/CsvToLatex.jsx:135`, `src/pages/ResearchLab/ResearchLab.jsx:41`, `src/utils/csvLatex/formatCells.js:23`, `src/utils/csvLatex/generate.js:79`, `public/llms.txt:68`.
     - `top`: `src/data/prompts.js:216` (`top 5 flaws`), `src/data/venuesMore.js:24,25` (`top_venues`, `Top publications`), `src/pages/Terms.jsx:30` (`at the top of this page`).
     - `most`: `src/pages/Privacy.jsx:24` (`most hosting providers`).
     - `comprehensive`: `src/data/anchorToolsPart1.js:71`, `src/data/goals.js:34` (unused), `src/data/prompts.js:55,57,185`, `src/data/templates.js:6,82,91,93,97,104`, `public/llms.txt:38`.
     - `bypass`: `public/llms.txt:76` (`Not a plagiarism checker or AI-detection bypass tool.`).
     - `instruments`: `src/App.jsx:75`, `src/components/Header.jsx:51`, `src/components/MobileMenu.jsx:50` (`/saved-instruments` URL path).
     - `\u2014` (em dash): `src/data/facts.js:8,15,36,50` (unused), `src/data/prompts.js:212` (`"Reviewer #2"—a`), `public/llms.txt:19,24,33,43` (markdown headings).
     - `guarantee`, `undetectable`, `humaniz`, `plagiarism-free`, `popular`, `trusted`, `seamless`, `unlock`, `powerful`: **0 matches** in `src/`, `public/`, `index.html`.
     - (False-positive CSS token matches excluded above: Tailwind utilities `leading-*` and `top-*` / `top-0` in JSX classNames.)

---

## Accessibility

1. **Unlabeled form inputs on `/academic-prompt-vault`** — **SAW in code** ([Prompts.jsx](file:///c:/Users/HP/OneDrive/vs%20code/kinetix-scholar/src/pages/Prompts.jsx#L51-L86))
   - Three `<label>` elements (`1. Research field`, `2. Target journal or conference`, `3. Academic level`) lack `htmlFor` attributes and do not wrap their `<input type="text">` controls, and the `<input>` elements have neither `id` nor `aria-label`.

2. **Unlabeled input, missing dialog semantics, and small controls in `CommandPalette`** — **SAW in code** ([CommandPalette.jsx](file:///c:/Users/HP/OneDrive/vs%20code/kinetix-scholar/src/components/CommandPalette.jsx#L28-L110))
   - Modal overlay (`:28-35`) lacks `role="dialog"`, `aria-modal="true"`, and an accessible dialog label.
   - Search `<input>` (`:38-45`) has only `placeholder` and no `<label>` or `aria-label`.
   - `Esc` button (`:49`, `px-2 py-0.5`), workspace nav buttons (`:73`, `p-2.5 text-xs`), and `Open` link (`:104`, `min-h-[36px]`) are below 44px in height.

3. **Missing dialog semantics and 32px close buttons in `Modal`** — **SAW in code** ([Modal.jsx](file:///c:/Users/HP/OneDrive/vs%20code/kinetix-scholar/src/components/Modal.jsx#L16-L79))
   - Neither modal (`inspectTool`, `inspectTemplate`) sets `role="dialog"` or `aria-modal="true"`.
   - Both close buttons (`:29`, `:75`) are `w-8 h-8` (`32px x 32px`), below the 44px minimum target size.

4. **Interactive controls smaller than 44px in code** — **SAW in code**
   - `src/components/Footer.jsx:21-36`: Footer links use `py-1 text-xs` with no `min-h-[44px]`.
   - `src/pages/ResearchLab/PicoBuilderSection.jsx:122,133`: `Topic` / `PICO` mode buttons use `min-h-[36px]`; copy buttons at `:260` use `px-3 py-1 min-h-[32px]`.
   - `src/pages/ResearchLab/StackArchitectSection.jsx:99-115`: `Find in directory` button and `Open tool` link use bare `text-xs` with no `min-h-[44px]` or vertical padding.
   - `src/components/SearchBar.jsx:19` (unused component): `Clear` button uses `px-2 py-1`.

5. **Small text (`text-xs` / `12px` and `text-[11px]` / `11px`) across UI** — **SAW in code**
   - `src/components/DeadlineDateBlock.jsx:21,33` uses `text-[11px]` (`11px`).
   - Over 25 UI files use `text-xs` (`12px`) for visible body/helper/button/card labels, including `Footer.jsx:14`, `HeroSection.jsx:57,81`, `Tools.jsx:164,183,191,202,218,232`, `ToolCard.jsx:70,100,107`, `PromptCard.jsx:23,29,38`, `Prompts.jsx:51-96`, `DeadlineRow.jsx:62,67,70`, `IeeeConferenceCard.jsx:48-107`, `CsvOptionsPanel.jsx:42,56,99,118`, `ColumnSettingsPanel.jsx:34,43,56,96`, and `WordStatsPanel.jsx:18`.

6. **HTML / DOM safety and `<img>` / `<h1>` checks (Check 2i)** — **SAW in code**
   - Zero `<img>` elements exist in `src/` or `index.html`.
   - Zero occurrences of `dangerouslySetInnerHTML` or `.innerHTML` exist in `src/`.
   - Every route renders exactly one `<h1>` via `PageHeader.jsx:42` or `HeroSection.jsx:32` (with redirects sending `/research-lab-pico-builder` to `/utilities` and `/research-lifecycle-workflow` to `/`).

---

## Mobile

1. **Gradient overlay class used on mobile filter strip** — **SAW in code** ([Tools.jsx](file:///c:/Users/HP/OneDrive/vs%20code/kinetix-scholar/src/pages/Tools.jsx#L238))
   - Uses `bg-gradient-to-l from-[#fafaf7] to-transparent md:hidden` on the mobile category chips strip, deviating from the no-gradient design rule.

2. **Small touch targets on mobile interactive controls** — **SAW in code** ([Footer.jsx](file:///c:/Users/HP/OneDrive/vs%20code/kinetix-scholar/src/components/Footer.jsx#L21-L36), [Modal.jsx](file:///c:/Users/HP/OneDrive/vs%20code/kinetix-scholar/src/components/Modal.jsx#L29), [PicoBuilderSection.jsx](file:///c:/Users/HP/OneDrive/vs%20code/kinetix-scholar/src/pages/ResearchLab/PicoBuilderSection.jsx#L122), [StackArchitectSection.jsx](file:///c:/Users/HP/OneDrive/vs%20code/kinetix-scholar/src/pages/ResearchLab/StackArchitectSection.jsx#L99-L115))
   - Footer links, modal close buttons (`32px`), PICO builder mode/copy buttons (`36px` / `32px`), and Suggested Stack card links (`Find in directory`, `Open tool`) are under 44px high on touchscreens.

3. **Command palette disabled on viewports `< 768px`** — **SAW in code** ([App.jsx](file:///c:/Users/HP/OneDrive/vs%20code/kinetix-scholar/src/App.jsx#L44))
   - `window.innerWidth >= 768` gates `Cmd/Ctrl+K`, and there is no visible search/command button on any viewport.

---

## Cleanup

1. **Unreferenced dead files left in `src/`** — **SAW in code**
   - [facts.js](file:///c:/Users/HP/OneDrive/vs%20code/kinetix-scholar/src/data/facts.js): 0 imports in `src/` (contains 4 em dashes).
   - [goals.js](file:///c:/Users/HP/OneDrive/vs%20code/kinetix-scholar/src/data/goals.js): 0 imports in `src/`.
   - [SearchBar.jsx](file:///c:/Users/HP/OneDrive/vs%20code/kinetix-scholar/src/components/SearchBar.jsx): 0 imports in `src/` (also has an unlabeled `<input>` at `:8` and small `Clear` button at `:19`).

2. **Unused gradient/badge Tailwind tokens and shadows in old components/data** — **SAW in code**
   - [categories.js](file:///c:/Users/HP/OneDrive/vs%20code/kinetix-scholar/src/data/categories.js#L3-L16) defines unused `color: 'from-... to-...'` and `badge` properties.
   - [Modal.jsx](file:///c:/Users/HP/OneDrive/vs%20code/kinetix-scholar/src/components/Modal.jsx#L22) (`shadow-lg`), [CommandPalette.jsx](file:///c:/Users/HP/OneDrive/vs%20code/kinetix-scholar/src/components/CommandPalette.jsx#L34) (`shadow-xl`), [Publish.jsx](file:///c:/Users/HP/OneDrive/vs%20code/kinetix-scholar/src/pages/Publish/Publish.jsx#L63) (`rounded-full`), and [StageListSection.jsx](file:///c:/Users/HP/OneDrive/vs%20code/kinetix-scholar/src/pages/Home/StageListSection.jsx#L89) (`rounded-full`) deviate from the no-shadow / no-pill design rules.

3. **Cleanup tokens scan (Check 2h)** — **SAW in code**
   - Zero occurrences of `TODO`, `FIXME`, `lorem`, `coming soon`, `example.com`, `YOUR_`, or `console.log` in `src/`, `public/`, or `index.html`. (Only HTML `placeholder=` attributes on inputs exist.)

4. **Production build output (Check 4)** — **SAW in command output (`npm run build`)**
   - Exit code `0`, `2227 modules transformed`.
   - Warning emitted by Vite/Rollup: `(!) Some chunks are larger than 500 kB after minification.`
   - Largest JavaScript file in `dist/assets/`: `index-Bn3XAToY.js` (`551,308` bytes / `551.31 kB`, `159.34 kB` gzip).

---

## Not checked

1. **All Section 1 Rendered Checks at 360px and 1280px** — **not checked**
   - Routes `/`, `/ai-research-tools`, `/academic-templates`, `/academic-prompt-vault`, `/conferences-and-journals`, `/utilities`, `/utilities/deadline-tracker`, `/utilities/bibtex-cleaner`, `/utilities/csv-to-latex`, `/utilities/word-counter`, `/saved-instruments`, `/about`, `/privacy`, `/terms`, `/ai-use-policy`, `/xyz`, `/research-lab-pico-builder`, and `/research-lifecycle-workflow`: horizontal overflow (`scrollWidth > clientWidth`), browser console errors/warnings, rendered tap target bounding boxes, rendered computed font sizes, live runtime network tab, and rendered `<h1>` DOM counts were **not checked** because the browser subagent was canceled by the user before completing.

2. **Live validity of third-party links and conference dates** — **not checked** (out of scope for this read-only audit; no outbound HTTP requests made).

---

## Top 10 findings that matter most to a visitor

1. **Broken social preview image (`og-image.png` missing)** ([index.html](file:///c:/Users/HP/OneDrive/vs%20code/kinetix-scholar/index.html#L23), [index.html](file:///c:/Users/HP/OneDrive/vs%20code/kinetix-scholar/index.html#L32)): Sharing any Kinetix Scholar link on messaging apps or social media references a missing image file.
2. **Unlabeled prompt customizer inputs on `/academic-prompt-vault`** ([Prompts.jsx](file:///c:/Users/HP/OneDrive/vs%20code/kinetix-scholar/src/pages/Prompts.jsx#L51-L86)): Screen-reader users cannot tell which input sets field, venue, or academic level.
3. **Conference `coep-con-2027` links to a general university homepage instead of a conference site** ([ieeeIndia.js](file:///c:/Users/HP/OneDrive/vs%20code/kinetix-scholar/src/data/ieeeIndia.js#L83)): Researchers clicking the official link land on `https://coeptech.ac.in/` and must search manually for the conference.
4. **Overstated acceptance/plagiarism claims inside Prompt Vault cards** ([prompts.js](file:///c:/Users/HP/OneDrive/vs%20code/kinetix-scholar/src/data/prompts.js#L19), [prompts.js](file:///c:/Users/HP/OneDrive/vs%20code/kinetix-scholar/src/data/prompts.js#L194), [prompts.js](file:///c:/Users/HP/OneDrive/vs%20code/kinetix-scholar/src/data/prompts.js#L238)): Promises like `"high acceptance rates"`, `"Prevents accidental plagiarism"`, and `"secures final acceptance"` can mislead students despite the disclaimer above the cards.
5. **Small touch targets (`< 44px`) in Footer, Modal close buttons, PICO Builder, and Suggested Tool Stacks** ([Footer.jsx](file:///c:/Users/HP/OneDrive/vs%20code/kinetix-scholar/src/components/Footer.jsx#L21-L36), [Modal.jsx](file:///c:/Users/HP/OneDrive/vs%20code/kinetix-scholar/src/components/Modal.jsx#L29), [PicoBuilderSection.jsx](file:///c:/Users/HP/OneDrive/vs%20code/kinetix-scholar/src/pages/ResearchLab/PicoBuilderSection.jsx#L122), [StackArchitectSection.jsx](file:///c:/Users/HP/OneDrive/vs%20code/kinetix-scholar/src/pages/ResearchLab/StackArchitectSection.jsx#L99-L115)): Harder to tap accurately on phones and tablets.
6. **`public/llms.txt` gives inaccurate information to AI assistants and search crawlers** ([llms.txt](file:///c:/Users/HP/OneDrive/vs%20code/kinetix-scholar/public/llms.txt#L20-L31)): Lists a nonexistent homepage section, wrong category count (11 vs 13), nonexistent localStorage usage ranking, and omits 6 live routes.
7. **Broken category titles and default meta descriptions on main directory routes** ([useDocumentMeta.js](file:///c:/Users/HP/OneDrive/vs%20code/kinetix-scholar/src/hooks/useDocumentMeta.js#L33-L73), [App.jsx](file:///c:/Users/HP/OneDrive/vs%20code/kinetix-scholar/src/App.jsx#L39)): Browser tabs and search snippets fall back to generic text for `/ai-research-tools`, `/academic-templates`, `/academic-prompt-vault`, `/utilities`, `/saved-instruments`, and 404 pages, and `<link rel="canonical">` stays pinned to `/`.
8. **Missing dialog ARIA attributes and unlabeled input in `Modal` and `CommandPalette`** ([Modal.jsx](file:///c:/Users/HP/OneDrive/vs%20code/kinetix-scholar/src/components/Modal.jsx#L16-L79), [CommandPalette.jsx](file:///c:/Users/HP/OneDrive/vs%20code/kinetix-scholar/src/components/CommandPalette.jsx#L28-L45)): Screen readers are not notified when template/tool dialogs or the quick switcher open.
9. **Widespread 11px-12px (`text-[11px]` / `text-xs`) text on labels, metadata, and actions** ([DeadlineDateBlock.jsx](file:///c:/Users/HP/OneDrive/vs%20code/kinetix-scholar/src/components/DeadlineDateBlock.jsx#L21), [Tools.jsx](file:///c:/Users/HP/OneDrive/vs%20code/kinetix-scholar/src/pages/Tools.jsx#L164)): Reduces readability on mobile screens.
10. **Rendered 360px/1280px layout & console checks could not be completed** (browser subagent canceled): Live visual layout, scroll overflow, and runtime console behavior remain unverified until tested in a real browser.

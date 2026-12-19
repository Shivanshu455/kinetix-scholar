# Kinetix Scholar Follow-Up Audit Report (`AUDIT-2.md`)

Evidence standard: Every finding below states whether it was **SAW in code** (`file:line` or exact command output) or **not checked** (with the reason). No guesses are presented as observed facts. No files in the repository other than this report were modified, and no live external HTTP requests or browser rendering checks were run.

---

## Still broken

1. **Conference `coep-con-2027` URL changed, but entry is hidden (`checkedOn: null`)** (`[AUDIT.md -> Broken #3]`, `[AUDIT.md -> Misleading or inconsistent #7]`) - **Status: partly fixed** - **SAW in code** ([ieeeIndia.js](file:///c:/Users/HP/OneDrive/vs%20code/kinetix-scholar/src/data/ieeeIndia.js#L115-L127))
   - `officialUrl` was updated from the general college homepage (`https://coeptech.ac.in/`) to `https://ieeecoepcon.coeptech.ac.in/` ([ieeeIndia.js:125](file:///c:/Users/HP/OneDrive/vs%20code/kinetix-scholar/src/data/ieeeIndia.js#L125)).
   - However, `checkedOn` is `null` ([ieeeIndia.js:126](file:///c:/Users/HP/OneDrive/vs%20code/kinetix-scholar/src/data/ieeeIndia.js#L126)), so `coep-con-2027` is currently hidden from visitors on `/conferences-and-journals` (confirmed by `npm run check-conferences`: `hidden: not checked`). Live HTTP reachability of `https://ieeecoepcon.coeptech.ac.in/` is **not checked**.

2. **`public/llms.txt` removes stale/false claims, but still omits live sub-routes and a guide** (`[AUDIT.md -> Misleading or inconsistent #1]`) - **Status: partly fixed** - **SAW in code** ([llms.txt](file:///c:/Users/HP/OneDrive/vs%20code/kinetix-scholar/public/llms.txt#L1-L17))
   - **Fixed in `llms.txt`**: Removed the false `"featured tools"`, `"rotating Scientific Discovery Chronicle panel"`, wrong `"11 categories"` count, nonexistent `"usage-ranked sorting (localStorage)"`, and added `/conferences-and-journals`, `/guides`, `/guides/how-to-paraphrase-quote-and-cite`, `/about`, `/privacy`, `/terms`, and `/ai-use-policy`.
   - **Still incomplete in `llms.txt`**: Explicitly omits the individual paths `/guides/check-an-ieee-conference`, `/utilities/deadline-tracker`, `/utilities/bibtex-cleaner`, `/utilities/word-counter`, and `/utilities/csv-to-latex` (the four utility tools are only mentioned generically under `/utilities` at [llms.txt:10](file:///c:/Users/HP/OneDrive/vs%20code/kinetix-scholar/public/llms.txt#L10)), as well as `/saved-instruments` (which is `noindex`).

3. **`rounded-full` pill classes remain in two components** (`[AUDIT.md -> Cleanup #2]`) - **Status: partly fixed** - **SAW in code** ([StageListSection.jsx](file:///c:/Users/HP/OneDrive/vs%20code/kinetix-scholar/src/pages/Home/StageListSection.jsx#L89), [Publish.jsx](file:///c:/Users/HP/OneDrive/vs%20code/kinetix-scholar/src/pages/Publish/Publish.jsx#L63))
   - `categories.js` removed unused `color` and `badge` tokens ([categories.js:1-20](file:///c:/Users/HP/OneDrive/vs%20code/kinetix-scholar/src/data/categories.js#L1-L20)), `Modal.jsx` removed `shadow-lg` ([Modal.jsx:86](file:///c:/Users/HP/OneDrive/vs%20code/kinetix-scholar/src/components/Modal.jsx#L86)), `CommandPalette.jsx` (`shadow-xl`) was deleted, and 0 `shadow-*` or `bg-gradient*` classes remain in `src/`.
   - However, `rounded-full` is still used at [StageListSection.jsx:89](file:///c:/Users/HP/OneDrive/vs%20code/kinetix-scholar/src/pages/Home/StageListSection.jsx#L89) (`w-8 h-8 rounded-full`) and [Publish.jsx:63](file:///c:/Users/HP/OneDrive/vs%20code/kinetix-scholar/src/pages/Publish/Publish.jsx#L63) (`px-3 py-1 rounded-full`).

---

## Fixed

### Verification of `AUDIT.md` Items

1. **Missing social preview image (`og-image.png`)** (`[AUDIT.md -> Broken #1]`) - **Status: fixed** - **SAW in code** ([index.html:23-26](file:///c:/Users/HP/OneDrive/vs%20code/kinetix-scholar/index.html#L23-L26), [index.html:33](file:///c:/Users/HP/OneDrive/vs%20code/kinetix-scholar/index.html#L33))
   - `public/og-image.png` now exists on disk (`public/` directory listing: `['llms.txt', 'og-image.png', 'robots.txt', 'sitemap.xml']`). Note: visual appearance and exact pixel dimensions of `public/og-image.png` were **not checked**.

2. **Dead category-specific page title logic in `useDocumentMeta`** (`[AUDIT.md -> Broken #2]`) - **Status: fixed** - **SAW in code** ([useDocumentMeta.js:10-13](file:///c:/Users/HP/OneDrive/vs%20code/kinetix-scholar/src/hooks/useDocumentMeta.js#L10-L13), [useDocumentMeta.js:97-105](file:///c:/Users/HP/OneDrive/vs%20code/kinetix-scholar/src/hooks/useDocumentMeta.js#L97-L105), [App.jsx:44](file:///c:/Users/HP/OneDrive/vs%20code/kinetix-scholar/src/App.jsx#L44))
   - Removed the unused `selectedCategory` parameter from `useDocumentMeta()`. Every route now reads directly from `ROUTE_META[cleanPath] || NOT_FOUND_META`.

3. **Internal links and redirects** (`[AUDIT.md -> Broken #4]`) - **Status: fixed** - **SAW in code** ([App.jsx:51-72](file:///c:/Users/HP/OneDrive/vs%20code/kinetix-scholar/src/App.jsx#L51-L72))
   - All `<Routes>` targets and redirects (`/research-lab-pico-builder` -> `/utilities`, `/research-lifecycle-workflow` -> `/`) remain valid.

4. **External network requests & utility isolation** (`[AUDIT.md -> Broken #5]`, `[New Check 2c]`) - **Status: fixed** - **SAW in code** ([index.html:1-71](file:///c:/Users/HP/OneDrive/vs%20code/kinetix-scholar/index.html#L1-L71))
   - **Check 2c result**: Zero third-party font, stylesheet, script, `<iframe>`, `fetch`, `XMLHttpRequest`, or `axios` requests appear in `index.html`, `src/index.css`, or non-data `src/` files. Only self-hosted canonical/OG/JSON-LD metadata in `index.html:16-59` points to `https://kinetix-scholar.vercel.app/...` (plus repository `sameAs` string in JSON-LD) and local bundle `/src/main.jsx` at `index.html:69`.

5. **`sitemap.xml` omits `/saved-instruments`** (`[AUDIT.md -> Misleading or inconsistent #2]`) - **Status: fixed** - **SAW in code** ([useDocumentMeta.js:58-62](file:///c:/Users/HP/OneDrive/vs%20code/kinetix-scholar/src/hooks/useDocumentMeta.js#L58-L62), [sitemap.xml:1-123](file:///c:/Users/HP/OneDrive/vs%20code/kinetix-scholar/public/sitemap.xml#L1-L123))
   - `/saved-instruments` is explicitly `noindex: true` in `ROUTE_META` ([useDocumentMeta.js:61](file:///c:/Users/HP/OneDrive/vs%20code/kinetix-scholar/src/hooks/useDocumentMeta.js#L61)) and omitted from `public/sitemap.xml`, matching search-engine best practice and this audit's rule (`2a`).

6. **Routes missing custom titles, descriptions, and canonical updates** (`[AUDIT.md -> Misleading or inconsistent #3]`) - **Status: fixed** - **SAW in code** ([useDocumentMeta.js:5-85](file:///c:/Users/HP/OneDrive/vs%20code/kinetix-scholar/src/hooks/useDocumentMeta.js#L5-L85), [useDocumentMeta.js:101-129](file:///c:/Users/HP/OneDrive/vs%20code/kinetix-scholar/src/hooks/useDocumentMeta.js#L101-L129))
   - Every route in `App.jsx` has a distinct `title` and `description` in `ROUTE_META` (or `NOT_FOUND_META`), and `useDocumentMeta()` dynamically updates `document.title`, `meta[name="description"]`, `og:title`, `og:description`, `og:url`, `link[rel="canonical"]`, and `robots` / `googlebot` / `bingbot` on route navigation.

7. **GitHub repository URL mismatch in JSON-LD vs `site.js`** (`[AUDIT.md -> Misleading or inconsistent #4]`) - **Status: fixed** - **SAW in code** ([index.html:54](file:///c:/Users/HP/OneDrive/vs%20code/kinetix-scholar/index.html#L54), [site.js:7](file:///c:/Users/HP/OneDrive/vs%20code/kinetix-scholar/src/config/site.js#L7))
   - Both now use `https://github.com/Shivanshu455/kinetix-scholar`.

8. **Storage keys vs Privacy page comparison** (`[AUDIT.md -> Misleading or inconsistent #5]`, `[New Check 2f]`) - **Status: fixed** - **SAW in code** ([AppContext.jsx:11-12](file:///c:/Users/HP/OneDrive/vs%20code/kinetix-scholar/src/context/AppContext.jsx#L11-L12), [deadlineStorage.js:7,31-32](file:///c:/Users/HP/OneDrive/vs%20code/kinetix-scholar/src/utils/deadlineStorage.js#L7), [Privacy.jsx:14,29](file:///c:/Users/HP/OneDrive/vs%20code/kinetix-scholar/src/pages/Privacy.jsx#L14))
   - **Check 2f result**:
     - `localStorage` keys found in code: `kinetix_saved_v3` (saved tools in `AppContext.jsx:11`), `kinetix_manuscript_audit_v1` (checklist progress in `AppContext.jsx:12`), `kinetix_deadlines_v1` (deadline tracker entries in `deadlineStorage.js:7`), and transient availability probe `'__kinetix_storage_probe__'` (`setItem` + `removeItem` in `deadlineStorage.js:31-32`).
     - `sessionStorage` keys found: **0**.
     - Cookies set in code (`document.cookie`): **0**.
     - Privacy page ([Privacy.jsx:14](file:///c:/Users/HP/OneDrive/vs%20code/kinetix-scholar/src/pages/Privacy.jsx#L14), [Privacy.jsx:29](file:///c:/Users/HP/OneDrive/vs%20code/kinetix-scholar/src/pages/Privacy.jsx#L29)) accurately states that saved tools, checklist progress, and deadlines stay in `localStorage`, fonts are self-hosted, and the site sets no cookies and uses no analytics.

9. **Overstated acceptance, plagiarism, and detector claims in Prompt Vault** (`[AUDIT.md -> Misleading or inconsistent #6]`) - **Status: fixed** - **SAW in code** ([prompts.js:17-33](file:///c:/Users/HP/OneDrive/vs%20code/kinetix-scholar/src/data/prompts.js#L17-L33), [prompts.js:51-62](file:///c:/Users/HP/OneDrive/vs%20code/kinetix-scholar/src/data/prompts.js#L51-L62), [prompts.js:175-202](file:///c:/Users/HP/OneDrive/vs%20code/kinetix-scholar/src/data/prompts.js#L175-L202), [prompts.js:235-239](file:///c:/Users/HP/OneDrive/vs%20code/kinetix-scholar/src/data/prompts.js#L235-L239), [Prompts.jsx:51-60](file:///c:/Users/HP/OneDrive/vs%20code/kinetix-scholar/src/pages/Prompts.jsx#L51-L60))
   - Replaced `"high acceptance rates"`, `"Prevents accidental plagiarism"`, `"secures final acceptance"`, `"authentic, human-authored"`, `"varied-burstiness"`, `"Turnitin"`, `"elevate the paper's novelty"`, and `"100% reproducibility"` with grounded descriptions, and added a direct link to `/guides/how-to-paraphrase-quote-and-cite` under the disclaimer ([Prompts.jsx:51-60](file:///c:/Users/HP/OneDrive/vs%20code/kinetix-scholar/src/pages/Prompts.jsx#L51-L60)).

10. **Previous keyword & em-dash hits in `facts.js`, `prompts.js:212`, `llms.txt`** (`[AUDIT.md -> Misleading or inconsistent #8]`) - **Status: fixed** - **SAW in code**
    - **0 em-dash (`\u2014`) occurrences** remain across all of `src/`, `public/`, and `index.html` (`Check 2b`). `src/data/facts.js` was deleted, `prompts.js:212` and `public/llms.txt` were rewritten.

11. **Unlabeled form inputs on `/academic-prompt-vault`** (`[AUDIT.md -> Accessibility #1]`) - **Status: fixed** - **SAW in code** ([Prompts.jsx:65-102](file:///c:/Users/HP/OneDrive/vs%20code/kinetix-scholar/src/pages/Prompts.jsx#L65-L102))
    - `<label htmlFor="prompt-domain">`, `<label htmlFor="prompt-venue">`, and `<label htmlFor="prompt-level">` are explicitly bound to `id="prompt-domain"`, `id="prompt-venue"`, and `id="prompt-level"`.

12. **`CommandPalette` accessibility issues and viewport `< 768px` gate** (`[AUDIT.md -> Accessibility #2]`, `[AUDIT.md -> Mobile #3]`) - **Status: fixed** - **SAW in code** ([App.jsx:36-84](file:///c:/Users/HP/OneDrive/vs%20code/kinetix-scholar/src/App.jsx#L36-L84))
    - `src/components/CommandPalette.jsx` has been deleted, along with its `Ctrl+K` / `Cmd+K` listener, state, and UI triggers.

13. **`Modal` dialog semantics, focus management, and 44px close button** (`[AUDIT.md -> Accessibility #3]`) - **Status: fixed** - **SAW in code** ([Modal.jsx:17-68](file:///c:/Users/HP/OneDrive/vs%20code/kinetix-scholar/src/components/Modal.jsx#L17-L68), [Modal.jsx:82-84](file:///c:/Users/HP/OneDrive/vs%20code/kinetix-scholar/src/components/Modal.jsx#L82-L84), [Modal.jsx:101-109](file:///c:/Users/HP/OneDrive/vs%20code/kinetix-scholar/src/components/Modal.jsx#L101-L109))
    - Added `role="dialog"`, `aria-modal="true"`, `aria-labelledby="modal-heading"`, initial focus on `closeBtnRef`, `Tab`/`Shift+Tab` focus trapping, `Escape` closing, focus restoration on close, and `w-11 h-11 min-h-[44px] min-w-[44px]` close button with `aria-label="Close"`.

14. **Previously flagged `< 44px` interactive controls (`Footer`, `PicoBuilderSection`, `StackArchitectSection`, `SearchBar`)** (`[AUDIT.md -> Accessibility #4]`, `[AUDIT.md -> Mobile #2]`) - **Status: fixed** - **SAW in code** ([Footer.jsx:25,34](file:///c:/Users/HP/OneDrive/vs%20code/kinetix-scholar/src/components/Footer.jsx#L25), [PicoBuilderSection.jsx:122,133,260](file:///c:/Users/HP/OneDrive/vs%20code/kinetix-scholar/src/pages/ResearchLab/PicoBuilderSection.jsx#L122), [StackArchitectSection.jsx:102,111](file:///c:/Users/HP/OneDrive/vs%20code/kinetix-scholar/src/pages/ResearchLab/StackArchitectSection.jsx#L102))
    - All controls listed in `AUDIT.md` now carry `min-h-[44px]` (`SearchBar.jsx` was deleted). (See `New problems` / Check `2d` for remaining unpadded `<Link>` / `<a>` elements.)

15. **Small text `< 14px` (`text-xs` and `text-[11px]`)** (`[AUDIT.md -> Accessibility #5]`, `[New Check 2d]`) - **Status: fixed** - **SAW in code** ([DeadlineDateBlock.jsx:21-35](file:///c:/Users/HP/OneDrive/vs%20code/kinetix-scholar/src/components/DeadlineDateBlock.jsx#L21-L35))
    - **Check 2d small-text result**: **0 occurrences** of `text-xs`, `text-2xs`, or `text-[0..13px]` across all `.js`/`.jsx`/`.css` files in `src/`.

16. **DOM safety (`<img>` / `dangerouslySetInnerHTML` / `<h1>` check)** (`[AUDIT.md -> Accessibility #6]`) - **Status: fixed** - **SAW in code**
    - **0 `<img>` tags** and **0 `dangerouslySetInnerHTML` / `.innerHTML` occurrences** across `src/` and `index.html`.

17. **Mobile gradient fade (`bg-gradient-l`) on `Tools` category strip** (`[AUDIT.md -> Mobile #1]`) - **Status: fixed** - **SAW in code** ([Tools.jsx:218](file:///c:/Users/HP/OneDrive/vs%20code/kinetix-scholar/src/pages/Tools.jsx#L218))
    - Gradient overlay removed; container keeps horizontal scrolling with `pr-8 md:pr-0`.

18. **Dead files (`facts.js`, `goals.js`, `SearchBar.jsx`)** (`[AUDIT.md -> Cleanup #1]`) - **Status: fixed** - **SAW in code**
    - Confirmed deleted (`fs.existsSync` returned `false` for all three). (Note: a different unimported file `src/components/SafeIcon.jsx` remains; see `New problems`.)

19. **Cleanup tokens scan** (`[AUDIT.md -> Cleanup #3]`) - **Status: fixed** - **SAW in code**
    - **0 hits** for `TODO`, `FIXME`, `lorem`, `coming soon`, `example.com`, `YOUR_`, and `console.log` across `src/` and `index.html`.

20. **Production build > 500 kB chunk warning & bundle size** (`[AUDIT.md -> Cleanup #4]`, `[New Check 2h]`) - **Status: fixed** - **SAW in command output (`npm run build`)** ([App.jsx:11-28](file:///c:/Users/HP/OneDrive/vs%20code/kinetix-scholar/src/App.jsx#L11-L28))
    - **Check 2h result**: `npm run build` (`vite build`, Vite v6.4.6) exited with code `0`, transforming `2231` modules in `6.37s` with **0 warnings** (`> 500 kB` chunk warning is resolved via `React.lazy` route splitting).
    - Largest file in `dist/assets/`: **`dist/assets/index-DSYAhqbF.js` at `292.19 kB` (`gzip: 92.23 kB`)** (down from `551.31 kB`). Largest non-JS asset is `dist/assets/source-serif-4-latin-opsz-normal-BpEBLj1O.woff2` at `122.36 kB`, and CSS is `dist/assets/index-BZ3xmusP.css` at `46.89 kB` (`gzip: 8.47 kB`).

### Check `2g`: Automated Verification Script Results (**SAW in command output**)

All six scripts exited with code `0`:
- `npm run test:bibtex` (`node scripts/test-bibtex.mjs`): `Summary: 18 passed, 0 failed (total 18)`
- `npm run test:csvlatex` (`node scripts/test-csvlatex.mjs`): `Summary: 22 passed, 0 failed (total 22)`
- `npm run test:textstats` (`node scripts/test-textstats.mjs`): `Summary: 11 passed, 0 failed (total 11)`
- `node scripts/check-bibtex-extra.mjs`: `Summary: 20 passed, 0 failed (total 20)`
- `node scripts/check-csvlatex-extra.mjs`: `Summary: 22 passed, 0 failed (total 22)`
- `npm run check-conferences` (`node scripts/check-conferences.mjs`): `10 entries total, 2 shown, 8 hidden, 0 warnings.` (`3` hidden because deadline passed: `icrcicn-2027`, `radarconf-2027`, `indiacom-2027`; `5` hidden because `checkedOn: null`: `spert-2027`, `icerect-2027`, `iccaai-2027`, `coep-con-2027`, `icatiece-2027`; `2` shown: `ieee-conecct-2027`, `icetics-2027`).

---

## New problems

1. **Unimported component `src/components/SafeIcon.jsx` left in `src/` (`Check 2e`)** - **SAW in code** ([SafeIcon.jsx:1-7](file:///c:/Users/HP/OneDrive/vs%20code/kinetix-scholar/src/components/SafeIcon.jsx#L1-L7))
   - Nothing in `src/` imports `SafeIcon.jsx`. Furthermore, line 2 uses `import * as Icons from 'lucide-react'`, which risks pulling the full icon library if ever imported.

2. **`src/pages/Tools.jsx` exceeds 300 lines (`Check 2e`)** - **SAW in code** ([Tools.jsx:1-341](file:///c:/Users/HP/OneDrive/vs%20code/kinetix-scholar/src/pages/Tools.jsx#L1-L341))
   - `src/pages/Tools.jsx` is **341 lines** long (the only file over 300 lines in `src/`).

3. **5 IEEE India conference entries are unverified (`checkedOn: null`) and hidden, while 3 listed entries have expired deadlines (`Check 2g`)** - **SAW in code** ([ieeeIndia.js:1-142](file:///c:/Users/HP/OneDrive/vs%20code/kinetix-scholar/src/data/ieeeIndia.js#L1-L142))
   - Only **2 of 10** conferences in `src/data/ieeeIndia.js` currently appear to visitors (`ieee-conecct-2027` on `2026-12-15` and `icetics-2027` on `2027-01-10`). Five added/pending conferences (`spert-2027`, `icerect-2027`, `iccaai-2027`, `coep-con-2027`, `icatiece-2027`) are hidden with `checkedOn: null`.

4. **26 tools still have `"unknown"` pricing (`"Not checked"`) (`Check 2i`)** - **SAW in code** ([anchorToolsPart1.js](file:///c:/Users/HP/OneDrive/vs%20code/kinetix-scholar/src/data/anchorToolsPart1.js), [anchorToolsPart2.js](file:///c:/Users/HP/OneDrive/vs%20code/kinetix-scholar/src/data/anchorToolsPart2.js))
   - Complete list (`Category | Name`):
     - `Literature Discovery | Undermind`
     - `Literature Discovery | Dimensions`
     - `Literature Discovery | JSTOR`
     - `Literature Discovery | IEEE Xplore`
     - `Literature Discovery | ACM Digital Library`
     - `Literature Discovery | ScienceDirect`
     - `Literature Discovery | SpringerLink`
     - `Systematic Review | Covidence`
     - `Systematic Review | EPPI-Reviewer`
     - `Systematic Review | SysRev`
     - `Systematic Review | JBI SUMARI`
     - `Systematic Review | RevMan`
     - `Systematic Review | Parsifal`
     - `PDF & Paper Analysis | ChatPDF`
     - `PDF & Paper Analysis | Readwise Reader`
     - `PDF & Paper Analysis | Mathpix Snip`
     - `Visualization & Diagrams | BioRender`
     - `Datasets & Repositories | Figshare`
     - `Datasets & Repositories | Dryad`
     - `Qualitative & Survey Research | Dedoose`
     - `Qualitative & Survey Research | LimeSurvey`
     - `Qualitative & Survey Research | KoboToolbox`
     - `Qualitative & Survey Research | REDCap`
     - `Qualitative & Survey Research | Qualtrics`
     - `Qualitative & Survey Research | Pavlovia`
     - `Open Science & Collaboration | protocols.io`

5. **Interactive elements without explicit `44px` min-height (`Check 2d`)** - **SAW in code**
   - Standalone brand/card heading links without `min-h-[44px]`:
     - [Header.jsx:21](file:///c:/Users/HP/OneDrive/vs%20code/kinetix-scholar/src/components/Header.jsx#L21) (`<Link>` site brand, `text-lg sm:text-xl`, no vertical padding or `min-h-[44px]`)
     - [DeadlineRow.jsx:41](file:///c:/Users/HP/OneDrive/vs%20code/kinetix-scholar/src/pages/DeadlineTracker/DeadlineRow.jsx#L41) (`<a>` conference/entry title link, `font-serif text-base`)
     - [IeeeDeadlinesSection.jsx:44](file:///c:/Users/HP/OneDrive/vs%20code/kinetix-scholar/src/pages/Home/IeeeDeadlinesSection.jsx#L44) (`<a>` card heading link, `line-clamp-2`)
     - [IeeeConferenceCard.jsx:37](file:///c:/Users/HP/OneDrive/vs%20code/kinetix-scholar/src/pages/Publish/IeeeConferenceCard.jsx#L37) (`<a>` conference heading link, `block`)
     - [VenueCard.jsx:16](file:///c:/Users/HP/OneDrive/vs%20code/kinetix-scholar/src/pages/Publish/VenueCard.jsx#L16) (`<a>` venue title) and [VenueCard.jsx:25](file:///c:/Users/HP/OneDrive/vs%20code/kinetix-scholar/src/pages/Publish/VenueCard.jsx#L25) (`<Link>` venue title)
     - [ManuscriptAuditorSection.jsx:74](file:///c:/Users/HP/OneDrive/vs%20code/kinetix-scholar/src/pages/ResearchLab/ManuscriptAuditorSection.jsx#L74) (`<button>` checklist row uses `p-4` without explicit `min-h-[44px]`; likely > 44px rendered when multi-line, not verified in browser)
   - Inline prose text links without explicit `44px` height (standard inline prose links; `GuideDetail.jsx:15,27`, `Prompts.jsx:53`, and `IeeeIndiaSection.jsx:26` have `py-2.5` but remain inline):
     - [EmailLink.jsx:24](file:///c:/Users/HP/OneDrive/vs%20code/kinetix-scholar/src/components/ui/EmailLink.jsx#L24), [About.jsx:31](file:///c:/Users/HP/OneDrive/vs%20code/kinetix-scholar/src/pages/About.jsx#L31), [GuideDetail.jsx:15,27](file:///c:/Users/HP/OneDrive/vs%20code/kinetix-scholar/src/pages/Guides/GuideDetail.jsx#L15), [AboutStripSection.jsx:12](file:///c:/Users/HP/OneDrive/vs%20code/kinetix-scholar/src/pages/Home/AboutStripSection.jsx#L12), [HeroSection.jsx:59,66,73](file:///c:/Users/HP/OneDrive/vs%20code/kinetix-scholar/src/pages/Home/HeroSection.jsx#L59), [Prompts.jsx:53](file:///c:/Users/HP/OneDrive/vs%20code/kinetix-scholar/src/pages/Prompts.jsx#L53), [ConferencesSection.jsx:16](file:///c:/Users/HP/OneDrive/vs%20code/kinetix-scholar/src/pages/Publish/ConferencesSection.jsx#L16), [IeeeConferenceCard.jsx:105,113](file:///c:/Users/HP/OneDrive/vs%20code/kinetix-scholar/src/pages/Publish/IeeeConferenceCard.jsx#L105), [IeeeIndiaSection.jsx:26,48,72](file:///c:/Users/HP/OneDrive/vs%20code/kinetix-scholar/src/pages/Publish/IeeeIndiaSection.jsx#L26), [IndiaSection.jsx:10](file:///c:/Users/HP/OneDrive/vs%20code/kinetix-scholar/src/pages/Publish/IndiaSection.jsx#L10), [ManuscriptAuditorSection.jsx:103](file:///c:/Users/HP/OneDrive/vs%20code/kinetix-scholar/src/pages/ResearchLab/ManuscriptAuditorSection.jsx#L103).

### Check `2a`: Complete Route Metadata, Canonical, Sitemap, and `llms.txt` Table (**SAW in code**)

- Duplicate titles in `ROUTE_META` + `NOT_FOUND_META`: **none (0)**
- Duplicate descriptions in `ROUTE_META` + `NOT_FOUND_META`: **none (0)**
- Canonical pattern set by `useDocumentMeta` ([useDocumentMeta.js:103,128](file:///c:/Users/HP/OneDrive/vs%20code/kinetix-scholar/src/hooks/useDocumentMeta.js#L103)): `https://kinetix-scholar.vercel.app<cleanPath>` (where `cleanPath` trims trailing slashes on non-root paths).
- `/saved-instruments` status: `noindex: true` ([useDocumentMeta.js:61](file:///c:/Users/HP/OneDrive/vs%20code/kinetix-scholar/src/hooks/useDocumentMeta.js#L61)) and **absent from `sitemap.xml`** (PASS).

| Router Path ([App.jsx:52-71](file:///c:/Users/HP/OneDrive/vs%20code/kinetix-scholar/src/App.jsx#L52-L71)) | `useDocumentMeta` Title | `useDocumentMeta` Description | Canonical | In `sitemap.xml` | Mentioned in `llms.txt` | Notes / Flags |
|---|---|---|---|---|---|---|
| `/` | `Kinetix Scholar \| Templates, tools and deadlines for your paper` | `Free tools, official publisher templates, a checked list of IEEE conferences in India and small utilities for getting a paper ready to submit.` | `https://kinetix-scholar.vercel.app/` | Yes | Yes | Indexable |
| `/ai-research-tools` | `Research software tools \| Kinetix Scholar` | `A directory of research software with links to the official sites. Filter by category and price.` | `https://kinetix-scholar.vercel.app/ai-research-tools` | Yes | Yes | Query filters share same title/canonical |
| `/academic-templates` | `Publisher templates \| Kinetix Scholar` | `Links to official IEEE, ACM, Springer and Elsevier templates, with Overleaf and download links.` | `https://kinetix-scholar.vercel.app/academic-templates` | Yes | Yes | Indexable |
| `/academic-prompt-vault` | `Prompt vault \| Kinetix Scholar` | `Starting prompts for research and writing tasks. Check every output and follow your venue's AI-use rules.` | `https://kinetix-scholar.vercel.app/academic-prompt-vault` | Yes | Yes | Indexable |
| `/conferences-and-journals` | `Where to publish: conferences and journals \| Kinetix Scholar` | `Directories for finding conferences and journals, and ways to check a venue is legitimate before you submit.` | `https://kinetix-scholar.vercel.app/conferences-and-journals` | Yes | Yes | Indexable |
| `/utilities` | `Free research utilities \| Kinetix Scholar` | `Small tools that run in your browser: search strings, a checklist, a deadline tracker, a BibTeX cleaner, a CSV to LaTeX converter and a word counter.` | `https://kinetix-scholar.vercel.app/utilities` | Yes | Yes | Indexable |
| `/utilities/deadline-tracker` | `Deadline tracker \| Kinetix Scholar` | `Track paper and conference deadlines in your browser and add them to your calendar. Nothing is uploaded.` | `https://kinetix-scholar.vercel.app/utilities/deadline-tracker` | Yes | **No (path missing)** | Summarized only under `/utilities` in `llms.txt` |
| `/utilities/bibtex-cleaner` | `BibTeX cleaner \| Kinetix Scholar` | `Clean a BibTeX file in your browser: remove duplicates and empty fields and protect capitals in titles. Nothing is uploaded.` | `https://kinetix-scholar.vercel.app/utilities/bibtex-cleaner` | Yes | **No (path missing)** | Summarized only under `/utilities` in `llms.txt` |
| `/utilities/word-counter` | `Word and character counter \| Kinetix Scholar` | `Count words, characters, sentences and paragraphs in your browser and check an abstract against a word limit. Nothing is uploaded.` | `https://kinetix-scholar.vercel.app/utilities/word-counter` | Yes | **No (path missing)** | Summarized only under `/utilities` in `llms.txt` |
| `/utilities/csv-to-latex` | `CSV to LaTeX table \| Kinetix Scholar` | `Turn a table from Excel or a CSV file into LaTeX code in your browser, with booktabs, bold best values and escaping. Nothing is uploaded.` | `https://kinetix-scholar.vercel.app/utilities/csv-to-latex` | Yes | **No (path missing)** | Summarized only under `/utilities` in `llms.txt` |
| `/guides` | `Guides \| Kinetix Scholar` | `Short guides for getting a paper ready to submit.` | `https://kinetix-scholar.vercel.app/guides` | Yes | Yes | Indexable |
| `/guides/:slug` (`/guides/check-an-ieee-conference`) | `How to check an IEEE conference before you submit \| Kinetix Scholar` | `Eight checks to run before you send a paper or pay a fee to a conference that uses the IEEE name.` | `https://kinetix-scholar.vercel.app/guides/check-an-ieee-conference` | Yes | **No (missing)** | Omitted from `llms.txt` |
| `/guides/:slug` (`/guides/how-to-paraphrase-quote-and-cite`) | `How to paraphrase, quote and cite \| Kinetix Scholar` | `Six steps for using sources honestly, so your ideas and other people's words stay clearly separate.` | `https://kinetix-scholar.vercel.app/guides/how-to-paraphrase-quote-and-cite` | Yes | Yes | Indexable |
| `/guides/:slug` (unknown slug) | `Page not found \| Kinetix Scholar` | `The page you asked for does not exist.` | `https://kinetix-scholar.vercel.app/guides/<slug>` | No | No | `NOT_FOUND_META` sets `noindex: true` |
| `/research-lab-pico-builder` | Redirects via `<Navigate to="/utilities" replace />` | N/A (redirects to `/utilities`) | N/A | No | No | Client redirect |
| `/research-lifecycle-workflow` | Redirects via `<Navigate to="/" replace />` | N/A (redirects to `/`) | N/A | No | No | Client redirect |
| `/saved-instruments` | `Saved tools \| Kinetix Scholar` | `Tools you saved in this browser.` | `https://kinetix-scholar.vercel.app/saved-instruments` | **No** (expected) | **No** | Correctly `noindex: true` and absent from `sitemap.xml` |
| `/about` | `About Kinetix Scholar \| Kinetix Scholar` | `Who runs Kinetix Scholar, how listings are chosen and how to report a correction.` | `https://kinetix-scholar.vercel.app/about` | Yes | Yes | Indexable |
| `/privacy` | `Privacy \| Kinetix Scholar` | `What Kinetix Scholar stores, what stays in your browser and what it does not collect.` | `https://kinetix-scholar.vercel.app/privacy` | Yes | Yes | Indexable |
| `/terms` | `Terms \| Kinetix Scholar` | `Terms for using Kinetix Scholar: what the site offers, its limits and who owns the content it links to.` | `https://kinetix-scholar.vercel.app/terms` | Yes | Yes | Indexable |
| `/ai-use-policy` | `AI-use policy \| Kinetix Scholar` | `How to use AI tools responsibly in research writing, and how this site uses them.` | `https://kinetix-scholar.vercel.app/ai-use-policy` | Yes | Yes | Indexable |
| `*` (404 fallback) | `Page not found \| Kinetix Scholar` | `The page you asked for does not exist.` | `https://kinetix-scholar.vercel.app<cleanPath>` | No | No | `NOT_FOUND_META` sets `noindex: true` |

### Check `2b`: Keyword & Em-Dash Search Hits Across `src/`, `public/`, and `index.html` (**SAW in code**)

Zero hits found for: `high-impact`, `guarantee`, `secures`, `prevents`, `perfect`, `authentic`, `human-authored`, `burstiness`, `Turnitin`, `bypass`, `humaniz`, `undetectable`, `most popular`, `trusted`, `seamless`, `unlock`, `elevate`, `powerful`, and em dash (`\u2014`).

Exact hits found (`file:line [matched terms]`):
- `public/llms.txt:17` `[detector]` `- This site is not a plagiarism checker or an AI detector, and it does not offer tools to hide copied or AI-generated text.`
- `src/data/anchorToolsPart1.js:71` `[comprehensive]` `desc: 'Comprehensive global index of scholarly articles, theses, books, abstracts, and legal opinions.',`
- `src/data/anchorToolsPart1.js:81` `[100%]` `desc: '100% open-source catalog of global scholarly works, authors, institutions, and concepts with free API.',`
- `src/data/audit.js:13` `[verified]` `{ id: 'aud-11', category: 'Formatting & References', label: "References match the target journal's citation style, with links or DOIs checked and cited works verified not to be retracted." },`
- `src/data/audit.js:14` `[verified]` `{ id: 'aud-12', category: 'Formatting & References', label: "Target journal's scope, peer-review process, indexing, and fees are verified directly on the publisher's site before submission." }`
- `src/data/guides.js:44` `[acceptance]` `'An email invitation you did not ask for. A promise of acceptance within days. Many unrelated fields in one conference. A fee requested before review. No named programme committee. Only a free email address for contact. A name very close to a well-known conference. Our ',`
- `src/data/ieeeIndia.js:84` `[verified]` `checkedOn: null, // set to today's date only after you have verified it`
- `src/data/presets.js:11` `[zero]` `{ stage: '02. Citation Graph', toolName: 'Connected Papers', reason: 'Confirm zero missed foundational or derivative studies.' },`
- `src/data/prompts.js:55` `[comprehensive]` `I am a {{LEVEL}} researcher and I want to write a Systematic Literature Review (SLR) or Comprehensive Survey paper for {{VENUE}} that requires a small budget and little coding.`
- `src/data/prompts.js:57` `[comprehensive]` `Identify 4 emerging micro-niches in {{DOMAIN}} (from 2024-2026) where dozens of primary papers have been published recently, but NO comprehensive PRISMA systematic review exists yet.`
- `src/data/prompts.js:126` `[best]` `goal: 'Converts messy Python/Excel numbers into an IEEE/Springer booktabs LaTeX table with bolded best results and an analytical Results narrative.',`
- `src/data/prompts.js:131` `[best]` `1. Convert these results into a clean, publication-ready LaTeX table using the \\toprule, \\midrule, and \\bottomrule (booktabs) package, automatically bolding the best metric in each column and underlining the second-best.`
- `src/data/templates.js:6` `[comprehensive]` `'Review Papers (Systematic / Comprehensive / General)',`
- `src/data/templates.js:82` `[comprehensive]` `category: 'Review Papers (Systematic / Comprehensive / General)',`
- `src/data/templates.js:91` `[comprehensive]` `name: 'Comprehensive State-of-the-Art Survey & Taxonomy Paper',`
- `src/data/templates.js:93` `[comprehensive]` `category: 'Review Papers (Systematic / Comprehensive / General)',`
- `src/data/templates.js:97` `[comprehensive]` `desc: 'Designed for 25–40 page comprehensive survey papers featuring hierarchical taxonomy trees, comparison matrices, and open challenges.',`
- `src/data/templates.js:104` `[comprehensive]` `category: 'Review Papers (Systematic / Comprehensive / General)',`
- `src/hooks/useDocumentMeta.js:44` `[best]` `description: 'Turn a table from Excel or a CSV file into LaTeX code in your browser, with booktabs, bold best values and escaping. Nothing is uploaded.',`
- `src/pages/AiUsePolicy.jsx:31` `[detector]` `<h2>AI detectors</h2>`
- `src/pages/AiUsePolicy.jsx:33` `[detector]` `AI detection and similarity tools are not perfectly reliable and can flag honest work. Keep your drafts, notes and version history so you can show how you wrote your paper. This site does not offer tools to hide copied or AI-generated text, and no tool here predicts the result of any detector.`
- `src/pages/CsvToLatex/ColumnSettingsPanel.jsx:5` `[best]` `export default function ColumnSettingsPanel({ rows, hasHeader, align, best, onAlignChange, onBestChange }) {`
- `src/pages/CsvToLatex/ColumnSettingsPanel.jsx:21` `[best]` `bestVal: isNum ? (best[c] || 'none') : 'none',`
- `src/pages/CsvToLatex/ColumnSettingsPanel.jsx:43` `[best]` `<label htmlFor={\`m-best-${col.index}\`} className="block text-sm text-[var(--color-ink-soft)] mb-1">Bold the best value</label>`
- `src/pages/CsvToLatex/ColumnSettingsPanel.jsx:45` `[best]` `id={\`m-best-${col.index}\`}`
- `src/pages/CsvToLatex/ColumnSettingsPanel.jsx:68` `[best]` `<th className="py-2 pl-3 font-medium">Bold the best value</th>`
- `src/pages/CsvToLatex/ColumnSettingsPanel.jsx:85` `[best]` `aria-label={\`Bold the best value for ${col.name}\`}`
- `src/pages/CsvToLatex/CsvToLatex.jsx:36` `[best]` `const g = generateLatex(p.rows, { ...options, align: colAlign, best: colBest, parseWarnings: p.warnings });`
- `src/pages/CsvToLatex/CsvToLatex.jsx:110` `[best]` `best={colBest}`
- `src/pages/CsvToLatex/CsvToLatex.jsx:135` `[best]` `It turns the cells you paste into a LaTeX table, escapes special characters and can bold the best value in each numeric column. It does not check your numbers, and it does not fix mistakes in your data. Compile the result and read the table before you submit. Programs count and round numbers in slightly different ways, so check the values that matter.`
- `src/pages/ResearchLab/PicoBuilderSection.jsx:7` `[zero]` `const [concept2, setConcept2] = useState('intrusion detection OR zero-day attack');`
- `src/pages/ResearchLab/ResearchLab.jsx:41` `[best]` `desc: 'Turn Excel or CSV tables into booktabs LaTeX code with escaping and bold best values.'`
- `src/utils/csvLatex/formatCells.js:19` `[best]` `const bestMode = opts.best[c];`
- `src/utils/csvLatex/formatCells.js:23` `[best]` `warnings.push({ message: \`Best highlighting ignored for ${colName} because it is not numeric.\` });`
- `src/utils/csvLatex/generate.js:10` `[best]` `best: Array.isArray(o.best) ? o.best : [],`
- `src/utils/csvLatex/generate.js:79` `[best]` `warnings.push({ message: 'Rounded values are only for display. Best values are chosen from the original numbers.' });`

---

## Not checked

1. **Live rendered browser checks at 360px and 1280px across all routes** (`[AUDIT.md -> Not checked #1]`) - **Status: not fixed / still not checked**
   - Rendered bounding boxes, text wrapping after the `14px` font-size increase, horizontal overflow (`scrollWidth > clientWidth`), keyboard focus order inside the live `Modal`, and runtime browser console output were **not checked** in this code-only audit.

2. **Live third-party link reachability, pricing verification, and `og-image.png` image contents** (`[AUDIT.md -> Not checked #2]`) - **Status: not fixed / still not checked**
   - Outbound HTTP status codes for tool URLs, template URLs, and IEEE conference URLs (including `https://ieeecoepcon.coeptech.ac.in/`, `https://icerect.in/`, `https://icetes.com/`, `https://icatiece.in/`, `https://www.spert.in/`), conference date accuracy, and visual inspection of `public/og-image.png` were **not checked**.

---

## Top 10 findings that matter most to a visitor

1. **Only 2 of 10 IEEE India conferences currently display to visitors** ([ieeeIndia.js:1-142](file:///c:/Users/HP/OneDrive/vs%20code/kinetix-scholar/src/data/ieeeIndia.js#L1-L142), verified by `npm run check-conferences`): Five conferences (`spert-2027`, `icerect-2027`, `iccaai-2027`, `coep-con-2027`, `icatiece-2027`) are hidden because `checkedOn` is `null`, and 3 earlier entries are hidden because their deadlines have passed.
2. **26 directory tools show `"Not checked"` (`pricing: "unknown"`)** (`Check 2i`): Visitors filtering by `Free` or `Freemium` miss tools whose pricing has not yet been verified, or see `"Not checked"` labels across major scholarly databases and review suites.
3. **Live 360px mobile wrapping and 1280px desktop layout after the 14px text upgrade are not checked**: Increasing body/label/card metadata from `text-[11px]`/`text-xs` to `text-sm` (`14px`) can affect tight grids and cards (`DeadlineDateBlock`, filter bars, utility option panels) until checked in a real browser.
4. **External official links and conference details are not live-verified**: Dead URLs or moved conference pages on third-party sites (especially for the 5 unverified IEEE India URLs) have not been tested via live HTTP requests.
5. **Header brand link and card heading links lack explicit `min-h-[44px]`** ([Header.jsx:21](file:///c:/Users/HP/OneDrive/vs%20code/kinetix-scholar/src/components/Header.jsx#L21), [IeeeConferenceCard.jsx:37](file:///c:/Users/HP/OneDrive/vs%20code/kinetix-scholar/src/pages/Publish/IeeeConferenceCard.jsx#L37), [DeadlineRow.jsx:41](file:///c:/Users/HP/OneDrive/vs%20code/kinetix-scholar/src/pages/DeadlineTracker/DeadlineRow.jsx#L41)): Standalone non-prose links may fall below 44px in rendered touch height.
6. **`public/llms.txt` omits the four standalone utility routes and the IEEE conference checking guide** ([llms.txt:1-17](file:///c:/Users/HP/OneDrive/vs%20code/kinetix-scholar/public/llms.txt#L1-L17)): AI crawlers reading `llms.txt` do not see direct URLs for `/guides/check-an-ieee-conference`, `/utilities/deadline-tracker`, `/utilities/bibtex-cleaner`, `/utilities/word-counter`, or `/utilities/csv-to-latex`.
7. **`coep-con-2027` now has a conference-specific URL, but remains hidden until verified** ([ieeeIndia.js:115-127](file:///c:/Users/HP/OneDrive/vs%20code/kinetix-scholar/src/data/ieeeIndia.js#L115-L127)): Updating `officialUrl` to `https://ieeecoepcon.coeptech.ac.in/` is incomplete for visitors until `checkedOn` is verified and set.
8. **Remaining `rounded-full` classes in Home stages and Publish badges** ([StageListSection.jsx:89](file:///c:/Users/HP/OneDrive/vs%20code/kinetix-scholar/src/pages/Home/StageListSection.jsx#L89), [Publish.jsx:63](file:///c:/Users/HP/OneDrive/vs%20code/kinetix-scholar/src/pages/Publish/Publish.jsx#L63)): Minor visual inconsistency with the square/6px design rule across the rest of the app.
9. **Unused `SafeIcon.jsx` component remains in `src/components/`** ([SafeIcon.jsx:1-7](file:///c:/Users/HP/OneDrive/vs%20code/kinetix-scholar/src/components/SafeIcon.jsx#L1-L7)): Dead code (`import * as Icons from 'lucide-react'`) that serves no page and could bloat bundles if accidentally imported.
10. **`Tools.jsx` is 341 lines (`> 300` lines)** ([Tools.jsx:1-341](file:///c:/Users/HP/OneDrive/vs%20code/kinetix-scholar/src/pages/Tools.jsx#L1-L341)): No direct impact on visitors while working cleanly, though splitting filter/strip logic would keep code easier to maintain alongside future directory additions.

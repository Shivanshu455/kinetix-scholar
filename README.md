# Kinetix Scholar

A free website for students and early-career researchers who are getting a paper ready to submit. It has no accounts and no ads. Every link goes to the official site.

It is built and maintained by Undefeated Coder, an independent developer, as a college project.

## What it includes

- **Tools:** a directory of research software grouped by category, with links to the official sites and a price label (free, freemium, paid or not checked).
- **Templates:** links to official publisher templates, with Overleaf versions where available.
- **Prompt vault:** starting prompts for research and writing tasks, with a note about checking AI output and following each venue's AI-use rules.
- **Publish:** a hand-checked list of IEEE conferences in India with location and deadline, well-known conferences and journals, and ways to check a venue before you submit.
- **Utilities that run in the browser:** a search string builder, a pre-submission checklist, a deadline tracker with calendar export, a BibTeX cleaner, a CSV to LaTeX converter and a word counter. Text typed into them is not uploaded.
- **Guides:** short guides for getting a paper ready to submit.
- About, privacy, terms and AI-use policy pages.

## Built with

React, Vite, Tailwind CSS (v4), React Router and lucide-react icons. Fonts are served from this site through Fontsource. There is no backend and no database. Saved tools, checklist progress and deadlines stay in the visitor's browser (localStorage).

## Run it locally

You need Node.js and npm.

```bash
npm install
npm run dev
```

Then open the address that Vite prints. To make a production build, run `npm run build`.

- `npm run preview`: preview the production build locally.
- `npm run test:bibtex`: run automated tests for the BibTeX cleaner.
- `npm run test:csvlatex`: run automated tests for the CSV to LaTeX converter.
- `npm run test:textstats`: run automated tests for the word and character counter.
- `npm run check-conferences`: check IEEE India conference deadlines and verification status.
- `node scripts/check-bibtex-extra.mjs`: run additional checks for the BibTeX cleaner.
- `node scripts/check-csvlatex-extra.mjs`: run additional checks for the CSV to LaTeX converter.
- `node scripts/check-links.mjs`: check external URLs in the tools directory.

## Project structure

- `src/data/` holds the tools, templates, prompts, conferences and other content as plain data.
- `src/pages/` and `src/components/` hold the pages and shared components.
- `src/utils/` holds the logic for the BibTeX cleaner, the CSV to LaTeX converter and the word counter, written in plain JavaScript with automated tests.
- `scripts/` holds the test and checking scripts.
- `public/` holds the sitemap, robots.txt and llms.txt.

## How the data is kept accurate

Tools are included if they are used for research or academic writing and the link goes to the official site. Links are checked with a script and spot-checked by hand. Conferences are added to `src/data/ieeeIndia.js` only after they are found in IEEE's conference search and their details are matched to the organizer's website. Each entry has a checked date, and entries hide themselves when the deadline passes or when they have not been checked. Prices, deadlines and rules change, so always confirm them on the official site.

## How this project was built

The code and text were developed with the help of AI tools (Gemini and Claude). The maintainer reviews what is published and the logic is covered by automated tests, but mistakes are possible. If you find one, please tell us.

## Not affiliated

This project is not affiliated with IEEE, ACM, Springer, Elsevier or any other publisher, conference or tool listed on the site.

## Corrections and suggestions

Contact details are on the About page of the site. Corrections for broken links, wrong dates and missing tools are welcome.

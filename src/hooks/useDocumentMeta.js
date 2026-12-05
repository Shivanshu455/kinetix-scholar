import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

export function useDocumentMeta(selectedCategory) {
  const { pathname } = useLocation();

  useEffect(() => {
    document.title =
      pathname === '/about'
        ? 'About Kinetix Scholar | Kinetix Scholar'
        : pathname === '/privacy'
        ? 'Privacy | Kinetix Scholar'
        : pathname === '/terms'
        ? 'Terms | Kinetix Scholar'
        : pathname === '/ai-use-policy'
        ? 'AI-use policy | Kinetix Scholar'
        : pathname === '/conferences-and-journals'
        ? 'Where to publish: conferences and journals | Kinetix Scholar'
        : pathname === '/academic-templates'
        ? 'Official IEEE, Springer, PRISMA & LaTeX Templates | Kinetix Scholar'
        : pathname === '/academic-prompt-vault'
        ? 'Research Prompts for Academics | Kinetix Scholar'
        : pathname === '/utilities'
        ? 'Free research utilities | Kinetix Scholar'
        : pathname === '/utilities/deadline-tracker'
        ? 'Deadline tracker | Kinetix Scholar'
        : pathname === '/utilities/bibtex-cleaner'
        ? 'BibTeX cleaner | Kinetix Scholar'
        : pathname === '/utilities/word-counter'
        ? 'Word and character counter | Kinetix Scholar'
        : pathname === '/utilities/csv-to-latex'
        ? 'CSV to LaTeX table | Kinetix Scholar'
        : pathname === '/guides'
        ? 'Guides | Kinetix Scholar'
        : pathname === '/guides/check-an-ieee-conference'
        ? 'How to check an IEEE conference before you submit | Kinetix Scholar'
        : pathname === '/ai-research-tools' && selectedCategory && selectedCategory !== 'All Categories'
        ? `${selectedCategory}: Academic Research Tools | Kinetix Scholar`
        : 'Kinetix Scholar: Free Research Tools, Prompts & Templates';

    const existingRobots = document.querySelectorAll('meta[name="robots"], meta[name="googlebot"], meta[name="bingbot"]');
    existingRobots.forEach((el) => el.remove());

    const upsertMeta = (name, content) => {
      let tag = document.querySelector(`meta[name="${name}"]`);
      if (!tag) {
        tag = document.createElement('meta');
        tag.setAttribute('name', name);
        document.head.appendChild(tag);
      }
      tag.setAttribute('content', content);
    };

    upsertMeta('robots', 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1');
    upsertMeta('googlebot', 'index, follow, max-image-preview:large, max-snippet:-1');
    upsertMeta('bingbot', 'index, follow');

    const descriptionContent =
      pathname === '/about'
        ? 'Who runs Kinetix Scholar, how listings are chosen and how to report a correction.'
        : pathname === '/privacy'
        ? 'What Kinetix Scholar stores, what stays in your browser and what it does not collect.'
        : pathname === '/terms'
        ? 'Terms for using Kinetix Scholar: what the site offers, its limits and who owns the content it links to.'
        : pathname === '/ai-use-policy'
        ? 'How to use AI tools responsibly in research writing, and how this site uses them.'
        : pathname === '/utilities/deadline-tracker'
        ? 'Track paper and conference deadlines in your browser and add them to your calendar. Nothing is uploaded.'
        : pathname === '/utilities/bibtex-cleaner'
        ? 'Clean a BibTeX file in your browser: remove duplicates and empty fields and protect capitals in titles. Nothing is uploaded.'
        : pathname === '/utilities/word-counter'
        ? 'Count words, characters, sentences and paragraphs in your browser and check an abstract against a word limit. Nothing is uploaded.'
        : pathname === '/utilities/csv-to-latex'
        ? 'Turn a table from Excel or a CSV file into LaTeX code in your browser, with booktabs, bold best values and escaping. Nothing is uploaded.'
        : pathname === '/guides'
        ? 'Short guides for getting a paper ready to submit.'
        : pathname === '/guides/check-an-ieee-conference'
        ? 'Eight checks to run before you send a paper or pay a fee to a conference that uses the IEEE name.'
        : pathname === '/conferences-and-journals'
        ? 'Directories for finding conferences and journals, and ways to check a venue is legitimate before you submit.'
        : 'Free software tools, official IEEE and Springer LaTeX templates, Boolean query builders, and writing prompts for academic researchers.';

    upsertMeta('description', descriptionContent);

    const svgFavicon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="16" fill="#fafaf7"/><path d="M32 10 L52 22 L52 42 L32 54 L12 42 L12 22 Z" fill="none" stroke="#1f4e9c" stroke-width="4"/><circle cx="32" cy="32" r="7" fill="#1f4e9c"/></svg>`;
    const faviconUrl = `data:image/svg+xml;utf8,${encodeURIComponent(svgFavicon)}`;
    let linkIcon = document.querySelector('link[rel="icon"]');
    if (!linkIcon) {
      linkIcon = document.createElement('link');
      linkIcon.setAttribute('rel', 'icon');
      document.head.appendChild(linkIcon);
    }
    linkIcon.setAttribute('type', 'image/svg+xml');
    linkIcon.setAttribute('href', faviconUrl);
  }, [pathname, selectedCategory]);
}

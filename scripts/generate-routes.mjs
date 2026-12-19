import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { SITE_CONFIG } from '../src/config/site.js';
import { ROUTE_META, NOT_FOUND_META } from '../src/data/routeMeta.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const distDir = path.join(rootDir, 'dist');
const templatePath = path.join(distDir, 'index.html');

const siteUrl = SITE_CONFIG.siteUrl.replace(/\/+$/, '');

const NOSCRIPT_LINKS = [
  ['/', 'Home'],
  ['/ai-research-tools', 'Tools'],
  ['/academic-templates', 'Templates'],
  ['/academic-prompt-vault', 'Prompt vault'],
  ['/conferences-and-journals', 'Publish'],
  ['/utilities', 'Utilities'],
  ['/utilities/deadline-tracker', 'Deadline tracker'],
  ['/utilities/bibtex-cleaner', 'BibTeX cleaner'],
  ['/utilities/csv-to-latex', 'CSV to LaTeX'],
  ['/utilities/word-counter', 'Word counter'],
  ['/guides', 'Guides'],
  ['/about', 'About'],
  ['/privacy', 'Privacy'],
  ['/terms', 'Terms'],
  ['/ai-use-policy', 'AI-use policy'],
];

function escapeHtmlAttr(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function escapeHtmlText(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function stripBrand(title) {
  return title
    .replace(/^Kinetix Scholar\s*\|\s*/i, '')
    .replace(/\s*\|\s*Kinetix Scholar$/i, '')
    .trim();
}

function upsertHeadTag(html, regex, replacement) {
  const matches = html.match(regex);
  if (matches && matches.length > 0) {
    let replaced = false;
    return html.replace(regex, () => {
      if (!replaced) {
        replaced = true;
        return replacement;
      }
      return '';
    });
  }
  return html.replace(/<\/head>/i, `  ${replacement}\n  </head>`);
}

function renderRouteHtml(template, routePath, meta) {
  const canonicalUrl = `${siteUrl}${routePath}`;
  const titleAttr = escapeHtmlText(meta.title);
  const descAttr = escapeHtmlAttr(meta.description);
  const urlAttr = escapeHtmlAttr(canonicalUrl);
  const headingText = escapeHtmlText(stripBrand(meta.title));
  const descText = escapeHtmlText(meta.description);

  let html = template;

  // Strip any existing robots meta; add noindex only when meta.noindex is true
  html = html.replace(/[ \t]*<meta\b[^>]*\bname=["']robots["'][^>]*>\r?\n?/gi, '');
  if (meta.noindex) {
    html = html.replace(
      /<\/head>/i,
      `  <meta name="robots" content="noindex" />\n  </head>`
    );
  }

  html = upsertHeadTag(html, /<title>[\s\S]*?<\/title>/gi, `<title>${titleAttr}</title>`);
  html = upsertHeadTag(
    html,
    /<meta\b[^>]*\bname=["']description["'][^>]*>/gi,
    `<meta name="description" content="${descAttr}" />`
  );
  html = upsertHeadTag(
    html,
    /<link\b[^>]*\brel=["']canonical["'][^>]*>/gi,
    `<link rel="canonical" href="${urlAttr}" />`
  );
  html = upsertHeadTag(
    html,
    /<meta\b[^>]*\bproperty=["']og:title["'][^>]*>/gi,
    `<meta property="og:title" content="${escapeHtmlAttr(meta.title)}" />`
  );
  html = upsertHeadTag(
    html,
    /<meta\b[^>]*\bproperty=["']og:description["'][^>]*>/gi,
    `<meta property="og:description" content="${descAttr}" />`
  );
  html = upsertHeadTag(
    html,
    /<meta\b[^>]*\bproperty=["']og:url["'][^>]*>/gi,
    `<meta property="og:url" content="${urlAttr}" />`
  );
  html = upsertHeadTag(
    html,
    /<meta\b[^>]*\bname=["']twitter:title["'][^>]*>/gi,
    `<meta name="twitter:title" content="${escapeHtmlAttr(meta.title)}" />`
  );
  html = upsertHeadTag(
    html,
    /<meta\b[^>]*\bname=["']twitter:description["'][^>]*>/gi,
    `<meta name="twitter:description" content="${descAttr}" />`
  );

  const linksHtml = NOSCRIPT_LINKS.map(
    ([href, label]) => `        <li><a href="${href}">${escapeHtmlText(label)}</a></li>`
  ).join('\n');

  const noscriptBlock = [
    '<noscript>',
    `      <h1>${headingText}</h1>`,
    `      <p>${descText}</p>`,
    '      <ul>',
    linksHtml,
    '      </ul>',
    '    </noscript>',
  ].join('\n');

  if (/<noscript>[\s\S]*?<\/noscript>/i.test(html)) {
    html = html.replace(/<noscript>[\s\S]*?<\/noscript>/i, noscriptBlock);
  } else {
    html = html.replace(/<body\b[^>]*>/i, (match) => `${match}\n    ${noscriptBlock}`);
  }

  return html;
}

function validateUniqueMeta() {
  const titles = new Map();
  const descs = new Map();
  const allEntries = [...Object.entries(ROUTE_META), ['/404', NOT_FOUND_META]];
  for (const [routePath, meta] of allEntries) {
    if (titles.has(meta.title)) {
      throw new Error(`Duplicate title "${meta.title}" on ${routePath} and ${titles.get(meta.title)}`);
    }
    titles.set(meta.title, routePath);

    if (descs.has(meta.description)) {
      throw new Error(`Duplicate description "${meta.description}" on ${routePath} and ${descs.get(meta.description)}`);
    }
    descs.set(meta.description, routePath);
  }
}

function main() {
  if (!fs.existsSync(templatePath)) {
    throw new Error(`Build template not found at ${templatePath}`);
  }

  validateUniqueMeta();
  const template = fs.readFileSync(templatePath, 'utf8');

  let htmlCount = 0;
  const sitemapEntries = [];

  for (const [routePath, meta] of Object.entries(ROUTE_META)) {
    const outFile =
      routePath === '/'
        ? path.join(distDir, 'index.html')
        : path.join(distDir, `${routePath.replace(/^\/+/, '')}.html`);

    fs.mkdirSync(path.dirname(outFile), { recursive: true });
    fs.writeFileSync(outFile, renderRouteHtml(template, routePath, meta), 'utf8');
    htmlCount += 1;

    if (!meta.noindex) {
      if (!meta.lastmod) {
        throw new Error(`Missing lastmod for indexable route ${routePath} in src/data/routeMeta.js`);
      }
      sitemapEntries.push({
        loc: `${siteUrl}${routePath}`,
        lastmod: meta.lastmod,
      });
    }
  }

  // Write dist/404.html from NOT_FOUND_META
  const notFoundOut = path.join(distDir, '404.html');
  fs.writeFileSync(notFoundOut, renderRouteHtml(template, '/404', NOT_FOUND_META), 'utf8');
  htmlCount += 1;

  // Write dist/sitemap.xml from ROUTE_META (indexable routes only)
  const sitemapXml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...sitemapEntries.map(
      (entry) =>
        `  <url>\n    <loc>${escapeHtmlText(entry.loc)}</loc>\n    <lastmod>${escapeHtmlText(entry.lastmod)}</lastmod>\n  </url>`
    ),
    '</urlset>',
    '',
  ].join('\n');

  fs.writeFileSync(path.join(distDir, 'sitemap.xml'), sitemapXml, 'utf8');

  console.log(
    `generate-routes: wrote ${htmlCount} HTML files and dist/sitemap.xml (${sitemapEntries.length} URLs).`
  );
}

main();

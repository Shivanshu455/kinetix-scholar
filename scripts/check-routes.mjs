import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { SITE_CONFIG } from '../src/config/site.js';
import { GUIDES } from '../src/data/guides.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const distDir = path.join(rootDir, 'dist');
const appPath = path.join(rootDir, 'src', 'App.jsx');
const siteUrl = SITE_CONFIG.siteUrl.replace(/\/+$/, '');

function decodeHtml(str) {
  return String(str)
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>');
}

function getExpectedRouterFiles() {
  const appSrc = fs.readFileSync(appPath, 'utf8');
  const routeRegex = /<Route\s+path="([^"]+)"\s+element=\{([^}]+)\}\s*\/>/g;
  const expected = new Map();
  let match;
  while ((match = routeRegex.exec(appSrc)) !== null) {
    const routePath = match[1];
    const element = match[2];
    if (/Navigate\b/.test(element)) continue; // redirects belong in vercel.json, not dist HTML

    if (routePath === '/') {
      expected.set('index.html', '/');
    } else if (routePath === '*') {
      expected.set('404.html', '/404');
    } else if (routePath === '/guides/:slug') {
      for (const guide of GUIDES) {
        expected.set(`guides/${guide.slug}.html`, `/guides/${guide.slug}`);
      }
    } else {
      const clean = routePath.replace(/^\/+/, '');
      expected.set(`${clean}.html`, `/${clean}`);
    }
  }
  return expected;
}

function collectDistHtmlFiles(dir, base = '') {
  const out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (base === '' && entry.name === 'assets') continue;
    const rel = base ? `${base}/${entry.name}` : entry.name;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      out.push(...collectDistHtmlFiles(full, rel));
    } else if (entry.name.endsWith('.html')) {
      out.push(rel);
    }
  }
  return out.sort();
}

function extractAttr(tag, attrName) {
  const m = tag.match(new RegExp(`\\b${attrName}=["']([^"']*)["']`, 'i'));
  return m ? decodeHtml(m[1]) : null;
}

function run() {
  if (!fs.existsSync(distDir)) {
    console.error('dist/ directory does not exist. Run npm run build first.');
    process.exit(1);
  }

  const expected = getExpectedRouterFiles();
  const actualFiles = collectDistHtmlFiles(distDir);
  const actualSet = new Set(actualFiles);

  const errors = [];
  const rows = [];
  const seenTitles = new Map();

  for (const [relFile, routePath] of expected.entries()) {
    if (!actualSet.has(relFile)) {
      errors.push(`Missing dist file for router path ${routePath}: expected dist/${relFile}`);
    }
  }

  for (const relFile of actualFiles) {
    if (!expected.has(relFile)) {
      errors.push(`Unexpected HTML file in dist/${relFile} with no matching route in src/App.jsx`);
    }
  }

  const allowedNoindex = new Set(['404.html', 'saved-instruments.html']);

  for (const relFile of actualFiles) {
    const html = fs.readFileSync(path.join(distDir, relFile), 'utf8');
    const routePath = expected.get(relFile) ?? '(unmapped)';
    const fileErrors = [];

    const titles = [...html.matchAll(/<title>([\s\S]*?)<\/title>/gi)];
    if (titles.length !== 1) {
      fileErrors.push(`title count=${titles.length}`);
    } else {
      const titleText = decodeHtml(titles[0][1].trim());
      if (seenTitles.has(titleText)) {
        fileErrors.push(`duplicate title with ${seenTitles.get(titleText)}`);
      }
      seenTitles.set(titleText, relFile);
    }

    const descs = [...html.matchAll(/<meta\b[^>]*\bname=["']description["'][^>]*>/gi)];
    if (descs.length !== 1) {
      fileErrors.push(`description count=${descs.length}`);
    }

    const canonicals = [...html.matchAll(/<link\b[^>]*\brel=["']canonical["'][^>]*>/gi)];
    let canonicalHref = null;
    if (canonicals.length !== 1) {
      fileErrors.push(`canonical count=${canonicals.length}`);
    } else {
      canonicalHref = extractAttr(canonicals[0][0], 'href');
      const expectedCanonical = `${siteUrl}${routePath}`;
      if (canonicalHref !== expectedCanonical) {
        fileErrors.push(`canonical=${canonicalHref} != ${expectedCanonical}`);
      }
    }

    const ogUrls = [...html.matchAll(/<meta\b[^>]*\bproperty=["']og:url["'][^>]*>/gi)];
    if (ogUrls.length !== 1) {
      fileErrors.push(`og:url count=${ogUrls.length}`);
    } else {
      const ogUrl = extractAttr(ogUrls[0][0], 'content');
      if (canonicalHref !== null && ogUrl !== canonicalHref) {
        fileErrors.push(`og:url=${ogUrl} != canonical=${canonicalHref}`);
      }
    }

    const hasNoindex = /<meta\b[^>]*\bname=["']robots["'][^>]*\bcontent=["'][^"']*noindex[^"']*["'][^>]*>/i.test(
      html
    );
    const shouldBeNoindex = allowedNoindex.has(relFile);
    if (hasNoindex !== shouldBeNoindex) {
      fileErrors.push(shouldBeNoindex ? 'missing noindex' : 'unexpected noindex');
    }

    const noscriptMatch = html.match(/<noscript>([\s\S]*?)<\/noscript>/i);
    if (!noscriptMatch || !/<h1\b[^>]*>[\s\S]*?<\/h1>/i.test(noscriptMatch[1])) {
      fileErrors.push('missing <h1> inside <noscript>');
    }

    if (fileErrors.length > 0) {
      errors.push(`${relFile}: ${fileErrors.join('; ')}`);
    }

    rows.push({
      file: relFile,
      route: routePath,
      noindex: hasNoindex ? 'yes' : 'no',
      status: fileErrors.length === 0 ? 'PASS' : `FAIL (${fileErrors.join(', ')})`,
    });
  }

  // Print formatted table
  const col1 = Math.max(24, ...rows.map((r) => r.file.length));
  const col2 = Math.max(24, ...rows.map((r) => r.route.length));
  const col3 = 7;
  console.log(
    `${'File'.padEnd(col1)} | ${'Route'.padEnd(col2)} | ${'Noindex'.padEnd(col3)} | Status`
  );
  console.log(`${'-'.repeat(col1)}-+-${'-'.repeat(col2)}-+-${'-'.repeat(col3)}-+--------`);
  for (const r of rows) {
    console.log(
      `${r.file.padEnd(col1)} | ${r.route.padEnd(col2)} | ${r.noindex.padEnd(col3)} | ${r.status}`
    );
  }

  if (errors.length > 0) {
    console.error('\nErrors:');
    for (const err of errors) {
      console.error(`- ${err}`);
    }
    process.exit(1);
  }

  console.log(`\nSummary: ${rows.length} passed, 0 failed (total ${rows.length})`);
}

run();

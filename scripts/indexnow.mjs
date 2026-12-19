import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { SITE_CONFIG } from '../src/config/site.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const publicDir = path.join(rootDir, 'public');
const sitemapPath = path.join(rootDir, 'dist', 'sitemap.xml');

const INDEXNOW_ENDPOINT = 'https://api.indexnow.org/IndexNow';
const MAX_URLS = 10000;

function readKey() {
  if (!fs.existsSync(publicDir)) {
    throw new Error(`public directory not found at ${publicDir}`);
  }
  const matches = fs
    .readdirSync(publicDir)
    .filter((file) => /^[0-9a-f]{32}\.txt$/i.test(file));

  if (matches.length !== 1) {
    throw new Error(
      `Expected exactly 1 32-character hex .txt file in public/, found ${matches.length}`
    );
  }

  const fileName = matches[0];
  const expectedKey = fileName.slice(0, -4);
  const content = fs.readFileSync(path.join(publicDir, fileName), 'utf8').trim();

  if (content !== expectedKey || !/^[0-9a-f]{32}$/i.test(content)) {
    throw new Error(
      `Key file public/${fileName} contents do not match its 32-hex filename`
    );
  }

  return content;
}

function readSitemapUrls() {
  if (!fs.existsSync(sitemapPath)) {
    throw new Error(`Sitemap not found at ${sitemapPath}. Run npm run build first.`);
  }
  const xml = fs.readFileSync(sitemapPath, 'utf8');
  const urls = [];
  const locRegex = /<loc>([^<]+)<\/loc>/gi;
  let match;
  while ((match = locRegex.exec(xml)) !== null) {
    const loc = match[1]
      .replace(/&amp;/g, '&')
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>')
      .trim();
    if (loc) urls.push(loc);
  }
  if (urls.length === 0) {
    throw new Error('No <loc> URLs found in dist/sitemap.xml');
  }
  if (urls.length > MAX_URLS) {
    throw new Error(
      `Refusing to send ${urls.length} URLs (IndexNow limit is ${MAX_URLS} per request)`
    );
  }
  return urls;
}

async function main() {
  const dryRun = process.argv.includes('--dry-run');
  const rawSiteUrl = SITE_CONFIG.siteUrl || '';
  const siteUrl = rawSiteUrl.replace(/\/+$/, '');
  const parsedUrl = new URL(siteUrl);
  const host = parsedUrl.host;

  const isPlaceholderHost = /vercel\.app|localhost/i.test(siteUrl);
  if (isPlaceholderHost && !dryRun) {
    console.error('Set the real domain in src/config/site.js first');
    process.exit(1);
  }

  const key = readKey();
  const keyLocation = `${siteUrl}/${key}.txt`;
  const urlList = readSitemapUrls();
  const payload = {
    host,
    key,
    keyLocation,
    urlList,
  };

  if (dryRun) {
    if (isPlaceholderHost) {
      console.log('Set the real domain in src/config/site.js first (dry run only; live run refused).');
    }
    console.log(`DRY RUN: POST ${INDEXNOW_ENDPOINT}`);
    console.log('Headers: { "Content-Type": "application/json; charset=utf-8" }');
    console.log(JSON.stringify(payload, null, 2));
    return;
  }

  const keyRes = await fetch(keyLocation, { method: 'GET' });
  const keyBody = keyRes.ok ? (await keyRes.text()).trim() : '';
  if (keyRes.status !== 200 || keyBody !== key) {
    console.error(
      `Key verification failed at ${keyLocation}: expected HTTP 200 with exact key, got HTTP ${keyRes.status}`
    );
    process.exit(1);
  }

  const postRes = await fetch(INDEXNOW_ENDPOINT, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
    },
    body: JSON.stringify(payload),
  });

  console.log(`IndexNow response status: ${postRes.status} ${postRes.statusText}`);
  if (!postRes.ok) {
    const errText = await postRes.text().catch(() => '');
    if (errText) console.error(errText);
    process.exit(1);
  }
}

main().catch((err) => {
  console.error(err.message || err);
  process.exit(1);
});

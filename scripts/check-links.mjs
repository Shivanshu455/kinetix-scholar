import { IEEE_INDIA } from '../src/data/ieeeIndia.js';
import { CONFERENCES } from '../src/data/venuesConferences.js';
import { JOURNALS } from '../src/data/venuesJournals.js';
import { PREPRINTS } from '../src/data/venuesPreprints.js';
import { FIND_MORE, CHECKS, BEFORE_SUBMIT } from '../src/data/venuesMore.js';
import { ALL_TOOLS } from '../src/data/tools.js';

const ieeeIndiaItems = IEEE_INDIA.map((c) => ({ name: c.name, url: c.officialUrl }));
const toolItems = ALL_TOOLS.map((t) => ({ name: t.name, url: t.url }));

const allItems = [
  ...toolItems
];

const externalUrls = allItems
  .map((item) => ({ name: item.name, url: item.url }))
  .filter((item) => item.url && (item.url.startsWith('http://') || item.url.startsWith('https://')));

console.log(`Checking ${externalUrls.length} external URLs (10s timeout, browser User-Agent, concurrency 3)...`);

async function checkUrl({ name, url }) {
  try {
    const res = await fetch(url, {
      method: 'GET',
      headers: {
        'User-Agent':
          'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
        Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8'
      },
      redirect: 'follow',
      signal: AbortSignal.timeout(10000)
    });
    return { name, url, finalUrl: res.url || url, status: res.status, ok: res.ok };
  } catch (err) {
    return {
      name,
      url,
      finalUrl: url,
      status: err.name === 'TimeoutError' ? 'TIMEOUT' : err.message || 'ERROR',
      ok: false
    };
  }
}

const concurrency = 3;
const results = [];

for (let i = 0; i < externalUrls.length; i += concurrency) {
  const batch = externalUrls.slice(i, i + concurrency);
  const batchResults = await Promise.all(batch.map(checkUrl));
  results.push(...batchResults);
}

console.log('\n--- Link Check Results ---');
console.table(
  results.map((r) => ({
    'Tool Name': r.name,
    'URL': r.url,
    'Final URL': r.finalUrl,
    'Status': r.status
  }))
);

const isInstitutionalHost = (urlStr) => {
  try {
    const host = new URL(urlStr).hostname.toLowerCase();
    return host.endsWith('.gov.in') || host.endsWith('.ac.in') || host.includes('inflibnet.ac.in');
  } catch {
    return false;
  }
};

const getCleanHost = (urlStr) => {
  try {
    return new URL(urlStr).hostname.replace(/^www\./, '').toLowerCase();
  } catch {
    return '';
  }
};

const redirectedDifferentHost = results.filter((r) => {
  if (!r.finalUrl || r.finalUrl === r.url) return false;
  const initialHost = getCleanHost(r.url);
  const finalHost = getCleanHost(r.finalUrl);
  return initialHost && finalHost && initialHost !== finalHost;
});

if (redirectedDifferentHost.length > 0) {
  console.log(`\n--- Redirected to a Different Hostname [${redirectedDifferentHost.length}] ---`);
  redirectedDifferentHost.forEach((r) =>
    console.log(`- ${r.name}: ${r.url} -> ${r.finalUrl} (Status ${r.status})`)
  );
}

const failures = results.filter((r) => !r.ok);
const institutionalFailures = failures.filter((f) => isInstitutionalHost(f.url) || isInstitutionalHost(f.finalUrl));
const standardFailures = failures.filter((f) => !institutionalFailures.includes(f));

if (failures.length > 0) {
  console.log(`\nFound ${failures.length} total failure(s):`);

  if (institutionalFailures.length > 0) {
    console.log(`\n--- Institutional / Government Failures (.gov.in, .ac.in, inflibnet.ac.in - commonly block headless scripts) [${institutionalFailures.length}] ---`);
    institutionalFailures.forEach((f) =>
      console.log(`- [INSTITUTIONAL BLOCK] ${f.name} (${f.url}) -> Final: ${f.finalUrl}: Status ${f.status}`)
    );
  }

  if (standardFailures.length > 0) {
    console.log(`\n--- Standard External Failures [${standardFailures.length}] ---`);
    standardFailures.forEach((f) =>
      console.log(`- ${f.name} (${f.url}) -> Final: ${f.finalUrl}: Status ${f.status}`)
    );
  }
} else {
  console.log('\nAll external URLs responded successfully!');
}

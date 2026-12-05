// Independent checks for the BibTeX engine in src/utils/bibtex/.
// Put this file in the scripts/ folder and run:  node scripts/check-bibtex-extra.mjs
// It only reads the engine. It changes nothing.

import * as parseMod from '../src/utils/bibtex/parse.js';
import * as cleanMod from '../src/utils/bibtex/clean.js';
import * as formatMod from '../src/utils/bibtex/format.js';
import * as authorsMod from '../src/utils/bibtex/authors.js';

const parse = parseMod.parse ?? parseMod.default;
const clean = cleanMod.clean ?? cleanMod.default;
const format = formatMod.format ?? formatMod.default;
const parseAuthors = authorsMod.parseAuthors;

const OFF = {
  removeDuplicates: false, removeEmptyFields: false, protectAcronyms: false,
  renameKeys: false, sortEntries: false, bracesForQuotes: false,
};
const ALL_ON = {
  removeDuplicates: true, removeEmptyFields: true, protectAcronyms: true,
  renameKeys: true, sortEntries: true, bracesForQuotes: true,
};

function run(text, opts) {
  const parsed = parse(text);
  const cleaned = clean(parsed.items, opts ?? {});
  return { parsed, cleaned, report: cleaned.report, out: format(cleaned.items) };
}

function balanced(text) {
  let depth = 0;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (c === '\\') { i++; continue; }
    if (c === '{') depth++;
    if (c === '}') { depth--; if (depth < 0) return false; }
  }
  return depth === 0;
}

let failed = 0;
let total = 0;
function test(name, fn) {
  total++;
  try {
    const result = fn();
    if (result === true) { console.log('PASS: ' + name); return; }
    failed++;
    console.log('FAIL: ' + name + (result ? '\n      ' + String(result).replace(/\n/g, '\n      ') : ''));
  } catch (err) {
    failed++;
    console.log('FAIL: ' + name + '\n      threw: ' + (err && err.message));
  }
}
const has = (out, s) => out.includes(s) || 'output is missing: ' + s + '\n--- output ---\n' + out;
const lacks = (out, s) => !out.includes(s) || 'output should not contain: ' + s + '\n--- output ---\n' + out;

test('1. All options off keeps a tricky entry unchanged', () => {
  const src = '@ARTICLE{Doe2020,\n  author = {Doe, Jane and Roe, Rick},\n  title = {A {B} "quoted" C},\n  note = "Say \\"hi\\" {x}",\n  year = 2020,\n  month = jan\n}\n';
  const { out } = run(src, OFF);
  for (const s of ['author = {Doe, Jane and Roe, Rick}', 'title = {A {B} "quoted" C}', 'Say \\"hi\\" {x}', 'year = 2020', 'month = jan']) {
    const r = has(out, s); if (r !== true) return r;
  }
  return true;
});

test('2. An @ inside a braced value does not start a new entry', () => {
  const src = '@misc{k1, note = {mail me @ example.com and see @article{fake, title={x}}}, year = 2020}\n';
  const { report, out } = run(src, OFF);
  if (report.entriesIn !== 1) return 'entriesIn should be 1, got ' + report.entriesIn;
  return has(out, 'fake');
});

test('3. A % inside a URL is kept', () => {
  const { out } = run('@misc{k2, url = {https://x.org/a%20b}, title = {T}}\n', OFF);
  return has(out, 'a%20b');
});

test('4. Same DOI written two ways is one duplicate', () => {
  const src = '@article{a, title={One}, doi={10.1000/ABC}, year=2020}\n@article{b, title={One again}, doi={https://doi.org/10.1000/abc}, year=2020}\n';
  const { report } = run(src, {});
  if (report.entriesOut !== 1) return 'entriesOut should be 1, got ' + report.entriesOut;
  return report.duplicatesRemoved.length === 1 || 'duplicatesRemoved should have 1 item';
});

test('5. Same title and author but different years are NOT duplicates', () => {
  const src = '@inproceedings{a, author={Doe, Jane}, title={A Study of Ants}, year={2019}}\n@article{b, author={Doe, Jane}, title={A Study of Ants}, year={2021}}\n';
  const { report } = run(src, {});
  return report.entriesOut === 2 || 'a conference and journal version were merged (entriesOut ' + report.entriesOut + ')';
});

test('6. Same title but different DOIs are NOT duplicates', () => {
  const src = '@article{a, title={Same Title}, doi={10.1/aaa}, year=2020, author={Doe, Jane}}\n@article{b, title={Same Title}, doi={10.1/bbb}, year=2020, author={Doe, Jane}}\n';
  const { report } = run(src, {});
  return report.entriesOut === 2 || 'two different DOIs were merged (entriesOut ' + report.entriesOut + ')';
});

test('7. The duplicate with more fields is the one kept', () => {
  const src = '@article{thin, title={T}, doi={10.9/x}}\n@article{full, title={T}, doi={10.9/x}, journal={J}, pages={1--9}, year=2020}\n';
  const { report, out } = run(src, {});
  const d = report.duplicatesRemoved[0];
  if (!d || d.keptKey !== 'full') return 'kept key should be "full", got ' + (d && d.keptKey);
  return has(out, 'pages');
});

test('8. Acronyms in titles are wrapped', () => {
  const { out } = run('@article{k, title = {Using BERT with PyTorch for IoT and GPT-3}}\n', { protectAcronyms: true });
  for (const s of ['{BERT}', '{PyTorch}', '{IoT}', '{GPT-3}']) { const r = has(out, s); if (r !== true) return r; }
  return true;
});

test('9. A second run does not double-wrap', () => {
  const first = run('@article{k, title = {Using BERT with PyTorch}}\n', {}).out;
  const second = run(first, {}).out;
  if (second !== first) return 'second run changed the text:\n' + second;
  return lacks(second, '{{BERT}}');
});

test('10. Math and commands in titles are untouched', () => {
  const { out } = run('@article{k, title = {Decay of $\\alpha$ and \\textbf{NASA} data}}\n', { protectAcronyms: true });
  for (const s of ['$\\alpha$', '\\textbf{NASA}']) { const r = has(out, s); if (r !== true) return r; }
  return lacks(out, '{{NASA}}');
});

test('11. A word with one capital is not wrapped', () => {
  const { out } = run('@article{k, title = {The Network Layer}}\n', { protectAcronyms: true });
  return has(out, 'The Network Layer') === true && lacks(out, '{Network}');
});

test('12. Empty fields go, fields with content stay', () => {
  const { out } = run('@article{e1, title = {T}, journal = {}, pages = " ", volume = {12}}\n', { removeEmptyFields: true });
  const a = lacks(out, 'journal'); if (a !== true) return a;
  const b = lacks(out, 'pages'); if (b !== true) return b;
  return has(out, 'volume = {12}');
});

test('13. Renamed key uses ASCII author, year and first real title word', () => {
  const { out, report } = run('@article{k, author = {M\u00fcller, Hans}, year = 2020, title = {The Study of Ants}}\n', { renameKeys: true });
  const r = has(out, '@article{muller2020study,'); if (r !== true) return r;
  return report.keyMap.some((m) => m.oldKey === 'k' && m.newKey === 'muller2020study') || 'keyMap is missing k -> muller2020study';
});

test('14. Two different papers that map to one key get different keys', () => {
  const src = '@article{p, author={Muller, Hans}, year=2020, title={Study of Ants}}\n@article{q, author={Muller, Hans}, year=2020, title={Study of Bees}}\n';
  const { out } = run(src, { renameKeys: true });
  const keys = [...out.matchAll(/@article\{([^,]+),/g)].map((m) => m[1]);
  return (keys.length === 2 && keys[0] !== keys[1]) || 'keys were ' + JSON.stringify(keys);
});

test('15. Garbage input does not hang or throw', () => {
  const t = Date.now();
  const res = parse('hello @@@ {{{ }}} @article{ @ , = = "" @misc{');
  return (res && Array.isArray(res.items) && Date.now() - t < 1000) || 'did not finish quickly or returned the wrong shape';
});

test('16. After a broken entry, a later good entry still parses', () => {
  const src = '@article{bad, title = {oops\n\n@article{good, title = {fine}, year = 2020}\n';
  const { out } = run(src, OFF);
  return has(out, 'good');
});

test('17. Uppercase entry types and field names are normalised, keys are not', () => {
  const { out } = run('@ARTICLE{Key, AUTHOR = {X, Y}, TITLE = {T}}\n', OFF);
  for (const s of ['@article{Key,', 'author = {X, Y}']) { const r = has(out, s); if (r !== true) return r; }
  return true;
});

test('18. All options on: output braces balance and a second run changes nothing', () => {
  const src = '@article{a, author={Doe, Jane}, title={Using BERT and "LSTM"}, year=2020, note={}}\n@inproceedings{b, author={Roe, Rick}, title={Graphs of IoT}, year=2021}\n@article{c, author={Poe, Edgar}, title={A Raven}, year=2022}\n';
  const first = run(src, ALL_ON);
  if (!balanced(first.out)) return 'unbalanced braces in:\n' + first.out;
  const second = run(first.out, ALL_ON).out;
  return second === first.out || 'second run changed the text:\n' + second;
});

test('19. 5,000 entries with 500 duplicates finish in under 3 seconds', () => {
  const parts = [];
  for (let i = 0; i < 5000; i++) {
    const n = i < 4500 ? i : i - 4500;
    parts.push('@article{k' + i + ', author={Doe' + n + ', Jane}, title={Paper number ' + n + ' about things}, year=' + (2000 + (n % 20)) + ', doi={10.1/' + n + '}}\n');
  }
  const t = Date.now();
  const { report } = run(parts.join('\n'), {});
  const ms = Date.now() - t;
  if (ms > 3000) return 'took ' + ms + ' ms';
  return (report.entriesOut >= 4400 && report.entriesOut <= 4600) || 'unexpected entriesOut ' + report.entriesOut + ' (expected about 4500)';
});

test('20. An organisation name in braces is one author', () => {
  if (typeof parseAuthors !== 'function') return 'parseAuthors is not exported from authors.js (skip if named differently)';
  const a = parseAuthors('{Smith and Sons Ltd} and Doe, Jane');
  return a.length === 2 || 'expected 2 authors, got ' + a.length;
});

console.log('\nSummary: ' + (total - failed) + ' passed, ' + failed + ' failed (total ' + total + ')');
process.exit(failed ? 1 : 0);

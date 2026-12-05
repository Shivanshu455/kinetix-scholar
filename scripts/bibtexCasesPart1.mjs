import assert from 'node:assert/strict';
import { parse } from '../src/utils/bibtex/parse.js';
import { clean } from '../src/utils/bibtex/clean.js';
import { format } from '../src/utils/bibtex/format.js';
import { lastNameAscii } from '../src/utils/bibtex/authors.js';

export const TESTS_PART_1 = [
  ['1. Plain entry survives parse and format identically', () => {
    const src = '@article{smith2024,\n  author = {Alice Smith},\n  title = {Neural Parsing},\n  journal = {J. Tests},\n  year = {2024},\n}\n';
    const { items, warnings } = parse(src);
    assert.equal(warnings.length, 0);
    assert.equal(format(items), src);
  }],
  ['2. Nested braces in title and braces inside quoted values', () => {
    const src = '@inproceedings{k2,\n  title = {A {B} C},\n  booktitle = "Proc. of {Nested \\"Quote\\"} Conf",\n}\n';
    const { items, warnings } = parse(src);
    assert.equal(warnings.length, 0);
    const entry = items.find((i) => i.type === 'entry');
    assert.equal(entry.fields[0].value, 'A {B} C');
    assert.equal(entry.fields[1].delimiter, 'quote');
    assert.equal(entry.fields[1].value, 'Proc. of {Nested \\"Quote\\"} Conf');
  }],
  ['3. Escaped characters \\&, \\" and \\{ inside values', () => {
    const src = '@article{k3,\n  title = "Cats \\& Dogs with \\"Quotes\\" and \\{Braces\\}",\n  note = {Escaped \\& and \\{brace\\}},\n}\n';
    const { items, warnings } = parse(src);
    assert.equal(warnings.length, 0);
    assert.equal(items[0].fields[0].value, 'Cats \\& Dogs with \\"Quotes\\" and \\{Braces\\}');
    assert.equal(items[0].fields[1].value, 'Escaped \\& and \\{brace\\}');
  }],
  ['4. @string with # concatenation, @preamble and @comment kept verbatim', () => {
    const strLine = '@string{IEEE = "IEEE Press"}';
    const preLine = '@preamble{"\\newcommand{\\noop}[1]{}"}';
    const comLine = '@comment{Kept verbatim comment}';
    const entrySrc = '@article{k4,\n  publisher = IEEE # " and " # {ACM},\n}';
    const src = `${strLine}\n\n${preLine}\n\n${comLine}\n\n${entrySrc}\n`;
    const { items, warnings } = parse(src);
    assert.equal(warnings.length, 0);
    assert.equal(items.find((i) => i.type === 'string').raw, strLine);
    assert.equal(items.find((i) => i.type === 'preamble').raw, preLine);
    assert.equal(items.find((i) => i.type === 'comment').raw, comLine);
    const entry = items.find((i) => i.type === 'entry');
    assert.equal(entry.fields[0].delimiter, 'bare');
    assert.equal(entry.fields[0].value, 'IEEE # " and " # {ACM}');
  }],
  ['5. Parenthesis delimiters and missing trailing comma', () => {
    const src = '@article(k5,\n  author = {Jane Doe}\n  year = 2023\n)\n';
    const { items, warnings } = parse(src);
    assert.equal(warnings.length, 0);
    assert.equal(items[0].type, 'entry');
    assert.equal(items[0].key, 'k5');
    assert.equal(items[0].fields.length, 2);
    assert.equal(items[0].fields[0].value, 'Jane Doe');
    assert.equal(items[0].fields[1].value, '2023');
  }],
  ['6. CRLF line endings and leading BOM', () => {
    const src = '\uFEFF@article{bom1,\r\n  title = {First},\r\n  year = 2022\r\n}\r\n';
    const { items, warnings } = parse(src);
    assert.equal(warnings.length, 0);
    assert.equal(items[0].type, 'entry');
    assert.equal(items[0].key, 'bom1');
    assert.equal(items[0].fields[1].value, '2022');
  }],
  ['7. Unparseable entry becomes text with warning on right line; following entries parse', () => {
    const src = '@article{ok1,\n  title = {Before},\n}\n\n@article{broken,\n  title = {Unclosed brace\n\n@article{ok2,\n  title = {After},\n}\n';
    const { items, warnings } = parse(src);
    assert.equal(warnings.length, 1);
    assert.equal(warnings[0].line, 5);
    const entries = items.filter((i) => i.type === 'entry');
    assert.deepEqual(entries.map((e) => e.key), ['ok1', 'ok2']);
    assert.ok(items.some((i) => i.type === 'text' && i.raw.includes('broken') && i.line === 5));
  }],
  ['8. 200,000+ characters parse under 2 seconds', () => {
    const chunk = '@article{perf,\n  author = {Alice Smith and Bob Jones},\n  title = {Benchmarking BibTeX Parsing Speed},\n  journal = {Journal of Performance},\n  year = 2025,\n  doi = {10.1000/perf},\n}\n\n';
    const big = chunk.repeat(Math.ceil(205000 / chunk.length));
    assert.ok(big.length >= 200000);
    const t0 = Date.now();
    const { items, warnings } = parse(big);
    const elapsed = Date.now() - t0;
    assert.equal(warnings.length, 0);
    assert.ok(items.filter((i) => i.type === 'entry').length > 1000);
    assert.ok(elapsed < 2000, `Took ${elapsed}ms`);
  }],
  ['9. Duplicates by DOI with different case and doi.org prefix', () => {
    const src = [
      '@article{d1, title={Paper A}, doi={https://doi.org/10.1000/ABC/}, year={2024}}',
      '@article{d2, title={Paper A}, doi={DOI:10.1000/abc}, author={Smith}, year={2024}}'
    ].join('\n\n');
    const { items: parsed } = parse(src);
    const { items: cleaned, report } = clean(parsed);
    const kept = cleaned.filter((i) => i.type === 'entry');
    assert.equal(kept.length, 1);
    assert.equal(kept[0].key, 'd2');
    assert.equal(report.duplicatesRemoved.length, 1);
    assert.equal(report.duplicatesRemoved[0].removedKey, 'd1');
    assert.equal(report.duplicatesRemoved[0].keptKey, 'd2');
  }]
];

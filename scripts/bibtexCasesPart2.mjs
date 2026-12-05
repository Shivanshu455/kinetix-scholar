import assert from 'node:assert/strict';
import { parse } from '../src/utils/bibtex/parse.js';
import { clean } from '../src/utils/bibtex/clean.js';
import { format } from '../src/utils/bibtex/format.js';
import { lastNameAscii } from '../src/utils/bibtex/authors.js';

export const TESTS_PART_2 = [
  ['10. Duplicates by title+year+author and same-key different-paper warning', () => {
    const src = [
      '@article{a1, author={John Smith}, title={Deep Learning Study!}, year={2024}}',
      '@article{a2, author={Smith, John}, title={deep learning study}, year={2024}, journal={IEEE}}',
      '@article{shared, author={Alice Lee}, title={First Paper}, year={2023}}',
      '@article{shared, author={Bob Chen}, title={Second Distinct Paper}, year={2023}}'
    ].join('\n\n');
    const { items: parsed } = parse(src);
    const { items: cleaned, report } = clean(parsed);
    const entries = cleaned.filter((i) => i.type === 'entry');
    assert.equal(entries.length, 3);
    assert.ok(entries.some((e) => e.key === 'a2'));
    assert.equal(entries.filter((e) => e.key === 'shared').length, 2);
    assert.ok(report.warnings.some((w) => (w.message || w).includes('same key used for different entries')));
  }],
  ['11. Empty and space-only fields removed, non-empty kept', () => {
    const src = '@article{k11,\n  author = {},\n  note = "",\n  abstract = {   },\n  title = {Kept Title},\n}\n';
    const { items: parsed } = parse(src);
    const { items: cleaned, report } = clean(parsed);
    assert.equal(report.emptyFieldsRemoved, 3);
    assert.deepEqual(cleaned[0].fields.map((f) => f.name), ['title']);
  }],
  ['12. protectAcronyms wraps BERT, PyTorch, GPT-3, IoT and skips braces, math, commands, Network', () => {
    const src = '@article{k12,\n  title = {BERT, PyTorch, GPT-3 and IoT for Network with the {BERT} model and $E=mc^2$ and \\alpha},\n  booktitle = {Proceedings on Network},\n}\n';
    const { items: parsed } = parse(src);
    const { items: cleaned, report } = clean(parsed, { removeDuplicates: false, removeEmptyFields: false });
    const title = cleaned[0].fields[0].value;
    const book = cleaned[0].fields[1].value;
    assert.equal(title, '{BERT}, {PyTorch}, {GPT-3} and {IoT} for Network with the {BERT} model and $E=mc^2$ and \\alpha');
    assert.equal(book, 'Proceedings on Network');
    assert.equal(report.fieldsProtected, 1);
  }],
  ['13. renameKeys handles Muller, org braces, a/b collisions, and removed duplicate mapping', () => {
    assert.equal(lastNameAscii('Müller'), 'muller');
    const src = [
      '@article{old1, author={Hans Müller}, title={The Study of Graphs}, year={2024}}',
      '@article{old1dup, author={Hans Müller}, title={The Study of Graphs}, year={2024}, doi={10.1/x}}',
      '@article{old2, author={Hans Müller}, title={A Study on Metrics}, year={2024}}',
      '@article{old3, author={Hans Müller}, title={The Study by Example}, year={2024}}',
      '@article{old4, author={{World Health Organization}}, title={Global Health Report}, year={2025}}'
    ].join('\n\n');
    const { items: parsed } = parse(src);
    const { items: cleaned, report } = clean(parsed, { renameKeys: true });
    const keys = cleaned.filter((i) => i.type === 'entry').map((e) => e.key);
    assert.deepEqual(keys, ['muller2024study', 'muller2024studya', 'muller2024studyb', 'worldhealthorganization2025global']);
    const dupMap = report.keyMap.find((k) => k.oldKey === 'old1');
    assert.deepEqual(dupMap, { oldKey: 'old1', newKey: 'muller2024study' });
  }],
  ['14. sortEntries keeps @string at top and sorts entries case-insensitively', () => {
    const src = '@article{Zebra, title={Z}}\n\n\n@string{J = "Journal"}\n\n@article{alpha, title={A}}\n';
    const { items: parsed } = parse(src);
    const { items: cleaned } = clean(parsed, { sortEntries: true, removeDuplicates: false });
    assert.deepEqual(cleaned.map((i) => i.type), ['string', 'entry', 'entry']);
    assert.deepEqual(cleaned.slice(1).map((i) => i.key), ['alpha', 'Zebra']);
  }],
  ['15. Bare year = 2020 and month = jan stay bare and unchanged', () => {
    const src = '@article{k15,\n  year = 2020,\n  month = jan,\n}\n';
    const { items: parsed } = parse(src);
    const { items: cleaned } = clean(parsed, { bracesForQuotes: true });
    assert.equal(cleaned[0].fields[0].delimiter, 'bare');
    assert.equal(cleaned[0].fields[1].delimiter, 'bare');
    assert.equal(format(cleaned), src);
  }],
  ['16. Empty, no-entry, and whitespace-only inputs do not crash', () => {
    for (const sample of ['', '   \n\t\r\n  ', '% just a comment\nPlain prose text']) {
      const { items, warnings } = parse(sample);
      assert.equal(warnings.length, 0);
      const { items: cleaned } = clean(items);
      const out = format(cleaned);
      assert.equal(typeof out, 'string');
    }
  }],
  ['17. All options false keeps every field name and value identical', () => {
    const src = '@article{k17,\n  author = "Alice Smith",\n  title = {BERT Study},\n  empty = {},\n  year = 2024,\n}\n';
    const { items } = parse(src);
    const { items: cleaned } = clean(items, {
      removeDuplicates: false,
      removeEmptyFields: false,
      protectAcronyms: false,
      renameKeys: false,
      sortEntries: false,
      bracesForQuotes: false
    });
    assert.equal(format(cleaned), src);
  }],
  ['18. Running clean twice with defaults is idempotent', () => {
    const src = '@article{k1,\n  author = {Alice Smith},\n  title = {BERT and IoT Networks},\n  note = {},\n  year = 2024,\n}\n\n@article{k2,\n  author = {Alice Smith},\n  title = {BERT and IoT Networks},\n  year = 2024,\n}\n';
    const { items: parsed } = parse(src);
    const once = clean(parsed);
    const twice = clean(once.items);
    assert.equal(format(twice.items), format(once.items));
  }]
];

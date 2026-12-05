import assert from 'node:assert/strict';
import { countText, limitStatus } from '../src/utils/textStats.js';

export const TABLE_INPUTS = [
  'Hello world',
  '  leading   spaces ',
  'a - b & c',
  'e.g. this is it',
  'Dr. Smith measured 3.14 units. It worked! Did it? Yes.',
  'One.\n\nTwo.\n\n\n\nThree.',
  '[1] Intro [2, 3]',
];

export const TEXT_STATS_CASES = [
  ['1. Empty and whitespace-only return all zeros', () => {
    const z = { words: 0, charsWithSpaces: 0, charsNoSpaces: 0, sentences: 0, paragraphs: 0 };
    assert.deepEqual(countText(''), z);
    assert.deepEqual(countText('   \t\r\n\u00a0  '), z);
  }],
  ['2. Basic words, hyphenation, abbreviation, decimals', () => {
    assert.equal(countText('Hello world').words, 2);
    assert.equal(countText('well-known result').words, 2);
    assert.equal(countText('e.g. this').words, 2);
    assert.equal(countText('3.14 is pi').words, 3);
  }],
  ['3. Em dash and ignoreSymbolOnly toggle', () => {
    assert.equal(countText('a \u2014 b').words, 3);
    assert.equal(countText('a \u2014 b', { ignoreSymbolOnly: true }).words, 2);
    assert.equal(countText('a - b & c', { ignoreSymbolOnly: true }).words, 3);
  }],
  ['4. Tabs, newlines, and non-breaking spaces separate words', () => {
    assert.equal(countText('one\ttwo\nthree\u00a0four').words, 4);
  }],
  ['5. Unicode scripts, emoji, and astral characters count correctly', () => {
    assert.equal(countText('\u0928\u092e\u0938\u094d\u0924\u0947 \u0926\u0941\u0928\u093f\u092f\u093e').words, 2);
    const astral = countText('a \ud83d\ude00 \ud835\udc9c');
    assert.equal(astral.charsWithSpaces, 5);
    assert.equal(astral.charsNoSpaces, 3);
  }],
  ['6. CRLF line breaks excluded from charsWithSpaces', () => {
    const res = countText('ab\r\ncd');
    assert.equal(res.words, 2);
    assert.equal(res.charsWithSpaces, 4);
    assert.equal(res.charsNoSpaces, 4);
  }],
  ['7. ignoreBracketCitations strips numeric citations only', () => {
    const res = countText('Results [1, 2] and [3-5] hold [see Fig. 2] plus [12]-[14].', {
      ignoreBracketCitations: true,
    });
    assert.equal(res.words, 8);
  }],
  ['8. Approximate sentence splitting respects abbreviations and decimals', () => {
    assert.equal(countText('Dr. Smith measured 3.14 units. It worked! Did it? Yes.').sentences, 4);
    assert.equal(countText('See Fig. 2 and Eq. 3 for details.').sentences, 1);
    assert.equal(countText('et al. found this.').sentences, 1);
    assert.equal(countText('\u0928\u092e\u0938\u094d\u0924\u0947\u0964 \u0915\u0948\u0938\u0947?').sentences, 2);
  }],
  ['9. Paragraphs separated by one or more blank lines', () => {
    assert.equal(countText('A.\n\nB.\n\n\nC.\n\n\n\nD.').paragraphs, 4);
    assert.equal(countText('A.\n \n\t\nB.').paragraphs, 2);
  }],
  ['10. limitStatus boundaries for max, range, and invalid limits', () => {
    assert.deepEqual(limitStatus(89, { mode: 'max', max: 100 }), { state: 'under', message: '11 words left' });
    assert.deepEqual(limitStatus(90, { mode: 'max', max: 100 }), { state: 'near', message: '10 words left' });
    assert.deepEqual(limitStatus(99, { mode: 'max', max: 100 }), { state: 'near', message: '1 word left' });
    assert.deepEqual(limitStatus(100, { mode: 'max', max: 100 }), { state: 'near', message: '0 words left' });
    assert.deepEqual(limitStatus(101, { mode: 'max', max: 100 }), { state: 'over', message: '1 word over the limit' });
    assert.deepEqual(limitStatus(45, { mode: 'range', min: 50, max: 100 }), { state: 'below', message: '5 more words needed to reach the minimum' });
    assert.deepEqual(limitStatus(50, { mode: 'range', min: 50, max: 100 }), { state: 'within', message: 'Within the range' });
    assert.deepEqual(limitStatus(100, { mode: 'range', min: 50, max: 100 }), { state: 'within', message: 'Within the range' });
    assert.deepEqual(limitStatus(102, { mode: 'range', min: 50, max: 100 }), { state: 'over', message: '2 words over the limit' });
    assert.equal(limitStatus(10, { mode: 'max', max: 0 }).state, 'none');
    assert.equal(limitStatus(10, { mode: 'range', min: 20, max: 10 }).state, 'none');
    assert.equal(limitStatus(10, { mode: 'max', max: 10.5 }).state, 'none');
  }],
  ['11. 1,000,000-character input finishes in under 1 second', () => {
    const big = 'word '.repeat(200000);
    const t0 = performance.now();
    const res = countText(big, { ignoreSymbolOnly: true, ignoreBracketCitations: true });
    const ms = performance.now() - t0;
    assert.equal(res.words, 200000);
    assert.ok(ms < 1000, `Took ${ms.toFixed(1)}ms`);
  }],
];

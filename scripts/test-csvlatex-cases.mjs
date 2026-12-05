import assert from 'node:assert/strict';
import { escapeLatex } from '../src/utils/csvLatex/escape.js';
import { generateLatex } from '../src/utils/csvLatex/generate.js';
import { columnIsNumeric, isNumeric, toNumber } from '../src/utils/csvLatex/numbers.js';
import { parseCsv } from '../src/utils/csvLatex/parseCsv.js';

function countUnescapedAmpersands(line) {
  let count = 0;
  for (let i = 0; i < line.length; i++) {
    if (line[i] === '&') {
      let slashes = 0;
      for (let j = i - 1; j >= 0 && line[j] === '\\'; j--) slashes++;
      if (slashes % 2 === 0) count++;
    }
  }
  return count;
}

export const CSV_LATEX_CASES = [
  ['1. Quoted comma, newline, and doubled quotes survive', () => {
    const res = parseCsv('a,b\n"hello, world","line1\nline2 ""quoted"""');
    assert.deepEqual(res.rows, [['a', 'b'], ['hello, world', 'line1\nline2 "quoted"']]);
    assert.equal(res.warnings.length, 0);
  }],
  ['2. CRLF, CR, and BOM handled cleanly', () => {
    const res = parseCsv('\uFEFFcol1,col2\r\n1,2\r3,4\r');
    assert.deepEqual(res.rows, [['col1', 'col2'], ['1', '2'], ['3', '4']]);
  }],
  ['3. Delimiter detection: tab, semicolon, comma', () => {
    assert.equal(parseCsv('a\tb\nc\td').delimiter, '\t');
    assert.equal(parseCsv('a;b;c\n1;2;3').delimiter, ';');
    assert.equal(parseCsv('a,b\n1,2').delimiter, ',');
  }],
  ['4. Comma inside quotes does not affect delimiter detection', () => {
    const res = parseCsv('"a,b,c";d\n1;2');
    assert.equal(res.delimiter, ';');
    assert.deepEqual(res.rows, [['a,b,c', 'd'], ['1', '2']]);
  }],
  ['5. Ragged rows are padded and warned with row number', () => {
    const res = parseCsv('a,b,c\n1\n2,3,4');
    assert.deepEqual(res.rows, [['a', 'b', 'c'], ['1', '', ''], ['2', '3', '4']]);
    assert.ok(res.warnings.some((w) => /2/.test(w.message)));
  }],
  ['6. Trailing blank rows and blank lines dropped; empty returns []', () => {
    const res = parseCsv('\n\na,b\n\n1,2\n\n\n');
    assert.deepEqual(res.rows, [['a', 'b'], ['1', '2']]);
    assert.deepEqual(parseCsv('').rows, []);
    assert.deepEqual(parseCsv('   \n  \t  ').rows, []);
  }],
  ['7. Unterminated quote takes rest of text and warns without throwing', () => {
    const res = parseCsv('a,b\n"open,text');
    assert.deepEqual(res.rows, [['a', 'b'], ['open,text', '']]);
    assert.ok(res.warnings.some((w) => /unterminated/i.test(w.message)));
  }],
  ['8. escapeLatex handles all 13 chars and backslash+ampersand without double escaping', () => {
    assert.equal(escapeLatex('\\&'), '\\textbackslash{}\\&');
    assert.equal(escapeLatex('%$#_{}'), '\\%\\$\\#\\_\\{\\}');
    assert.equal(escapeLatex('~^<>|'), '\\textasciitilde{}\\textasciicircum{}\\textless{}\\textgreater{}\\textbar{}');
    assert.equal(escapeLatex('caf\u00e9\nline2'), 'caf\u00e9 line2');
  }],
  ['9. isNumeric and toNumber validate numeric variants and reject non-numeric', () => {
    for (const s of ['1,234.5', '-3', '\u22123.5', '12%', '1e-3', '+4']) assert.equal(isNumeric(s), true, s);
    for (const s of ['abc', '', '1.2.3', '-', 'NA', 'n/a']) assert.equal(isNumeric(s), false, s);
    assert.equal(toNumber('\u22121,234.5%'), -1234.5);
    assert.equal(toNumber('NA'), null);
  }],
  ['10. columnIsNumeric enforces 80% rule and all-empty false', () => {
    assert.equal(columnIsNumeric(['1', '2', '3', '4', 'NA']), true);
    assert.equal(columnIsNumeric(['1', '2', '3', 'NA', 'NA']), false);
    assert.equal(columnIsNumeric(['', '  ', '']), false);
  }],
  ['11. Auto alignment (r numeric, l text) and explicit overrides', () => {
    const rows = [['Name', 'Score', 'Rank'], ['Alpha', '90', '1'], ['Beta', '85', '2']];
    const autoRes = generateLatex(rows);
    assert.deepEqual(autoRes.preview.align, ['l', 'r', 'r']);
    assert.ok(autoRes.latex.includes('\\begin{tabular}{lrr}'));
    const customRes = generateLatex(rows, { align: ['c', 'auto', 'l'] });
    assert.deepEqual(customRes.preview.align, ['c', 'r', 'l']);
    assert.ok(customRes.latex.includes('\\begin{tabular}{crl}'));
  }],
  ['12. best max and min with ties bolded from unrounded numbers', () => {
    const rows = [['Model', 'Acc', 'Err'], ['M1', '9.149', '1.004'], ['M2', '9.146', '1.001'], ['M3', '9.149', '2.000']];
    const res = generateLatex(rows, { best: ['none', 'max', 'min'], decimals: 2 });
    assert.equal(res.preview.rows[0][1].text, '9.15');
    assert.equal(res.preview.rows[0][1].bold, true);
    assert.equal(res.preview.rows[1][1].bold, false);
    assert.equal(res.preview.rows[2][1].bold, true);
    assert.equal(res.preview.rows[1][2].bold, true);
    assert.ok(res.warnings.some((w) => w.message.includes('Rounded values are only for display')));
  }],
  ['13. best on non-numeric column ignored with warning', () => {
    const rows = [['Model', 'Notes'], ['M1', 'good'], ['M2', 'ok']];
    const res = generateLatex(rows, { best: ['none', 'max'] });
    assert.ok(res.warnings.some((w) => w.message.includes('Notes') || w.message.includes('column 2')));
    assert.ok(!res.latex.includes('\\textbf{good}'));
  }],
  ['14. decimals rounding preserves %, leaves exponent and text untouched', () => {
    const rows = [['Val', 'Pct', 'Sci', 'Txt'], ['3.14159', '12.345%', '1e-3', 'hello']];
    const res = generateLatex(rows, { hasHeader: true, decimals: 2 });
    assert.equal(res.preview.rows[0][0].text, '3.14');
    const pctRes = generateLatex([['12.345%']], { hasHeader: false, decimals: 1 });
    assert.equal(pctRes.preview.rows[0][0].text, '12.3%');
    assert.equal(res.preview.rows[0][2].text, '1e-3');
    assert.equal(res.preview.rows[0][3].text, 'hello');
  }],
  ['15. minusSign on/off and bold negative renders as $\\mathbf{-3.2}$', () => {
    const rows = [['V'], ['-3.2'], ['1.0']];
    const on = generateLatex(rows, { best: ['min'], minusSign: true });
    assert.ok(on.latex.includes('$\\mathbf{-3.2}$'));
    const off = generateLatex([['V'], ['\u22123.2'], ['1.0']], { best: ['none'], minusSign: false });
    assert.ok(!off.latex.includes('$-3.2$'));
    const plainNeg = generateLatex([['-3.2']], { hasHeader: false, minusSign: true });
    assert.ok(plainNeg.latex.includes('$-3.2$'));
  }],
  ['16. hasHeader false, hline, plain, and boldHeader', () => {
    const noHdr = generateLatex([['a', '1'], ['b', '2']], { hasHeader: false });
    assert.ok(!noHdr.latex.includes('\\midrule'));
    const hline = generateLatex([['h1', 'h2'], ['a', '1']], { style: 'hline', boldHeader: true });
    assert.ok(hline.latex.includes('\\hline'));
    assert.ok(hline.latex.includes('\\textbf{h1}'));
    assert.ok(!hline.latex.includes('% Requires'));
    const plain = generateLatex([['h1', 'h2'], ['a', '1']], { style: 'plain' });
    assert.ok(!plain.latex.includes('\\hline') && !plain.latex.includes('\\toprule') && !plain.latex.includes('% Requires'));
  }],
  ['17. resizebox and tablestar wrappers', () => {
    const rb = generateLatex([['A', 'B'], ['1', '2']], { wide: 'resizebox' });
    assert.ok(rb.latex.includes('\\resizebox{\\textwidth}{!}{%'));
    const ts = generateLatex([['A', 'B'], ['1', '2']], { wide: 'tablestar' });
    assert.ok(ts.latex.includes('\\begin{table*}[htbp]') && ts.latex.includes('\\end{table*}'));
  }],
  ['18. Label sanitizing, caption escaping, and caption above label', () => {
    const res = generateLatex([['A'], ['1']], { caption: '50% & more', label: 'tab: my table!@#1' });
    assert.ok(res.latex.includes('\\caption{50\\% \\& more}'));
    assert.ok(res.latex.includes('\\label{tab:-my-table1}'));
    assert.ok(res.latex.indexOf('\\caption{') < res.latex.indexOf('\\label{'));
  }],
  ['19. Unescaped & count matches (cols - 1) per row and \\begin/\\end balance', () => {
    const res = generateLatex([['A & B', 'C \\& D', 'E'], ['1 & 2', '\\', '3']], { style: 'booktabs' });
    const rowLines = res.latex.split('\n').filter((l) => l.trim().endsWith('\\\\'));
    assert.equal(rowLines.length, 2);
    for (const rl of rowLines) assert.equal(countUnescapedAmpersands(rl), 2);
    const begins = (res.latex.match(/\\begin\{/g) || []).length;
    const ends = (res.latex.match(/\\end\{/g) || []).length;
    assert.equal(begins, ends);
  }],
  ['20. escape false passes text through unchanged', () => {
    const res = generateLatex([['\\textbf{A}', '$x$ & $y$']], { hasHeader: false, escape: false });
    assert.ok(res.latex.includes('\\textbf{A} & $x$ & $y$ \\\\'));
  }],
  ['21. 1,000x30 generates in under 1 second and inputs are not mutated', () => {
    const rows = Array.from({ length: 1000 }, (_, r) => Array.from({ length: 30 }, (_, c) => (c === 0 ? `R${r}` : String(r + c))));
    const snapshot = JSON.stringify(rows[0]);
    const t0 = performance.now();
    const res = generateLatex(rows);
    const elapsed = performance.now() - t0;
    assert.ok(elapsed < 1000, `Took ${elapsed.toFixed(1)}ms`);
    assert.equal(JSON.stringify(rows[0]), snapshot);
    assert.ok(res.warnings.some((w) => w.message.includes('30 columns')));
  }],
  ['22. Empty data returns warning and empty latex', () => {
    const res = generateLatex([]);
    assert.equal(res.latex, '');
    assert.equal(res.warnings[0].message, 'There is no data to convert.');
  }],
];

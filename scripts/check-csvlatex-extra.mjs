// Independent checks for the CSV to LaTeX engine in src/utils/csvLatex/.
// Put this file in the scripts/ folder and run:  node scripts/check-csvlatex-extra.mjs
// It only reads the engine. It changes nothing.

import * as parseMod from '../src/utils/csvLatex/parseCsv.js';
import * as numMod from '../src/utils/csvLatex/numbers.js';
import * as genMod from '../src/utils/csvLatex/generate.js';

const parseCsv = parseMod.parseCsv ?? parseMod.default;
const generateLatex = genMod.generateLatex ?? genMod.default;
const isNumeric = numMod.isNumeric;
const toNumber = numMod.toNumber;

function gen(text, opts) {
  const parsed = parseCsv(text);
  return { parsed, ...generateLatex(parsed.rows, opts ?? {}) };
}

let failed = 0;
let total = 0;
function test(name, fn) {
  total++;
  try {
    const r = fn();
    if (r === true) { console.log('PASS: ' + name); return; }
    failed++;
    console.log('FAIL: ' + name + (r ? '\n      ' + String(r).replace(/\n/g, '\n      ') : ''));
  } catch (e) {
    failed++;
    console.log('FAIL: ' + name + '\n      threw: ' + (e && e.message));
  }
}
const has = (s, part) => s.includes(part) || 'missing: ' + part + '\n--- latex ---\n' + s;
const count = (s, part) => s.split(part).length - 1;
const rowLines = (latex) => latex.split('\n').filter((l) => l.trimEnd().endsWith('\\\\'));
const unescapedAmps = (line) => (line.match(/(?<!\\)&/g) || []).length;

test('1. Excel paste (tabs) with a header gives booktabs and column spec lrr', () => {
  const { latex } = gen('Method\tAcc\tF1\nA\t90.1\t88.2\nB\t91.5\t87.9');
  for (const p of ['\\toprule', '\\midrule', '\\bottomrule', '\\begin{tabular}{lrr}']) {
    const r = has(latex, p); if (r !== true) return r;
  }
  return true;
});

test('2. Special characters in cells and headers are escaped', () => {
  const { latex } = gen('Name,R_2\nx,50% & more_text');
  for (const p of ['50\\% \\& more\\_text', 'R\\_2']) { const r = has(latex, p); if (r !== true) return r; }
  return true;
});

test('3. Best max bolds every tied value and nothing else', () => {
  const { latex } = gen('M,Score\nA,0.9\nB,0.95\nC,0.95', { best: ['none', 'max'] });
  if (count(latex, '\\textbf{0.95}') !== 2) return 'expected two bold 0.95 cells\n' + latex;
  return !/\\textbf\{0\.9\}/.test(latex) || '0.9 should not be bold';
});

test('4. Best value is picked from unrounded numbers', () => {
  const { latex } = gen('M,S\nA,0.9449\nB,0.9444', { best: ['none', 'max'], decimals: 2 });
  return count(latex, '\\textbf{0.94}') === 1 || 'expected exactly one bold 0.94\n' + latex;
});

test('5. Best min bolds the smallest value', () => {
  const { latex } = gen('M,Err\nA,3\nB,1\nC,2', { best: ['none', 'min'] });
  if (count(latex, '\\textbf{1}') !== 1) return 'expected one bold 1\n' + latex;
  return !latex.includes('\\textbf{3}') || '3 should not be bold';
});

test('6. A negative number is written in math mode with an ASCII minus', () => {
  const { latex } = gen('A,B\nx,-3.2');
  return has(latex, '$-3.2$');
});

test('7. The Unicode minus sign is accepted as negative', () => {
  const { latex } = gen('A,B\nx,\u22123.2');
  return has(latex, '$-3.2$');
});

test('8. A percent sign in a number is escaped', () => {
  const { latex } = gen('A,B\nx,12.5%');
  return has(latex, '12.5\\%');
});

test('9. Quoted thousands separators stay one cell and the column is numeric', () => {
  const { latex } = gen('"Name","Pop"\n"X","1,234,567"');
  return has(latex, '\\begin{tabular}{lr}');
});

test('10. A header-only table does not crash', () => {
  const r = gen('A,B,C');
  return typeof r.latex === 'string' || 'latex should be a string';
});

test('11. hasHeader false produces no midrule', () => {
  const { latex } = gen('1,2\n3,4', { hasHeader: false });
  return !latex.includes('\\midrule') || 'midrule should not appear without a header';
});

test('12. The caption is above the label, and the label is sanitised', () => {
  const { latex } = gen('A,B\n1,2', { caption: 'Results on A & B', label: 'tab: results 1' });
  const a = has(latex, '\\caption{Results on A \\& B}'); if (a !== true) return a;
  const m = latex.match(/\\label\{([^}]*)\}/);
  if (!m) return 'no label found';
  if (!/^[A-Za-z0-9:_-]+$/.test(m[1])) return 'label contains unsafe characters: ' + m[1];
  return latex.indexOf('\\caption') < latex.indexOf('\\label') || 'caption should come before label';
});

test('13. Every row has exactly (columns - 1) unescaped & signs, even with & in cells', () => {
  const { latex } = gen('a&b,c,d,e\n1&2,3,4,5\n6,7&8,9,10');
  const rows = rowLines(latex);
  if (rows.length < 3) return 'expected at least 3 rows, found ' + rows.length;
  const bad = rows.filter((l) => unescapedAmps(l) !== 3);
  return bad.length === 0 || 'rows with the wrong number of &:\n' + bad.join('\n');
});

test('14. resizebox wraps the tabular and the braces balance', () => {
  const { latex } = gen('A,B\n1,2', { wide: 'resizebox' });
  const a = has(latex, '\\resizebox{\\textwidth}{!}{%'); if (a !== true) return a;
  const open = count(latex, '{') - count(latex, '\\{');
  const close = count(latex, '}') - count(latex, '\\}');
  return open === close || 'unbalanced braces (' + open + ' open, ' + close + ' close)';
});

test('15. A newline inside a quoted cell becomes a space', () => {
  const { latex } = gen('A,B\n"line1\nline2",x');
  return has(latex, 'line1 line2');
});

test('16. Scientific notation is numeric and is not rounded', () => {
  const { latex } = gen('A,B\nx,1e-3', { decimals: 2 });
  const a = has(latex, '\\begin{tabular}{lr}'); if (a !== true) return a;
  return has(latex, '1e-3');
});

test('17. The input rows are not changed', () => {
  const parsed = parseCsv('A,B\n1,2\n3,4');
  const before = JSON.stringify(parsed.rows);
  generateLatex(parsed.rows, { best: ['none', 'max'], decimals: 1 });
  return JSON.stringify(parsed.rows) === before || 'generateLatex changed its input';
});

test('18. A semicolon file with decimal commas is read as 2 columns', () => {
  const p = parseCsv('a;b\n1,5;2,5');
  if (p.delimiter !== ';') return 'delimiter should be ;, got ' + p.delimiter;
  return JSON.stringify(p.rows) === JSON.stringify([['a', 'b'], ['1,5', '2,5']]) || 'rows were ' + JSON.stringify(p.rows);
});

test('19. A decimal comma is never silently read as a thousands separator', () => {
  if (typeof toNumber !== 'function') return 'toNumber is not exported (skip if named differently)';
  const v = toNumber('1,5');
  return v === null || v === 1.5 || '"1,5" became ' + v + ' (should be null or 1.5, not 15)';
});

test('20. emptyCell replaces empty cells', () => {
  const { latex } = gen('A,B\nx,\ny,2', { emptyCell: '--' });
  return has(latex, '--');
});

test('21. With escape off, text is passed through unchanged', () => {
  const { latex } = gen('A,B\nx,50% & y', { escape: false });
  return has(latex, '50% & y');
});

test('22. More than 12 columns gives a width warning', () => {
  const header = Array.from({ length: 13 }, (_, i) => 'c' + i).join(',');
  const body = Array.from({ length: 13 }, (_, i) => String(i)).join(',');
  const { warnings } = gen(header + '\n' + body);
  return warnings.some((w) => /column/i.test(w.message)) || 'no warning about the number of columns';
});

console.log('\nSummary: ' + (total - failed) + ' passed, ' + failed + ' failed (total ' + total + ')');
process.exit(failed ? 1 : 0);

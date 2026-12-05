import { CSV_LATEX_CASES } from './test-csvlatex-cases.mjs';

let passed = 0;
let failed = 0;

for (const [name, fn] of CSV_LATEX_CASES) {
  try {
    fn();
    console.log(`PASS: ${name}`);
    passed++;
  } catch (err) {
    console.error(`FAIL: ${name}`);
    console.error(`  ${err.message}`);
    failed++;
  }
}

console.log(`\nSummary: ${passed} passed, ${failed} failed (total ${CSV_LATEX_CASES.length})`);
if (failed > 0) {
  process.exit(1);
}

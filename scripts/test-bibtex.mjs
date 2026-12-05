import { TESTS_PART_1 } from './bibtexCasesPart1.mjs';
import { TESTS_PART_2 } from './bibtexCasesPart2.mjs';

const ALL_CASES = [...TESTS_PART_1, ...TESTS_PART_2];
let passed = 0;
let failed = 0;

for (const [name, fn] of ALL_CASES) {
  try {
    fn();
    console.log(`PASS: ${name}`);
    passed += 1;
  } catch (err) {
    console.error(`FAIL: ${name}`);
    console.error(`  ${err.stack || err.message}`);
    failed += 1;
  }
}

console.log(`\nSummary: ${passed} passed, ${failed} failed (total ${ALL_CASES.length})`);
if (failed > 0) process.exit(1);

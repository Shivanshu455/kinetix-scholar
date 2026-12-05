import { countText } from '../src/utils/textStats.js';
import { TABLE_INPUTS, TEXT_STATS_CASES } from './test-textstats-cases.mjs';

let passed = 0;
let failed = 0;

for (const [name, fn] of TEXT_STATS_CASES) {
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

console.log(`\nSummary: ${passed} passed, ${failed} failed (total ${TEXT_STATS_CASES.length})`);
console.log('\nTable (input => words, charsWithSpaces, charsNoSpaces, sentences, paragraphs):');
for (const sample of TABLE_INPUTS) {
  const c = countText(sample);
  console.log(`${JSON.stringify(sample)} => ${c.words}, ${c.charsWithSpaces}, ${c.charsNoSpaces}, ${c.sentences}, ${c.paragraphs}`);
}

if (failed > 0) {
  process.exit(1);
}

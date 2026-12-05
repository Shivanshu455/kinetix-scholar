import { IEEE_INDIA } from '../src/data/ieeeIndia.js';
import { filterAndSortIeeeConferences } from '../src/utils/dates.js';

const MS_PER_DAY = 1000 * 60 * 60 * 24;
const YMD_RE = /^(\d{4})-(\d{2})-(\d{2})$/;

function parseValidYmd(str) {
  if (typeof str !== 'string') return null;
  const match = YMD_RE.exec(str.trim());
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const dt = new Date(year, month - 1, day);
  if (dt.getFullYear() !== year || dt.getMonth() !== month - 1 || dt.getDate() !== day) {
    return null;
  }
  return dt;
}

function getTodayMidnight() {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), now.getDate());
}

function daysBetween(later, earlier) {
  return Math.round((later.getTime() - earlier.getTime()) / MS_PER_DAY);
}

const today = getTodayMidnight();
const shownEntries = new Set(filterAndSortIeeeConferences(IEEE_INDIA));
const seenIds = new Set();
const warnings = [];
let shownCount = 0;
let hiddenCount = 0;

console.log('id | deadline | checkedOn | days_until_deadline | status');
console.log('---|----------|-----------|---------------------|-------');

for (let i = 0; i < IEEE_INDIA.length; i++) {
  const entry = IEEE_INDIA[i];
  const id = entry.id || `(missing id at index ${i})`;

  if (!entry.id) {
    warnings.push(`Entry at index ${i}: missing id`);
  } else if (seenIds.has(entry.id)) {
    warnings.push(`${id}: duplicate id`);
  } else {
    seenIds.add(entry.id);
  }

  for (const field of ['startDate', 'endDate', 'deadline', 'checkedOn']) {
    const val = entry[field];
    if (val !== null && val !== undefined && val !== '' && !parseValidYmd(val)) {
      warnings.push(`${id}: ${field} "${val}" is not a valid YYYY-MM-DD date`);
    }
  }

  const startDt = parseValidYmd(entry.startDate);
  const endDt = parseValidYmd(entry.endDate);
  const deadlineDt = parseValidYmd(entry.deadline);
  const checkedDt = parseValidYmd(entry.checkedOn);

  if (startDt && endDt && startDt > endDt) {
    warnings.push(`${id}: startDate (${entry.startDate}) is after endDate (${entry.endDate})`);
  }
  if (deadlineDt && startDt && deadlineDt >= startDt) {
    warnings.push(`${id}: deadline (${entry.deadline}) is on or after startDate (${entry.startDate})`);
  }
  if (typeof entry.officialUrl !== 'string' || !entry.officialUrl.startsWith('https://')) {
    warnings.push(`${id}: officialUrl "${entry.officialUrl ?? ''}" does not start with https://`);
  }
  if (checkedDt) {
    const checkedDiff = daysBetween(today, checkedDt);
    if (checkedDiff < 0) {
      warnings.push(`${id}: checkedOn (${entry.checkedOn}) is in the future`);
    } else if (checkedDiff > 30) {
      warnings.push(`${id}: checkedOn (${entry.checkedOn}) is ${checkedDiff} days ago (more than 30 days)`);
    }
  }

  const isShown = shownEntries.has(entry);
  let status;
  if (isShown) {
    shownCount++;
    status = 'shown';
  } else {
    hiddenCount++;
    if (!entry.checkedOn || typeof entry.checkedOn !== 'string' || !entry.checkedOn.trim()) {
      status = 'hidden: not checked';
    } else if (!deadlineDt) {
      status = 'hidden: no deadline';
    } else {
      status = 'hidden: deadline passed';
    }
  }

  const daysText = deadlineDt ? String(daysBetween(deadlineDt, today)) : 'n/a';
  const deadlineText = entry.deadline || 'none';
  const checkedText = entry.checkedOn || 'none';
  console.log(`${id} | ${deadlineText} | ${checkedText} | ${daysText} | ${status}`);
}

if (warnings.length > 0) {
  console.log('\nWarnings:');
  for (const w of warnings) {
    console.log(`- ${w}`);
  }
}

console.log(`\n${IEEE_INDIA.length} entries total, ${shownCount} shown, ${hiddenCount} hidden, ${warnings.length} warnings.`);

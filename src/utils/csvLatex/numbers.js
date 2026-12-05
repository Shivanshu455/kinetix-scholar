const NUMERIC_RE = /^[+\-\u2212]?(?:(?:\d{1,3}(?:,\d{3})+|\d+)(?:\.\d*)?|\.\d+)(?:[eE][+\-\u2212]?\d+)?%?$/;

export function isNumeric(cell) {
  if (cell === null || cell === undefined) return false;
  const trimmed = String(cell).trim();
  if (trimmed === '') return false;
  return NUMERIC_RE.test(trimmed);
}

export function toNumber(cell) {
  if (!isNumeric(cell)) return null;
  let s = String(cell).trim().replace(/\u2212/g, '-').replace(/,/g, '');
  if (s.endsWith('%')) s = s.slice(0, -1);
  const num = Number(s);
  return Number.isFinite(num) ? num : null;
}

export function columnIsNumeric(cells) {
  if (!Array.isArray(cells) || cells.length === 0) return false;
  let nonEmpty = 0;
  let numeric = 0;
  for (let i = 0; i < cells.length; i++) {
    const val = cells[i];
    if (val !== null && val !== undefined && String(val).trim() !== '') {
      nonEmpty++;
      if (isNumeric(val)) numeric++;
    }
  }
  return nonEmpty > 0 && numeric / nonEmpty >= 0.8;
}

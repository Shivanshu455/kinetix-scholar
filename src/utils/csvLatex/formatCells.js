import { escapeLatex } from './escape.js';
import { columnIsNumeric, isNumeric, toNumber } from './numbers.js';

export function resolveColumns(normalizedRows, headerRow, bodyRows, opts, warnings) {
  const numCols = normalizedRows[0].length;
  const sampleRows = bodyRows.length > 0 ? bodyRows : normalizedRows;
  const colNumeric = new Array(numCols);
  const resolvedAlign = new Array(numCols);
  const bestTargets = new Array(numCols).fill(null);

  for (let c = 0; c < numCols; c++) {
    const colCells = new Array(sampleRows.length);
    for (let r = 0; r < sampleRows.length; r++) colCells[r] = sampleRows[r][c];
    colNumeric[c] = columnIsNumeric(colCells);

    const a = opts.align[c];
    resolvedAlign[c] = a === 'l' || a === 'c' || a === 'r' ? a : colNumeric[c] ? 'r' : 'l';

    const bestMode = opts.best[c];
    if (bestMode === 'max' || bestMode === 'min') {
      if (!colNumeric[c]) {
        const colName = headerRow?.[c]?.trim() ? `"${headerRow[c].trim()}" (column ${c + 1})` : `column ${c + 1}`;
        warnings.push({ message: `Best highlighting ignored for ${colName} because it is not numeric.` });
      } else if (bodyRows.length > 0) {
        let target = null;
        for (let r = 0; r < bodyRows.length; r++) {
          const val = toNumber(bodyRows[r][c]);
          if (val === null) continue;
          if (target === null || (bestMode === 'max' ? val > target : val < target)) {
            target = val;
          }
        }
        bestTargets[c] = target;
      }
    }
  }

  return { colNumeric, resolvedAlign, bestTargets };
}

export function formatBodyRow(row, bestTargets, opts, state) {
  const latexCells = new Array(row.length);
  const previewCells = new Array(row.length);

  for (let c = 0; c < row.length; c++) {
    const raw = row[c];
    if (/\r|\n/.test(raw)) state.hadNewline = true;

    if (raw.trim() === '') {
      const empty = opts.emptyCell;
      latexCells[c] = opts.escape ? escapeLatex(empty) : empty;
      previewCells[c] = { text: empty, bold: false };
      continue;
    }

    const numeric = isNumeric(raw);
    const numVal = numeric ? toNumber(raw) : null;
    const trimmed = raw.trim();
    const hasExponent = numeric && /[eE]/.test(trimmed);
    let displayText = raw.replace(/\r\n|[\r\n]/g, ' ');
    let wasRounded = false;

    if (numeric && !hasExponent && opts.decimals !== null && numVal !== null) {
      const suffix = trimmed.endsWith('%') ? '%' : '';
      displayText = `${numVal.toFixed(opts.decimals)}${suffix}`;
      state.roundingUsed = true;
      wasRounded = true;
    } else if (numeric) {
      displayText = trimmed;
    }

    const isBest = bestTargets[c] !== null && numVal !== null && numVal === bestTargets[c];
    previewCells[c] = { text: displayText, bold: isBest };

    const startsNegative = numeric && (displayText.startsWith('-') || displayText.startsWith('\u2212'));
    if (opts.minusSign && startsNegative) {
      const mathBody = displayText.replace(/^\u2212/, '-').replace(/%/g, '\\%');
      latexCells[c] = isBest ? `$\\mathbf{${mathBody}}$` : `$${mathBody}$`;
    } else {
      const baseText = opts.escape ? escapeLatex(displayText) : wasRounded ? displayText : raw;
      latexCells[c] = isBest ? `\\textbf{${baseText}}` : baseText;
    }
  }

  return { latexCells, previewCells };
}

export function formatHeaderRow(headerRow, opts, state) {
  const latexCells = new Array(headerRow.length);
  const previewCells = new Array(headerRow.length);
  for (let c = 0; c < headerRow.length; c++) {
    const raw = headerRow[c];
    if (/\r|\n/.test(raw)) state.hadNewline = true;
    const isEmpty = raw.trim() === '';
    const display = isEmpty ? opts.emptyCell : raw.replace(/\r\n|[\r\n]/g, ' ');
    previewCells[c] = display;
    const baseText = opts.escape ? escapeLatex(display) : isEmpty ? opts.emptyCell : raw;
    latexCells[c] = opts.boldHeader ? `\\textbf{${baseText}}` : baseText;
  }
  return { latexCells, previewCells };
}

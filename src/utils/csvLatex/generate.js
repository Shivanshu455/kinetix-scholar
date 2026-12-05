import { escapeLatex } from './escape.js';
import { formatBodyRow, formatHeaderRow, resolveColumns } from './formatCells.js';

function normalizeOptions(options) {
  const o = options || {};
  return {
    hasHeader: o.hasHeader !== undefined ? Boolean(o.hasHeader) : true,
    style: o.style === 'hline' || o.style === 'plain' ? o.style : 'booktabs',
    align: Array.isArray(o.align) ? o.align : [],
    best: Array.isArray(o.best) ? o.best : [],
    caption: typeof o.caption === 'string' ? o.caption : '',
    label: typeof o.label === 'string' ? o.label : '',
    placement: o.placement !== undefined ? String(o.placement) : 'htbp',
    centering: o.centering !== undefined ? Boolean(o.centering) : true,
    escape: o.escape !== undefined ? Boolean(o.escape) : true,
    minusSign: o.minusSign !== undefined ? Boolean(o.minusSign) : true,
    decimals: Number.isInteger(o.decimals) && o.decimals >= 0 && o.decimals <= 6 ? o.decimals : null,
    wide: o.wide === 'resizebox' || o.wide === 'tablestar' ? o.wide : 'none',
    boldHeader: Boolean(o.boldHeader),
    emptyCell: o.emptyCell !== undefined ? String(o.emptyCell) : '',
    parseWarnings: Array.isArray(o.parseWarnings) ? o.parseWarnings : Array.isArray(o.warnings) ? o.warnings : [],
  };
}

function sanitizeLabel(rawLabel) {
  return String(rawLabel).trim().replace(/\s+/g, '-').replace(/[^A-Za-z0-9:_-]/g, '');
}

export function generateLatex(rows, options) {
  const opts = normalizeOptions(options);
  const warnings = opts.parseWarnings.map((w) => ({ message: w.message }));

  if (!Array.isArray(rows) || rows.length === 0 || rows.every((r) => !Array.isArray(r) || r.length === 0)) {
    warnings.push({ message: 'There is no data to convert.' });
    return { latex: '', warnings, preview: { header: null, rows: [], align: [] } };
  }

  let numCols = 0;
  for (let r = 0; r < rows.length; r++) {
    if (Array.isArray(rows[r]) && rows[r].length > numCols) numCols = rows[r].length;
  }

  const normalizedRows = new Array(rows.length);
  for (let r = 0; r < rows.length; r++) {
    const src = Array.isArray(rows[r]) ? rows[r] : [];
    const copy = new Array(numCols);
    for (let c = 0; c < numCols; c++) {
      copy[c] = c < src.length && src[c] !== null && src[c] !== undefined ? String(src[c]) : '';
    }
    if (src.length < numCols) {
      warnings.push({ message: `Row ${r + 1} had fewer cells than the widest row and was padded.` });
    }
    normalizedRows[r] = copy;
  }

  if (numCols > 12) {
    warnings.push({ message: `The table has ${numCols} columns and may be too wide. Try the resizebox option.` });
  }

  const headerRow = opts.hasHeader ? normalizedRows[0] : null;
  const bodyRows = opts.hasHeader ? normalizedRows.slice(1) : normalizedRows;
  const { resolvedAlign, bestTargets } = resolveColumns(normalizedRows, headerRow, bodyRows, opts, warnings);

  const state = { hadNewline: false, roundingUsed: false };
  const formattedHeader = headerRow ? formatHeaderRow(headerRow, opts, state) : null;
  const previewRows = new Array(bodyRows.length);
  const latexBodyRows = new Array(bodyRows.length);

  for (let r = 0; r < bodyRows.length; r++) {
    const { latexCells, previewCells } = formatBodyRow(bodyRows[r], bestTargets, opts, state);
    previewRows[r] = previewCells;
    latexBodyRows[r] = `${latexCells.join(' & ')} \\\\`;
  }

  if (state.hadNewline) {
    warnings.push({ message: 'One or more cells contained newlines, which were replaced with spaces.' });
  }
  if (state.roundingUsed) {
    warnings.push({ message: 'Rounded values are only for display. Best values are chosen from the original numbers.' });
  }

  const envName = opts.wide === 'tablestar' ? 'table*' : 'table';
  const placementSpec = opts.placement.trim() ? `[${opts.placement.trim()}]` : '';
  const colSpec = resolvedAlign.join('');
  const lines = [];

  if (opts.style === 'booktabs') lines.push('% Requires \\usepackage{booktabs}');
  lines.push(`\\begin{${envName}}${placementSpec}`);
  if (opts.centering) lines.push('  \\centering');
  if (opts.caption.trim() !== '') {
    const capText = opts.escape ? escapeLatex(opts.caption) : opts.caption;
    lines.push(`  \\caption{${capText}}`);
  }
  const cleanLabel = opts.label.trim() !== '' ? sanitizeLabel(opts.label) : '';
  if (cleanLabel !== '') lines.push(`  \\label{${cleanLabel}}`);

  const tabIndent = opts.wide === 'resizebox' ? '    ' : '  ';
  const rowIndent = `${tabIndent}  `;
  if (opts.wide === 'resizebox') lines.push('  \\resizebox{\\textwidth}{!}{%');
  lines.push(`${tabIndent}\\begin{tabular}{${colSpec}}`);

  if (opts.style === 'booktabs') {
    lines.push(`${rowIndent}\\toprule`);
    if (formattedHeader) {
      lines.push(`${rowIndent}${formattedHeader.latexCells.join(' & ')} \\\\`);
      lines.push(`${rowIndent}\\midrule`);
    }
    for (let r = 0; r < latexBodyRows.length; r++) lines.push(`${rowIndent}${latexBodyRows[r]}`);
    lines.push(`${rowIndent}\\bottomrule`);
  } else if (opts.style === 'hline') {
    lines.push(`${rowIndent}\\hline`);
    if (formattedHeader) {
      lines.push(`${rowIndent}${formattedHeader.latexCells.join(' & ')} \\\\`);
      lines.push(`${rowIndent}\\hline`);
    }
    for (let r = 0; r < latexBodyRows.length; r++) {
      lines.push(`${rowIndent}${latexBodyRows[r]}`);
      lines.push(`${rowIndent}\\hline`);
    }
  } else {
    if (formattedHeader) lines.push(`${rowIndent}${formattedHeader.latexCells.join(' & ')} \\\\`);
    for (let r = 0; r < latexBodyRows.length; r++) lines.push(`${rowIndent}${latexBodyRows[r]}`);
  }

  lines.push(`${tabIndent}\\end{tabular}`);
  if (opts.wide === 'resizebox') lines.push('  }');
  lines.push(`\\end{${envName}}`);

  return {
    latex: lines.join('\n'),
    warnings,
    preview: {
      header: formattedHeader ? formattedHeader.previewCells : null,
      rows: previewRows,
      align: resolvedAlign,
    },
  };
}

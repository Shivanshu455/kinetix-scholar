function detectDelimiter(text) {
  const lines = text.split('\n');
  let targetLine = '';
  for (let i = 0; i < lines.length; i++) {
    if (lines[i].trim() !== '') {
      targetLine = lines[i];
      break;
    }
  }
  let inQuotes = false;
  let tabs = 0;
  let commas = 0;
  let semis = 0;
  for (let i = 0; i < targetLine.length; i++) {
    const ch = targetLine[i];
    if (ch === '"') {
      if (inQuotes && targetLine[i + 1] === '"') {
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (!inQuotes) {
      if (ch === '\t') tabs++;
      else if (ch === ',') commas++;
      else if (ch === ';') semis++;
    }
  }
  if (tabs > 0) return '\t';
  if (semis > commas) return ';';
  return ',';
}

export function parseCsv(text, delimiter) {
  if (typeof text !== 'string') {
    return { rows: [], delimiter: delimiter || ',', warnings: [] };
  }
  const cleanText = text.replace(/^\uFEFF/, '').replace(/\r\n/g, '\n').replace(/\r/g, '\n');
  const delim = delimiter || detectDelimiter(cleanText);
  if (cleanText.trim() === '') {
    return { rows: [], delimiter: delim, warnings: [] };
  }

  const rows = [];
  const warnings = [];
  let row = [];
  let cell = '';
  let inQuotes = false;
  let atFieldStart = true;
  let fieldWasQuoted = false;
  let i = 0;

  const pushCell = () => {
    row.push(fieldWasQuoted ? cell : cell.trim());
    cell = '';
    atFieldStart = true;
    fieldWasQuoted = false;
  };

  const pushRow = () => {
    pushCell();
    const isBlankLine = row.length === 1 && row[0] === '' && !cleanTextHadQuotesOnLine;
    if (!isBlankLine) {
      rows.push(row);
    }
    row = [];
    cleanTextHadQuotesOnLine = false;
  };

  let cleanTextHadQuotesOnLine = false;

  while (i < cleanText.length) {
    const ch = cleanText[i];
    if (inQuotes) {
      if (ch === '"') {
        if (cleanText[i + 1] === '"') {
          cell += '"';
          i += 2;
          continue;
        }
        inQuotes = false;
        i++;
        while (i < cleanText.length && cleanText[i] !== delim && cleanText[i] !== '\n') {
          if (cleanText[i] !== ' ' && cleanText[i] !== '\t') cell += cleanText[i];
          i++;
        }
        continue;
      }
      cell += ch;
      i++;
      continue;
    }

    if (atFieldStart && ch === '"') {
      inQuotes = true;
      atFieldStart = false;
      fieldWasQuoted = true;
      cleanTextHadQuotesOnLine = true;
      i++;
      continue;
    }

    if (atFieldStart && (ch === ' ' || (ch === '\t' && delim !== '\t'))) {
      let look = i;
      while (look < cleanText.length && (cleanText[look] === ' ' || (cleanText[look] === '\t' && delim !== '\t'))) {
        look++;
      }
      if (cleanText[look] === '"') {
        i = look;
        continue;
      }
    }

    if (ch === delim) {
      pushCell();
      i++;
      continue;
    }

    if (ch === '\n') {
      pushRow();
      i++;
      continue;
    }

    atFieldStart = false;
    cell += ch;
    i++;
  }

  if (inQuotes) {
    warnings.push({ message: 'Unterminated quote in CSV input.' });
  }
  if (!atFieldStart || row.length > 0 || cell !== '') {
    pushRow();
  }

  while (rows.length > 0 && rows[rows.length - 1].every((c) => c === '')) {
    rows.pop();
  }

  if (rows.length > 0) {
    let maxCols = 0;
    for (let r = 0; r < rows.length; r++) {
      if (rows[r].length > maxCols) maxCols = rows[r].length;
    }
    for (let r = 0; r < rows.length; r++) {
      if (rows[r].length < maxCols) {
        while (rows[r].length < maxCols) rows[r].push('');
        warnings.push({
          message: `Row ${r + 1} had fewer cells than the widest row and was padded with empty cells.`,
        });
      }
    }
  }

  return { rows, delimiter: delim, warnings };
}

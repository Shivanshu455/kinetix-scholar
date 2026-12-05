function splitAtTopLevelAnd(raw) {
  const parts = [];
  let depth = 0;
  let start = 0;

  for (let i = 0; i < raw.length; i += 1) {
    const ch = raw[i];
    if (ch === '\\') {
      i += 1;
      continue;
    }
    if (ch === '{') {
      depth += 1;
    } else if (ch === '}' && depth > 0) {
      depth -= 1;
    } else if (depth === 0 && /\s/.test(ch)) {
      const rest = raw.slice(i);
      const match = rest.match(/^\s+and\s+/i);
      if (match) {
        parts.push(raw.slice(start, i));
        i += match[0].length - 1;
        start = i + 1;
      }
    }
  }

  parts.push(raw.slice(start));
  return parts;
}

function isWholeBraced(str) {
  if (!str.startsWith('{') || !str.endsWith('}')) return false;
  let depth = 0;
  for (let i = 0; i < str.length; i += 1) {
    if (str[i] === '\\') {
      i += 1;
      continue;
    }
    if (str[i] === '{') depth += 1;
    else if (str[i] === '}') {
      depth -= 1;
      if (depth === 0 && i < str.length - 1) return false;
    }
  }
  return depth === 0;
}

function splitTopLevel(str, separatorRegex) {
  const parts = [];
  let depth = 0;
  let start = 0;

  for (let i = 0; i < str.length; i += 1) {
    const ch = str[i];
    if (ch === '\\') {
      i += 1;
      continue;
    }
    if (ch === '{') depth += 1;
    else if (ch === '}' && depth > 0) depth -= 1;
    else if (depth === 0 && separatorRegex.test(ch)) {
      parts.push(str.slice(start, i));
      start = i + 1;
    }
  }
  parts.push(str.slice(start));
  return parts;
}

export function parseAuthors(value) {
  if (!value || typeof value !== 'string') return [];

  const chunks = splitAtTopLevelAnd(value);
  const authors = [];

  for (const rawChunk of chunks) {
    const chunk = rawChunk.trim();
    if (!chunk || chunk.toLowerCase() === 'others') continue;

    if (isWholeBraced(chunk)) {
      authors.push({ last: chunk.slice(1, -1).trim(), first: '' });
      continue;
    }

    const commaParts = splitTopLevel(chunk, /,/).map((p) => p.trim()).filter(Boolean);
    if (commaParts.length >= 2) {
      authors.push({
        last: commaParts[0],
        first: commaParts[commaParts.length - 1]
      });
      continue;
    }

    const spaceTokens = splitTopLevel(chunk, /\s/).map((t) => t.trim()).filter(Boolean);
    if (spaceTokens.length === 1) {
      authors.push({ last: spaceTokens[0], first: '' });
    } else if (spaceTokens.length > 1) {
      authors.push({
        last: spaceTokens[spaceTokens.length - 1],
        first: spaceTokens.slice(0, -1).join(' ')
      });
    }
  }

  return authors;
}

export function lastNameAscii(name) {
  return String(name || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '');
}

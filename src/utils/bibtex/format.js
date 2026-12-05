function formatField(field) {
  if (field.delimiter === 'quote') return `  ${field.name} = "${field.value}",`;
  if (field.delimiter === 'bare') return `  ${field.name} = ${field.value},`;
  return `  ${field.name} = {${field.value}},`;
}

function formatEntry(entry) {
  const lines = [`@${entry.entryType}{${entry.key},`];
  for (const field of entry.fields) {
    lines.push(formatField(field));
  }
  lines.push('}');
  return lines.join('\n');
}

export function format(items) {
  if (!Array.isArray(items) || items.length === 0) return '';

  const blocks = [];
  for (const item of items) {
    if (item.type === 'entry') {
      blocks.push(formatEntry(item));
    } else if (item.type === 'text' && item.raw.trim() === '') {
      continue;
    } else {
      blocks.push(item.raw.replace(/\n+$/, ''));
    }
  }

  if (blocks.length === 0) return '';
  return `${blocks.join('\n\n')}\n`;
}

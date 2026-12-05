const ESCAPE_MAP = {
  '\\': '\\textbackslash{}',
  '&': '\\&',
  '%': '\\%',
  '$': '\\$',
  '#': '\\#',
  '_': '\\_',
  '{': '\\{',
  '}': '\\}',
  '~': '\\textasciitilde{}',
  '^': '\\textasciicircum{}',
  '<': '\\textless{}',
  '>': '\\textgreater{}',
  '|': '\\textbar{}',
};

const ESCAPE_RE = /\r\n|[\r\n\\&%$#_{}~^<>|]/g;

export function escapeLatex(text) {
  if (text === null || text === undefined) return '';
  return String(text).replace(ESCAPE_RE, (match) => {
    if (match === '\r\n' || match === '\r' || match === '\n') {
      return ' ';
    }
    return ESCAPE_MAP[match] ?? match;
  });
}

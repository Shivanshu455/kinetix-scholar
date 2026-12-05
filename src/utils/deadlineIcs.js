import { getNextDayCompact } from './deadlineDates.js';

const encoder = new TextEncoder();

export function escapeIcsText(value) {
  return String(value || '')
    .replace(/\\/g, '\\\\')
    .replace(/\r\n|\r|\n/g, '\\n')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,');
}

export function foldIcsLine(line) {
  if (encoder.encode(line).length <= 75) return line;
  const parts = [];
  let current = '';
  let currentBytes = 0;
  let limit = 75;

  for (const ch of line) {
    const chBytes = encoder.encode(ch).length;
    if (currentBytes + chBytes > limit) {
      parts.push(current);
      current = ` ${ch}`;
      currentBytes = 1 + chBytes;
      limit = 75;
    } else {
      current += ch;
      currentBytes += chBytes;
    }
  }

  if (current) parts.push(current);
  return parts.join('\r\n');
}

function getUtcStamp() {
  const now = new Date();
  const y = String(now.getUTCFullYear()).padStart(4, '0');
  const m = String(now.getUTCMonth() + 1).padStart(2, '0');
  const d = String(now.getUTCDate()).padStart(2, '0');
  const hh = String(now.getUTCHours()).padStart(2, '0');
  const mm = String(now.getUTCMinutes()).padStart(2, '0');
  const ss = String(now.getUTCSeconds()).padStart(2, '0');
  return `${y}${m}${d}T${hh}${mm}${ss}Z`;
}

function buildEventLines(entry, dtstamp) {
  const startCompact = entry.date.replace(/-/g, '');
  const endCompact = getNextDayCompact(entry.date);
  const descParts = [];
  if (entry.note) descParts.push(entry.note);
  if (entry.link) descParts.push(entry.link);

  const lines = [
    'BEGIN:VEVENT',
    `UID:${entry.id}@kinetix-scholar`,
    `DTSTAMP:${dtstamp}`,
    `DTSTART;VALUE=DATE:${startCompact}`,
    `DTEND;VALUE=DATE:${endCompact}`,
    `SUMMARY:${escapeIcsText(`Deadline: ${entry.name}`)}`
  ];

  if (descParts.length > 0) {
    lines.push(`DESCRIPTION:${escapeIcsText(descParts.join('\n'))}`);
  }
  if (entry.link) {
    lines.push(`URL:${entry.link}`);
  }

  lines.push(
    'BEGIN:VALARM',
    'ACTION:DISPLAY',
    `DESCRIPTION:${escapeIcsText(`Deadline in 7 days: ${entry.name}`)}`,
    'TRIGGER:-P6DT15H',
    'END:VALARM',
    'BEGIN:VALARM',
    'ACTION:DISPLAY',
    `DESCRIPTION:${escapeIcsText(`Deadline tomorrow: ${entry.name}`)}`,
    'TRIGGER:-PT15H',
    'END:VALARM',
    'END:VEVENT'
  );

  return lines;
}

export function buildCalendarIcs(entries) {
  const dtstamp = getUtcStamp();
  const rawLines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Kinetix Scholar//Deadline Tracker//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH'
  ];

  for (const entry of entries) {
    rawLines.push(...buildEventLines(entry, dtstamp));
  }

  rawLines.push('END:VCALENDAR');
  return `${rawLines.map(foldIcsLine).join('\r\n')}\r\n`;
}

export function triggerBlobDownload(content, filename, mimeType) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function downloadSingleDeadlineIcs(entry) {
  const slug = entry.name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 48) || 'deadline';
  triggerBlobDownload(buildCalendarIcs([entry]), `${slug}.ics`, 'text/calendar;charset=utf-8');
}

export function downloadAllDeadlinesIcs(entries) {
  if (!entries || entries.length === 0) return;
  triggerBlobDownload(buildCalendarIcs(entries), 'kinetix-deadlines.ics', 'text/calendar;charset=utf-8');
}

import type { PrepTask } from './groceryUtils';
import type { HabitReminder } from './notifications';

function escapeIcsText(value: string): string {
  return value
    .replace(/\\/g, '\\\\')
    .replace(/\r?\n/g, '\\n')
    .replace(/,/g, '\\,')
    .replace(/;/g, '\\;');
}

function formatIcsLocalDateTime(date: Date, hh: number, mm: number): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}${m}${d}T${String(hh).padStart(2, '0')}${String(mm).padStart(2, '0')}00`;
}

function formatIcsUtcStamp(date: Date): string {
  const y = date.getUTCFullYear();
  const m = String(date.getUTCMonth() + 1).padStart(2, '0');
  const d = String(date.getUTCDate()).padStart(2, '0');
  const hh = String(date.getUTCHours()).padStart(2, '0');
  const mm = String(date.getUTCMinutes()).padStart(2, '0');
  const ss = String(date.getUTCSeconds()).padStart(2, '0');
  return `${y}${m}${d}T${hh}${mm}${ss}Z`;
}

function parseTimeHHMM(hhmm: string): { hh: number; mm: number } {
  const [hRaw, mRaw] = hhmm.split(':');
  const hh = Math.max(0, Math.min(23, Number(hRaw) || 9));
  const mm = Math.max(0, Math.min(59, Number(mRaw) || 0));
  return { hh, mm };
}

function nextOccurrenceDate(cadence: 'daily' | 'sundays', hh: number, mm: number): Date {
  const now = new Date();
  const candidate = new Date(now.getFullYear(), now.getMonth(), now.getDate(), hh, mm, 0, 0);
  if (cadence === 'sundays') {
    const daysUntilSunday = (7 - candidate.getDay()) % 7;
    candidate.setDate(candidate.getDate() + daysUntilSunday);
    if (candidate.getTime() <= now.getTime()) {
      candidate.setDate(candidate.getDate() + 7);
    }
    return candidate;
  }
  if (candidate.getTime() <= now.getTime()) {
    candidate.setDate(candidate.getDate() + 1);
  }
  return candidate;
}

export function downloadRemindersIcs(
  reminders: HabitReminder[],
  prepTasks: PrepTask[] = []
): number {
  const enabled = reminders.filter((r) => r.enabled);
  const itemsToExport: HabitReminder[] =
    enabled.length > 0
      ? enabled
      : reminders.filter((r) => r.id === 'sunday-batch' || r.id === 'breakfast-check');

  const now = new Date();
  const dtStamp = formatIcsUtcStamp(now);
  const events: string[] = [];

  for (const rem of itemsToExport) {
    const { hh, mm } = parseTimeHHMM(rem.time);
    const startDate = nextOccurrenceDate(rem.cadence, hh, mm);
    const endDate = new Date(startDate.getTime() + 15 * 60_000);
    const rrule =
      rem.cadence === 'sundays' ? 'RRULE:FREQ=WEEKLY;BYDAY=SU' : 'RRULE:FREQ=DAILY';

    let description = rem.message;
    if (rem.id === 'sunday-batch' && prepTasks.length > 0) {
      const checklist = prepTasks
        .slice(0, 6)
        .map((t) => `- ${t.title} (${t.estimatedMinutes}m)`)
        .join('\n');
      description = `${rem.message}\n\nThis Week's Prep Checklist:\n${checklist}`;
    }

    events.push(
      [
        'BEGIN:VEVENT',
        `UID:maloxie-${rem.id}@maloxie.app`,
        `DTSTAMP:${dtStamp}`,
        `DTSTART:${formatIcsLocalDateTime(startDate, startDate.getHours(), startDate.getMinutes())}`,
        `DTEND:${formatIcsLocalDateTime(endDate, endDate.getHours(), endDate.getMinutes())}`,
        rrule,
        `SUMMARY:${escapeIcsText(`Maloxie: ${rem.title}`)}`,
        `DESCRIPTION:${escapeIcsText(description)}`,
        'BEGIN:VALARM',
        'TRIGGER:-PT0M',
        'ACTION:DISPLAY',
        `DESCRIPTION:${escapeIcsText(rem.title)}`,
        'END:VALARM',
        'END:VEVENT',
      ].join('\r\n')
    );
  }

  const icsContent = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Maloxie//Meal Planner & Prep Studio//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    ...events,
    'END:VCALENDAR',
    '',
  ].join('\r\n');

  const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'maloxie-prep-reminders.ics';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);

  return events.length;
}

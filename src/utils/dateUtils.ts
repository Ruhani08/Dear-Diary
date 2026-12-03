export function getTodayDateStr(): string {
  const d = new Date();
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function formatReadableDate(dateStr: string): string {
  if (!dateStr) return '';
  const d = new Date(dateStr + 'T12:00:00');
  return d.toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });
}

export function formatShortDate(dateStr: string): string {
  if (!dateStr) return '';
  const d = new Date(dateStr + 'T12:00:00');
  return d.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  });
}

export function getDayOfWeek(dateStr: string): string {
  if (!dateStr) return '';
  const d = new Date(dateStr + 'T12:00:00');
  return d.toLocaleDateString('en-US', { weekday: 'long' });
}

export function getTimeGreeting(): { greeting: string; emoji: string; sub: string } {
  const hour = new Date().getHours();
  if (hour >= 5 && hour < 12) {
    return { greeting: 'Good morning', emoji: '☀️', sub: 'Fresh pages for a gentle morning.' };
  }
  if (hour >= 12 && hour < 17) {
    return { greeting: 'Good afternoon', emoji: '🌸', sub: 'Take a cozy pause in the middle of your day.' };
  }
  if (hour >= 17 && hour < 21) {
    return { greeting: 'Good evening', emoji: '🌇', sub: 'Unwind and gather the little golden moments.' };
  }
  return { greeting: 'Sweet late night', emoji: '🌙', sub: 'A quiet, safe corner before you rest.' };
}

export function generateId(prefix = 'id'): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

export function calculateGentleStreak(dates: string[]): number {
  if (dates.length === 0) return 0;
  const uniqueSorted = Array.from(new Set(dates)).sort().reverse();
  const today = getTodayDateStr();

  const dToday = new Date(today + 'T12:00:00');
  const dYesterday = new Date(dToday);
  dYesterday.setDate(dYesterday.getDate() - 1);
  const yesterdayStr = dYesterday.toISOString().slice(0, 10);

  // If neither today nor yesterday has an entry, streak is 0 (no guilt!)
  if (uniqueSorted[0] !== today && uniqueSorted[0] !== yesterdayStr) {
    return 0;
  }

  let streak = 0;
  let cursor = new Date(uniqueSorted[0] + 'T12:00:00');
  const dateSet = new Set(uniqueSorted);

  while (true) {
    const key = cursor.toISOString().slice(0, 10);
    if (dateSet.has(key)) {
      streak++;
      cursor.setDate(cursor.getDate() - 1);
    } else {
      break;
    }
  }

  return streak;
}

export function getMonthDaysGrid(year: number, monthIndex: number) {
  const firstDay = new Date(year, monthIndex, 1);
  const lastDay = new Date(year, monthIndex + 1, 0);
  const startOffset = firstDay.getDay(); // 0 = Sun
  const totalDays = lastDay.getDate();

  const cells: { dateStr: string | null; day: number | null }[] = [];
  for (let i = 0; i < startOffset; i++) {
    cells.push({ dateStr: null, day: null });
  }
  for (let d = 1; d <= totalDays; d++) {
    const mStr = String(monthIndex + 1).padStart(2, '0');
    const dStr = String(d).padStart(2, '0');
    cells.push({ dateStr: `${year}-${mStr}-${dStr}`, day: d });
  }
  while (cells.length % 7 !== 0) {
    cells.push({ dateStr: null, day: null });
  }
  return cells;
}

export function getWeekDates(anchorDateStr: string): string[] {
  const d = new Date(anchorDateStr + 'T12:00:00');
  const day = d.getDay(); // 0=Sun..6=Sat
  const diffToMon = day === 0 ? -6 : 1 - day;
  const monday = new Date(d);
  monday.setDate(d.getDate() + diffToMon);
  const result: string[] = [];
  for (let i = 0; i < 7; i++) {
    const curr = new Date(monday);
    curr.setDate(monday.getDate() + i);
    result.push(curr.toISOString().slice(0, 10));
  }
  return result;
}

import { format, parseISO, isValid } from 'date-fns';

export function formatDate(dateStr, fmt = 'MMM d, yyyy') {
  if (!dateStr) return '';
  try {
    const date = typeof dateStr === 'string' ? parseISO(dateStr) : dateStr;
    return isValid(date) ? format(date, fmt) : '';
  } catch {
    return '';
  }
}

export function formatMonthYear(year, month) {
  try {
    const date = new Date(year, month - 1, 1);
    return format(date, 'MMM yyyy');
  } catch {
    return `${month}/${year}`;
  }
}

export function toInputDate(dateStr) {
  if (!dateStr) return '';
  try {
    const date = typeof dateStr === 'string' ? parseISO(dateStr) : dateStr;
    return isValid(date) ? format(date, 'yyyy-MM-dd') : '';
  } catch {
    return '';
  }
}

export function getCurrentMonthRange() {
  const now = new Date();
  const start = new Date(now.getFullYear(), now.getMonth(), 1);
  const end = new Date(now.getFullYear(), now.getMonth() + 1, 0);
  return {
    start: format(start, 'yyyy-MM-dd'),
    end: format(end, 'yyyy-MM-dd'),
  };
}

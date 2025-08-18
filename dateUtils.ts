
import { RecurrenceRule } from '../App';

export function formatDueDate(dueDate: string): { text: string; isOverdue: boolean } {
  const now = new Date();
  const due = new Date(dueDate);
  const timeFormatter = new Intl.DateTimeFormat(undefined, {
    hour: 'numeric',
    minute: '2-digit',
  });
  const dueTime = timeFormatter.format(due);

  // Check if due date is valid
  if (isNaN(due.getTime())) {
    return { text: 'Invalid date', isOverdue: false };
  }
  
  const isOverdue = due < now;

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const tomorrow = new Date(today);
  tomorrow.setDate(today.getDate() + 1);

  const yesterday = new Date(today);
  yesterday.setDate(today.getDate() - 1);
  
  const endOfToday = new Date(today);
  endOfToday.setHours(23, 59, 59, 999);

  if (due >= today && due <= endOfToday) {
    return { text: `Today at ${dueTime}`, isOverdue };
  }

  const endOfTomorrow = new Date(tomorrow);
  endOfTomorrow.setHours(23, 59, 59, 999);
  if (due > endOfToday && due <= endOfTomorrow) {
    return { text: `Tomorrow at ${dueTime}`, isOverdue: false };
  }

  if (due < today && due >= yesterday) {
    return { text: `Yesterday at ${dueTime}`, isOverdue: true };
  }

  const dateFormatter = new Intl.DateTimeFormat(undefined, {
    month: 'short',
    day: 'numeric',
  });
  
  return {
    text: `${dateFormatter.format(due)} at ${dueTime}`,
    isOverdue,
  };
}

export function calculateNextDueDate(currentDueDate: string, rule: RecurrenceRule): string {
    const date = new Date(currentDueDate);
    const originalDate = date.getDate();

    switch (rule) {
        case 'daily':
            date.setDate(date.getDate() + 1);
            break;
        case 'weekly':
            date.setDate(date.getDate() + 7);
            break;
        case 'monthly':
            date.setMonth(date.getMonth() + 1);
            // If we've rolled over to a different day of the month (e.g. Jan 31 -> Mar 3)
            // it means the new month is shorter. Set to the last day of that new month.
            if (date.getDate() !== originalDate) {
                date.setDate(0); // setDate(0) goes to the last day of the previous month
            }
            break;
    }
    return date.toISOString();
}

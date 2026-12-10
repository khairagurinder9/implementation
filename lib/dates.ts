// Today's date as "YYYY-MM-DD"
export function todayString(): string
{
  const d = new Date();
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

// Number of days from date1 to date2 (both "YYYY-MM-DD")
export function daysBetween(date1: string, date2: string): number
{
  const ms = new Date(date2).getTime() - new Date(date1).getTime();
  return Math.round(ms / (1000 * 60 * 60 * 24));
}
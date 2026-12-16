export function formatFileSize(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB', 'TB'];
  let idx = 0;
  let val = bytes;
  while (val >= 1024 && idx < units.length - 1) {
    val /= 1024;
    idx += 1;
  }
  const decimals = idx >= 2 ? (val >= 100 ? 0 : 1) : 0;
  return `${val.toFixed(decimals)} ${units[idx]}`;
}

export function formatTimeOnly(timestampMs: number): string {
  const d = new Date(timestampMs);
  const hh = String(d.getHours()).padStart(2, '0');
  const mm = String(d.getMinutes()).padStart(2, '0');
  return `${hh}:${mm}`;
}

export function getLocalDateKey(timestampMs: number): string {
  const d = new Date(timestampMs);
  const yyyy = d.getFullYear();
  const mo = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${yyyy}-${mo}-${dd}`;
}

export function formatDateSectionHeader(timestampMs: number): string {
  const d = new Date(timestampMs);
  const now = new Date();

  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const targetStart = new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
  const diffDays = Math.round((todayStart - targetStart) / (24 * 60 * 60 * 1000));

  const dd = String(d.getDate()).padStart(2, '0');
  const mo = String(d.getMonth() + 1).padStart(2, '0');
  const yyyy = d.getFullYear();
  const fullDate = `${dd}/${mo}/${yyyy}`;

  if (diffDays === 0) {
    return `Hôm nay • ${dd}/${mo}`;
  }
  if (diffDays === 1) {
    return `Hôm qua • ${dd}/${mo}`;
  }
  return fullDate;
}

export function formatClockTime(timestampMs: number): string {
  const d = new Date(timestampMs);
  const now = new Date();
  const isToday =
    d.getDate() === now.getDate() &&
    d.getMonth() === now.getMonth() &&
    d.getFullYear() === now.getFullYear();

  const timeStr = formatTimeOnly(timestampMs);
  if (isToday) {
    return `Hôm nay, ${timeStr}`;
  }
  const dd = String(d.getDate()).padStart(2, '0');
  const mo = String(d.getMonth() + 1).padStart(2, '0');
  const yyyy = d.getFullYear();
  if (yyyy !== now.getFullYear()) {
    return `${dd}/${mo}/${yyyy}, ${timeStr}`;
  }
  return `${dd}/${mo}, ${timeStr}`;
}

export function formatRemainingDuration(expiresAtMs: number): string {
  const diffMs = Math.max(0, expiresAtMs - Date.now());
  const totalMinutes = Math.ceil(diffMs / 60000);
  const hours = Math.floor(totalMinutes / 60);
  const mins = totalMinutes % 60;
  if (hours > 0) {
    return `${hours} giờ ${mins} phút`;
  }
  return `${mins} phút`;
}

export function formatPinDisplay(pin: string): string {
  if (pin.length !== 6) return pin;
  return `${pin.slice(0, 3)} ${pin.slice(3)}`;
}

export type DateSortOrder = 'newest' | 'oldest';

export interface VideoDateGroup<T> {
  dateKey: string;
  label: string;
  items: T[];
}

export function groupVideosByDate<T extends { modifiedAtMs: number; fileName: string }>(
  items: T[],
  order: DateSortOrder = 'newest'
): VideoDateGroup<T>[] {
  const sorted = [...items].sort((a, b) => {
    const diff =
      order === 'newest' ? b.modifiedAtMs - a.modifiedAtMs : a.modifiedAtMs - b.modifiedAtMs;
    if (diff !== 0) return diff;
    return order === 'newest'
      ? b.fileName.localeCompare(a.fileName)
      : a.fileName.localeCompare(b.fileName);
  });

  const groups: VideoDateGroup<T>[] = [];
  for (const item of sorted) {
    const dateKey = getLocalDateKey(item.modifiedAtMs);
    const last = groups[groups.length - 1];
    if (last && last.dateKey === dateKey) {
      last.items.push(item);
    } else {
      groups.push({
        dateKey,
        label: formatDateSectionHeader(item.modifiedAtMs),
        items: [item]
      });
    }
  }
  return groups;
}

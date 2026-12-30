/** Ngày hôm nay (yyyy-mm-dd) theo giờ Việt Nam, không bị lệch ngày như toISOString() (giờ UTC). */
export function todayLocalIso(date: Date = new Date()): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Ho_Chi_Minh',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(date);
}

/** Giờ hiện tại (HH:mm) theo giờ Việt Nam. */
export function nowLocalTime(): string {
  return new Date().toLocaleTimeString('en-GB', {
    timeZone: 'Asia/Ho_Chi_Minh',
    hour: '2-digit',
    minute: '2-digit',
  });
}

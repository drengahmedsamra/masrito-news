const ARABIC_MONTHS: Record<string, number> = {
  يناير: 0,
  فبراير: 1,
  مارس: 2,
  أبريل: 3,
  ابريل: 3,
  مايو: 4,
  يونيو: 5,
  يونية: 5,
  يوليو: 6,
  يولية: 6,
  أغسطس: 7,
  اغسطس: 7,
  سبتمبر: 8,
  أكتوبر: 9,
  اكتوبر: 9,
  نوفمبر: 10,
  ديسمبر: 11,
};

/**
 * Parses standard RFC-2822 / ISO dates as well as Arabic RSS dates
 * such as "الإثنين، 30 نوفمبر 2026 07:25 م" (Cairo UTC+2).
 */
export function parseNewsDate(raw?: string): Date {
  if (!raw) return new Date();
  const trimmed = raw.trim();

  // Try standard JS Date first
  const parsed = new Date(trimmed);
  if (!Number.isNaN(parsed.getTime())) {
    return parsed;
  }

  // Try Arabic RSS format e.g. "الإثنين، 30 نوفمبر 2026 07:25 م"
  const match = trimmed.match(
    /(\d{1,2})\s+([^\s\d]+)\s+(\d{4})(?:\s+(\d{1,2}):(\d{2})(?:\s*(ص|م))?)?/
  );
  if (match) {
    const day = Number(match[1]);
    const monthName = match[2];
    const year = Number(match[3]);
    let hour = match[4] ? Number(match[4]) : 12;
    const minute = match[5] ? Number(match[5]) : 0;
    const period = match[6];

    const month = ARABIC_MONTHS[monthName];
    if (month !== undefined) {
      if (period === "م" && hour < 12) hour += 12;
      if (period === "ص" && hour === 12) hour = 0;

      // Construct ISO string explicitly anchored to Cairo offset (+02:00)
      const mm = String(month + 1).padStart(2, "0");
      const dd = String(day).padStart(2, "0");
      const hh = String(hour).padStart(2, "0");
      const min = String(minute).padStart(2, "0");
      const iso = `${year}-${mm}-${dd}T${hh}:${min}:00+02:00`;
      const cairoDate = new Date(iso);
      if (!Number.isNaN(cairoDate.getTime())) {
        return cairoDate;
      }
    }
  }

  return new Date();
}

export function formatCairoHeaderDate(date: Date = new Date()): {
  gregorian: string;
  hijri: string;
  time: string;
} {
  const gregorian = new Intl.DateTimeFormat("ar-EG", {
    timeZone: "Africa/Cairo",
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date);

  let hijri = "";
  try {
    hijri = new Intl.DateTimeFormat("ar-EG-u-ca-islamic-umalqura", {
      timeZone: "Africa/Cairo",
      day: "numeric",
      month: "long",
      year: "numeric",
    }).format(date);
  } catch {
    hijri = "";
  }

  const time = new Intl.DateTimeFormat("ar-EG", {
    timeZone: "Africa/Cairo",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);

  return { gregorian, hijri, time };
}

export function formatArabicRelativeTime(
  isoDate: string,
  nowMs: number = Date.now()
): string {
  const target = new Date(isoDate).getTime();
  if (Number.isNaN(target)) return "الآن";

  const diffSeconds = Math.max(0, Math.floor((nowMs - target) / 1000));
  if (diffSeconds < 60) return "منذ لحظات";

  const rtf = new Intl.RelativeTimeFormat("ar-EG", { numeric: "auto" });
  const diffMinutes = Math.floor(diffSeconds / 60);
  if (diffMinutes < 60) return rtf.format(-diffMinutes, "minute");

  const diffHours = Math.floor(diffMinutes / 60);
  if (diffHours < 24) return rtf.format(-diffHours, "hour");

  const diffDays = Math.floor(diffHours / 24);
  if (diffDays < 7) return rtf.format(-diffDays, "day");

  return new Intl.DateTimeFormat("ar-EG", {
    timeZone: "Africa/Cairo",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(target));
}

export function formatCairoDateTime(isoDate: string): string {
  const d = new Date(isoDate);
  if (Number.isNaN(d.getTime())) return "";
  return new Intl.DateTimeFormat("ar-EG", {
    timeZone: "Africa/Cairo",
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(d);
}

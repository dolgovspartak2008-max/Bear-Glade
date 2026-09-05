export type StayIntervalInput = { startsAt: string; endsAt: string };

const dateFormatter = (timeZone: string) => new Intl.DateTimeFormat("ru-RU", { timeZone, day: "numeric", month: "long" });
const timeFormatter = (timeZone: string) => new Intl.DateTimeFormat("ru-RU", { timeZone, hour: "2-digit", minute: "2-digit" });
const calendarDate = (value: Date, timeZone: string) => {
  const parts = new Intl.DateTimeFormat("en-CA", { timeZone, year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(value);
  const get = (type: string) => Number(parts.find((part) => part.type === type)?.value);
  return Date.UTC(get("year"), get("month") - 1, get("day"));
};

function nightWord(nights: number) {
  if (nights % 10 === 1 && nights % 100 !== 11) return "ночь";
  if (nights % 10 >= 2 && nights % 10 <= 4 && (nights % 100 < 10 || nights % 100 >= 20)) return "ночи";
  return "ночей";
}

export function formatStayInterval(slot: StayIntervalInput, timeZone: string): { label: string; nights: number } {
  const startsAt = new Date(slot.startsAt);
  const endsAt = new Date(slot.endsAt);
  const nights = Math.max(0, Math.round((calendarDate(endsAt, timeZone) - calendarDate(startsAt, timeZone)) / 86_400_000));
  const startDate = dateFormatter(timeZone).format(startsAt);
  const startTime = timeFormatter(timeZone).format(startsAt);
  const endTime = timeFormatter(timeZone).format(endsAt);
  const label = nights === 0 ? `${startDate} · ${startTime}–${endTime} · без ночёвки` : `${startDate} — ${dateFormatter(timeZone).format(endsAt)} · заезд ${startTime} · выезд ${endTime} · ${nights} ${nightWord(nights)}`;
  return { label, nights };
}

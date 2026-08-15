import { z } from "zod";

export function normalizeRussianPhone(value: string) {
  const digits = value.replace(/\D/g, "");
  if (digits.length === 11 && digits.startsWith("8")) return `+7${digits.slice(1)}`;
  if (digits.length === 11 && digits.startsWith("7")) return `+${digits}`;
  if (digits.length === 10) return `+7${digits}`;
  return value.startsWith("+") ? `+${digits}` : digits;
}

export function formatRussianPhone(value: string) {
  const normalized = normalizeRussianPhone(value);
  const match = normalized.match(/^\+7(\d{3})(\d{3})(\d{2})(\d{2})$/);
  return match ? `+7 (${match[1]}) ${match[2]}-${match[3]}-${match[4]}` : value;
}

export const bookingInputSchema = z.object({
  slotId: z.string().min(1).max(64),
  adults: z.coerce.number().int().min(1).max(20),
  children: z.coerce.number().int().min(0).max(20),
  guestName: z.string().trim().min(2).max(80),
  guestPhone: z.string().transform(normalizeRussianPhone).pipe(z.string().regex(/^\+7\d{10}$/)),
  contactMethod: z.enum(["phone", "whatsapp", "telegram"]),
  consent: z.literal(true),
});

import { createHmac, timingSafeEqual } from "node:crypto";

export function createBookingToken(bookingId: string, secret: string) {
  const encoded = Buffer.from(bookingId).toString("base64url");
  const signature = createHmac("sha256", secret).update(encoded).digest("base64url").slice(0, 24);
  return `${encoded}.${signature}`;
}

export function verifyBookingToken(token: string, secret: string) {
  const [encoded, signature] = token.split(".");
  if (!encoded || !signature) return null;
  const expected = createHmac("sha256", secret).update(encoded).digest("base64url").slice(0, 24);
  const left = Buffer.from(signature);
  const right = Buffer.from(expected);
  if (left.length !== right.length || !timingSafeEqual(left, right)) return null;
  try {
    return Buffer.from(encoded, "base64url").toString("utf8");
  } catch {
    return null;
  }
}

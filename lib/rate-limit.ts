import { createHash } from "node:crypto";
import { prisma } from "@/lib/db";

export async function enforceRateLimit(request: Request, scope: string, limit = 5, windowMs = 10 * 60_000) {
  const forwarded = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  const ip = forwarded || request.headers.get("x-real-ip") || "local";
  const secret = process.env.TELEGRAM_WEBHOOK_SECRET || "local-only";
  const key = createHash("sha256").update(`${scope}:${ip}:${secret}`).digest("hex");
  const now = new Date();
  const cutoff = new Date(now.getTime() - windowMs);
  const rows = await prisma.$queryRaw<Array<{ count: number }>>`
    INSERT INTO "RateLimitBucket" ("key", "count", "windowStart")
    VALUES (${key}, 1, ${now})
    ON CONFLICT ("key") DO UPDATE SET
      "count" = CASE WHEN "RateLimitBucket"."windowStart" < ${cutoff} THEN 1 ELSE "RateLimitBucket"."count" + 1 END,
      "windowStart" = CASE WHEN "RateLimitBucket"."windowStart" < ${cutoff} THEN ${now} ELSE "RateLimitBucket"."windowStart" END
    RETURNING "count"
  `;
  if ((rows[0]?.count ?? 1) > limit) throw new Error("RATE_LIMITED");
}

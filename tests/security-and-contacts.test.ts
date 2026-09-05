import { describe, expect, it, vi } from "vitest";
import { canUseAdminBot, shouldNotifyGuest } from "@/lib/telegram/access";
import { createBookingToken, verifyBookingToken } from "@/lib/telegram/token";
import { formatRussianPhone, normalizeRussianPhone } from "@/lib/validation";
import { siteConfig } from "@/config/site";

describe("Telegram access and guest binding", () => {
  it("denies administrative access to another Telegram ID", () => {
    expect(canUseAdminBot("100", "200")).toBe(false);
    expect(canUseAdminBot("200", "200")).toBe(true);
  });

  it("notifies guest only after voluntary bot start", () => {
    expect(shouldNotifyGuest({ guestTelegramChatId: null })).toBe(false);
    expect(shouldNotifyGuest({ guestTelegramChatId: "321" })).toBe(true);
  });

  it("accepts only authentic booking deep-link tokens", () => {
    const token = createBookingToken("booking-1", "secret");
    expect(verifyBookingToken(token, "secret")).toBe("booking-1");
    expect(verifyBookingToken(`${token}x`, "secret")).toBeNull();
  });
});

describe("phone and public contacts", () => {
  it("uses owner contacts when deployment overrides are blank", async () => {
    vi.stubEnv("PUBLIC_PHONE_DISPLAY", " ");
    vi.stubEnv("PUBLIC_PHONE_RAW", "");
    vi.stubEnv("PUBLIC_WHATSAPP_URL", " ");
    vi.resetModules();
    try {
      const { siteConfig: blankConfig } = await import("@/config/site");
      expect(blankConfig.contacts.phoneDisplay).toBe("+7 (917) 362-00-91");
      expect(blankConfig.contacts.phoneHref).toBe("tel:+79173620091");
      expect(blankConfig.contacts.whatsappUrl).toBe("https://wa.me/79173620091");
    } finally {
      vi.unstubAllEnvs();
      vi.resetModules();
    }
  });

  it("normalizes and formats Russian phone numbers", () => {
    expect(normalizeRussianPhone("8 (917) 362-00-91")).toBe("+79173620091");
    expect(formatRussianPhone("+79173620091")).toBe("+7 (917) 362-00-91");
  });

  it("keeps owner phone and WhatsApp link exact", () => {
    expect(siteConfig.contacts.phoneDisplay).toBe("+7 (917) 362-00-91");
    expect(siteConfig.contacts.phoneHref).toBe("tel:+79173620091");
    expect(siteConfig.contacts.whatsappUrl).toBe("https://wa.me/79173620091");
  });
});

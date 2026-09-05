import { describe, expect, it } from "vitest";
import { formatStayInterval } from "@/lib/stay-format";

describe("formatStayInterval", () => {
  const timeZone = "Asia/Yekaterinburg";

  it("formats an overnight interval with check-in and check-out times", () => {
    expect(formatStayInterval({ startsAt: "2026-08-20T11:00:00.000Z", endsAt: "2026-08-21T09:00:00.000Z" }, timeZone)).toEqual({
      label: "20 августа — 21 августа · заезд 16:00 · выезд 14:00 · 1 ночь",
      nights: 1,
    });
  });

  it("uses calendar nights for a three-night interval", () => {
    expect(formatStayInterval({ startsAt: "2026-08-20T11:00:00.000Z", endsAt: "2026-08-23T09:00:00.000Z" }, timeZone).label).toContain("3 ночи");
  });

  it("formats an interval without an overnight stay", () => {
    expect(formatStayInterval({ startsAt: "2026-08-20T06:00:00.000Z", endsAt: "2026-08-20T10:00:00.000Z" }, timeZone)).toEqual({
      label: "20 августа · 11:00–15:00 · без ночёвки",
      nights: 0,
    });
  });
});

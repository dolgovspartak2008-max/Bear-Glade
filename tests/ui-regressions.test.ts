import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const css = readFileSync("app/globals.css", "utf8");
const layout = readFileSync("app/layout.tsx", "utf8");
const page = readFileSync("app/page.tsx", "utf8");
const bookingForm = readFileSync("components/booking-form.tsx", "utf8");

describe("mobile UI regressions", () => {
  it("does not depend on a deployment URL for metadata", () => {
    expect(layout).not.toContain("metadataBase:");
    expect(layout).not.toContain("NEXT_PUBLIC_SITE_URL");
  });

  it("shows every photo inside a mobile grid", () => {
    expect(css).toContain(".photoRail{display:grid;grid-template-columns:repeat(2,minmax(0,1fr))");
    expect(css).not.toContain(".photoRail,.reviewRail{");
  });

  it("keeps reviews horizontally scrollable with a visible scrollbar", () => {
    expect(css).toContain(".reviewRail{display:grid;grid-auto-flow:column");
    expect(css).toContain("overflow-x:auto");
    expect(css).toContain("scrollbar-width:thin");
    expect(css).not.toContain(".reviewRail::-webkit-scrollbar{display:none}");
    expect(page).toContain('className="reviewRail" tabIndex={0}');
  });

  it("does not repeat the entertainment service list", () => {
    expect(page).not.toContain("includedChips");
  });

  it("uses only the inner booking panel as a scroll container", () => {
    expect(css).toMatch(/\.bookingDialog\{[^}]*overflow:hidden/);
    expect(css).toMatch(/\.dialogPanel\{[^}]*overflow-y:auto/);
    expect(css).toContain("html:has(.bookingDialog[open]){overflow:hidden}");
  });

  it("keeps the hero title inside narrow screens", () => {
    expect(css).toContain("font-size:clamp(2.5rem,13vw,5.6rem)");
    expect(css).not.toContain("15.6vw");
  });

  it("does not flash footer links white on hover", () => {
    expect(css).toContain(".socialLinks a:hover{background:rgba(244,240,229,.1)}");
  });

  it("replaces default guest counts when typing", () => {
    expect(bookingForm.match(/onFocus=\{\(event\) => event\.currentTarget\.select\(\)\}/g)).toHaveLength(2);
    expect(bookingForm).toContain("input.value = String(count)");
    expect(bookingForm.match(/normalizeGuestCount\(event\.currentTarget/g)).toHaveLength(2);
  });
});

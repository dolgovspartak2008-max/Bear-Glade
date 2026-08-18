import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const css = readFileSync("app/globals.css", "utf8");
const layout = readFileSync("app/layout.tsx", "utf8");
const page = readFileSync("app/page.tsx", "utf8");
const bookingForm = readFileSync("components/booking-form.tsx", "utf8");
const site = readFileSync("config/site.ts", "utf8");

describe("mobile UI regressions", () => {
  it("does not depend on a deployment URL for metadata", () => {
    expect(layout).not.toContain("metadataBase:");
    expect(layout).not.toContain("NEXT_PUBLIC_SITE_URL");
  });

  it("shows every photo inside a mobile grid", () => {
    expect(css).toContain(".photoRail{display:grid;grid-template-columns:repeat(2,minmax(0,1fr))");
    expect(css).not.toContain(".photoRail,.reviewRail{");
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

  it("moves the houses left inside the mobile hero crop", () => {
    expect(css).toContain(".heroImage{object-position:70% center}");
  });

  it("reveals the hero from dark while keeping reduced motion brief", () => {
    expect(css).toContain(".hero::after{");
    expect(css).toContain("animation:heroLightIn 1.4s cubic-bezier(.16,1,.3,1) both");
    expect(css).toContain("@keyframes heroLightIn{from{opacity:.58}to{opacity:0}}");
    expect(css).toContain(".hero::after{animation-duration:.18s!important}");
  });

  it("does not present placeholder reviews as genuine guest feedback", () => {
    expect(page).not.toContain('className="section reviews shell"');
    expect(page).not.toContain("siteConfig.reviews.map");
    expect(page).not.toContain("Демонстрационные отзывы");
    expect(site).not.toContain('stay: "Демонстрационный отзыв"');
  });

  it("does not repeat phone and WhatsApp links in the footer", () => {
    expect(page.match(/contacts\.phoneHref/g)).toHaveLength(1);
    expect(page.match(/contacts\.whatsappUrl/g)).toHaveLength(1);
  });

  it("uses an editorial bath gallery with the stronger guest photo", () => {
    expect(site).toContain('images: ["/images/bath-terrace.webp", "/images/bath-4.webp", "/images/bath-1.webp"]');
    expect(css).toContain(".bath .photoRail figure:first-child{grid-column:1/-1");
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

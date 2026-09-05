import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const css = readFileSync("app/globals.css", "utf8");
const layout = readFileSync("app/layout.tsx", "utf8");
const page = readFileSync("app/page.tsx", "utf8");
const bookingForm = readFileSync("components/booking-form.tsx", "utf8");
const modal = readFileSync("components/booking-modal.tsx", "utf8");
const site = readFileSync("config/site.ts", "utf8");

describe("mobile UI regressions", () => {
  it("does not depend on a deployment URL for metadata", () => {
    expect(layout).not.toContain("metadataBase:");
    expect(layout).not.toContain("NEXT_PUBLIC_SITE_URL");
  });

  it("uses a horizontal snap rail for mobile photos and a desktop grid", () => {
    expect(css).toContain(".photoRail{display:grid;grid-auto-flow:column;grid-auto-columns:86%");
    expect(css).toContain("scroll-snap-type:x mandatory");
    expect(css).toContain(".photoRail{grid-auto-flow:initial;grid-auto-columns:initial;grid-template-columns:repeat(4,1fr);overflow:visible;padding-bottom:0}");
  });

  it("keeps the desktop hero within the viewport", () => {
    expect(css).not.toContain(".hero{min-height:820px}");
    expect(css).toContain(".hero{min-height:100svh}");
    expect(css).toContain("font-size:clamp(5.2rem,7vw,6rem)");
    expect(css).not.toContain("letter-spacing:-.075em");
  });

  it("keeps booking labels and states readable", () => {
    expect(css).toContain(".field>span,.slotFieldset legend,.contactMethods legend{font-size:.875rem");
    expect(css).toContain(".slotState,.formMessage{font-size:1rem");
    expect(css).toContain(".formFineprint,.inlineError{font-size:.875rem");
  });

  it("styles the new comparison, trust, and progressive booking groups", () => {
    expect(css).toContain(".heroActions{");
    expect(css).toContain(".stayFacts dl{");
    expect(css).toContain(".bookingDetails{");
    expect(css).toContain(".slotPolicy{");
  });

  it("does not ship dead review styles without reviews", () => {
    expect(css).not.toContain(".reviewRail");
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
    expect(css).toContain(".bath .photoRail figure:first-child{grid-column:auto;aspect-ratio:16/10}");
  });

  it("does not flash footer links white on hover", () => {
    expect(css).toContain(".socialLinks a:hover{background:rgba(244,240,229,.1)}");
  });

  it("replaces default guest counts when typing", () => {
    expect(bookingForm.match(/onFocus=\{\(event\) => event\.currentTarget\.select\(\)\}/g)).toHaveLength(2);
    expect(bookingForm).toContain("input.value = String(count)");
    expect(bookingForm.match(/normalizeGuestCount\(event\.currentTarget/g)).toHaveLength(2);
  });

  it("uses one availability-first CTA", () => {
    expect(page.match(/Проверить свободные даты/g)?.length).toBeGreaterThanOrEqual(3);
    expect(page).toContain("Выбрать домик");
  });

  it("discloses provisional prices where users compare", () => {
    expect(page).toContain('property.priceTemporary ? "Ориентировочно от"');
    expect(page).toContain("₽ / сутки");
  });

  it("does not repeat response-hours wording", () => {
    expect(page).not.toContain("Ежедневно: {contacts.responseHours}");
    expect(page).toContain("contacts.responseHoursTemporary");
  });

  it("adds practical stay facts without fabricated reviews", () => {
    expect(page).toContain('className="section stayFacts shell"');
    expect(page).toContain("Что важно знать до поездки");
    expect(page).not.toContain('className="section reviews shell"');
  });

  it("exposes family comparison facts in every property", () => {
    expect(site.match(/bestFor:/g)).toHaveLength(5);
    expect(site.match(/keyFact:/g)).toHaveLength(5);
    expect(page).toContain("property.bestFor");
    expect(page).toContain("property.keyFact");
  });

  it("offers recovery and hides later steps until a slot is selected", () => {
    expect(bookingForm).toContain("Попробовать снова");
    expect(bookingForm).toContain("Написать в WhatsApp");
    expect(bookingForm).toContain("Позвонить");
    expect(bookingForm).toContain("{selectedSlot && (");
    expect(bookingForm).toContain('className="bookingDetails"');
  });

  it("passes contact and stay policy truth into the booking form", () => {
    expect(page).toContain("contacts={siteConfig.contacts}");
    expect(page).toContain("policies={siteConfig.policies}");
    expect(modal).toContain("contacts={contacts}");
    expect(modal).toContain("policies={policies}");
    expect(bookingForm).toContain("policies.checkIn");
    expect(bookingForm).toContain("policies.checkOut");
  });

  it("reuses one recovery path for API errors and slot conflicts", () => {
    expect(bookingForm).toContain("function retrySlots()");
    expect(bookingForm).toMatch(/response\.status === 409[\s\S]*retrySlots\(\)/);
  });

  it("marks provisional slot prices", () => {
    expect(bookingForm).toContain('property.priceTemporary ? "Ориентировочно" : ""');
  });

  it("keeps recovery actions large enough to tap", () => {
    expect(css).toContain(".availabilityActions>button,.availabilityActions>a{min-height:48px");
  });

  it("refreshes availability when reopening the current property", () => {
    expect(bookingForm).toMatch(/function selectProperty[\s\S]*setSlotsVersion\(\(value\) => value \+ 1\)[\s\S]*window\.addEventListener/);
  });

  it("keeps submission errors visible outside slot-gated details", () => {
    expect(bookingForm).toMatch(/<\/div>\s*\)\}\s*\{result && <div className=\{`formMessage/);
  });

  it("does not promise an unimplemented retention period", () => {
    expect(page).not.toContain("Данные хранятся только на время обработки заявки");
    expect(page).toContain("Срок хранения и порядок удаления данных уточняйте у владельца");
  });

  it("keeps all high-stakes form copy at least fourteen pixels", () => {
    expect(css).toContain(".formIntro small{font-size:.875rem");
    expect(css).toContain(".contactMethods span{height:100%;display:grid;place-items:center;border:1px solid #c6cabf;border-radius:12px;font-size:.875rem");
    expect(css).toContain(".consent{display:flex;align-items:start;gap:10px;font-size:.875rem");
    expect(css).toContain(".dialogLead{font-size:.875rem");
  });

  it("shows keyboard focus on contact-method choices", () => {
    expect(css).toContain(".contactMethods input:focus-visible+span{");
  });
});

# Booking and Trust Polish Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Make the mobile-first path from arrival to a recoverable booking request clear, truthful, comparable, and accessible while preserving the approved «Вечерний огонёк» design.

**Architecture:** Keep `siteConfig` as the source of public truth, add one pure stay-formatting module, and refine the existing page/modal/form boundaries instead of redesigning them. UI behavior is protected by pure unit tests plus source-level regression tests already used by the repository; each behavior is introduced through a red-green cycle.

**Tech Stack:** Next.js 16, React 19, TypeScript 5.9, Vitest 4, plain CSS, native `<details>` and `<dialog>`.

## Global Constraints

- Preserve the name «Медвежья поляна», official logo, real photographs, Montserrat, approved palette, and «Вечерний огонёк» visual direction.
- Do not invent an address, coordinates, final prices, response hours, reviews, services, or property characteristics.
- Keep all unconfirmed values visibly provisional.
- Do not add a fixed mobile dock.
- Maintain 44×44 px targets, visible focus, semantic HTML, `aria-live`, no document-level horizontal overflow, and `prefers-reduced-motion`.
- Do not modify the pre-existing unrelated `next-env.d.ts` worktree change.

---

### Task 1: Unambiguous stay interval formatting

**Files:**
- Create: `lib/stay-format.ts`
- Create: `tests/stay-format.test.ts`
- Modify: `components/booking-form.tsx`

**Interfaces:**
- Produces: `formatStayInterval(slot: StayIntervalInput, timeZone: string): { label: string; nights: number }`
- Consumes: ISO date strings returned by `/api/slots` and the configured IANA time zone.

- [ ] **Step 1: Write the failing formatter tests**

```ts
import { describe, expect, it } from "vitest";
import { formatStayInterval } from "@/lib/stay-format";

describe("formatStayInterval", () => {
  it("shows both dates and one night for an overnight interval", () => {
    expect(formatStayInterval({
      startsAt: "2026-08-20T11:00:00.000Z",
      endsAt: "2026-08-21T09:00:00.000Z",
    }, "Asia/Yekaterinburg")).toEqual({
      label: "20 августа — 21 августа · заезд 16:00 · выезд 14:00 · 1 ночь",
      nights: 1,
    });
  });

  it("uses the Russian plural for multi-night stays", () => {
    expect(formatStayInterval({
      startsAt: "2026-08-20T11:00:00.000Z",
      endsAt: "2026-08-23T09:00:00.000Z",
    }, "Asia/Yekaterinburg").label).toContain("3 ночи");
  });

  it("keeps both dates visible for a same-day interval", () => {
    expect(formatStayInterval({
      startsAt: "2026-08-20T06:00:00.000Z",
      endsAt: "2026-08-20T10:00:00.000Z",
    }, "Asia/Yekaterinburg").label).toBe(
      "20 августа · 11:00–15:00 · без ночёвки",
    );
  });
});
```

- [ ] **Step 2: Run the tests and verify the expected red state**

Run: `pnpm test -- tests/stay-format.test.ts`

Expected: FAIL because `@/lib/stay-format` does not exist.

- [ ] **Step 3: Implement the pure formatter**

```ts
export type StayIntervalInput = { startsAt: string; endsAt: string };

function dateParts(value: Date, timeZone: string) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(value);
  const read = (type: Intl.DateTimeFormatPartTypes) =>
    Number(parts.find((part) => part.type === type)?.value);
  return { year: read("year"), month: read("month"), day: read("day") };
}

function nightWord(count: number) {
  if (count % 10 === 1 && count % 100 !== 11) return "ночь";
  if ([2, 3, 4].includes(count % 10) && ![12, 13, 14].includes(count % 100)) return "ночи";
  return "ночей";
}

export function formatStayInterval(slot: StayIntervalInput, timeZone: string) {
  const startsAt = new Date(slot.startsAt);
  const endsAt = new Date(slot.endsAt);
  const startDay = dateParts(startsAt, timeZone);
  const endDay = dateParts(endsAt, timeZone);
  const nights = Math.max(0, Math.round((
    Date.UTC(endDay.year, endDay.month - 1, endDay.day) -
    Date.UTC(startDay.year, startDay.month - 1, startDay.day)
  ) / 86_400_000));
  const date = new Intl.DateTimeFormat("ru-RU", { timeZone, day: "numeric", month: "long" });
  const time = new Intl.DateTimeFormat("ru-RU", { timeZone, hour: "2-digit", minute: "2-digit" });
  if (nights === 0) {
    return { label: `${date.format(startsAt)} · ${time.format(startsAt)}–${time.format(endsAt)} · без ночёвки`, nights };
  }
  return {
    label: `${date.format(startsAt)} — ${date.format(endsAt)} · заезд ${time.format(startsAt)} · выезд ${time.format(endsAt)} · ${nights} ${nightWord(nights)}`,
    nights,
  };
}
```

- [ ] **Step 4: Replace the inline `Intl` expression in `BookingForm`**

Import `formatStayInterval` and map slots with `label: formatStayInterval(slot, timeZone).label`. Remove the old one-date/two-times expression.

- [ ] **Step 5: Run the focused test**

Run: `pnpm test -- tests/stay-format.test.ts`

Expected: 3 tests PASS.

- [ ] **Step 6: Commit the formatter**

```bash
git add lib/stay-format.ts tests/stay-format.test.ts components/booking-form.tsx
git commit -m "fix: clarify booking stay intervals"
```

---

## Regression test matrix distributed across Tasks 3–5

**Files:**
- Modify: `tests/ui-regressions.test.ts`

**Interfaces:**
- Consumes: source contracts in `app/page.tsx`, `app/globals.css`, `components/booking-form.tsx`, `components/booking-modal.tsx`, and `config/site.ts`.
- Produces: failing tests for every audited UI defect immediately before the matching production edit in Tasks 3–5. This section is not dispatched or committed separately; each red test travels with its green implementation so every reviewed commit stays green.

- [ ] **Step 1: Replace the obsolete mobile-grid assertion**

```ts
it("uses a horizontal snap rail for mobile property photos", () => {
  expect(css).toContain(".photoRail{display:grid;grid-auto-flow:column");
  expect(css).toContain("scroll-snap-type:x mandatory");
  expect(css).toMatch(/@media \(min-width:760px\)\{[^}]*\.photoRail\{[^}]*grid-auto-flow:initial/);
});
```

- [ ] **Step 2: Add failing content and recovery assertions**

```ts
const modal = readFileSync("components/booking-modal.tsx", "utf8");

it("uses one availability-first CTA", () => {
  expect(page.match(/Проверить свободные даты/g)?.length).toBeGreaterThanOrEqual(3);
  expect(page).toContain("Выбрать домик");
});

it("offers recovery and hides later steps until a slot is selected", () => {
  expect(bookingForm).toContain("Попробовать снова");
  expect(bookingForm).toContain("Написать в WhatsApp");
  expect(bookingForm).toContain("Позвонить");
  expect(bookingForm).toContain("{selectedSlot && (");
  expect(bookingForm).toContain('className="bookingDetails"');
});

it("discloses provisional prices where users compare", () => {
  expect(page).toContain("property.priceTemporary ? \"Ориентировочно от\"");
  expect(page).toContain("₽ / сутки");
});

it("does not repeat response-hours wording", () => {
  expect(page).not.toContain("Ежедневно: {contacts.responseHours}");
  expect(page).toContain("contacts.responseHoursTemporary");
});

it("passes contact and stay policy truth into the booking form", () => {
  expect(modal).toContain("contacts={contacts}");
  expect(modal).toContain("policies={policies}");
});

it("keeps critical booking copy readable", () => {
  expect(css).toContain(".field>span,.slotFieldset legend,.contactMethods legend{font-size:.875rem");
  expect(css).toContain(".slotState,.formMessage{font-size:1rem");
});
```

- [ ] **Step 3: In each implementation task, run its new assertions and confirm the failures are specific**

Run: `pnpm test -- tests/ui-regressions.test.ts`

Expected: the assertions for the behavior about to be implemented FAIL; unrelated existing assertions PASS. Implement the matching production change immediately, rerun to GREEN, and commit tests with that production change.

---

### Task 3: Truthful property comparison and trust content

**Files:**
- Modify: `config/site.ts`
- Modify: `app/page.tsx`
- Test: `tests/ui-regressions.test.ts`

**Interfaces:**
- Produces: `PropertyConfig` fields `bestFor` and `keyFact`; page-level booking properties including `priceTemporary`; `BookingModal` props `contacts` and `policies`.
- Consumes: only facts already present in descriptions, amenities, `policies`, `included`, and `contacts`.

- [ ] **Step 1: Add grounded comparison fields to each property**

Add the exact values derived from existing content. The first property receives:

```ts
bestFor: "Для большой семьи или компании",
keyFact: "Своя кухня и терраса",
```

Use these exact mappings:

| Property | `bestFor` | `keyFact` |
|---|---|---|
| Дом №1 | Для большой семьи или компании | Своя кухня и терраса |
| Дом №2 | Для большой семьи или компании | Несколько спальных зон и балкон |
| Номер «Байрам» | Для семьи до 6 гостей | Кухня и собственный санузел |
| Семейный номер | Для семьи с детьми | Двуспальная и двухъярусные кровати |
| Номер «Брусника» | Для пары или небольшой семьи | Компактная кухня и диван |

Change only the duplicated `kind` for «Семейный номер» to `"Номер до 6 гостей"`.

- [ ] **Step 2: Enrich each collapsed property summary**

Render `property.bestFor`, `до {capacity} гостей`, `property.keyFact`, and:

```tsx
<em>
  {property.priceTemporary ? "Ориентировочно от" : "От"}{" "}
  {property.price.toLocaleString("ru-RU")} ₽ / сутки
</em>
```

Retain the official property name and existing expand affordance. Remove the hidden blanket `<small>Цена временная, за сутки</small>` because provisional status is now adjacent to every amount.

- [ ] **Step 3: Unify availability-first CTAs**

Use «Проверить свободные даты» in the desktop header, mobile menu, and a new primary hero `BookingButton`. Keep «Выбрать домик» as the secondary anchor. Property-level CTA may read «Проверить даты этого варианта» because it carries a selected property.

- [ ] **Step 4: Add the compact “Что важно знать” section**

Render existing truth only:

```tsx
<section className="section stayFacts shell" aria-labelledby="stay-facts-title">
  <header className="sectionHeading">
    <h2 id="stay-facts-title">Что важно знать до поездки</h2>
  </header>
  <dl>
    <div><dt>Заезд и выезд</dt><dd>{policies.checkIn}, {policies.checkOut}</dd></div>
    <div><dt>Семейный отдых</dt><dd>Можно с детьми и животными</dd></div>
    <div><dt>На территории</dt><dd>Парковка и Wi‑Fi включены</dd></div>
    <div><dt>Оплата</dt><dd>На сайте оплата не требуется</dd></div>
  </dl>
</section>
```

- [ ] **Step 5: Repair route, response-hours, and privacy copy**

- Route: «Точную точку на карте администратор отправит после подтверждения заявки. Пока ссылка открывает Нугуш в Яндекс Картах.»
- Hours: render `{contacts.responseHours}` exactly once; when temporary, append «Уточните актуальное время у администратора.»
- Privacy: explain that name, phone, party size, selected property, and interval are used only to process the request; data is retained only while the request is handled; consent can be withdrawn by calling the public number. Do not add legal entity names or retention numbers.

- [ ] **Step 6: Pass factual props into `BookingModal`**

Include `priceTemporary` in `bookingProperties`; call:

```tsx
<BookingModal
  properties={bookingProperties}
  timeZone={siteConfig.timeZone}
  contacts={siteConfig.contacts}
  policies={siteConfig.policies}
/>
```

- [ ] **Step 7: Run the regression file**

Run: `pnpm test -- tests/ui-regressions.test.ts`

Expected: CTA, provisional-price, response-hours, and trust-content assertions PASS; booking recovery/CSS assertions remain red until Tasks 4–5.

- [ ] **Step 8: Commit the content flow**

```bash
git add config/site.ts app/page.tsx tests/ui-regressions.test.ts
git commit -m "feat: clarify property comparison and trust"
```

---

### Task 4: Recoverable, progressively disclosed booking form

**Files:**
- Modify: `components/booking-modal.tsx`
- Modify: `components/booking-form.tsx`
- Test: `tests/ui-regressions.test.ts`

**Interfaces:**
- `BookingModal` consumes `contacts: { phoneDisplay; phoneHref; whatsappUrl }` and `policies: { checkIn; checkOut }`.
- `BookingForm` consumes the same values plus properties containing `priceTemporary`.
- Retry increments `slotsVersion` after clearing `slotsError`, `slots`, and `slotId`; it does not clear guest contact state.

- [ ] **Step 1: Extend modal and form props**

Define these focused local types in both components and pass the values from modal to form:

```ts
type Property = {
  id: string;
  name: string;
  capacity: number;
  price: number;
  priceTemporary: boolean;
};

type BookingContacts = {
  phoneDisplay: string;
  phoneHref: string;
  whatsappUrl: string;
};

type StayPolicies = {
  checkIn: string;
  checkOut: string;
};
```

`BookingModal` accepts `contacts: BookingContacts` and `policies: StayPolicies`; its `BookingForm` call passes both props without transformation.

- [ ] **Step 2: Add one retry function**

```ts
function retrySlots() {
  setLoadingSlots(true);
  setSlotsError("");
  setSlots([]);
  setSlotId("");
  setSlotsVersion((value) => value + 1);
}
```

Reuse it for the error button and the existing 409 refresh path so recovery behavior is consistent.

- [ ] **Step 3: Render recovery actions for error and empty states**

Both states must include:

```tsx
<div className="availabilityActions">
  {slotsError && <button type="button" className="button" onClick={retrySlots}>Попробовать снова</button>}
  <a className="button secondaryButton" href={contacts.phoneHref}>Позвонить</a>
  <a className="textAction" href={contacts.whatsappUrl} target="_blank" rel="noreferrer">Написать в WhatsApp</a>
</div>
```

Keep the error in `role="alert"` and the loading state in `aria-live="polite"`.

- [ ] **Step 4: Add interval policy and provisional price context**

Under the slot legend render `Заезд {policies.checkIn}, выезд {policies.checkOut}`. Each price uses `Ориентировочно … ₽` when the selected property has `priceTemporary`.

- [ ] **Step 5: Gate steps 2 and 3 on `selectedSlot`**

Wrap guest counts, contact fields, consent, submit, fine print, and submit result in this exact container; move the current field markup between its opening and closing tags without changing field names or validation attributes:

```tsx
{selectedSlot && (
  <div className="bookingDetails">
    <div className="formIntro">
      <span>02</span>
      <div><strong>Кто едет</strong><small>Проверим вместимость</small></div>
    </div>
    <div className="guestGrid">
      <label className="field">
        <span>Взрослые</span>
        <input name="adults" type="number" min="1" max={property.capacity} value={adults}
          onFocus={(event) => event.currentTarget.select()}
          onChange={(event) => setAdults(normalizeGuestCount(event.currentTarget, 1))} />
      </label>
      <label className="field">
        <span>Дети</span>
        <input name="children" type="number" min="0" max={property.capacity} value={children}
          onFocus={(event) => event.currentTarget.select()}
          onChange={(event) => setChildren(normalizeGuestCount(event.currentTarget, 0))} />
      </label>
    </div>
    {capacityError && <p className="inlineError" role="alert">Для {property.name} максимум {selectedSlot.maxGuests} гостей.</p>}
    <div className="formIntro">
      <span>03</span>
      <div><strong>Как связаться</strong><small>Подтвердим лично</small></div>
    </div>
    <label className="field">
      <span>Ваше имя</span>
      <input name="guestName" autoComplete="name" required minLength={2} value={name}
        aria-invalid={Boolean(fieldErrors.guestName)}
        aria-describedby={fieldErrors.guestName ? "guest-name-error" : undefined}
        onChange={(event) => setName(event.target.value)} placeholder="Например, Анна" />
      {fieldErrors.guestName && <small className="inlineError" id="guest-name-error">Введите имя от 2 до 80 символов</small>}
    </label>
    <label className="field">
      <span>Телефон</span>
      <input name="guestPhone" autoComplete="tel" inputMode="tel" required minLength={10} value={phone}
        aria-invalid={Boolean(fieldErrors.guestPhone)}
        aria-describedby={fieldErrors.guestPhone ? "guest-phone-error" : undefined}
        onBlur={() => setPhone(formatRussianPhone(phone))}
        onChange={(event) => setPhone(event.target.value)} placeholder="+7 (___) ___-__-__" />
      {fieldErrors.guestPhone && <small className="inlineError" id="guest-phone-error">Введите российский номер телефона</small>}
    </label>
    <fieldset className="contactMethods">
      <legend>Предпочтительный способ связи</legend>
      {[['phone', 'Звонок'], ['whatsapp', 'WhatsApp'], ['telegram', 'Telegram']].map(([value, label]) => (
        <label key={value}>
          <input type="radio" name="contactMethod" value={value} checked={contactMethod === value}
            onChange={() => setContactMethod(value)} />
          <span>{label}</span>
        </label>
      ))}
    </fieldset>
    <label className="consent">
      <input name="consent" type="checkbox" required checked={consent}
        onChange={(event) => setConsent(event.target.checked)} />
      <span>Согласен(на) на обработку персональных данных для ответа на заявку</span>
    </label>
    <button className="button submitButton" disabled={submitting || capacityError || !consent} type="submit">
      {submitting ? "Закрепляем время…" : "Отправить заявку"}
    </button>
    <p className="formFineprint">Слот сразу закроется до решения администратора. Оплата на сайте не требуется.</p>
    {result && (
      <div className={`formMessage ${result.type}`} aria-live="polite">
        <strong>{result.type === "success" ? "Время закреплено" : "Заявка не отправлена"}</strong>
        <p>{result.message}</p>
        {result.telegramUrl && <a className="button secondaryButton" href={result.telegramUrl} target="_blank" rel="noreferrer">Получать статус в Telegram</a>}
      </div>
    )}
  </div>
)}
```

This ensures loading, error, empty, and unselected states ask for one decision at a time. Preserve name, phone, party size, contact method, and consent through retry and 409 refresh.

- [ ] **Step 6: Run the regression file**

Run: `pnpm test -- tests/ui-regressions.test.ts`

Expected: recovery, prop-flow, and progressive-disclosure assertions PASS; remaining CSS assertions stay red.

- [ ] **Step 7: Commit form recovery**

```bash
git add components/booking-form.tsx components/booking-modal.tsx tests/ui-regressions.test.ts
git commit -m "fix: add booking recovery paths"
```

---

### Task 5: Responsive layout and type polish

**Files:**
- Modify: `app/globals.css`
- Test: `tests/ui-regressions.test.ts`

**Interfaces:**
- Consumes: new classes from Tasks 3–4: `heroActions`, `propertyMeta`, `propertyBestFor`, `stayFacts`, `availabilityActions`, `textAction`, and `slotPolicy`.
- Produces: mobile snap rail, readable booking typography, first-viewport hero, responsive comparison summaries, and styled recovery/trust states.

- [ ] **Step 1: Restore the mobile photo snap rail**

Use:

```css
.photoRail{display:grid;grid-auto-flow:column;grid-auto-columns:86%;gap:10px;overflow-x:auto;overscroll-behavior-inline:contain;scroll-snap-type:x mandatory;scrollbar-width:thin;padding-bottom:10px}
.photoRail figure{scroll-snap-align:start}
```

At `min-width:760px`, reset `grid-auto-flow:initial`, `grid-auto-columns:initial`, `grid-template-columns:repeat(4,1fr)`, `overflow:visible`, and `padding-bottom:0`.

- [ ] **Step 2: Keep the desktop hero inside the viewport**

Replace the hard desktop `.hero{min-height:820px}` with `.hero{min-height:100svh}`. Keep the existing crop and dark-side composition. Set hero display tracking no tighter than `-.04em` and cap desktop display size at `6rem` to match `DESIGN.md`.

- [ ] **Step 3: Make property summaries scannable**

Allow `.propertyFacts` to wrap, keep the expand icon fixed, and style `bestFor`/`keyFact` as two distinct hierarchy levels. On narrow screens, place price on its own row instead of compressing it beside capacity.

- [ ] **Step 4: Style trust and recovery states**

Use the existing milk/pine/olive/wood tokens. `stayFacts dl` is a 1-column mobile list and 4-column desktop grid; no new card shadow. `availabilityActions` stacks on mobile and uses two columns where space permits. `textAction` keeps at least 48 px height.

- [ ] **Step 5: Raise critical form typography**

Set labels and fine print to at least `.875rem`; form values, slot states, and form messages to `1rem`. Preserve 48–52 px controls and existing focus rules.

- [ ] **Step 6: Remove dead review styles**

Delete `.reviewRail` and `.reviewRail blockquote` rules because the page intentionally contains no reviews. Do not add a reviews section.

- [ ] **Step 7: Run the regression file and full test suite**

Run: `pnpm test -- tests/ui-regressions.test.ts`

Expected: all UI regression tests PASS.

Run: `pnpm test`

Expected: all repository tests PASS with 0 failures.

- [ ] **Step 8: Commit the responsive polish**

```bash
git add app/globals.css tests/ui-regressions.test.ts
git commit -m "fix: polish mobile booking layout"
```

---

### Task 6: Final verification and visual QA

**Files:**
- Modify only if verification identifies a defect in the changed scope.

**Interfaces:**
- Consumes: the completed visitor path from Tasks 1–5.
- Produces: fresh evidence that tests, types, lint, build, detector, and representative viewports are clean.

- [ ] **Step 1: Run the full automated verification**

Run independently and read each exit code:

```bash
pnpm test
pnpm typecheck
pnpm lint
pnpm build
```

Expected: every command exits 0; Vitest reports 0 failed tests; TypeScript and ESLint report no errors; Next.js completes a production build.

- [ ] **Step 2: Run the Impeccable detector exactly once**

Run:

```bash
node C:\Users\dolgo\.codex\skills\impeccable\scripts\detect.mjs --json app/page.tsx components/booking-form.tsx components/booking-modal.tsx
```

Expected: exit 0 and `[]`. If real findings appear, fix them in one batch and do not rerun the detector.

- [ ] **Step 3: Perform one combined browser inspection**

Start the existing dev server, then inspect 1280×720 and 375×812 in one bounded pass:

- hero CTA and fold;
- closed and open property summaries;
- mobile photo snap behavior;
- booking loading/error/empty and available-slot states;
- retry, phone, WhatsApp, Escape, focus order, and document overflow;
- route, response-hours, stay facts, and privacy copy.

Fix all visible defects in one batch, then run at most one confirmation pass.

- [ ] **Step 4: Review the final diff**

Run: `git diff --check` and `git status --short`.

Expected: no whitespace errors; only intended files plus the user's pre-existing `next-env.d.ts` and the prior `.impeccable/critique` artifact are present.

- [ ] **Step 5: Commit any bounded QA corrections**

```bash
git add app/page.tsx app/globals.css components/booking-form.tsx components/booking-modal.tsx config/site.ts lib/stay-format.ts tests/stay-format.test.ts tests/ui-regressions.test.ts
git commit -m "fix: finish booking trust polish"
```

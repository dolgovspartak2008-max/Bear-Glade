"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import { formatRussianPhone } from "@/lib/validation";
import { formatStayInterval } from "@/lib/stay-format";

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
type Slot = { id: string; startsAt: string; endsAt: string; price: number; maxGuests: number };

function normalizeGuestCount(input: HTMLInputElement, fallback: number) {
  const count = Number.isFinite(input.valueAsNumber) ? input.valueAsNumber : fallback;
  input.value = String(count);
  return count;
}

export function BookingForm({ properties, timeZone, contacts, policies, onSuccess }: { properties: Property[]; timeZone: string; contacts: BookingContacts; policies: StayPolicies; onSuccess?: (message: string, telegramUrl?: string | null) => void }) {
  const [propertyId, setPropertyId] = useState(properties[0].id);
  const [slots, setSlots] = useState<Slot[]>([]);
  const [slotId, setSlotId] = useState("");
  const [loadingSlots, setLoadingSlots] = useState(true);
  const [slotsError, setSlotsError] = useState("");
  const [slotsVersion, setSlotsVersion] = useState(0);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[] | undefined>>({});
  const [adults, setAdults] = useState(2);
  const [children, setChildren] = useState(0);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [contactMethod, setContactMethod] = useState("phone");
  const [consent, setConsent] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<{ type: "success" | "error"; message: string; telegramUrl?: string | null } | null>(null);
  const property = properties.find((item) => item.id === propertyId)!;
  const selectedSlot = slots.find((slot) => slot.id === slotId);
  const capacityError = adults + children > (selectedSlot?.maxGuests ?? property.capacity);

  useEffect(() => {
    const controller = new AbortController();
    fetch(`/api/slots?propertyId=${encodeURIComponent(propertyId)}`, { signal: controller.signal })
      .then(async (response) => { const data = await response.json(); if (!response.ok) throw new Error(data.error || "Не удалось загрузить даты"); setSlots(data.slots); })
      .catch((error) => { if (error.name !== "AbortError") setSlotsError(error.message); })
      .finally(() => { if (!controller.signal.aborted) setLoadingSlots(false); });
    return () => controller.abort();
  }, [propertyId, slotsVersion]);

  useEffect(() => {
    function selectProperty(event: Event) {
      const nextPropertyId = (event as CustomEvent<string>).detail;
      if (!properties.some((item) => item.id === nextPropertyId)) return;
      setPropertyId(nextPropertyId);
      setLoadingSlots(true);
      setSlots([]);
      setSlotsError("");
      setSlotId("");
      setSlotsVersion((value) => value + 1);
      setResult(null);
    }

    window.addEventListener("select-booking-property", selectProperty);
    return () => window.removeEventListener("select-booking-property", selectProperty);
  }, [properties]);

  const preparedSlots = useMemo(() => slots.map((slot) => ({ ...slot, label: formatStayInterval(slot, timeZone).label })), [slots, timeZone]);

  function retrySlots() {
    setLoadingSlots(true);
    setSlotsError("");
    setSlots([]);
    setSlotId("");
    setSlotsVersion((value) => value + 1);
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    setResult(null); setFieldErrors({});
    if (!slotId || capacityError) return;
    setSubmitting(true);
    try {
      const response = await fetch("/api/bookings", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ slotId, adults, children, guestName: name, guestPhone: phone, contactMethod, consent }) });
      const data = await response.json();
      if (!response.ok) {
        if (data.fields) {
          setFieldErrors(data.fields);
          const firstField = ["guestName", "guestPhone", "adults", "children", "consent"].find((key) => data.fields[key]?.length);
          if (firstField) requestAnimationFrame(() => (form.elements.namedItem(firstField) as HTMLElement | null)?.focus());
        }
        if (response.status === 409) {
          retrySlots();
        }
        throw new Error(data.error || "Не удалось отправить заявку");
      }
      setResult({ type: "success", message: data.message, telegramUrl: data.telegramUrl });
      setSlots((current) => current.filter((slot) => slot.id !== slotId)); setSlotId("");
      onSuccess?.(data.message, data.telegramUrl);
    } catch (error) { setResult({ type: "error", message: error instanceof Error ? error.message : "Не удалось отправить заявку" }); }
    finally { setSubmitting(false); }
  }

  function changeProperty(nextPropertyId: string) {
    setPropertyId(nextPropertyId);
    setLoadingSlots(true);
    setSlots([]);
    setSlotsError("");
    setSlotId("");
    setResult(null);
  }

  return (
    <form className="bookingForm" onSubmit={submit}>
      <div className="formIntro"><span>01</span><div><strong>Выберите дом</strong><small>Только интервалы владельца</small></div></div>
      <label className="field"><span>Дом или номер</span><select value={propertyId} onChange={(event) => changeProperty(event.target.value)}>{properties.map((item) => <option value={item.id} key={item.id}>{item.name} · до {item.capacity} гостей</option>)}</select></label>
      <fieldset className="slotFieldset"><legend>Свободная дата и время</legend>
        {loadingSlots && <div className="slotState" aria-live="polite">Проверяем свободные интервалы…</div>}
        {!loadingSlots && <>
          <p className="slotPolicy">Заезд {policies.checkIn}, выезд {policies.checkOut}</p>
          {slotsError && <div className="formMessage error" role="alert"><p>{slotsError}</p><div className="availabilityActions"><button type="button" onClick={retrySlots}>Попробовать снова</button><a href={contacts.phoneHref}>Позвонить</a><a href={contacts.whatsappUrl} target="_blank" rel="noreferrer">Написать в WhatsApp</a></div></div>}
          {!slotsError && preparedSlots.length === 0 && <div className="slotState"><p>Свободных интервалов пока нет. Позвоните — администратор подскажет ближайшие даты.</p><div className="availabilityActions"><a href={contacts.phoneHref}>Позвонить</a><a href={contacts.whatsappUrl} target="_blank" rel="noreferrer">Написать в WhatsApp</a></div></div>}
          {!slotsError && <div className="slotList">{preparedSlots.map((slot) => <label className={slotId === slot.id ? "slotOption selected" : "slotOption"} key={slot.id}><input type="radio" name="slot" value={slot.id} checked={slotId === slot.id} onChange={() => { setSlotId(slot.id); setResult(null); }} /><span>{slot.label}</span><strong>{property.priceTemporary ? "Ориентировочно" : ""} {slot.price.toLocaleString("ru-RU")} ₽</strong></label>)}</div>}
        </>}
      </fieldset>
      {selectedSlot && (
        <div className="bookingDetails">
          <div className="formIntro"><span>02</span><div><strong>Кто едет</strong><small>Проверим вместимость</small></div></div>
          <div className="guestGrid"><label className="field"><span>Взрослые</span><input name="adults" type="number" min="1" max={property.capacity} value={adults} onFocus={(event) => event.currentTarget.select()} onChange={(event) => setAdults(normalizeGuestCount(event.currentTarget, 1))} /></label><label className="field"><span>Дети</span><input name="children" type="number" min="0" max={property.capacity} value={children} onFocus={(event) => event.currentTarget.select()} onChange={(event) => setChildren(normalizeGuestCount(event.currentTarget, 0))} /></label></div>
          {capacityError && <p className="inlineError" role="alert">Для {property.name} максимум {selectedSlot?.maxGuests ?? property.capacity} гостей.</p>}
          <div className="formIntro"><span>03</span><div><strong>Как связаться</strong><small>Подтвердим лично</small></div></div>
          <label className="field"><span>Ваше имя</span><input name="guestName" autoComplete="name" required minLength={2} value={name} aria-invalid={Boolean(fieldErrors.guestName)} aria-describedby={fieldErrors.guestName ? "guest-name-error" : undefined} onChange={(event) => setName(event.target.value)} placeholder="Например, Анна" />{fieldErrors.guestName && <small className="inlineError" id="guest-name-error">Введите имя от 2 до 80 символов</small>}</label>
          <label className="field"><span>Телефон</span><input name="guestPhone" autoComplete="tel" inputMode="tel" required minLength={10} value={phone} aria-invalid={Boolean(fieldErrors.guestPhone)} aria-describedby={fieldErrors.guestPhone ? "guest-phone-error" : undefined} onBlur={() => setPhone(formatRussianPhone(phone))} onChange={(event) => setPhone(event.target.value)} placeholder="+7 (___) ___-__-__" />{fieldErrors.guestPhone && <small className="inlineError" id="guest-phone-error">Введите российский номер телефона</small>}</label>
          <fieldset className="contactMethods"><legend>Предпочтительный способ связи</legend>{[["phone", "Звонок"], ["whatsapp", "WhatsApp"], ["telegram", "Telegram"]].map(([value, label]) => <label key={value}><input type="radio" name="contactMethod" value={value} checked={contactMethod === value} onChange={() => setContactMethod(value)} /><span>{label}</span></label>)}</fieldset>
          <label className="consent"><input name="consent" type="checkbox" required checked={consent} onChange={(event) => setConsent(event.target.checked)} /><span>Согласен(на) на обработку персональных данных для ответа на заявку</span></label>
          <button className="button submitButton" disabled={submitting || !slotId || capacityError || !consent} type="submit">{submitting ? "Закрепляем время…" : "Отправить заявку"}</button>
          <p className="formFineprint">Слот сразу закроется до решения администратора. Оплата на сайте не требуется.</p>
        </div>
      )}
      {result && <div className={`formMessage ${result.type}`} aria-live="polite"><strong>{result.type === "success" ? "Время закреплено" : "Заявка не отправлена"}</strong><p>{result.message}</p>{result.telegramUrl && <a className="button secondaryButton" href={result.telegramUrl} target="_blank" rel="noreferrer">Получать статус в Telegram</a>}</div>}
    </form>
  );
}

"use client";

import { useEffect, useRef, useState } from "react";
import { BookingForm } from "@/components/booking-form";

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

export function BookingModal({ properties, timeZone, contacts, policies }: { properties: Property[]; timeZone: string; contacts: BookingContacts; policies: StayPolicies }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [notice, setNotice] = useState<{ message: string; telegramUrl?: string | null } | null>(null);

  useEffect(() => {
    function open(event: Event) {
      const propertyId = (event as CustomEvent<string | null>).detail;
      if (propertyId) window.dispatchEvent(new CustomEvent("select-booking-property", { detail: propertyId }));
      dialogRef.current?.showModal();
    }
    window.addEventListener("open-booking", open);
    return () => window.removeEventListener("open-booking", open);
  }, []);

  function complete(message: string, telegramUrl?: string | null) {
    dialogRef.current?.close();
    setNotice({ message, telegramUrl });
  }

  return (
    <>
      <dialog className="bookingDialog" ref={dialogRef} onClick={(event) => { if (event.target === dialogRef.current) dialogRef.current.close(); }}>
        <div className="dialogPanel">
          <header className="dialogHeader">
            <div><span>Прямое бронирование</span><h2>Оставить заявку</h2></div>
            <button type="button" className="dialogClose" onClick={() => dialogRef.current?.close()} aria-label="Закрыть форму">×</button>
          </header>
          <p className="dialogLead">Выберите свободный интервал — администратор подтвердит заявку лично.</p>
          <BookingForm properties={properties} timeZone={timeZone} contacts={contacts} policies={policies} onSuccess={complete} />
        </div>
      </dialog>
      {notice && <aside className="bookingNotice" aria-live="polite"><button type="button" aria-label="Закрыть сообщение" onClick={() => setNotice(null)}>×</button><strong>Заявка отправлена</strong><p>{notice.message}</p>{notice.telegramUrl && <a href={notice.telegramUrl} target="_blank" rel="noreferrer">Получать статус в Telegram</a>}</aside>}
    </>
  );
}

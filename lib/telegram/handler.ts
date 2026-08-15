import { createHash } from "node:crypto";
import { siteConfig } from "@/config/site";
import { prisma } from "@/lib/db";
import { PrismaBookingRepository } from "@/lib/booking/prisma-repository";
import { transitionBooking } from "@/lib/booking/service";
import { canUseAdminBot, shouldNotifyGuest } from "./access";
import { escapeHtml, telegram } from "./api";
import { verifyBookingToken } from "./token";

type Update = {
  message?: { text?: string; chat: { id: number }; from?: { id: number } };
  callback_query?: { id: string; data?: string; from: { id: number }; message?: { chat: { id: number } } };
};

type SessionState = { step: "property" | "date" | "start" | "end" | "price"; propertyId?: string; date?: string; start?: string; end?: string };
const repo = new PrismaBookingRepository();
const adminId = () => process.env.TELEGRAM_ADMIN_ID ?? "";
const secret = () => process.env.TELEGRAM_WEBHOOK_SECRET ?? "";
const button = (text: string, callback_data: string) => ({ text, callback_data });
const formatDate = (value: Date) => new Intl.DateTimeFormat("ru-RU", { timeZone: siteConfig.timeZone }).format(value);
const formatTime = (value: Date) => new Intl.DateTimeFormat("ru-RU", { timeZone: siteConfig.timeZone, hour: "2-digit", minute: "2-digit" }).format(value);

function parseSiteDateTime(date: string, time: string) {
  const [day, month, year] = date.split(".").map(Number);
  const [hour, minute] = time.split(":").map(Number);
  const calendarCheck = new Date(Date.UTC(year, month - 1, day));
  if (calendarCheck.getUTCFullYear() !== year || calendarCheck.getUTCMonth() !== month - 1 || calendarCheck.getUTCDate() !== day || hour > 23 || minute > 59) return null;
  const pad = (value: number) => String(value).padStart(2, "0");
  const value = new Date(`${year}-${pad(month)}-${pad(day)}T${pad(hour)}:${pad(minute)}:00${siteConfig.utcOffset}`);
  return Number.isNaN(value.getTime()) ? null : value;
}

async function send(chatId: string | number, text: string, reply_markup?: unknown) {
  return telegram("sendMessage", { chat_id: chatId, text, parse_mode: "HTML", reply_markup });
}

async function menu(chatId: number) {
  await send(chatId, "<b>Управление «Медвежьей поляной»</b>\nВыберите действие:", {
    inline_keyboard: [
      [button("Создать свободный слот", "admin:create")],
      [button("Свободные слоты", "admin:available"), button("Ожидающие заявки", "admin:pending")],
    ],
  });
}

async function saveState(chatId: number, state: SessionState) {
  await prisma.telegramSession.upsert({ where: { chatId: BigInt(chatId) }, update: { state }, create: { chatId: BigInt(chatId), state } });
}

async function loadState(chatId: number) {
  const session = await prisma.telegramSession.findUnique({ where: { chatId: BigInt(chatId) } });
  return session?.state as SessionState | undefined;
}

async function clearState(chatId: number) {
  await prisma.telegramSession.deleteMany({ where: { chatId: BigInt(chatId) } });
}

async function listSlots(chatId: number) {
  const slots = await prisma.slot.findMany({ where: { startsAt: { gt: new Date() }, status: { in: ["available", "closed"] } }, orderBy: { startsAt: "asc" }, take: 20 });
  if (!slots.length) return send(chatId, "Свободных или закрытых будущих слотов пока нет.");
  for (const slot of slots) {
    const property = siteConfig.properties.find((item) => item.id === slot.propertyId);
    const action = slot.status === "closed" ? [button("Открыть", `slot:open:${slot.id}`)] : [button("Закрыть", `slot:close:${slot.id}`)];
    await send(chatId, `<b>${property?.name ?? slot.propertyId}</b>\n${formatDate(slot.startsAt)} · ${formatTime(slot.startsAt)}–${formatTime(slot.endsAt)}\n${slot.price.toLocaleString("ru-RU")} ₽ · ${slot.status}`, { inline_keyboard: [action] });
  }
}

async function listPending(chatId: number) {
  const bookings = await prisma.booking.findMany({ where: { status: "pending" }, include: { slot: true }, orderBy: { createdAt: "asc" }, take: 20 });
  if (!bookings.length) return send(chatId, "Ожидающих заявок нет.");
  for (const booking of bookings) await sendBooking(chatId, booking);
}

async function sendBooking(chatId: string | number, booking: Awaited<ReturnType<typeof prisma.booking.findFirst>> & { slot?: { propertyId: string; startsAt: Date; endsAt: Date } }) {
  if (!booking || !booking.slot) return;
  const property = siteConfig.properties.find((item) => item.id === booking.slot!.propertyId);
  const phone = escapeHtml(booking.guestPhone);
  await send(chatId, `<b>Новая заявка</b>\n${property?.name ?? booking.slot.propertyId}\n${formatDate(booking.slot.startsAt)} · ${formatTime(booking.slot.startsAt)}–${formatTime(booking.slot.endsAt)}\nВзрослых: ${booking.adults} · детей: ${booking.children} · всего: ${booking.totalGuests}\n${escapeHtml(booking.guestName)} · <a href="tel:${phone}">${phone}</a>\nСвязь: ${escapeHtml(booking.contactMethod)}`, {
    inline_keyboard: [[button("Подтвердить", `booking:confirm:${booking.id}`), button("Отклонить", `booking:reject:${booking.id}`)]],
  });
}

async function notifyGuest(bookingId: string, status: "confirmed" | "rejected" | "cancelled") {
  const booking = await prisma.booking.findUnique({ where: { id: bookingId } });
  if (!booking || !shouldNotifyGuest({ guestTelegramChatId: booking.guestTelegramChatId?.toString() ?? null })) return;
  const text = status === "confirmed"
    ? "Бронирование подтверждено! Ждём вас в «Медвежьей поляне»."
    : status === "rejected"
      ? "К сожалению, заявка не подтверждена. Выбранное время снова доступно. Вы можете выбрать другой вариант."
      : "Бронирование отменено. Выбранное время снова доступно.";
  await send(booking.guestTelegramChatId!.toString(), text);
}

async function handleAdminCallback(chatId: number, data: string) {
  if (data === "admin:create") {
    await saveState(chatId, { step: "property" });
    return send(chatId, "Выберите объект:", { inline_keyboard: siteConfig.properties.map((property) => [button(property.name, `property:${property.id}`)]) });
  }
  if (data === "admin:available") return listSlots(chatId);
  if (data === "admin:pending") return listPending(chatId);
  if (data.startsWith("property:")) {
    const propertyId = data.slice(9);
    await saveState(chatId, { step: "date", propertyId });
    return send(chatId, "Введите дату в формате ДД.ММ.ГГГГ:");
  }
  const [entity, action, id] = data.split(":");
  if (entity === "booking" && id && ["confirm", "reject", "cancel"].includes(action)) {
    const booking = await transitionBooking(repo, id, action as "confirm" | "reject" | "cancel");
    if (["confirmed", "rejected", "cancelled"].includes(booking.status)) {
      await notifyGuest(id, booking.status as "confirmed" | "rejected" | "cancelled");
    }
    return send(chatId, `Статус заявки: <b>${booking.status}</b>`);
  }
  if (entity === "slot" && id && ["close", "open"].includes(action)) {
    await prisma.slot.updateMany({ where: { id, status: action === "close" ? "available" : "closed" }, data: { status: action === "close" ? "closed" : "available" } });
    return send(chatId, action === "close" ? "Слот закрыт." : "Слот снова открыт.");
  }
}

async function handleWizard(chatId: number, text: string, state: SessionState) {
  if (state.step === "date") {
    if (!/^\d{2}\.\d{2}\.\d{4}$/.test(text)) return send(chatId, "Нужен формат ДД.ММ.ГГГГ. Попробуйте ещё раз:");
    await saveState(chatId, { ...state, step: "start", date: text });
    return send(chatId, "Время начала, например 14:00:");
  }
  if (state.step === "start") {
    if (!/^\d{2}:\d{2}$/.test(text)) return send(chatId, "Нужен формат ЧЧ:ММ. Попробуйте ещё раз:");
    await saveState(chatId, { ...state, step: "end", start: text });
    return send(chatId, "Время окончания, например 12:00:");
  }
  if (state.step === "end") {
    if (!/^\d{2}:\d{2}$/.test(text)) return send(chatId, "Нужен формат ЧЧ:ММ. Попробуйте ещё раз:");
    await saveState(chatId, { ...state, step: "price", end: text });
    return send(chatId, "Цена в рублях, только число:");
  }
  if (state.step === "price") {
    const price = Number(text.replace(/\s/g, ""));
    const property = siteConfig.properties.find((item) => item.id === state.propertyId);
    if (!property || !Number.isInteger(price) || price <= 0) return send(chatId, "Введите положительную цену целым числом:");
    const startsAt = parseSiteDateTime(state.date!, state.start!);
    let endsAt = parseSiteDateTime(state.date!, state.end!);
    if (!startsAt || !endsAt) return send(chatId, "Дата или время некорректны. Начните заново командой /menu.");
    if (endsAt <= startsAt) endsAt = new Date(endsAt.getTime() + 24 * 60 * 60 * 1000);
    try {
      await prisma.slot.create({ data: { propertyId: property.id, startsAt, endsAt, price, maxGuests: property.capacity } });
    } catch {
      await clearState(chatId);
      return send(chatId, "Слот не создан: время пересекается с существующим интервалом или данные устарели. Откройте /menu и выберите другое время.");
    }
    await clearState(chatId);
    return send(chatId, `Слот создан: <b>${property.name}</b> · ${state.date} · ${state.start}–${state.end} · ${price.toLocaleString("ru-RU")} ₽`);
  }
}

export async function notifyAdminNewBooking(bookingId: string) {
  if (!process.env.TELEGRAM_ADMIN_ID || !process.env.TELEGRAM_BOT_TOKEN) return;
  const booking = await prisma.booking.findUnique({ where: { id: bookingId }, include: { slot: true } });
  if (booking) await sendBooking(process.env.TELEGRAM_ADMIN_ID, booking);
}

export async function handleTelegramUpdate(update: Update) {
  const callback = update.callback_query;
  const message = update.message;
  const actorId = String(callback?.from.id ?? message?.from?.id ?? "");
  const chatId = callback?.message?.chat.id ?? message?.chat.id;
  if (!chatId) return;
  if (callback) await telegram("answerCallbackQuery", { callback_query_id: callback.id });

  const text = message?.text?.trim() ?? "";
  if (text.startsWith("/start booking_")) {
    const bookingId = verifyBookingToken(text.slice(15), secret());
    if (!bookingId) return send(chatId, "Ссылка недействительна или устарела.");
    const linked = await prisma.booking.updateMany({
      where: { id: bookingId, OR: [{ guestTelegramChatId: null }, { guestTelegramChatId: BigInt(chatId) }] },
      data: { guestTelegramChatId: BigInt(chatId), guestTokenHash: createHash("sha256").update(text.slice(15)).digest("hex") },
    });
    if (linked.count !== 1) return send(chatId, "Эта заявка уже привязана к другому Telegram-чату.");
    return send(chatId, "Статусы заявки подключены. Мы напишем сюда после решения администратора.");
  }

  if (!canUseAdminBot(actorId, adminId())) return send(chatId, "Этот бот принимает статусы заявок. Административный доступ недоступен.");
  if (text === "/start" || text === "/menu") return menu(chatId);
  if (callback?.data) return handleAdminCallback(chatId, callback.data);
  const state = await loadState(chatId);
  if (state && text) return handleWizard(chatId, text, state);
  return menu(chatId);
}

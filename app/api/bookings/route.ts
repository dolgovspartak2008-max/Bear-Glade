import { NextResponse } from "next/server";
import { BookingError, createBooking } from "@/lib/booking/service";
import { PrismaBookingRepository } from "@/lib/booking/prisma-repository";
import { bookingInputSchema } from "@/lib/validation";
import { enforceRateLimit } from "@/lib/rate-limit";
import { createBookingToken } from "@/lib/telegram/token";
import { notifyAdminNewBooking } from "@/lib/telegram/handler";

export async function POST(request: Request) {
  try {
    await enforceRateLimit(request, "booking");
    const parsed = bookingInputSchema.safeParse(await request.json());
    if (!parsed.success) return NextResponse.json({ error: "Проверьте заполнение формы", fields: parsed.error.flatten().fieldErrors }, { status: 400 });
    const booking = await createBooking(new PrismaBookingRepository(), parsed.data);
    await notifyAdminNewBooking(booking.id).catch(() => console.error("Telegram notification failed"));
    const username = process.env.NEXT_PUBLIC_TELEGRAM_BOT_USERNAME;
    const secret = process.env.TELEGRAM_WEBHOOK_SECRET ?? "";
    const token = createBookingToken(booking.id, secret);
    return NextResponse.json({
      bookingId: booking.id,
      message: "Заявка отправлена. Выбранное время закреплено за вами и ожидает подтверждения. Администратор свяжется с вами и подтвердит бронирование.",
      telegramUrl: username ? `https://t.me/${username}?start=booking_${token}` : null,
    }, { status: 201 });
  } catch (error) {
    if (error instanceof BookingError) {
      const message = error.code === "CAPACITY_EXCEEDED" ? "Количество гостей превышает вместимость" : "Это время уже занято. Пожалуйста, выберите другой доступный вариант";
      return NextResponse.json({ error: message, code: error.code }, { status: error.code === "SLOT_TAKEN" ? 409 : 400 });
    }
    if (error instanceof Error && error.message === "RATE_LIMITED") return NextResponse.json({ error: "Слишком много попыток. Попробуйте через несколько минут" }, { status: 429 });
    console.error("Booking request failed");
    return NextResponse.json({ error: "Не удалось отправить заявку. Позвоните администратору" }, { status: 500 });
  }
}

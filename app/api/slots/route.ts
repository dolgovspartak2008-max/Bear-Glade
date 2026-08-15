import { NextResponse } from "next/server";
import { siteConfig } from "@/config/site";
import { PrismaBookingRepository } from "@/lib/booking/prisma-repository";
import { listAvailableSlots } from "@/lib/booking/service";

export async function GET(request: Request) {
  const propertyId = new URL(request.url).searchParams.get("propertyId") ?? "";
  if (!siteConfig.properties.some((property) => property.id === propertyId)) return NextResponse.json({ error: "Неизвестный объект" }, { status: 400 });
  try {
    const slots = await listAvailableSlots(new PrismaBookingRepository(), propertyId);
    return NextResponse.json({ slots });
  } catch {
    return NextResponse.json({ error: "Не удалось загрузить свободные даты" }, { status: 503 });
  }
}

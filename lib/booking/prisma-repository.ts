import { randomBytes, createHash } from "node:crypto";
import { prisma } from "@/lib/db";
import type { Booking, BookingRepository, BookingStatus, Slot } from "./service";

const mapSlot = (slot: { id: string; propertyId: string; startsAt: Date; endsAt: Date; price: number; maxGuests: number; status: string }): Slot => ({ ...slot, status: slot.status as Slot["status"] });
const mapBooking = (booking: { id: string; slotId: string; status: string; adults: number; children: number; guestName: string; guestPhone: string; contactMethod: string }): Booking => ({
  ...booking,
  status: booking.status as BookingStatus,
  contactMethod: booking.contactMethod as Booking["contactMethod"],
  consent: true,
});

export class PrismaBookingRepository implements BookingRepository {
  async listSlots(propertyId: string) {
    return (await prisma.slot.findMany({ where: { propertyId }, orderBy: { startsAt: "asc" } })).map(mapSlot);
  }

  async getSlot(id: string) {
    const slot = await prisma.slot.findUnique({ where: { id } });
    return slot ? mapSlot(slot) : null;
  }

  async getBooking(id: string) {
    const booking = await prisma.booking.findUnique({ where: { id } });
    return booking ? mapBooking(booking) : null;
  }

  async claimSlot(slotId: string, input: Omit<Booking, "id" | "status" | "slotId">) {
    const totalGuests = input.adults + input.children;
    return prisma.$transaction(async (tx) => {
      const claimed = await tx.slot.updateMany({
        where: { id: slotId, status: "available", startsAt: { gt: new Date() }, maxGuests: { gte: totalGuests } },
        data: { status: "pending" },
      });
      if (claimed.count !== 1) return null;
      const token = randomBytes(32).toString("base64url");
      const booking = await tx.booking.create({
        data: {
          slotId,
          activeKey: "active",
          adults: input.adults,
          children: input.children,
          totalGuests,
          guestName: input.guestName,
          guestPhone: input.guestPhone,
          contactMethod: input.contactMethod,
          consentAt: new Date(),
          guestTokenHash: createHash("sha256").update(token).digest("hex"),
        },
      });
      return mapBooking(booking);
    });
  }

  async transition(id: string, from: BookingStatus[], to: BookingStatus) {
    return prisma.$transaction(async (tx) => {
      const current = await tx.booking.findUnique({ where: { id } });
      if (!current) return null;
      if (current.status === to) return mapBooking(current);
      if (!from.includes(current.status as BookingStatus)) return mapBooking(current);
      const release = to === "rejected" || to === "cancelled";
      const booking = await tx.booking.update({ where: { id }, data: { status: to, activeKey: release ? null : "active" } });
      await tx.slot.update({ where: { id: booking.slotId }, data: { status: release ? "available" : to } });
      return mapBooking(booking);
    });
  }
}

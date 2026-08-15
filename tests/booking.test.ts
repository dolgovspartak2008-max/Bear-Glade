import { describe, expect, it } from "vitest";
import {
  BookingError,
  createBooking,
  listAvailableSlots,
  transitionBooking,
  type Booking,
  type BookingRepository,
  type Slot,
} from "@/lib/booking/service";

const now = new Date("2026-08-16T08:00:00.000Z");

class MemoryRepository implements BookingRepository {
  slots: Slot[];
  bookings: Booking[] = [];

  constructor(slots: Slot[]) {
    this.slots = structuredClone(slots);
  }

  async listSlots(propertyId: string) {
    return this.slots.filter((slot) => slot.propertyId === propertyId);
  }

  async getSlot(id: string) {
    return this.slots.find((slot) => slot.id === id) ?? null;
  }

  async getBooking(id: string) {
    return this.bookings.find((booking) => booking.id === id) ?? null;
  }

  async claimSlot(slotId: string, input: Omit<Booking, "id" | "status" | "slotId">) {
    await Promise.resolve();
    const slot = this.slots.find((item) => item.id === slotId);
    if (!slot || slot.status !== "available") return null;
    slot.status = "pending";
    const booking: Booking = {
      id: `booking-${this.bookings.length + 1}`,
      slotId,
      status: "pending",
      ...input,
    };
    this.bookings.push(booking);
    return booking;
  }

  async transition(id: string, from: Booking["status"][], to: Booking["status"]) {
    const booking = this.bookings.find((item) => item.id === id);
    if (!booking || !from.includes(booking.status)) return booking ?? null;
    booking.status = to;
    const slot = this.slots.find((item) => item.id === booking.slotId)!;
    slot.status = to === "rejected" || to === "cancelled" ? "available" : to;
    return booking;
  }
}

const slots: Slot[] = [
  { id: "available", propertyId: "house-1", startsAt: new Date("2026-08-20T11:00:00Z"), endsAt: new Date("2026-08-21T09:00:00Z"), price: 15900, maxGuests: 10, status: "available" },
  { id: "closed", propertyId: "house-1", startsAt: new Date("2026-08-22T11:00:00Z"), endsAt: new Date("2026-08-23T09:00:00Z"), price: 15900, maxGuests: 10, status: "closed" },
  { id: "confirmed", propertyId: "house-1", startsAt: new Date("2026-08-24T11:00:00Z"), endsAt: new Date("2026-08-25T09:00:00Z"), price: 15900, maxGuests: 10, status: "confirmed" },
  { id: "past", propertyId: "house-1", startsAt: new Date("2026-08-01T11:00:00Z"), endsAt: new Date("2026-08-02T09:00:00Z"), price: 15900, maxGuests: 10, status: "available" },
];

const guest = {
  adults: 2,
  children: 1,
  guestName: "Анна",
  guestPhone: "+79170000000",
  contactMethod: "phone" as const,
  consent: true,
};

describe("booking domain", () => {
  it("shows only future available slots", async () => {
    const result = await listAvailableSlots(new MemoryRepository(slots), "house-1", now);
    expect(result.map((slot) => slot.id)).toEqual(["available"]);
  });

  it("rejects guest count above slot capacity", async () => {
    const repo = new MemoryRepository(slots);
    await expect(createBooking(repo, { slotId: "available", ...guest, adults: 8, children: 3 })).rejects.toMatchObject({ code: "CAPACITY_EXCEEDED" });
  });

  it("first request atomically moves slot to pending", async () => {
    const repo = new MemoryRepository(slots);
    const booking = await createBooking(repo, { slotId: "available", ...guest });
    expect(booking.status).toBe("pending");
    expect(repo.slots.find((slot) => slot.id === "available")?.status).toBe("pending");
  });

  it("allows only one of two simultaneous requests", async () => {
    const repo = new MemoryRepository(slots);
    const results = await Promise.allSettled([
      createBooking(repo, { slotId: "available", ...guest }),
      createBooking(repo, { slotId: "available", ...guest }),
    ]);
    expect(results.filter((result) => result.status === "fulfilled")).toHaveLength(1);
    const rejection = results.find((result) => result.status === "rejected") as PromiseRejectedResult;
    expect(rejection.reason).toBeInstanceOf(BookingError);
    expect(rejection.reason.code).toBe("SLOT_TAKEN");
  });

  it("confirm is idempotent", async () => {
    const repo = new MemoryRepository(slots);
    const booking = await createBooking(repo, { slotId: "available", ...guest });
    expect((await transitionBooking(repo, booking.id, "confirm")).status).toBe("confirmed");
    expect((await transitionBooking(repo, booking.id, "confirm")).status).toBe("confirmed");
  });

  it("reject and cancel release a slot", async () => {
    const rejectedRepo = new MemoryRepository(slots);
    const rejected = await createBooking(rejectedRepo, { slotId: "available", ...guest });
    await transitionBooking(rejectedRepo, rejected.id, "reject");
    expect(rejectedRepo.slots.find((slot) => slot.id === "available")?.status).toBe("available");

    const cancelledRepo = new MemoryRepository(slots);
    const confirmed = await createBooking(cancelledRepo, { slotId: "available", ...guest });
    await transitionBooking(cancelledRepo, confirmed.id, "confirm");
    await transitionBooking(cancelledRepo, confirmed.id, "cancel");
    expect(cancelledRepo.slots.find((slot) => slot.id === "available")?.status).toBe("available");
  });
});

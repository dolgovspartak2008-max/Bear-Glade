export type SlotStatus = "available" | "pending" | "confirmed" | "rejected" | "cancelled" | "closed";
export type BookingStatus = "pending" | "confirmed" | "rejected" | "cancelled";

export type Slot = {
  id: string;
  propertyId: string;
  startsAt: Date;
  endsAt: Date;
  price: number;
  maxGuests: number;
  status: SlotStatus;
};

export type Booking = {
  id: string;
  slotId: string;
  status: BookingStatus;
  adults: number;
  children: number;
  guestName: string;
  guestPhone: string;
  contactMethod: "phone" | "whatsapp" | "telegram";
  consent: boolean;
};

export type BookingInput = Omit<Booking, "id" | "status">;

export interface BookingRepository {
  listSlots(propertyId: string): Promise<Slot[]>;
  getSlot(id: string): Promise<Slot | null>;
  getBooking(id: string): Promise<Booking | null>;
  claimSlot(slotId: string, input: Omit<Booking, "id" | "status" | "slotId">): Promise<Booking | null>;
  transition(id: string, from: BookingStatus[], to: BookingStatus): Promise<Booking | null>;
}

export class BookingError extends Error {
  constructor(public code: "SLOT_TAKEN" | "CAPACITY_EXCEEDED" | "INVALID_INPUT" | "NOT_FOUND" | "INVALID_TRANSITION") {
    super(code);
  }
}

export async function listAvailableSlots(repo: BookingRepository, propertyId: string, now = new Date()) {
  const slots = await repo.listSlots(propertyId);
  return slots
    .filter((slot) => slot.status === "available" && slot.startsAt > now)
    .sort((a, b) => a.startsAt.getTime() - b.startsAt.getTime());
}

export async function createBooking(repo: BookingRepository, input: BookingInput) {
  const totalGuests = input.adults + input.children;
  if (!input.consent || input.adults < 1 || input.children < 0 || totalGuests < 1) {
    throw new BookingError("INVALID_INPUT");
  }
  const slot = await repo.getSlot(input.slotId);
  if (!slot || slot.status !== "available") throw new BookingError("SLOT_TAKEN");
  if (totalGuests > slot.maxGuests) throw new BookingError("CAPACITY_EXCEEDED");
  const booking = await repo.claimSlot(input.slotId, {
    adults: input.adults,
    children: input.children,
    guestName: input.guestName,
    guestPhone: input.guestPhone,
    contactMethod: input.contactMethod,
    consent: input.consent,
  });
  if (!booking) throw new BookingError("SLOT_TAKEN");
  return booking;
}

const transitions = {
  confirm: { from: ["pending"] as BookingStatus[], to: "confirmed" as const },
  reject: { from: ["pending"] as BookingStatus[], to: "rejected" as const },
  cancel: { from: ["pending", "confirmed"] as BookingStatus[], to: "cancelled" as const },
};

export async function transitionBooking(repo: BookingRepository, id: string, action: keyof typeof transitions) {
  const current = await repo.getBooking(id);
  if (!current) throw new BookingError("NOT_FOUND");
  const transition = transitions[action];
  if (current.status === transition.to) return current;
  if (!transition.from.includes(current.status)) throw new BookingError("INVALID_TRANSITION");
  const result = await repo.transition(id, transition.from, transition.to);
  if (!result) throw new BookingError("NOT_FOUND");
  return result;
}

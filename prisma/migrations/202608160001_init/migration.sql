CREATE TYPE "SlotStatus" AS ENUM ('available', 'pending', 'confirmed', 'rejected', 'cancelled', 'closed');
CREATE TYPE "BookingStatus" AS ENUM ('pending', 'confirmed', 'rejected', 'cancelled');

CREATE TABLE "Slot" (
  "id" TEXT NOT NULL,
  "propertyId" TEXT NOT NULL,
  "startsAt" TIMESTAMP(3) NOT NULL,
  "endsAt" TIMESTAMP(3) NOT NULL,
  "price" INTEGER NOT NULL,
  "maxGuests" INTEGER NOT NULL,
  "status" "SlotStatus" NOT NULL DEFAULT 'available',
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "Slot_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "Slot_time_order" CHECK ("endsAt" > "startsAt"),
  CONSTRAINT "Slot_positive_price" CHECK ("price" > 0),
  CONSTRAINT "Slot_positive_capacity" CHECK ("maxGuests" > 0)
);

CREATE TABLE "Booking" (
  "id" TEXT NOT NULL,
  "slotId" TEXT NOT NULL,
  "status" "BookingStatus" NOT NULL DEFAULT 'pending',
  "activeKey" TEXT,
  "adults" INTEGER NOT NULL,
  "children" INTEGER NOT NULL,
  "totalGuests" INTEGER NOT NULL,
  "guestName" TEXT NOT NULL,
  "guestPhone" TEXT NOT NULL,
  "contactMethod" TEXT NOT NULL,
  "consentAt" TIMESTAMP(3) NOT NULL,
  "guestTokenHash" TEXT NOT NULL,
  "guestTelegramChatId" BIGINT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "Booking_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "Booking_guest_count" CHECK ("adults" >= 1 AND "children" >= 0 AND "totalGuests" = "adults" + "children"),
  CONSTRAINT "Booking_contact_method" CHECK ("contactMethod" IN ('phone', 'whatsapp', 'telegram'))
);

CREATE TABLE "TelegramSession" (
  "chatId" BIGINT NOT NULL,
  "state" JSONB NOT NULL,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "TelegramSession_pkey" PRIMARY KEY ("chatId")
);

CREATE TABLE "RateLimitBucket" (
  "key" TEXT NOT NULL,
  "count" INTEGER NOT NULL,
  "windowStart" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "RateLimitBucket_pkey" PRIMARY KEY ("key")
);

CREATE UNIQUE INDEX "Slot_propertyId_startsAt_endsAt_key" ON "Slot"("propertyId", "startsAt", "endsAt");
CREATE INDEX "Slot_propertyId_status_startsAt_idx" ON "Slot"("propertyId", "status", "startsAt");
CREATE UNIQUE INDEX "Booking_guestTokenHash_key" ON "Booking"("guestTokenHash");
CREATE UNIQUE INDEX "Booking_slotId_activeKey_key" ON "Booking"("slotId", "activeKey");
CREATE INDEX "Booking_status_createdAt_idx" ON "Booking"("status", "createdAt");
ALTER TABLE "Booking" ADD CONSTRAINT "Booking_slotId_fkey" FOREIGN KEY ("slotId") REFERENCES "Slot"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

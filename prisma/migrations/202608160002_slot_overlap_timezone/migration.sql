CREATE EXTENSION IF NOT EXISTS btree_gist;

ALTER TABLE "Slot"
  ALTER COLUMN "startsAt" TYPE TIMESTAMPTZ(3) USING "startsAt" AT TIME ZONE 'UTC',
  ALTER COLUMN "endsAt" TYPE TIMESTAMPTZ(3) USING "endsAt" AT TIME ZONE 'UTC';

ALTER TABLE "Slot"
  ADD CONSTRAINT "Slot_no_overlapping_active_intervals"
  EXCLUDE USING GIST (
    "propertyId" WITH =,
    tstzrange("startsAt", "endsAt", '[)') WITH &&
  )
  WHERE (status IN ('available', 'pending', 'confirmed'));

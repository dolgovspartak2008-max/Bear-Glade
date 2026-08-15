process.loadEnvFile?.();

export {};

const { prisma } = await import("../lib/db");
const { siteConfig } = await import("../config/site");

const day = 24 * 60 * 60 * 1000;
const base = new Date();
base.setUTCHours(11, 0, 0, 0);

for (const [propertyIndex, property] of siteConfig.properties.entries()) {
  for (const offset of [7, 14]) {
    const startsAt = new Date(base.getTime() + (offset + propertyIndex) * day);
    const endsAt = new Date(startsAt.getTime() + 22 * 60 * 60 * 1000);
    await prisma.slot.upsert({
      where: { id: `demo-${property.id}-${offset}` },
      update: { startsAt, endsAt, price: property.price, maxGuests: property.capacity },
      create: { id: `demo-${property.id}-${offset}`, propertyId: property.id, startsAt, endsAt, price: property.price, maxGuests: property.capacity },
    });
  }
}

console.log(`Seeded ${siteConfig.properties.length * 2} owner-style demo slots`);
await prisma.$disconnect();

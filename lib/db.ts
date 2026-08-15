import { PrismaPg } from "@prisma/adapter-pg";
import { Pool } from "pg";
import { PrismaClient } from "@/generated/prisma/client.ts";

const databaseUrl = process.env.DATABASE_URL;
if (!databaseUrl) throw new Error("DATABASE_URL is not configured");

const globalDb = globalThis as unknown as { prisma?: PrismaClient; pool?: Pool };
const pool = globalDb.pool ?? new Pool({ connectionString: databaseUrl, max: 10 });
const adapter = new PrismaPg(pool);
export const prisma = globalDb.prisma ?? new PrismaClient({ adapter });

if (process.env.NODE_ENV !== "production") {
  globalDb.pool = pool;
  globalDb.prisma = prisma;
}

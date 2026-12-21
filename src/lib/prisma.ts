import { PrismaClient } from "@prisma/client";

// Supabase pooler (PgBouncer) requires pgbouncer=true, otherwise Prisma
// prepared statements collide ("prepared statement s0 already exists").
function datasourceUrl() {
  const raw = process.env.DATABASE_URL;
  if (!raw || !raw.includes("pooler.supabase.com")) return raw;
  const url = new URL(raw);
  if (!url.searchParams.has("pgbouncer")) url.searchParams.set("pgbouncer", "true");
  if (!url.searchParams.has("connection_limit")) url.searchParams.set("connection_limit", "1");
  return url.toString();
}

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({ datasources: { db: { url: datasourceUrl() } } });

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}

import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@prisma/client";

import { env } from "~/env";

const createPrismaClient = () => {
  const { hostname } = new URL(env.DATABASE_URL);
  const isLocal = hostname === "localhost" || hostname === "127.0.0.1";

  const adapter = new PrismaPg({
    connectionString: env.DATABASE_URL,
    // node-postgres neither encrypts nor times out by default, unlike the engine in
    // Prisma < 7. Supabase signs its certificates with its own CA, so as before the
    // connection is encrypted without verifying the certificate.
    ssl: isLocal ? undefined : { rejectUnauthorized: false },
    connectionTimeoutMillis: 5_000,
  });

  return new PrismaClient({
    adapter,
    log:
      env.NODE_ENV === "development" ? ["query", "error", "warn"] : ["error"],
  });
};

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

export const db = globalForPrisma.prisma ?? createPrismaClient();

if (env.NODE_ENV !== "production") globalForPrisma.prisma = db;

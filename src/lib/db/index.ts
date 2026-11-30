import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";

import { PrismaClient } from "@/generated/prisma/client";
import { getDatabaseUrl } from "@/lib/db/config";

// Reuse one client across hot reloads so development does not open a new connection at each change.
const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

const createPrismaClient = (): PrismaClient => new PrismaClient({
    adapter: new PrismaBetterSqlite3({ url: getDatabaseUrl() }),
    log: process.env.NODE_ENV === "development" ? [ "error", "warn" ] : [ "error" ],
});

export const prisma: PrismaClient = globalForPrisma.prisma ?? (globalForPrisma.prisma = createPrismaClient());

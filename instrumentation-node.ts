import { getDatabaseUrl } from "@/lib/db/config";
import { migrate } from "@/lib/db/migrate";

// Brings the tables up to date when the production server starts (see lib/db/migrate). Development uses `pnpm db:migrate`.
export const runMigrations = () => {
    if (process.env.NODE_ENV !== "production" || process.env.NEXT_PHASE === "phase-production-build") return;

    migrate(getDatabaseUrl());
};

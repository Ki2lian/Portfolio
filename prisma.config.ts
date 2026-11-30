import { config } from "dotenv";
import { defineConfig } from "prisma/config";

// Next.js reads .env.local, so the Prisma CLI does too.
config({ path: ".env.local", quiet: true });

export default defineConfig({
    datasource: {
        // Read from process.env rather than env(): `prisma generate` (run on install, in CI too) has no database to
        // reach and must not fail without the variable.
        url: process.env.DATABASE_URL ?? "file:./data/portfolio.db",
    },
    migrations: {
        path: "./prisma/migrations",
    },
    schema: "./prisma/schema.prisma",
});

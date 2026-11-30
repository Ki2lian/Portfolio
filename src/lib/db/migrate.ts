import Database from "better-sqlite3";
import { existsSync, mkdirSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";

const MIGRATIONS_DIR = path.join(process.cwd(), "prisma", "migrations");

// The production image has no Prisma CLI (it only holds the standalone server): the tables are brought up to date by the
// server itself when it starts, from the SQL files `prisma migrate dev` wrote. Each file runs once, in order, in a
// transaction (a failed one leaves the database as it was and stops the start).
// A database that Prisma's own CLI manages (development) is left alone.
export const migrate = (databaseUrl: string) => {
    const file = databaseUrl.replace(/^file:/u, "");
    mkdirSync(path.dirname(path.resolve(file)), { recursive: true });

    const db = new Database(file);

    try {
        const prismaManaged = db.prepare("SELECT 1 FROM sqlite_master WHERE type = 'table' AND name = '_prisma_migrations'").get();
        if (prismaManaged || !existsSync(MIGRATIONS_DIR)) return;

        db.exec("CREATE TABLE IF NOT EXISTS _app_migrations (name TEXT PRIMARY KEY, appliedAt TEXT NOT NULL)");
        const applied = new Set((db.prepare("SELECT name FROM _app_migrations").all() as { name: string }[]).map(row => row.name));

        const pending = readdirSync(MIGRATIONS_DIR, { withFileTypes: true })
            .filter(entry => entry.isDirectory() && !applied.has(entry.name))
            .map(entry => entry.name)
            .sort();

        for (const name of pending) {
            const sql = readFileSync(path.join(MIGRATIONS_DIR, name, "migration.sql"), "utf8");
            db.transaction(() => {
                db.exec(sql);
                db.prepare("INSERT INTO _app_migrations (name, appliedAt) VALUES (?, ?)").run(name, new Date().toISOString());
            })();
        }
    } finally {
        db.close();
    }
};

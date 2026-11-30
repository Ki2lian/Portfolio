import { z } from "zod";

const MIN_SECRET_LENGTH = 32;

// `next build` loads every route module to collect its configuration, with none of the runtime's variables: stand-ins
// let it through (they are never used, the build calls neither the database nor GitHub).
const BUILD_PLACEHOLDERS = {
    ADMIN_GITHUB_ID: "0",
    BETTER_AUTH_SECRET: "x".repeat(MIN_SECRET_LENGTH),
    BETTER_AUTH_URL: "http://localhost:3000",
    GITHUB_CLIENT_ID: "build",
    GITHUB_CLIENT_SECRET: "build",
};

const envSchema = z.object({
    // The only GitHub account that can sign in (its numeric id, not its login: a login can be renamed and reused).
    ADMIN_GITHUB_ID: z.string().regex(/^\d+$/u),
    BETTER_AUTH_SECRET: z.string().min(MIN_SECRET_LENGTH),
    // The public address of the site: sign-in links and GitHub's redirect are built from it.
    BETTER_AUTH_URL: z.url(),
    GITHUB_CLIENT_ID: z.string().min(1),
    GITHUB_CLIENT_SECRET: z.string().min(1),
    NODE_ENV: z.enum([ "development", "production", "test" ]).default("production"),
});

const isBuild = process.env.NEXT_PHASE === "phase-production-build";

// What the admin needs (sign-in). The public pages only need the database (see lib/db), so a missing variable here
// never takes the home page down: only the routes that import this file fail.
// `KEY=` in an env file means "not set" (as in .env.example).
const provided = Object.fromEntries(Object.entries(process.env).filter(([ , value ]) => value !== ""));

const parsed = envSchema.safeParse(isBuild ? { ...BUILD_PLACEHOLDERS, ...provided } : provided);

if (!parsed.success) {
    const names = [ ...new Set(parsed.error.issues.map(issue => String(issue.path[0]))) ].join(", ");
    throw new Error(`Missing or invalid environment variables: ${ names } (see .env.example).`);
}

export const env = parsed.data;

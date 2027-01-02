// Step 2 of the assistant: cut the public content into passages, describe them and save them with their embeddings.
// Run: node --env-file=.env.local scripts/assistant/reindex.ts
/* eslint-disable no-console */
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";

import { PrismaClient } from "../../src/generated/prisma/client.ts";
import { describe, embed } from "../../src/lib/assistant/cloudflare.ts";
import { syncIndex } from "../../src/lib/assistant/store.ts";
import { getDatabaseUrl } from "../../src/lib/db/config.ts";

const prisma = new PrismaClient({ adapter: new PrismaBetterSqlite3({ url: getDatabaseUrl() }) });

try {
    const result = await syncIndex(prisma, {
        describe: async (title, content) => {
            const description = await describe(title, content);
            console.log(`+ ${ title }\n  ${ description }`);
            return description;
        },
        embed,
    });
    console.log(`\n${ result.added } ajoutés, ${ result.removed } retirés, ${ result.unchanged } inchangés.`);
} finally {
    await prisma.$disconnect();
}

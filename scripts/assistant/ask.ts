// Step 4 of the assistant: ask a question and read the answer with its sources.
// Run: node --env-file=.env.local scripts/assistant/ask.ts "your question"   (add --en first for an answer in English)
/* eslint-disable no-console */
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";

import { PrismaClient } from "../../src/generated/prisma/client.ts";
import { answer } from "../../src/lib/assistant/answer.ts";
import { chat, embed } from "../../src/lib/assistant/cloudflare.ts";
import { loadChunks } from "../../src/lib/assistant/store.ts";
import { getDatabaseUrl } from "../../src/lib/db/config.ts";

const locale = process.argv.includes("--en") ? "en" : "fr";
const questions = process.argv.slice(2).filter(argument => argument !== "--en");
if (!questions.length) throw new Error('Ask something: node --env-file=.env.local scripts/assistant/ask.ts "your question"');

const prisma = new PrismaClient({ adapter: new PrismaBetterSqlite3({ url: getDatabaseUrl() }) });

try {
    const chunks = await loadChunks(prisma);

    for (const question of questions) {
        const start = performance.now();
        const { sources, text } = await answer(question, locale, chunks, { chat, embed });
        console.log(`\n${ question }  (${ ((performance.now() - start) / 1000).toFixed(1) } s)\n${ text }`);
        if (sources.length) console.log(`Sources : ${ sources.map(source => source.title).join(", ") }`);
    }
} finally {
    await prisma.$disconnect();
}

// Step 3 of the assistant: which passages come up for a question, and with which score. No answer is written yet.
// Run: node --env-file=.env.local scripts/assistant/search.ts "your question"
/* eslint-disable no-console */
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";

import { PrismaClient } from "../../src/generated/prisma/client.ts";
import { embed } from "../../src/lib/assistant/cloudflare.ts";
import { rank, SEARCH_OPTIONS } from "../../src/lib/assistant/search.ts";
import { loadChunks } from "../../src/lib/assistant/store.ts";
import { getDatabaseUrl } from "../../src/lib/db/config.ts";

const questions = process.argv.slice(2);
if (!questions.length) throw new Error('Ask something: node --env-file=.env.local scripts/assistant/search.ts "your question"');

const prisma = new PrismaClient({ adapter: new PrismaBetterSqlite3({ url: getDatabaseUrl() }) });

try {
    const chunks = await loadChunks(prisma);
    const vectors = await embed(questions);

    for (const [ index, question ] of questions.entries()) {
        console.log(`\n${ question }`);
        // No threshold here: seeing the low scores is how it is chosen.
        for (const { chunk, score } of rank(vectors[index], chunks, { ...SEARCH_OPTIONS, threshold: -1 })) {
            console.log(`  ${ score.toFixed(3) }  ${ chunk.title }  |  ${ chunk.text.replaceAll("\n", " ").slice(0, 70) }`);
        }
    }
} finally {
    await prisma.$disconnect();
}

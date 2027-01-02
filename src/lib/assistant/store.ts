import type { PrismaClient } from "../../generated/prisma/client.ts";

import { type IChunkStore, type IModels, reindex } from "./indexer.ts";
import { fromBytes, toBytes } from "./similarity.ts";
import { getDocuments } from "./sources.ts";

// The index in the site's SQLite database.
export const createChunkStore = (prisma: PrismaClient): IChunkStore => ({
    add: async ({ embedding, ...chunk }) => {
        await prisma.chunk.create({ data: { ...chunk, embedding: toBytes(embedding) }});
    },
    list: () => prisma.chunk.findMany({ select: { hash: true, id: true }}),
    remove: async ids => {
        await prisma.chunk.deleteMany({ where: { id: { in: ids }}});
    },
});

// Every passage with its vector, to search through.
export const loadChunks = async (prisma: PrismaClient) => (await prisma.chunk.findMany({ select: { embedding: true, source: true, text: true, title: true, url: true }}))
    .map(chunk => ({ ...chunk, embedding: fromBytes(chunk.embedding) }));

// Runs one after the other: two at once would compute and save the same passages twice.
let queue: Promise<unknown> = Promise.resolve();

// Brings the index up to date with what the database and GitHub hold now.
export const syncIndex = (prisma: PrismaClient, models: IModels) => {
    const run = queue.then(async () => {
        const projects = await prisma.project.findMany({ orderBy: { position: "asc" }, where: { visible: true }});
        const notes = await prisma.note.findMany({ orderBy: { createdAt: "asc" }});

        return reindex(await getDocuments(projects, fetch, notes), createChunkStore(prisma), models);
    });
    // A failed run must not block the next ones.
    queue = run.catch(() => null);

    return run;
};

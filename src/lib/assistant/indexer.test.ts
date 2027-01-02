import assert from "node:assert/strict";
import { test } from "node:test";

import { type IChunkStore, reindex, type TNewChunk } from "./indexer.ts";

const createStore = () => {
    let nextId = 0;
    const chunks: (TNewChunk & { id: string })[] = [];
    const store: IChunkStore = {
        add: async chunk => { chunks.push({ ...chunk, id: String(nextId++) }); },
        list: async () => chunks.map(({ hash, id }) => ({ hash, id })),
        remove: async ids => {
            for (const id of ids) chunks.splice(chunks.findIndex(chunk => chunk.id === id), 1);
        },
    };

    return { chunks, store };
};

const createModels = () => {
    const described: string[] = [];
    return {
        described,
        models: {
            describe: async (_title: string, text: string) => { described.push(text); return `about ${ text }`; },
            embed: async (texts: string[]) => texts.map(() => [ 1, 0 ]),
        },
    };
};

const ploop = { source: "readme:ploop", text: "## Réseau\n\nColyseus.", title: "Ploop" };
const portfolio = { source: "project:1", text: "Mode sombre.", title: "Portfolio" };

test("reindex describes and stores each new passage", async () => {
    const { chunks, store } = createStore();

    const result = await reindex([ ploop, portfolio ], store, createModels().models);

    assert.deepEqual(result, { added: 2, removed: 0, unchanged: 0 });
    assert.equal(chunks[0].text, "Réseau\nColyseus.");
    assert.equal(chunks[0].description, "about Réseau\nColyseus.");
});

test("reindex does not compute an unchanged passage again", async () => {
    const { store } = createStore();
    await reindex([ ploop ], store, createModels().models);
    const second = createModels();

    const result = await reindex([ ploop ], store, second.models);

    assert.deepEqual(result, { added: 0, removed: 0, unchanged: 1 });
    assert.deepEqual(second.described, []);
});

test("reindex removes the passages of a source that is gone", async () => {
    const { chunks, store } = createStore();
    await reindex([ ploop, portfolio ], store, createModels().models);

    const result = await reindex([ portfolio ], store, createModels().models);

    assert.deepEqual(result, { added: 0, removed: 1, unchanged: 1 });
    assert.deepEqual(chunks.map(chunk => chunk.source), [ "project:1" ]);
});

test("reindex removes hidden content even when the model then fails", async () => {
    const { chunks, store } = createStore();
    await reindex([ ploop ], store, createModels().models);
    const failing = { ...createModels().models, describe: async () => { throw new Error("quota"); } };

    await assert.rejects(reindex([ portfolio ], store, failing), /quota/u);
    assert.equal(chunks.length, 0);
});

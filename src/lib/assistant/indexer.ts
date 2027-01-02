import { createHash } from "node:crypto";

import { splitMarkdown } from "./chunk.ts";

const MAX_PASSAGE_LENGTH = 1200;

export interface IChunkStore {
    add: (chunk: TNewChunk) => Promise<void>;
    list: () => Promise<{ hash: string; id: string }[]>;
    remove: (ids: string[]) => Promise<void>;
}

export interface IDocument {
    // Where it comes from, for instance "readme:owner/repository".
    source: string;
    text: string;
    title: string;
    url?: string;
}

export interface IModels {
    describe: (title: string, text: string) => Promise<string>;
    embed: (texts: string[]) => Promise<number[][]>;
}

export type TNewChunk = IDocument & { description: string; embedding: number[]; hash: string };

// The fingerprint of a passage: if anything that is stored about it changes, it is computed again.
const fingerprint = ({ source, text, title, url }: IDocument) => createHash("sha256")
    .update(JSON.stringify([ source, title, url ?? "", text ]))
    .digest("hex");

// Makes the index match the documents. Only new passages cost a call to the models.
export const reindex = async (documents: IDocument[], store: IChunkStore, models: IModels) => {
    const wanted = new Map(documents
        .flatMap(document => splitMarkdown(document.text, MAX_PASSAGE_LENGTH).map(text => ({ ...document, text })))
        .map(passage => [ fingerprint(passage), passage ]));
    const stored = await store.list();

    // Removed first: what was hidden or deleted must leave the index even if a model call fails afterwards.
    const obsolete = stored.filter(chunk => !wanted.has(chunk.hash)).map(chunk => chunk.id);
    if (obsolete.length) await store.remove(obsolete);

    const known = new Set(stored.map(chunk => chunk.hash));
    const missing = [ ...wanted ].filter(([ hash ]) => !known.has(hash));

    // One at a time and saved at once: after a failure, the next run resumes where this one stopped.
    for (const [ hash, passage ] of missing) {
        const description = await models.describe(passage.title, passage.text);
        const [ embedding ] = await models.embed([ `${ description }\n${ passage.title }\n${ passage.text }` ]);
        await store.add({ ...passage, description, embedding, hash });
    }

    return { added: missing.length, removed: obsolete.length, unchanged: wanted.size - missing.length };
};

import assert from "node:assert/strict";
import { test } from "node:test";

import { getDocuments, type IProjectRow } from "./sources.ts";

const project: IProjectRow = {
    description: { en: "A game.", fr: "Un jeu." },
    details: "",
    id: "1",
    livePreviewLink: "https://ploop.example",
    sourceCodeLink: "https://github.com/someone/ploop",
    technologies: [ "TypeScript", "Prisma" ],
    title: { en: "Ploop", fr: "Ploop" },
};

const answer = (status: number, body = "") => async () => new Response(body, { status });

test("getDocuments gives the French text of a project and the README of its repository", async () => {
    const documents = await getDocuments([ project ], answer(200, "# Lisez-moi"));

    assert.deepEqual(documents, [
        { source: "project:1", text: "Un jeu.\n\nTechnologies : TypeScript, Prisma.", title: "Ploop", url: "https://ploop.example" },
        { source: "readme:someone/ploop", text: "# Lisez-moi", title: "Ploop (README)", url: "https://github.com/someone/ploop" },
    ]);
});

test("getDocuments does without the README of a private or empty repository", async () => {
    const documents = await getDocuments([ project ], answer(404));

    assert.deepEqual(documents.map(document => document.source), [ "project:1" ]);
});

// Going on would look like the README was deleted, and remove its passages.
test("getDocuments stops when GitHub fails", async () => {
    await assert.rejects(getDocuments([ project ], answer(403)), /403/u);
});

test("getDocuments does not ask GitHub about other addresses", async () => {
    let calls = 0;
    await getDocuments([ { ...project, sourceCodeLink: "https://gitlab.com/someone/ploop" } ], async () => {
        calls++;
        return new Response("");
    });

    assert.equal(calls, 0);
});

test("getDocuments adds the notes written for the assistant", async () => {
    const documents = await getDocuments([], answer(404), [ { content: "Docker sur un VPS.", id: "7", title: "Déploiement" } ]);

    assert.deepEqual(documents, [ { source: "note:7", text: "Docker sur un VPS.", title: "Déploiement" } ]);
});

test("getDocuments adds the details written for the assistant to the project's passage", async () => {
    const [ document ] = await getDocuments([ { ...project, details: "  Co-op à deux joueurs.  " } ], answer(404));

    assert.equal(document.text, "Un jeu.\n\nTechnologies : TypeScript, Prisma.\n\nCo-op à deux joueurs.");
});

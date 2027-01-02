import assert from "node:assert/strict";
import { test } from "node:test";

import { splitMarkdown } from "./chunk.ts";

test("splitMarkdown makes one passage per section, with the titles above it", () => {
    const passages = splitMarkdown("# Ploop\n\nUn jeu.\n\n## Temps réel\n\nUn serveur Colyseus.", 500);

    assert.deepEqual(passages, [ "Ploop\nUn jeu.", "Ploop > Temps réel\nUn serveur Colyseus." ]);
});

test("splitMarkdown cuts a long section between paragraphs and repeats its title", () => {
    const passages = splitMarkdown("## Jeu\n\naaaa aaaa\n\nbbbb bbbb", 12);

    assert.deepEqual(passages, [ "Jeu\naaaa aaaa", "Jeu\nbbbb bbbb" ]);
});

test("splitMarkdown cuts a paragraph that is longer than the limit on its own", () => {
    assert.deepEqual(splitMarkdown("abcdefghij", 4), [ "abcd", "efgh", "ij" ]);
});

test("splitMarkdown does not read a # inside a code block as a title", () => {
    const passages = splitMarkdown("## Lancer\n\n```bash\n# installe\npnpm install\n```", 500);

    assert.deepEqual(passages, [ "Lancer\n```bash\n# installe\npnpm install\n```" ]);
});

test("splitMarkdown drops pictures, comments and sections with no text", () => {
    assert.deepEqual(splitMarkdown("# Titre\n\n![logo](a.png)\n<!-- note -->\n\n## Vide", 500), []);
    assert.deepEqual(splitMarkdown("", 500), []);
});

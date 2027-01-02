import assert from "node:assert/strict";
import { test } from "node:test";

import { rank } from "./search.ts";

// Seen from the question [ 1, 0 ]: the more a vector leans to the right, the closer it is.
const chunks = [
    { embedding: [ 0, 1 ], name: "unrelated" },
    { embedding: [ 1, 0 ], name: "same" },
    { embedding: [ 1, 1 ], name: "close" },
];

const names = (limit: number, threshold: number) => rank([ 1, 0 ], chunks, { limit, threshold }).map(found => found.chunk.name);

test("rank puts the closest passages first", () => {
    assert.deepEqual(names(5, -1), [ "same", "close", "unrelated" ]);
});

test("rank keeps no more than the limit", () => {
    assert.deepEqual(names(2, -1), [ "same", "close" ]);
});

test("rank leaves out what is under the threshold, down to nothing", () => {
    assert.deepEqual(names(5, 0.5), [ "same", "close" ]);
    assert.deepEqual(names(5, 1.1), []);
});

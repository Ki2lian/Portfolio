import assert from "node:assert/strict";
import { test } from "node:test";

import { cosineSimilarity, fromBytes, toBytes } from "./similarity.ts";

test("cosineSimilarity is 1 for two vectors pointing the same way, whatever their length", () => {
    assert.ok(Math.abs(cosineSimilarity([ 1, 2, 3 ], [ 2, 4, 6 ]) - 1) < 1e-9);
});

test("cosineSimilarity is 0 for perpendicular vectors", () => {
    assert.equal(cosineSimilarity([ 1, 0 ], [ 0, 1 ]), 0);
});

test("cosineSimilarity is 0 for a vector with no direction", () => {
    assert.equal(cosineSimilarity([ 0, 0 ], [ 1, 1 ]), 0);
});

test("cosineSimilarity refuses vectors of different sizes", () => {
    assert.throws(() => cosineSimilarity([ 1 ], [ 1, 2 ]), /size/u);
});

test("a vector read back from its bytes keeps its values", () => {
    const bytes = toBytes([ 0.5, -0.25, 1 ]);

    assert.equal(bytes.length, 12);
    assert.deepEqual(fromBytes(bytes), [ 0.5, -0.25, 1 ]);
});

import assert from "node:assert/strict";
import { test } from "node:test";

import { serializeJsonLd } from "./json-ld.ts";

test("serializeJsonLd escapes < so a value cannot close the script tag", () => {
    const output = serializeJsonLd({ name: "</script><script>alert(1)</script>" });

    assert.equal(output.includes("<"), false);
});

test("serializeJsonLd output parses back to the original data", () => {
    const data = { "@type": "Person", name: "</script>", nested: { list: [ "a<b", 1 ] }};

    assert.deepEqual(JSON.parse(serializeJsonLd(data)), data);
});

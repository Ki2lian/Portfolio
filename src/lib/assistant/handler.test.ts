import assert from "node:assert/strict";
import { test } from "node:test";

import { handleQuestion, MAX_QUESTION_LENGTH } from "./handler.ts";

const chunks = [ { embedding: [ 1, 0 ], text: "Un jeu en 3D.", title: "Stay Here", url: "https://stay.example" } ];

const createDependencies = (overrides = {}) => {
    const asked: string[] = [];
    return {
        asked,
        dependencies: {
            configured: true,
            limit: () => null,
            loadChunks: async () => chunks,
            models: {
                chat: async () => "Oui, avec Stay Here [1].",
                embed: async (texts: string[]) => { asked.push(...texts); return [ [ 1, 0 ] ]; },
            },
            ...overrides,
        },
    };
};

const post = (body: unknown) => new Request("http://localhost/api/assistant", {
    body: typeof body === "string" ? body : JSON.stringify(body),
    headers: { "Content-Type": "application/json" },
    method: "POST",
});

test("handleQuestion answers with the text and its sources", async () => {
    const { asked, dependencies } = createDependencies();

    const response = await handleQuestion(post({ locale: "fr", question: "  3D ?  " }), dependencies);

    assert.equal(response.status, 200);
    assert.deepEqual(await response.json(), { sources: [ { title: "Stay Here", url: "https://stay.example" } ], text: "Oui, avec Stay Here." });
    assert.deepEqual(asked, [ "3D ?" ]);
});

test("handleQuestion refuses a bad request without calling the models", async () => {
    const { asked, dependencies } = createDependencies();
    const bodies = [
        "not json",
        {},
        { locale: "fr", question: "   " },
        { locale: "de", question: "3D ?" },
        { locale: "fr", question: "a".repeat(MAX_QUESTION_LENGTH + 1) },
    ];

    for (const body of bodies) assert.equal((await handleQuestion(post(body), dependencies)).status, 400);
    assert.deepEqual(asked, []);
});

test("handleQuestion does not exist without the Cloudflare keys", async () => {
    const { dependencies } = createDependencies({ configured: false });

    assert.equal((await handleQuestion(post({ locale: "fr", question: "3D ?" }), dependencies)).status, 404);
});

test("handleQuestion keeps the detail of a failure to the server log", async context => {
    const log = context.mock.method(console, "error", () => undefined);
    const { dependencies } = createDependencies({ loadChunks: async () => { throw new Error("secret detail"); } });

    const response = await handleQuestion(post({ locale: "fr", question: "3D ?" }), dependencies);

    assert.equal(response.status, 503);
    assert.equal((await response.text()).includes("secret"), false);
    assert.equal(log.mock.callCount(), 1);
});

test("handleQuestion refuses a visitor over the limit, by the address the proxy saw", async () => {
    const visitors: string[] = [];
    const { asked, dependencies } = createDependencies({
        limit: (visitor: string) => { visitors.push(visitor);
            return { reason: "visitor", retryAfter: 60 };
        },
    });
    const request = post({ locale: "fr", question: "3D ?" });
    request.headers.set("x-real-ip", "203.0.113.7");
    // Sent by the visitor, it must not count.
    request.headers.set("cf-connecting-ip", "198.51.100.1");

    const response = await handleQuestion(request, dependencies);

    assert.equal(response.status, 429);
    assert.equal(response.headers.get("Retry-After"), "60");
    assert.deepEqual(await response.json(), { reason: "visitor" });
    assert.deepEqual(visitors, [ "203.0.113.7" ]);
    assert.deepEqual(asked, []);
});

test("handleQuestion does not count a request it refuses as malformed", async () => {
    let counted = 0;
    const { dependencies } = createDependencies({ limit: () => {
        counted++;
        return null;
    } });

    await handleQuestion(post("not json"), dependencies);

    assert.equal(counted, 0);
});

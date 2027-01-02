import assert from "node:assert/strict";
import { test } from "node:test";

import { createLimiter } from "./limiter.ts";

const HOUR = 60 * 60 * 1000;

const createClock = (start = "2026-12-30T10:00:00Z") => {
    let time = Date.parse(start);
    return { advance: (ms: number) => { time += ms; }, now: () => time };
};

test("a visitor gets so many questions per hour, then waits for the oldest to expire", () => {
    const clock = createClock();
    const take = createLimiter({ now: clock.now, perDay: 100, perHour: 2 });

    assert.equal(take("a"), null);
    clock.advance(HOUR / 4);
    assert.equal(take("a"), null);
    assert.deepEqual(take("a"), { reason: "visitor", retryAfter: 45 * 60 });
    assert.equal(take("b"), null);
    clock.advance(HOUR * 3 / 4);
    assert.equal(take("a"), null);
});

test("the daily limit is for everyone together and starts over at midnight UTC", () => {
    const clock = createClock("2026-12-30T23:00:00Z");
    const take = createLimiter({ now: clock.now, perDay: 2, perHour: 10 });

    assert.equal(take("a"), null);
    assert.equal(take("b"), null);
    assert.deepEqual(take("c"), { reason: "day", retryAfter: 60 * 60 });
    clock.advance(HOUR);
    assert.equal(take("c"), null);
});

test("a refused question does not count", () => {
    const clock = createClock();
    const take = createLimiter({ now: clock.now, perDay: 2, perHour: 1 });

    assert.equal(take("a"), null);
    for (let attempt = 0; attempt < 5; attempt++) assert.notEqual(take("a"), null);
    assert.equal(take("b"), null);
});

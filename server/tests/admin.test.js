import { test, describe } from "node:test";
import assert from "node:assert/strict";

import requireAdmin from "../middleware/adminMiddleware.js";
import { escapeRegex } from "../utils/regex.js";

const run = (user) => {
    let status = null, body = null, nextCalled = false;
    const res = {
        status(code) { status = code; return this; },
        json(payload) { body = payload; return this; }
    };
    requireAdmin({ user }, res, () => { nextCalled = true; });
    return { status, body, nextCalled };
};

describe("requireAdmin", () => {
    test("admin passes", () => {
        assert.equal(run({ role: "admin" }).nextCalled, true);
    });

    test("normal user gets 403", () => {
        const r = run({ role: "user" });
        assert.equal(r.status, 403);
        assert.equal(r.nextCalled, false);
    });

    test("user with no role field gets 403", () => {
        assert.equal(run({}).status, 403);
    });

    test("missing user gets 403", () => {
        assert.equal(run(undefined).status, 403);
    });
});

describe("escapeRegex", () => {
    test("special characters become literals", () => {
        const rx = new RegExp(escapeRegex("a.b*c(d)"));
        assert.ok(rx.test("xa.b*c(d)y"));
        assert.ok(!rx.test("aXbbbc d"));
    });
});
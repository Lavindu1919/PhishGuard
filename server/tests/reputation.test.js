import { test, describe, beforeEach, afterEach, mock } from "node:test";
import assert from "node:assert/strict";

import { checkReputation } from "../services/reputationService.js";

const KEY = "TEST_KEY_123";
const realFetch = globalThis.fetch;
let errorLog;

const respond = (status, body = {}) => async () => ({
    ok: status >= 200 && status < 300,
    status,
    json: async () => body
});

beforeEach(() => {
    process.env.GOOGLE_SAFE_BROWSING_KEY = KEY;
    errorLog = [];
    mock.method(console, "error", (...args) => errorLog.push(args.join(" ")));
});

afterEach(() => {
    globalThis.fetch = realFetch;
    delete process.env.GOOGLE_SAFE_BROWSING_KEY;
    mock.restoreAll();
});

describe("checkReputation", () => {
    test("no key -> UNAVAILABLE / NOT_CONFIGURED, no network call", async () => {
        delete process.env.GOOGLE_SAFE_BROWSING_KEY;
        let called = false;
        globalThis.fetch = async () => { called = true; };

        const r = await checkReputation("https://example.com/");
        assert.equal(r.status, "UNAVAILABLE");
        assert.equal(r.reason, "NOT_CONFIGURED");
        assert.equal(called, false);
    });

    test("empty object from Google -> CLEAN", async () => {
        globalThis.fetch = respond(200, {});
        const r = await checkReputation("https://example.com/");
        assert.equal(r.status, "CLEAN");
        assert.deepEqual(r.threats, []);
    });

    test("matches -> FLAGGED with de-duplicated threat types", async () => {
        globalThis.fetch = respond(200, {
            matches: [
                { threatType: "SOCIAL_ENGINEERING" },
                { threatType: "SOCIAL_ENGINEERING" },
                { threatType: "MALWARE" }
            ]
        });
        const r = await checkReputation("http://bad.example/");
        assert.equal(r.status, "FLAGGED");
        assert.deepEqual(r.threats, ["SOCIAL_ENGINEERING", "MALWARE"]);
    });

    test("HTTP 429 -> RATE_LIMITED", async () => {
        globalThis.fetch = respond(429);
        assert.equal((await checkReputation("https://example.com/")).reason, "RATE_LIMITED");
    });

    test("HTTP 403 -> API_ERROR", async () => {
        globalThis.fetch = respond(403);
        assert.equal((await checkReputation("https://example.com/")).reason, "API_ERROR");
    });

    test("timeout -> TIMEOUT", async () => {
        globalThis.fetch = async () => {
            throw new DOMException("timed out", "TimeoutError");
        };
        assert.equal((await checkReputation("https://example.com/")).reason, "TIMEOUT");
    });

    test("network failure -> ERROR, and never throws", async () => {
        globalThis.fetch = async () => { throw new TypeError("fetch failed"); };
        const r = await checkReputation("https://example.com/");
        assert.equal(r.status, "UNAVAILABLE");
        assert.equal(r.reason, "ERROR");
    });

    test("the API key and URL never appear in logs", async () => {
        globalThis.fetch = respond(403);
        await checkReputation("https://secret-target.example/");
        const logs = errorLog.join("\n");
        assert.ok(!logs.includes(KEY));
        assert.ok(!logs.includes("secret-target"));
    });
});
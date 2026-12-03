import { test, describe } from "node:test";
import assert from "node:assert/strict";

import { createResetToken, hashResetToken, buildResetLink } from "../utils/resetToken.js";
import { isTokenCurrent } from "../utils/authToken.js";
import { passwordSchema } from "../utils/passwordSchema.js";

describe("reset tokens", () => {
    test("only a matching hash is produced, and expiry is in the future", () => {
        const { token, hash, expires } = createResetToken();
        assert.match(token, /^[0-9a-f]{64}$/);
        assert.notEqual(token, hash);
        assert.equal(hashResetToken(token), hash);
        assert.ok(expires > new Date());
    });

    test("link uses APP_URL without a double slash", () => {
        process.env.APP_URL = "https://example.com/app/";
        assert.equal(buildResetLink("abc"), "https://example.com/app/#/reset-password?token=abc");
        delete process.env.APP_URL;
    });
});

describe("session versions", () => {
    test("old tokens stay valid until the password changes", () => {
        assert.equal(isTokenCurrent({}, {}), true);
        assert.equal(isTokenCurrent({}, { tokenVersion: 1 }), false);
        assert.equal(isTokenCurrent({ version: 1 }, { tokenVersion: 1 }), true);
    });
});

describe("passwordSchema", () => {
    test("enforces length limits", () => {
        assert.equal(passwordSchema.safeParse("short").success, false);
        assert.equal(passwordSchema.safeParse("long enough").success, true);
        assert.equal(passwordSchema.safeParse("a".repeat(73)).success, false);
    });
});

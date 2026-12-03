import { test, describe, beforeEach, afterEach, mock } from "node:test";
import assert from "node:assert/strict";

import { sendPasswordResetEmail } from "../services/emailService.js";

const realFetch = globalThis.fetch;
const envSnapshot = {
    BREVO_API_KEY: process.env.BREVO_API_KEY,
    EMAIL_FROM: process.env.EMAIL_FROM,
    NODE_ENV: process.env.NODE_ENV
};

const restoreEnv = () => {
    for (const [key, value] of Object.entries(envSnapshot)) {
        if (value === undefined) {
            delete process.env[key];
        } else {
            process.env[key] = value;
        }
    }
};

beforeEach(() => {
    delete process.env.BREVO_API_KEY;
    delete process.env.EMAIL_FROM;
    process.env.NODE_ENV = "test";
});

afterEach(() => {
    globalThis.fetch = realFetch;
    restoreEnv();
    mock.restoreAll();
});

describe("sendPasswordResetEmail", () => {
    test("logs link locally when Brevo env vars are missing outside production", async () => {
        const logged = [];
        let fetched = false;
        mock.method(console, "log", (...args) => logged.push(args.join(" ")));
        globalThis.fetch = async () => {
            fetched = true;
            return { ok: true, status: 201 };
        };

        await sendPasswordResetEmail("user@example.com", "https://app.test/#/reset-password?token=abc");
        assert.equal(fetched, false);
        assert.equal(logged.length, 1);
        assert.match(logged[0], /user@example\.com/);
    });

    test("throws in production when Brevo env vars are missing", async () => {
        process.env.NODE_ENV = "production";
        await assert.rejects(
            () => sendPasswordResetEmail("user@example.com", "https://app.test/#/reset-password?token=abc"),
            /BREVO_API_KEY or EMAIL_FROM is not configured/
        );
    });

    test("includes Brevo error body when response is not ok", async () => {
        process.env.BREVO_API_KEY = "  key-123  ";
        process.env.EMAIL_FROM = "  sender@example.com  ";
        globalThis.fetch = async () => ({
            ok: false,
            status: 400,
            text: async () => '{"code":"invalid_parameter","message":"sender is not valid"}'
        });

        await assert.rejects(
            () => sendPasswordResetEmail("user@example.com", "https://app.test/#/reset-password?token=abc"),
            /status 400: \{"code":"invalid_parameter","message":"sender is not valid"\}/
        );
    });

    test("trims credentials and sends payload to Brevo on success", async () => {
        process.env.BREVO_API_KEY = "  key-123\n";
        process.env.EMAIL_FROM = " sender@example.com ";
        let captured;
        globalThis.fetch = async (url, options) => {
            captured = { url, options };
            return { ok: true, status: 201 };
        };

        await sendPasswordResetEmail("user@example.com", "https://app.test/#/reset-password?token=abc");
        assert.equal(captured.url, "https://api.brevo.com/v3/smtp/email");
        assert.equal(captured.options.headers["api-key"], "key-123");
        const body = JSON.parse(captured.options.body);
        assert.equal(body.sender.email, "sender@example.com");
        assert.equal(body.to[0].email, "user@example.com");
        assert.match(body.textContent, /reset-password\?token=abc/);
    });
});

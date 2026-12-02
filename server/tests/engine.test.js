import { test, describe } from "node:test";
import assert from "node:assert/strict";

import { validateUrl } from "../utils/urlValidator.js";
import { analyzeUrl } from "../services/urlAnalyzer.js";
import { calculateRisk } from "../services/riskScoring.js";

// Validate -> analyze -> score, exactly like the scan controller does
function scan(input) {
    const check = validateUrl(input);
    assert.ok(check.ok, check.error);
    const { indicators } = analyzeUrl(check.url);
    return {
        ...calculateRisk(indicators),
        detected: indicators.filter((i) => i.detected).map((i) => i.name)
    };
}

describe("validateUrl", () => {
    test("accepts a normal https URL", () => {
        assert.equal(validateUrl("https://www.google.com").ok, true);
    });

    test("adds https:// when the scheme is missing", () => {
        const r = validateUrl("bit.ly/abc");
        assert.equal(r.ok, true);
        assert.equal(r.url.protocol, "https:");
    });

    test("accepts a domain with a port and no scheme", () => {
        assert.equal(validateUrl("example.com:8080/path").ok, true);
    });

    test("rejects non-http schemes", () => {
        for (const bad of ["javascript:alert(1)", "ftp://example.com", "data:text/html,hi"]) {
            assert.equal(validateUrl(bad).ok, false, bad);
        }
    });

    test("rejects empty, spaced, and non-string input", () => {
        assert.equal(validateUrl("").ok, false);
        assert.equal(validateUrl("   ").ok, false);
        assert.equal(validateUrl("not a url").ok, false);
        assert.equal(validateUrl(null).ok, false);
        assert.equal(validateUrl({ $ne: "x" }).ok, false);
    });

    test("rejects hosts without a dot", () => {
        assert.equal(validateUrl("http://localhost").ok, false);
    });

    test("rejects URLs over 2048 characters", () => {
        assert.equal(validateUrl("https://example.com/" + "a".repeat(3000)).ok, false);
    });
});

describe("detection and scoring", () => {
    test("clean site scores 0 LOW", () => {
        const r = scan("https://www.google.com");
        assert.equal(r.riskScore, 0);
        assert.equal(r.riskLevel, "LOW");
    });

    test("URL shortener scores 10", () => {
        const r = scan("bit.ly/abc");
        assert.equal(r.riskScore, 10);
        assert.deepEqual(r.detected, ["URL shortener"]);
    });

    test("http + keyword scores 20 MEDIUM", () => {
        const r = scan("http://example.com/login");
        assert.equal(r.riskScore, 20);
        assert.equal(r.riskLevel, "MEDIUM");
    });

    test("@ trick scores 30, keywords are not read from before the @", () => {
        const r = scan("https://paypal.com@evil.com/secure/login");
        assert.equal(r.riskScore, 30);
        assert.deepEqual(r.detected, ["@ symbol in URL", "Suspicious keywords"]);
    });

    test("IP address host scores 45 HIGH", () => {
        const r = scan("http://192.168.1.1/verify-account");
        assert.equal(r.riskScore, 45);
        assert.equal(r.riskLevel, "HIGH");
    });

    test("decimal IP is normalised and still detected as an IP", () => {
        assert.ok(scan("http://3232235777/login").detected.includes("IP address in hostname"));
    });

    test("IPv6 host is detected as an IP", () => {
        assert.ok(scan("http://[::1]/x").detected.includes("IP address in hostname"));
    });

    test("punycode + subdomains + @ + length scores 75 CRITICAL", () => {
        const r = scan(
            "http://paypal.com@secure.login.account.xn--pypal-4ve.com/verify/update/confirm?session=abc123def456ghi789jkl012mno345pqr678stu901"
        );
        assert.equal(r.riskScore, 75);
        assert.equal(r.riskLevel, "CRITICAL");
    });

    test("multi-part TLDs are not counted as subdomains", () => {
        assert.equal(scan("https://shop.example.co.uk/a").riskScore, 0);
    });

    test("unicode domains are converted to punycode and flagged", () => {
        assert.ok(scan("https://münchen.de/login").detected.includes("Punycode domain"));
    });
});

describe("calculateRisk boundaries", () => {
    const level = (n) => calculateRisk([{ points: n }]).riskLevel;

    test("level thresholds", () => {
        assert.equal(level(0), "LOW");
        assert.equal(level(19), "LOW");
        assert.equal(level(20), "MEDIUM");
        assert.equal(level(39), "MEDIUM");
        assert.equal(level(40), "HIGH");
        assert.equal(level(69), "HIGH");
        assert.equal(level(70), "CRITICAL");
    });

    test("score is capped at 100", () => {
        const r = calculateRisk([{ points: 60 }, { points: 50 }]);
        assert.equal(r.riskScore, 100);
        assert.equal(r.riskLevel, "CRITICAL");
    });
});
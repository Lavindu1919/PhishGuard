const MAX_URL_LENGTH = 2048;

export function validateUrl(input) {
    if (typeof input !== "string") {
        return { ok: false, error: "URL must be a string" };
    }

    let raw = input.trim();

    if (!raw) return { ok: false, error: "URL is required" };
    if (raw.length > MAX_URL_LENGTH) {
        return { ok: false, error: "URL is too long (max 2048 characters)" };
    }
    if (/\s/.test(raw)) {
        return { ok: false, error: "URL must not contain spaces" };
    }

    const hasScheme = /^[a-z][a-z0-9+.-]*:\/\//i.test(raw);

    // Reject schemes like javascript:, mailto:, data: (a colon not followed by a port number)
    if (!hasScheme && /^[a-z][a-z0-9+.-]*:(?!\d)/i.test(raw)) {
        return { ok: false, error: "Only http and https URLs are supported" };
    }

    // "paypal.com/login" -> "https://paypal.com/login"
    if (!hasScheme) raw = `https://${raw}`;

    let parsed;
    try {
        parsed = new URL(raw);
    } catch {
        return { ok: false, error: "Invalid URL format" };
    }

    if (!["http:", "https:"].includes(parsed.protocol)) {
        return { ok: false, error: "Only http and https URLs are supported" };
    }

    // Needs a dot (domain/IPv4) or brackets (IPv6). Rejects "localhost", "abc"
    if (!parsed.hostname.includes(".") && !parsed.hostname.startsWith("[")) {
        return { ok: false, error: "URL must contain a valid domain" };
    }

    if (parsed.href.length > MAX_URL_LENGTH) {
        return { ok: false, error: "URL is too long (max 2048 characters)" };
    }

    return { ok: true, url: parsed };
}
import { parse } from "tldts";

const LONG_URL_THRESHOLD = 75;
const SUBDOMAIN_THRESHOLD = 3;

const KEYWORDS = [
    "login", "signin", "verify", "account", "secure", "update",
    "confirm", "password", "banking", "wallet", "suspend", "billing"
];

const SHORTENERS = new Set([
    "bit.ly", "tinyurl.com", "t.co", "goo.gl", "ow.ly", "is.gd",
    "buff.ly", "rebrand.ly", "cutt.ly", "shorturl.at", "tiny.cc",
    "t.ly", "rb.gy", "lnkd.in", "bit.do"
]);

const makeIndicator = (name, detected, weight, yes, no) => ({
    name,
    detected,
    points: detected ? weight : 0,
    description: detected ? yes : no
});

export function analyzeUrl(parsedUrl) {
    const hostname = parsedUrl.hostname.toLowerCase();
    const info = parse(hostname);
    const registrable = info.domain || hostname;

    // 1. HTTPS
    const noHttps = parsedUrl.protocol !== "https:";

    // 2. IP address instead of a domain
    const isIp = info.isIp || hostname.startsWith("[");

    // 3. Credentials before the host (https://paypal.com@evil.com)
    const hasAt = Boolean(parsedUrl.username || parsedUrl.password);

    // 4. Length
    const isLong = parsedUrl.href.length > LONG_URL_THRESHOLD;

    // 5. Keywords (host + path + query only)
    const searchable =
        `${hostname}${parsedUrl.pathname}${parsedUrl.search}`.toLowerCase();
    const foundKeywords = KEYWORDS.filter((k) => searchable.includes(k));

    // 6. Subdomain count
    const subdomainCount = info.subdomain ? info.subdomain.split(".").length : 0;

    // 7. Shortener
    const isShortener = SHORTENERS.has(registrable);

    // 8. Punycode (xn--)
    const isPunycode = hostname.split(".").some((l) => l.startsWith("xn--"));

    const indicators = [
        makeIndicator("No HTTPS", noHttps, 10,
            "The URL uses HTTP, so the connection is not encrypted.",
            "The URL uses HTTPS."),

        makeIndicator("IP address in hostname", isIp, 25,
            "The URL uses an IP address instead of a domain name.",
            "The URL uses a domain name."),

        makeIndicator("@ symbol in URL", hasAt, 20,
            "The URL has text before an @ symbol, which can disguise the real destination.",
            "No credentials or @ symbol before the host."),

        makeIndicator("Unusually long URL", isLong, 10,
            `The URL is ${parsedUrl.href.length} characters long (over ${LONG_URL_THRESHOLD}).`,
            "The URL length is normal."),

        makeIndicator("Suspicious keywords", foundKeywords.length > 0, 10,
            `Contains keywords often used in phishing: ${foundKeywords.join(", ")}.`,
            "No suspicious keywords found."),

        makeIndicator("Multiple subdomains", subdomainCount >= SUBDOMAIN_THRESHOLD, 10,
            `The URL has ${subdomainCount} subdomain levels.`,
            "The number of subdomains is normal."),

        makeIndicator("URL shortener", isShortener, 10,
            `${registrable} is a known URL shortener that hides the real destination.`,
            "Not a known URL shortener."),

        makeIndicator("Punycode domain", isPunycode, 15,
            "The domain uses punycode (xn--), which can imitate look-alike characters.",
            "The domain does not use punycode.")
    ];

    return { domain: registrable, indicators };
}
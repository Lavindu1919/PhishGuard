const ENDPOINT = "https://safebrowsing.googleapis.com/v4/threatMatches:find";
const TIMEOUT_MS = 5000;
const SOURCE = "Google Safe Browsing";

const unavailable = (reason) => ({
    source: SOURCE,
    status: "UNAVAILABLE",
    threats: [],
    reason,
    checkedAt: new Date()
});

// Never throws: always returns a result object.
export async function checkReputation(url) {
    const apiKey = process.env.GOOGLE_SAFE_BROWSING_KEY;

    if (!apiKey) return unavailable("NOT_CONFIGURED");

    try {
        const response = await fetch(
            `${ENDPOINT}?key=${encodeURIComponent(apiKey)}`,
            {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    client: { clientId: "phishguard", clientVersion: "1.0.0" },
                    threatInfo: {
                        threatTypes: [
                            "MALWARE",
                            "SOCIAL_ENGINEERING",
                            "UNWANTED_SOFTWARE",
                            "POTENTIALLY_HARMFUL_APPLICATION"
                        ],
                        platformTypes: ["ANY_PLATFORM"],
                        threatEntryTypes: ["URL"],
                        threatEntries: [{ url }]
                    }
                }),
                signal: AbortSignal.timeout(TIMEOUT_MS)
            }
        );

        if (response.status === 429) return unavailable("RATE_LIMITED");

        if (!response.ok) {
            // Log only the status code, never the URL (it contains the key)
            console.error("Safe Browsing API error: HTTP", response.status);
            return unavailable("API_ERROR");
        }

        const data = await response.json();

        const threats = [
            ...new Set((data.matches || []).map((m) => m.threatType))
        ];

        return {
            source: SOURCE,
            status: threats.length > 0 ? "FLAGGED" : "CLEAN",
            threats,
            checkedAt: new Date()
        };
    } catch (error) {
        const reason = error.name === "TimeoutError" ? "TIMEOUT" : "ERROR";
        console.error("Safe Browsing check failed:", reason);
        return unavailable(reason);
    }
}
import { getUser, verifyRequestOrigin } from "@netlify/identity";
import { and, count, desc, eq, gte, sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/netlify-db";
import { parse } from "tldts";
import { scans } from "../../db/schema.ts";
import { validateUrl } from "../../../server/utils/urlValidator.js";
import { analyzeUrlWith } from "../../../server/services/urlIndicators.js";
import { calculateRisk } from "../../../server/services/riskScoring.js";
import { checkReputation } from "../../../server/services/reputationService.js";

export const config = { path: ["/api", "/api/*"] };

const db = drizzle();
const levels = ["LOW", "MEDIUM", "HIGH", "CRITICAL"];
const scanId = /^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i;
const scanDetails = {
    _id: scans._id,
    url: scans.url,
    domain: scans.domain,
    riskScore: scans.riskScore,
    riskLevel: scans.riskLevel,
    status: scans.status,
    indicators: scans.indicators,
    reputation: scans.reputation,
    createdAt: scans.createdAt
};

const json = (data, status = 200) => Response.json(data, {
    status,
    headers: { "Cache-Control": "private, no-store" }
});
const error = (message, status) => json({ message }, status);

async function createScan(request, userId) {
    if (!request.headers.get("content-type")?.startsWith("application/json")) {
        return error("Send the URL as JSON.", 415);
    }

    let body;
    try {
        const decoder = new TextDecoder();
        let bytes = 0;
        let raw = "";
        for await (const chunk of request.body ?? []) {
            bytes += chunk.byteLength;
            if (bytes > 16_384) return error("Request is too large.", 413);
            raw += decoder.decode(chunk, { stream: true });
        }
        body = JSON.parse(raw + decoder.decode());
    } catch {
        return error("A valid URL is required.", 400);
    }

    const check = validateUrl(body?.url);
    if (!check.ok) return error(check.error, 400);

    const { domain, indicators } = analyzeUrlWith(parse, check.url);
    const heuristic = calculateRisk(indicators);
    const reputation = await checkReputation(check.url.href);
    const risk = reputation.status === "FLAGGED"
        ? { riskScore: Math.max(heuristic.riskScore, 70), riskLevel: "CRITICAL" }
        : heuristic;

    const [scan] = await db.insert(scans).values({
        userId, url: check.url.href, domain, indicators, reputation, ...risk
    }).returning(scanDetails);
    return json({ scan }, 201);
}

async function listScans(params, owner) {
    const limit = Math.min(50, Math.max(1, Number.parseInt(params.get("limit"), 10) || 10));
    const page = Math.min(1_000_000, Math.max(1, Number.parseInt(params.get("page"), 10) || 1));
    const search = params.get("search")?.trim().slice(0, 100);
    const level = params.get("riskLevel")?.toUpperCase();
    const where = and(
        owner,
        search ? sql`strpos(lower(${scans.url}), lower(${search})) > 0` : undefined,
        levels.includes(level) ? eq(scans.riskLevel, level) : undefined
    );

    const [rows, [summary]] = await Promise.all([
        db.select(scanDetails).from(scans).where(where).orderBy(desc(scans.createdAt), desc(scans._id))
            .limit(limit).offset((page - 1) * limit),
        db.select({ total: count() }).from(scans).where(where)
    ]);
    return json({ scans: rows, page, limit, total: summary.total, pages: Math.ceil(summary.total / limit) });
}

async function dashboardStats(owner) {
    const since = new Date();
    since.setUTCHours(0, 0, 0, 0);
    since.setUTCDate(since.getUTCDate() - 6);
    const dateKey = sql`to_char(${scans.createdAt} at time zone 'UTC', 'YYYY-MM-DD')`;
    const indicatorName = sql`indicator.value ->> 'name'`;

    const [[summary], levelRows, dayRows, topIndicators] = await Promise.all([
        db.select({
            total: count(),
            averageScore: sql`coalesce(round(avg(${scans.riskScore})), 0)`.mapWith(Number),
            highestScore: sql`coalesce(max(${scans.riskScore}), 0)`.mapWith(Number)
        }).from(scans).where(owner),
        db.select({ level: scans.riskLevel, count: count() }).from(scans).where(owner).groupBy(scans.riskLevel),
        db.select({ date: dateKey, count: count() }).from(scans)
            .where(and(owner, gte(scans.createdAt, since))).groupBy(dateKey),
        db.select({ name: indicatorName, count: count() }).from(scans)
            .crossJoin(sql`lateral jsonb_array_elements(${scans.indicators}) as indicator(value)`)
            .where(and(owner, sql`indicator.value -> 'detected' = 'true'::jsonb`))
            .groupBy(indicatorName).orderBy(desc(count()), indicatorName).limit(5)
    ]);

    const dayCounts = new Map(dayRows.map((row) => [row.date, row.count]));
    const daily = Array.from({ length: 7 }, (_, offset) => {
        const day = new Date(since);
        day.setUTCDate(since.getUTCDate() + offset);
        const date = day.toISOString().slice(0, 10);
        return { date, count: dayCounts.get(date) ?? 0 };
    });

    return json({
        ...summary,
        levels: { ...Object.fromEntries(levels.map((level) => [level, 0])),
            ...Object.fromEntries(levelRows.map((row) => [row.level, row.count])) },
        daily,
        topIndicators
    });
}

export default async function handler(request, _context) {
    const { pathname, searchParams } = new URL(request.url);
    const method = request.method;
    if (pathname === "/api" && method === "GET") return json({ status: "Running" });

    try {
        if (method !== "GET" && method !== "HEAD") {
            try {
                verifyRequestOrigin(request);
            } catch {
                return error("Request origin is not allowed.", 403);
            }
        }

        const user = await getUser();
        if (!user?.id) return error("Please sign in.", 401);
        const owner = eq(scans.userId, user.id);

        if (pathname === "/api/scans") {
            if (method === "POST") return await createScan(request, user.id);
            if (method === "GET") return await listScans(searchParams, owner);
        }
        if (pathname.startsWith("/api/scans/") && ["GET", "DELETE"].includes(method)) {
            const id = pathname.slice("/api/scans/".length);
            if (!scanId.test(id)) return error("Invalid scan ID.", 400);
            const filter = and(owner, eq(scans._id, id));

            if (method === "DELETE") {
                const [removed] = await db.delete(scans).where(filter).returning({ id: scans._id });
                return removed ? json({ message: "Scan deleted" }) : error("Scan not found.", 404);
            }
            const [scan] = await db.select(scanDetails).from(scans).where(filter).limit(1);
            return scan ? json({ scan }) : error("Scan not found.", 404);
        }
        if (pathname === "/api/dashboard/recent" && method === "GET") {
            const rows = await db.select(scanDetails).from(scans).where(owner)
                .orderBy(desc(scans.createdAt), desc(scans._id)).limit(5);
            return json({ scans: rows });
        }
        if (pathname === "/api/dashboard/stats" && method === "GET") return await dashboardStats(owner);

        return error("Endpoint not found.", 404);
    } catch {
        console.error("PhishGuard API request failed");
        return error("The service is temporarily unavailable. Please try again.", 503);
    }
}

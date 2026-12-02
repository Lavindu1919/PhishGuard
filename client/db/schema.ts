import { index, integer, jsonb, pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";

export const scans = pgTable("scans", {
    _id: uuid("id").defaultRandom().primaryKey(),
    userId: text("user_id").notNull(),
    url: text("url").notNull(),
    domain: text("domain").notNull(),
    riskScore: integer("risk_score").notNull(),
    riskLevel: text("risk_level").notNull(),
    status: text("status").default("COMPLETED").notNull(),
    indicators: jsonb("indicators").notNull(),
    reputation: jsonb("reputation").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull()
}, (table) => [index("scans_user_created_idx").on(table.userId, table.createdAt.desc())]);

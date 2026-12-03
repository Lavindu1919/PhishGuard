import { z } from "zod";

// bcrypt ignores everything after 72 bytes, so longer passwords are rejected
export const passwordSchema = z
    .string()
    .min(8, "Password must be at least 8 characters")
    .refine((p) => Buffer.byteLength(p) <= 72, "Password is too long");

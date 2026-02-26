import { z } from "zod";

// ============================================================
// [S1] PRIMITIVES
// ============================================================

/**
 * @rule [Ubiquitous] The System SHALL ensure emails are lowercase. [UNIT]
 * @rule [Ubiquitous] The System SHALL reject emails without valid format. [UNIT]
 */
export const EmailSchema = z
  .string()
  .email("Invalid email format")
  .transform((e) => e.toLowerCase());

/**
 * @rule [Ubiquitous] The System SHALL require passwords of at least 8 characters. [UNIT]
 * @rule [Ubiquitous] The System SHALL require at least one number in passwords. [UNIT]
 */
export const PasswordSchema = z
  .string()
  .min(8, "Password must be at least 8 characters")
  .regex(/\d/, "Password must contain at least one number");

// ============================================================
// [S2] ENTITIES
// ============================================================

/**
 * @entity User
 * @rule [Ubiquitous] The System SHALL assign a UUID v4 to every User. [UNIT]
 * @rule [Ubiquitous] The System SHALL never expose passwordHash externally. [UNIT]
 */
export const UserSchema = z.object({
  id: z.string().uuid(),
  email: EmailSchema,
  displayName: z.string().min(1).max(100),
  passwordHash: z.string(),
  status: z.enum(["pending", "active", "suspended"]),
  createdAt: z.coerce.date(),
  updatedAt: z.coerce.date(),
});

export type User = z.infer<typeof UserSchema>;

// ============================================================
// [S3] STATE MACHINE
// ============================================================

/**
 * @rule [State-Driven] WHILE status is "pending", the System SHALL allow transition to "active" only. [UNIT]
 * @rule [State-Driven] WHILE status is "active", the System SHALL allow transition to "suspended" only. [UNIT]
 * @rule [State-Driven] WHILE status is "suspended", the System SHALL allow transition to "active" only. [UNIT]
 * @rule [Unwanted] IF an invalid state transition is attempted, THEN the System SHALL reject with 409 Conflict. [UNIT]
 */
export const USER_STATUS_TRANSITIONS = {
  pending: ["active"],
  active: ["suspended"],
  suspended: ["active"],
} as const satisfies Record<string, readonly string[]>;

// ============================================================
// [S4] REQUEST / RESPONSE PAYLOADS
// ============================================================

/**
 * @rule [Event-Driven] WHEN the client submits registration data, the System SHALL validate this payload. [UNIT]
 */
export const RegistrationRequestSchema = z.object({
  email: EmailSchema,
  password: PasswordSchema,
  displayName: z.string().min(1).max(100),
});

export type RegistrationRequest = z.infer<typeof RegistrationRequestSchema>;

/**
 * @rule [Event-Driven] WHEN registration succeeds, the System SHALL return the user without sensitive fields. [UNIT]
 */
export const RegistrationResponseSchema = UserSchema.omit({
  passwordHash: true,
});

export type RegistrationResponse = z.infer<typeof RegistrationResponseSchema>;

// ============================================================
// [S5] ERROR SCHEMAS
// ============================================================

/**
 * @rule [Unwanted] IF any request fails, THEN the System SHALL return a structured error response. [UNIT]
 */
export const ErrorResponseSchema = z.object({
  code: z.enum([
    "VALIDATION_ERROR",
    "DUPLICATE_EMAIL",
    "DATABASE_ERROR",
    "INTERNAL_ERROR",
  ]),
  message: z.string(),
  details: z.record(z.unknown()).optional(),
  timestamp: z.coerce.date(),
});

export type ErrorResponse = z.infer<typeof ErrorResponseSchema>;

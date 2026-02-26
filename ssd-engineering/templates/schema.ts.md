# Schema Template (`schema.ts`)

Use this template when creating the `schema.ts` artifact for a new feature. Every entity, payload, and state machine goes in this single file.

---

```typescript
import { z } from "zod";

// ============================================================
// [S1] PRIMITIVE SCHEMAS (Reusable building blocks)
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
 */
export const PasswordSchema = z
  .string()
  .min(8, "Password must be at least 8 characters");

// ============================================================
// [S2] ENTITY SCHEMAS (Domain objects)
// ============================================================

/**
 * @entity User
 * @rule [Ubiquitous] The System SHALL assign a UUID to every User. [UNIT]
 */
export const UserSchema = z.object({
  id: z.string().uuid(),
  email: EmailSchema,
  displayName: z.string().min(1).max(100),
  role: z.enum(["user", "admin", "viewer"]),
  status: z.enum(["pending", "active", "suspended"]),
  createdAt: z.coerce.date(),
  updatedAt: z.coerce.date(),
});

export type User = z.infer<typeof UserSchema>;

// ============================================================
// [S3] STATE MACHINES (Valid transitions)
// ============================================================

/**
 * Defines ALL valid state transitions for User.status.
 * The `spec.md` MUST have an `alt` branch for each target state.
 *
 * @rule [State-Driven] WHILE status is "pending", the System SHALL allow transition to "active". [UNIT]
 * @rule [State-Driven] WHILE status is "active", the System SHALL allow transition to "suspended". [UNIT]
 * @rule [Unwanted] IF an invalid transition is attempted, THEN the System SHALL reject with 409. [UNIT]
 */
export const USER_STATUS_TRANSITIONS = {
  pending: ["active"],
  active: ["suspended"],
  suspended: ["active"],
} as const satisfies Record<string, readonly string[]>;

// ============================================================
// [S4] REQUEST/RESPONSE PAYLOADS (API contracts)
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
 * @rule [Event-Driven] WHEN registration succeeds, the System SHALL return the created user (without password). [UNIT]
 */
export const RegistrationResponseSchema = UserSchema.omit({
  // Never expose internal fields in responses
});

export type RegistrationResponse = z.infer<typeof RegistrationResponseSchema>;

// ============================================================
// [S5] ERROR SCHEMAS (Structured error responses)
// ============================================================

/**
 * @rule [Unwanted] IF any request fails, THEN the System SHALL return a structured error. [UNIT]
 */
export const ErrorResponseSchema = z.object({
  code: z.string(),
  message: z.string(),
  details: z.record(z.unknown()).optional(),
  timestamp: z.coerce.date(),
});

export type ErrorResponse = z.infer<typeof ErrorResponseSchema>;
```

---

## Template Rules

1. **Group schemas by purpose** -- Primitives -> Entities -> State Machines -> Payloads -> Errors
2. **Every schema has `@rule` JSDoc** -- No schema without at least one EARS annotation
3. **Export both schema and type** -- `export const XSchema` + `export type X`
4. **State machines use `satisfies`** -- TypeScript enforces exhaustive transition mapping
5. **Error schemas are mandatory** -- Every feature must define its error response shape

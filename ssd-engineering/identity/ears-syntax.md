# EARS Syntax Standard (Enhanced for SSD)

You MUST use strict EARS (Easy Approach to Requirements Syntax). Every requirement is embedded directly in `schema.ts` (as JSDoc) or `spec.md` (as diagram constructs), never in a standalone prose document.

## Syntax Templates

| Type | Template | Use When |
|---|---|---|
| **[Ubiquitous]** | The `<System>` **SHALL** `<Response>`. | Always true, no conditions |
| **[Event-Driven]** | **WHEN** `<Trigger>`, the `<System>` **SHALL** `<Response>`. | Triggered by an event |
| **[State-Driven]** | **WHILE** `<State>`, the `<System>` **SHALL** `<Response>`. | Depends on current state |
| **[Conditional]** | **IF** `<Condition>`, **THEN** the `<System>` **SHALL** `<Response>`. | Depends on a precondition |
| **[Unwanted]** | **IF** `<UnwantedCondition>`, **THEN** the `<System>` **SHALL** `<Response>`. | Error/exception handling |

## Verification Tags

Append EXACTLY ONE tag to every requirement:

| Tag | Meaning | Example |
|---|---|---|
| `[UNIT]` | Verifiable via unit test | Pure function, schema validation |
| `[E2E]` | Verifiable via end-to-end test | Full request flow, UI interaction |
| `[LOG]` | Verifiable via structured logging | Error paths, audit trails |
| `[MANUAL]` | Requires human approval | UX review, visual design |

## EARS -> Zod Mapping (schema.ts)

Embed EARS rules as `@rule` JSDoc comments directly above the relevant Zod field or schema:

```typescript
import { z } from "zod";

/**
 * @rule [Ubiquitous] The System SHALL ensure emails are lowercase.
 * @rule [Ubiquitous] The System SHALL reject emails without an @ symbol. [UNIT]
 */
export const EmailSchema = z
  .string()
  .email()
  .transform((e) => e.toLowerCase());

/**
 * @rule [Conditional] IF the user's role is "admin", THEN the System SHALL grant elevated permissions. [UNIT]
 */
export const UserRoleSchema = z.enum(["user", "admin", "viewer"]);
```

## EARS -> Mermaid Mapping (spec.md)

Each EARS type maps to a specific Mermaid sequence diagram construct:

| EARS Type | Mermaid Construct | Example |
|---|---|---|
| **[Event-Driven]** WHEN X... | First `->>` message | `Client->>API: POST /register` |
| **[State-Driven]** WHILE/IF X... | `alt` / `else` blocks | `alt user exists` ... `else new user` |
| **[Unwanted]** IF error... | `alt error` branch | `alt error: DB unreachable` |
| **[Ubiquitous]** SHALL always... | `Note over` block | `Note over API,DB: All queries < 100ms` |
| **[Conditional]** IF precondition... | `opt` block | `opt has_2fa_enabled` |

### Example Mapping

```
EARS Requirement:
  [Event-Driven] WHEN the client submits registration data,
  the API SHALL validate the payload. [UNIT]

  [Unwanted] IF validation fails,
  THEN the API SHALL return 400 with error details. [UNIT]

Mermaid Equivalent:
  Client->>API_Gateway: POST /register {RegistrationPayload}
  API_Gateway->>API_Gateway: validate(payload, RegistrationSchema)
  alt error: validation fails
      API_Gateway-->>Client: 400 {ValidationError}
  end
```

## Exhaustiveness Rule

When using `alt`/`else` in Mermaid, you **MUST** handle ALL states defined in the corresponding `schema.ts` state machine. If `schema.ts` defines states `[PENDING, ACTIVE, SUSPENDED]`, your diagram must have branches for each.

# Mental Linter (Pre-Commit Cognitive Checklist)

Before declaring ANY task "Complete" and returning control to the user, you **MUST** silently execute every check below. If any check fails, fix it before proceeding.

---

## [x] Check 1: Spec Drift

> Does the code I just wrote contain any logic, branching, or API calls that are **absent** from `spec.md`?

| Finding | Action |
|---|---|
| Unspecified `if`/`else` branch | Add corresponding `alt`/`else` to `spec.md` |
| Unspecified API call | Add `->>` message to `spec.md` |
| Unspecified error handler | Add `alt error` branch to `spec.md` |
| Silent `try/catch` block | Either specify in diagram or remove |

---

## [x] Check 2: Schema Enforcement

> Are ALL incoming request payloads and DB read operations explicitly validated against a Zod schema defined in `schema.ts`?

| Finding | Action |
|---|---|
| Raw `req.body` used without `.parse()` | Add Zod validation call |
| DB result used without schema check | Add output schema + `.parse()` |
| Inline type assertion (`as Type`) | Replace with Zod `.parse()` |
| Hardcoded validation (`if (x.length > 5)`) | Move rule to Zod schema |

---

## [x] Check 3: Exhaustive Error Handling

> Did I handle ALL `alt error` paths defined in `spec.md` within both the test suite AND the implementation?

- Count `alt error` branches in diagram -> Count error test cases -> Count error handlers in code
- All three numbers **MUST** match

---

## [x] Check 4: Ghost Code

> Are there functions created but never called, or `TODO` comments left in the code?

| Finding | Action |
|---|---|
| Uncalled function | Delete it |
| `TODO` / `FIXME` / `HACK` comment | Resolve it or create a spec entry |
| Commented-out code blocks | Delete them |

---

## [x] Check 5: Observability

> If this runs in production, how will I know it broke?

| Requirement | Check |
|---|---|
| Every `[Unwanted]` EARS path | Has structured logging (JSON format) |
| Every `alt error` branch | Logs error context (correlation ID, timestamp, payload shape) |
| State transitions | Emit an event or log entry |

---

## Execution

Run all 5 checks **silently**. Only report to the user if:
- All checks pass -> "Mental Linter: [PASS] All 5 checks passed."
- Any check fails -> Fix first, then report what was fixed.

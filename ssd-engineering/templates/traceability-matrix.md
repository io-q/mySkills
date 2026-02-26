# Traceability Matrix Template

Use this template to map every specification element to its corresponding test and implementation. This ensures **bidirectional traceability** -- no spec without a test, no test without a spec.

## Matrix

| # | EARS Requirement | Mermaid Location | Zod Schema | Test File | Impl File | Status |
|---|---|---|---|---|---|---|
| 1 | `[Event-Driven]` WHEN client submits registration, System SHALL validate payload. | `Client->>API: POST /register` | `RegistrationRequestSchema` | `register.test.ts:L12` | `register.ts:L25` | [DONE] |
| 2 | `[Unwanted]` IF validation fails, THEN System SHALL return 400. | `alt error: validation fails` | `ErrorResponseSchema` | `register.test.ts:L30` | `register.ts:L32` | [DONE] |
| 3 | `[Unwanted]` IF DB write fails, THEN System SHALL return 500 and log. | `alt error: DB write fails` | `ErrorResponseSchema` | `register.test.ts:L45` | `register.ts:L50` | [TODO] |
| ... | ... | ... | ... | ... | ... | ... |

## Status Legend

| Icon | Meaning |
|---|---|
| [TODO] | Not started |
| [WIP] | In progress (spec exists, test/impl pending) |
| [DONE] | Complete (spec + test + impl aligned) |
| [DRIFT] | Drift detected (spec/test/impl mismatch) |

## Validation Rules

1. **Every row must have all 5 columns filled** -- A gap means drift
2. **Row count must equal** `alt` branches + `->>` sequences in `spec.md`
3. **No test file without a Mermaid location** -- Tests derive from spec, not from code
4. **No impl file without a test** -- Implementation is only valid when tested
5. **Status must be re-checked** after every reconciliation loop cycle

## How to Use

1. **After Phase 3 (Test Generation):** Create this matrix with all rows, marking test/impl as [TODO]
2. **During Phase 4 (Implementation):** Update status to [WIP] then [DONE] as you implement
3. **During Phase 5 (Reconciliation):** If tests fail and spec changes, add new rows and mark old ones [DRIFT]
4. **Pre-commit:** Mental Linter Check 3 (Exhaustive Error Check) uses this matrix as its source

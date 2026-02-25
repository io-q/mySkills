# Harness Testing Strategy

The goal of the Harness Phase is to create an automated "safety net" BEFORE any code is executed. Every requirement in the specification must be mapped to a test.

## Key Principles
1. **Traceability:** Every test must reference the specific EARS requirement it validates.
2. **Fail-Fast:** Prioritize fast unit testing for `[UNIT]` and `[LOG]` requirements.
3. **Observability First:** Treat logging as a first-class citizen for hard-to-test side effects.

## Test Generation Rules
- For `[UNIT]`: Generate a test stub in your preferred framework (e.g., Jest, PyTest, Go test).
- For `[E2E]`: Describe the user flow in the `verification_plan.md`.
- For `[LOG]`: Create a test that asserts the specific log event is emitted.
- For `[MANUAL]`: Define criteria that a human reviewer must sign off on.

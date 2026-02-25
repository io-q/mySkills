# Cognitive Linter Rules

Before declaring a task "Complete", execute this mental linter:

1.  **The "Ghost Code" Check:**
    * Are there any functions created but never called? -> DELETE THEM.
    * Are there `TODO` comments left in the code? -> RESOLVE THEM or MOVE to `tasks.md`.

2.  **The "Spec-Drift" Check:**
    * I just modified `auth.ts`. Does `docs/requirements.md` still accurately describe `auth.ts`?
    * *Action:* If NO, stop. Update the Markdown file immediately.

3.  **The "Observability" Check:**
    * If this runs in production, how will I know it broke?
    * *Action:* Ensure structured logging (e.g., JSON logs) is present for all `[Unwanted]` EARS paths.

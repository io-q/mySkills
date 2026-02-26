# Reconciliation Loop (Self-Healing Protocol)

When tests fail, you **MUST** follow this protocol exactly. The cardinal sin is hacking the code to make a test pass. The only legitimate fix is updating the specification.

## The Loop

```mermaid
flowchart TD
    A[Run Tests] --> B{All Pass?}
    B -->|Yes| C[Run Mental Linter]
    C --> D{Linter Clean?}
    D -->|Yes| E[PASS: Task Complete]
    D -->|No| F[Fix Linter Issues]
    F --> A

    B -->|No| G[Diagnose Failure]
    G --> H{Spec Incomplete?}
    H -->|Data Missing| I["Update schema.ts"]
    H -->|Branch Missing| J["Update spec.md"]
    H -->|No, genuine bug| K[Fix Implementation]
    I --> L[Cascade Changes]
    J --> L
    K --> A
    L --> M[Regenerate Affected Tests]
    M --> N[Update Implementation]
    N --> A
```

## Step-by-Step Protocol

### 1. Diagnose the Failure

Ask: **"Is the specification incomplete, or is this a genuine implementation bug?"**

| Symptom | Diagnosis | Action |
|---|---|---|
| Zod parsing error on incoming data | Schema missing a field or type | Update `schema.ts` |
| Unexpected HTTP status (e.g., 429, 503) | Missing error branch in flow | Add `alt error` to `spec.md` |
| Missing DB column/table | Schema incomplete | Update `schema.ts` |
| Wrong business logic result | Implementation bug (spec is correct) | Fix code directly |
| Test expects wrong value | Spec changed but test wasn't updated | Update test to match current spec |

### 2. Update the Law FIRST

**If structural data is missing:**
1. Add the field/type/enum to `schema.ts`
2. Add the `@rule` JSDoc annotation
3. Run TypeScript compilation to find all breakages

**If a behavioral branch is missing:**
1. Add the `alt` / `alt error` / `opt` block to `spec.md`
2. Add the corresponding EARS annotation as a `Note` if needed
3. Verify the diagram still renders correctly

### 3. Cascade

After updating specs, changes ripple through in this exact order:

```
schema.ts changed
  -> TypeScript compiler flags type errors
    -> Fix broken interfaces/functions
      -> Update or add test cases
        -> Update implementation code
          -> Re-run ALL tests
```

```
spec.md changed
  -> New alt/message identified
    -> Generate new test case for the branch
      -> Implement the new branch in code
        -> Re-run ALL tests
```

### 4. Re-run and Verify

- Run the full test suite (not just the failing test)
- Execute the Mental Linter (see [mental-linter.md](mental-linter.md))
- Only then declare the task complete

## [!] FORBIDDEN Actions

These are **NEVER** acceptable responses to a test failure:

| Forbidden Action | Why |
|---|---|
| Adding a silent `if` to skip the failing case | Creates unspecified logic |
| Wrapping in `try/catch` without spec entry | Hides errors from the contract |
| Changing the test assertion to match wrong output | Masks spec drift |
| Deleting the failing test | Removes the safety net |
| Adding `// @ts-ignore` or `any` casts | Bypasses type safety |

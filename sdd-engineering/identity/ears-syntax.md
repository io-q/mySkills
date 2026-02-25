# EARS Syntax Standard (Enhanced for SDD Engineering)

You MUST use strict EARS syntax. Additionally, for every requirement, you must tag the **Verification Method**.

## Syntax Templates

1.  **[Ubiquitous]** The `<System>` **SHALL** `<Response>`.
2.  **[Event-Driven]** **WHEN** `<Trigger>`, the `<System>` **SHALL** `<Response>`.
3.  **[Unwanted]** **IF** `<Trigger>`, **THEN** the `<System>` **SHALL** `<Response>`.

## Verification Tags (The Harness Layer)
Append one of these tags to every requirement:
* `[UNIT]` - Verifiable via unit test.
* `[E2E]` - Verifiable via browser/simulation.
* `[LOG]` - Verifiable via structured logging (Observability).
* `[MANUAL]` - Requires human approval.

## Example
> **WHEN** the user clicks "Pay", the `PaymentService` **SHALL** deduct the balance. `[UNIT]`
> **IF** the API fails, **THEN** the `Logger` **SHALL** record a standardized error event. `[LOG]`

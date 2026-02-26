# Sequence Diagram Template (`spec.md`)

Use this template when creating the `spec.md` artifact for a new feature. This file defines the exact behavioral contract.

---

```mermaid
sequenceDiagram
    %% ============================================================
    %% PARTICIPANTS (Architectural Layer Prefixes)
    %% ============================================================
    %% Naming convention:
    %%   actor    = External user/system
    %%   participant XXX_Name = Internal component
    %%   Prefixes: API_, SVC_, DB_, EXT_, CACHE_, QUEUE_

    actor Client
    participant API_Gateway
    participant SVC_Logic
    participant DB_Postgres
    %% participant EXT_StripeAPI
    %% participant CACHE_Redis

    %% ============================================================
    %% GLOBAL CONSTRAINTS (Ubiquitous EARS / NFRs)
    %% ============================================================

    Note over API_Gateway, DB_Postgres: [Performance] All DB queries SHALL complete < 100ms.
    Note over API_Gateway: [Security] All endpoints SHALL require authentication except /register and /login.

    %% ============================================================
    %% MAIN FLOW (Event-Driven EARS -> ->> Messages)
    %% ============================================================

    %% @rule [Event-Driven] WHEN the client submits a request,
    %% the API SHALL validate and process it. [E2E]

    Client->>API_Gateway: POST /resource {RequestPayload}

    %% --- Validation ---
    API_Gateway->>API_Gateway: validate(payload, RequestSchema)

    alt error: validation fails
        %% @rule [Unwanted] IF validation fails,
        %% THEN the API SHALL return 400. [UNIT]
        API_Gateway-->>Client: 400 {ErrorResponse}
    end

    %% --- Business Logic ---
    API_Gateway->>SVC_Logic: processRequest(validatedPayload)

    %% --- State-Driven Branching ---
    alt condition: state is X
        %% @rule [State-Driven] WHILE state is X,
        %% the System SHALL perform Action A. [UNIT]
        SVC_Logic->>DB_Postgres: INSERT INTO table
        alt error: DB write fails
            %% @rule [Unwanted] IF DB write fails,
            %% THEN the System SHALL return 500 and log error. [LOG]
            SVC_Logic-->>API_Gateway: DatabaseError
            API_Gateway-->>Client: 500 {ErrorResponse}
        end
        DB_Postgres-->>SVC_Logic: success
    else condition: state is Y
        %% @rule [State-Driven] WHILE state is Y,
        %% the System SHALL perform Action B. [UNIT]
        SVC_Logic->>DB_Postgres: UPDATE table SET ...
        DB_Postgres-->>SVC_Logic: success
    end

    %% --- Response ---
    SVC_Logic-->>API_Gateway: result
    API_Gateway-->>Client: 200 {ResponsePayload}
```

---

## Template Rules

### 1. Participant Naming

| Prefix | Layer | Example |
|---|---|---|
| `actor` | External user or system | `actor Client`, `actor Webhook` |
| `API_` | API gateway / controller | `API_Gateway`, `API_AuthController` |
| `SVC_` | Service / business logic | `SVC_UserService`, `SVC_PaymentLogic` |
| `DB_` | Database | `DB_Postgres`, `DB_MongoDB` |
| `EXT_` | External third-party | `EXT_StripeAPI`, `EXT_SendGrid` |
| `CACHE_` | Cache layer | `CACHE_Redis` |
| `QUEUE_` | Message queue | `QUEUE_RabbitMQ` |

### 2. Mandatory Error Branches

You **MUST** add an `alt error` branch whenever the diagram includes:
- A Database call (`->>DB_*`)
- An External API call (`->>EXT_*`)
- Complex validation logic
- State transition operations

### 3. EARS Annotation Comments

Every significant block should have an EARS annotation as a Mermaid comment:
```
%% @rule [Type] WHEN/IF/WHILE... the System SHALL... [TAG]
```

### 4. Message Payload Types

All `->>` messages should reference the Zod schema type from `schema.ts`:
```
Client->>API_Gateway: POST /register {RegistrationPayload}
                                       ^ Must match schema.ts export
```

### 5. Response Arrows

| Arrow | Meaning |
|---|---|
| `->>` | Synchronous request (solid line, solid arrow) |
| `-->>` | Synchronous response (dashed line, solid arrow) |
| `-)` | Async fire-and-forget (solid line, open arrow) |

# User Registration -- Sequence Specification

```mermaid
sequenceDiagram
    %% ============================================================
    %% User Registration Flow
    %% Feature: user-registration
    %% ============================================================

    actor Client
    participant API_Gateway
    participant SVC_UserService
    participant DB_Postgres

    %% --- Global Constraints (Ubiquitous EARS) ---
    Note over API_Gateway, DB_Postgres: [Performance] All DB queries SHALL complete < 200ms.
    Note over API_Gateway: [Security] The System SHALL hash passwords before storage (bcrypt, cost=12).
    Note over API_Gateway: [Security] The System SHALL never return passwordHash in any response.

    %% ============================================================
    %% MAIN FLOW: User Registration
    %% ============================================================

    %% @rule [Event-Driven] WHEN the client submits registration data,
    %% the API SHALL validate the payload. [E2E]
    Client->>API_Gateway: POST /register {RegistrationRequest}

    %% --- Step 1: Input Validation ---
    API_Gateway->>API_Gateway: parse(body, RegistrationRequestSchema)

    alt error: validation fails
        %% @rule [Unwanted] IF the payload fails Zod validation,
        %% THEN the API SHALL return 400 with structured error. [UNIT]
        API_Gateway-->>Client: 400 {ErrorResponse: VALIDATION_ERROR}
    end

    %% --- Step 2: Duplicate Check ---
    API_Gateway->>SVC_UserService: registerUser(validatedPayload)
    SVC_UserService->>DB_Postgres: SELECT * FROM users WHERE email = $1

    alt error: DB query fails
        %% @rule [Unwanted] IF the database is unreachable,
        %% THEN the System SHALL return 500 and log the error. [LOG]
        DB_Postgres-->>SVC_UserService: ConnectionError
        SVC_UserService-->>API_Gateway: DatabaseError
        API_Gateway-->>Client: 500 {ErrorResponse: DATABASE_ERROR}
    end

    DB_Postgres-->>SVC_UserService: queryResult

    alt user already exists
        %% @rule [Unwanted] IF a user with the same email already exists,
        %% THEN the System SHALL return 409 Conflict. [UNIT]
        SVC_UserService-->>API_Gateway: DuplicateEmailError
        API_Gateway-->>Client: 409 {ErrorResponse: DUPLICATE_EMAIL}
    else new user
        %% --- Step 3: Create User ---
        %% @rule [Event-Driven] WHEN the email is unique,
        %% the System SHALL hash the password and persist the user. [UNIT]
        SVC_UserService->>SVC_UserService: hashPassword(password)
        SVC_UserService->>DB_Postgres: INSERT INTO users VALUES (...)

        alt error: DB write fails
            %% @rule [Unwanted] IF the INSERT fails,
            %% THEN the System SHALL return 500 and log the error. [LOG]
            DB_Postgres-->>SVC_UserService: WriteError
            SVC_UserService-->>API_Gateway: DatabaseError
            API_Gateway-->>Client: 500 {ErrorResponse: DATABASE_ERROR}
        end

        DB_Postgres-->>SVC_UserService: insertedUser

        %% --- Step 4: Respond ---
        %% @rule [Event-Driven] WHEN registration succeeds,
        %% the System SHALL return 201 with the user (excluding passwordHash). [E2E]
        SVC_UserService-->>API_Gateway: User (status: "pending")
        API_Gateway-->>Client: 201 {RegistrationResponse}
    end
```

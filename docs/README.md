# COBOL Account Management System

This directory documents the COBOL programs in `src/cobol/`. Together, they
provide a simple, menu-driven account balance application.

## Programs

### `main.cob` — `MainProgram`

Provides the interactive menu and controls the application loop. It accepts a
choice to view the balance, credit the account, debit the account, or exit,
then calls `Operations` for the requested account action. Choices outside 1–4
display an error message.

### `operations.cob` — `Operations`

Implements the account actions:

- **View balance:** Reads the balance from `DataProgram` and displays it.
- **Credit:** Accepts an amount, reads the current balance, adds the amount,
  writes the new balance, and displays it.
- **Debit:** Accepts an amount and subtracts it only if the balance is at least
  that amount. Otherwise, it displays an insufficient-funds message and leaves
  the balance unchanged.

### `data.cob` — `DataProgram`

Stores the account balance in working storage, initially `1000.00`. Its
procedure accepts an operation and a balance: `READ` copies the stored balance
to the caller, while `WRITE` replaces the stored balance with the caller's
value. The value is held in program storage, not in a persistent file or
database.

## Student account business rules

The programs do not store student details or implement student-specific
policies such as tuition, fees, financial aid, or account limits. They manage
one general-purpose balance only. The implemented rules are:

- The starting balance is `1000.00`.
- A debit is allowed only when the current balance is at least the requested
  amount; this prevents the balance from going below zero for ordinary
  non-negative debit amounts.
- A credit increases the balance by the entered amount.
- There is no explicit validation that entered amounts are positive or within
  a business-defined limit.
- The balance is held in memory and is reset to its initial value when the
  program starts again.

## Sequence diagram

```mermaid
sequenceDiagram
    actor User
    participant Main as MainProgram
    participant Ops as Operations
    participant Data as DataProgram

    loop Until the user exits
        Main->>User: Display menu
        User->>Main: Enter menu choice
        alt View balance (choice 1)
            Main->>Ops: TOTAL
            Ops->>Data: READ, balance
            Data-->>Ops: Current balance
            Ops-->>User: Display balance
        else Credit account (choice 2)
            Main->>Ops: CREDIT
            Ops->>User: Prompt for credit amount
            User-->>Ops: Enter amount
            Ops->>Data: READ, balance
            Data-->>Ops: Current balance
            Note over Ops: Add amount to balance
            Ops->>Data: WRITE, updated balance
            Data-->>Ops: Return after storing balance
            Ops-->>User: Display confirmation and new balance
        else Debit account (choice 3)
            Main->>Ops: DEBIT
            Ops->>User: Prompt for debit amount
            User-->>Ops: Enter amount
            Ops->>Data: READ, balance
            Data-->>Ops: Current balance
            alt Balance is sufficient
                Note over Ops: Subtract amount from balance
                Ops->>Data: WRITE, updated balance
                Data-->>Ops: Return after storing balance
                Ops-->>User: Display confirmation and new balance
            else Insufficient funds
                Ops-->>User: Display insufficient-funds message
            end
        else Exit (choice 4)
            Note over Main: Set continue flag to NO
        else Invalid choice
            Main-->>User: Display invalid-choice message
        end
    end
    Main-->>User: Display goodbye message
```

## Node.js application

The consolidated Node.js implementation is in `src/accounting/index.js`. It
preserves the menu and balance flow above, stores currency as integer cents,
and keeps the balance in memory for the lifetime of the process. The COBOL
balance field supports up to `999999.99`; credits that would exceed this
representable range are rejected without changing the balance.

From `src/accounting/`, run `npm install` to install prerequisites (the
application uses Node.js built-ins and has no external dependencies), then
`npm start` to launch it or `npm test` to run its tests. In VS Code, use the
**Run Accounting Application** launch configuration.

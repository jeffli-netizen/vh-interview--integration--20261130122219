# Integration Exercise

You're joining a team that processes medical referrals. The system receives referral documents from external sources, classifies them, routes them to the right destination, and uploads them to each customer's EHR (Electronic Health Records) system.

The codebase supports multiple customer practices. Each has its own EHR vendor and its own rules for how documents are routed and organized. Your job today is to integrate a new customer into this framework.

Rules:

- You may use any tools you'd normally use: IDE, terminal, AI assistants, documentation, etc.
- The codebase is TypeScript. Run `npm test` to typecheck and run the test suite. Both must pass for your solution to be valid.
- Tests for the new customer already exist and are currently failing. Your goal is to make them pass.
- There are also tests for existing customers. They must continue to pass.
- This problem has multiple parts. Our goal today is to get through as many as we can.
- When in doubt, ask for clarification.

## Orientation

Take a few minutes to read through the codebase. Pay attention to:

- How existing customers are configured
- How the EHR integrations work
- How the pipeline processes a referral
- How tests verify behavior

## Part 1

Integrate **Driftwood Neurology**. They use a new EHR vendor called **NovaCare**.

NovaCare's patient model differs from the other vendors: it stores patient names as a single `fullName` field (e.g., `"Alice Chen"`) rather than separate first and last name fields. Your system's `Patient` type uses `firstName` and `lastName` separately — you'll need to bridge this gap.

NovaCare organizes documents into these folders:

| Document type   | NovaCare folder     |
|-----------------|---------------------|
| lab_result      | Labs/Results        |
| referral        | Referrals/Incoming  |
| imaging         | Imaging/Reports     |
| clinical_note   | Notes/Clinical      |

Driftwood's routing is simple: all documents go to the EHR. They handle all four document types.

The types you need (`NovaCareRecord`, the `"novacare"` store variant, `"driftwood"` in `GroupName`) are already defined. Your job is to implement the integration: the NovaCare EHR class, Driftwood's configuration, and the wiring in the factory and dispatcher.

Run `npm test` — the "Part 1" tests should pass.

## Part 2

New requirement: Driftwood's imaging documents need to be routed to a department-specific folder. Each patient in NovaCare has a `department` assignment. If the patient is in the **Radiology** department, imaging documents should go to `Imaging/Radiology` instead of the standard `Imaging/Reports`. All other document types are unaffected.

The Part 2 tests verify this behavior. Existing customer tests must continue to pass.

## Part 3

NovaCare's patient search is eventually consistent. When a patient is newly created, `findPatient` may return `null` for a short period before the patient becomes visible. The `NovaCareRecord` type has an optional `visibleAfterAttempts` field that simulates this: when set, the patient should not be findable until that many lookup attempts have been made.

When a patient isn't found due to this visibility delay, the pipeline should return a retry result (`{ status: "retry", reason: ... }`) instead of failing. On subsequent calls (simulating a Cloud Task retry), the patient becomes visible and processing completes.

Important: retries must be idempotent. If the pipeline is called twice for the same patient and document, the document should be uploaded exactly once.

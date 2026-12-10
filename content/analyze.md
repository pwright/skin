## What happens here

The diff engine compares the newly normalized mirror against the currently published documentation inventory, applying policy rules to classify every item as a verified match, a documentation gap, or a candidate requiring editorial review.

> **Why this matters:** Without automated classification at this fork, writers must manually audit every endpoint and setting on every release—a process that breaks down as soon as product velocity increases.

## Actions

- Run the structural diff between the new mirror and the published baseline.
- Apply explicit exclusion policies for internal-only or feature-flagged APIs.
- Route each delta into its downstream state queue with exact field-level evidence.

## What to verify

- Every item in the normalized mirror is accounted for in exactly one output state.
- Breaking changes (removed fields, type changes) are never silently auto-matched.
- Classification counts reconcile with the total entity count from the mirror.

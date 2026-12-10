## What happens here

Undocumented parameters, newly added endpoints, and changed defaults are collected into a structured drift report and opened as actionable authoring tasks linked to the exact upstream diff.

> **Why this matters:** Uncaptured gaps turn into silent documentation debt—users discover undocumented behavior in production, driving up support tickets and eroding trust in the docs.

## Actions

- Group related gaps by feature area so writers can address them in cohesive pull requests.
- Attach the minimal upstream diff snippet and owning engineer to each gap item.
- Prioritize breaking changes and customer-facing defaults ahead of internal edge cases.

## What to verify

- Every high-severity gap has an assigned owner and target release milestone.
- Duplicate gap tickets were not created for already-open work items.
- Each gap routes cleanly into Editorial Review once drafted.

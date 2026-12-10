## What happens here

Any release tag or merge to `main` triggers an automated capture of upstream artifacts—such as OpenAPI specs, schema definitions, and commit release notes—into an immutable staging snapshot.

> **Why this matters:** Without a pinned input snapshot, downstream checks run against moving targets and writers cannot tell whether a discrepancy came from stale docs or an in-flight code change.

## Actions

- Pin every upstream source to an explicit commit SHA or semantic version tag.
- Store the raw fetched snapshot in a read-only staging directory with a timestamped manifest.
- Record source provenance metadata so every downstream change traces back to an owner.

## What to verify

- Every configured upstream repository produced a snapshot with a valid checksum.
- No manual edits were made directly to the ingested files.
- The snapshot manifest matches the target release version.

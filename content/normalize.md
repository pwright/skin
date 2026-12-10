## What happens here

Normalization scripts parse raw upstream formats (YAML, JSON, protobuf, or CLI help output) into a canonical, deterministically sorted JSON mirror with stable identifiers.

> **Why this matters:** Raw source files vary in key ordering, comments, and formatting across teams. Skipping normalization floods the diff stage with false positives and causes reviewers to ignore real breaking changes.

## Actions

- Strip non-semantic whitespace, comments, and unstable timestamps during conversion.
- Sort object keys and arrays deterministically before writing the mirror output.
- Validate the normalized output against the shared internal JSON schema.

## What to verify

- Re-running normalization on the same snapshot produces a byte-identical mirror.
- Zero schema validation errors appear in the conversion log.
- Renamed or moved entities retain stable lookup IDs.

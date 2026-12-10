## What happens here

Items whose structure, defaults, and descriptions match the published documentation pass automated verification and require no manual authoring work.

> **Why this matters:** Explicitly confirming unchanged areas lets writers focus 100% of their effort on real drift while giving release managers an auditable record that coverage was checked.

## Actions

- Stamp matched entries with the verified upstream release version.
- Carry existing approved Markdown files forward untouched to the publish stage.
- Log the match ratio as a baseline metric for release health.

## What to verify

- Automated link and example checks still pass for carried-forward pages.
- No entry marked as matched contains unresolved deprecation flags.

## What happens here

Technical writers draft updates in plain Markdown files, and subject-matter experts review pull requests for accuracy, clarity, and runnable examples before merging.

> **Why this matters:** Automated tools can detect *what* changed, but only human review verifies *why* it matters to a practitioner and confirms examples actually work end to end.

## Actions

- Edit the relevant `content/<node-id>.md` files directly in a feature branch.
- Preview the rendered flow locally with `python3 -m http.server` before requesting review.
- Request sign-off from both a technical reviewer and a documentation maintainer.

## What to verify

- All flagged high-severity gaps for the release are closed by the pull request.
- Code samples, command flags, and cross-links have been verified against the staging build.
- Markdown headings and callouts follow the shared inspector conventions.

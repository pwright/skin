## What happens here

Merging to `main` deploys the static HTML, CSS, JavaScript, and `content/*.md` files directly to GitHub Pages over HTTPS with no build step, bundler, or server runtime required.

> **Why this matters:** Keeping the publishing layer purely static eliminates fragile build pipelines—any merged Markdown fix goes live in seconds and remains readable directly in the Git repository.

## Actions

- Confirm `.nojekyll` is present at the repository root so GitHub Pages serves raw `.md` files verbatim.
- Verify all asset paths are relative (`content/ingest.md`, not `/content/ingest.md`) so project subpaths work.
- Smoke-test the live URL and verify deep links (such as `flow.html#analyze`) resolve cleanly.

## What to verify

- Every node loads its `.md` file with HTTP `200` in the browser Network tab.
- Prev, Next, Play/Stop, and keyboard arrow navigation work cleanly on desktop and mobile.
- Zero external CDN requests appear in the browser Network tab.

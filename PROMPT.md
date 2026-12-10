# Prompt: Interactive Architecture Flow Page (External Markdown)

Use this prompt to generate a new interactive flow page for this repository with zero build step.

---

## Prompt

Create an interactive architecture flow page for the following subject:

**Subject:** `[describe the process, system, or methodology in one sentence]`

**Output files:**
- `flow.html` — static HTML page (works on GitHub Pages or any local HTTP server; no build step)
- `js/flow.js` — diagram, navigation, and Markdown loader in a single IIFE, no ES modules, no CDN
- `content/<node-id>.md` — one Markdown file per node for the inspector rail body
- Uses `js/vendor/mini-md.js` (safe zero-dependency DOM Markdown renderer) or optional vendored `marked.umd.js` + `purify.min.js`

**Node data structure (`js/flow.js`)** — keep structural and header metadata in JS so the SVG renders immediately:

```js
{
  id: "unique-id",
  step: 1,
  x: 20, y: 50, w: 150, h: 75,
  hue: "source",
  shortTitle: "Display name",
  stack: "Tools · Systems used",
  tagline: "One-line description",
  narration: "Tooltip-style intro sentence for step-through mode.",
  mdFile: "content/unique-id.md"
}
```

**Markdown file format (`content/<node-id>.md`):**

```markdown
## What happens here

Full paragraph — what occurs at this stage.

> **Why this matters:** Full paragraph — why this stage matters; what breaks without it.

## Actions

- Action one.
- Action two.

## What to verify

- Check one.
- Check two.
```

**Constraints:**
- Relative paths only (`content/id.md`, `css/layout.css`) so GitHub Pages project URLs (`/repo-name/`) work cleanly
- No CDN URLs anywhere in HTML, CSS, or JS
- No ES modules (`import`/`export`) — classic `<script>` tags only
- Cache fetched Markdown in an in-memory `Map` and guard against out-of-order async responses
- Show a helpful inline message if opened via `file://`
- Use `createElementNS` with the W3C SVG namespace for all SVG nodes
- Prefix all CSS classes with `usd-flow-` and scope Markdown rules under `.usd-flow-md`

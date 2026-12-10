# Interactive Architecture Flow Starter (GitHub Pages Ready)

A static, zero-build interactive architecture flow diagram powered by plain SVG + external Markdown files.

## Quick start (local preview)

Because browsers block `fetch()` on `file://` URLs, serve the folder over local HTTP:

```bash
python3 -m http.server 8000
```

Then open <http://localhost:8000/flow.html>.

## Deploy to GitHub Pages

1. Push this folder's contents to a GitHub repository (keep `.nojekyll` at the repo root).
2. In GitHub, open **Settings → Pages**.
3. Under **Build and deployment**, choose **Deploy from a branch**, select `main` and `/ (root)`, and save.
4. Your site will be live at `https://<username>.github.io/<repo-name>/flow.html` within a minute.

Why it works cleanly on GitHub Pages:
- **HTTPS hosting** means `fetch("content/<id>.md")` works without CORS errors.
- **`.nojekyll`** tells GitHub Pages to serve your static files and raw `.md` files verbatim without running Jekyll.
- **Relative paths** (`css/layout.css`, `content/ingest.md`) ensure both user sites and project subpath sites (`/<repo-name>/`) resolve properly.

## Editing content

- **Edit prose:** Open any file in `content/*.md` and edit standard Markdown. No rebuild needed.
- **Edit diagram layout / nodes:** Update `NODES` and `EDGES` in `js/flow.js`.
- **Deep link to a stage:** Append `#<node-id>` to the URL (for example, `flow.html#analyze`).

## Markdown renderer options

Out of the box, this starter ships with `js/vendor/mini-md.js`, a tiny zero-dependency Markdown renderer that builds DOM nodes directly (`createElement` / `textContent`, no `innerHTML`).

If you later need full GitHub-Flavored Markdown (such as Markdown tables or nested lists):

1. Download the classic browser builds of **marked** (`marked.umd.js`) and **DOMPurify** (`purify.min.js`) into `js/vendor/`.
2. Replace the `mini-md.js` script tag in `flow.html` with:

```html
<script src="js/vendor/marked.umd.js"></script>
<script src="js/vendor/purify.min.js"></script>
<script src="js/flow.js"></script>
```

`js/flow.js` automatically detects `window.marked` and `window.DOMPurify` and sanitizes all HTML before rendering.

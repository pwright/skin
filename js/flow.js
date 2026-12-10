(function () {
  "use strict";

  var SVG_NS = "http://www.w3.org/2000/svg";
  var PLAY_INTERVAL_MS = 3500;

  var HUES = {
    source:     { label: "Source",     fill: "#eff6ff", stroke: "#3b82f6", text: "#1e3a8a" },
    mirror:     { label: "Infra",      fill: "#f1f5f9", stroke: "#64748b", text: "#1e293b" },
    analysis:   { label: "Analysis",   fill: "#fffbeb", stroke: "#d97706", text: "#78350f" },
    matched:    { label: "Matched",    fill: "#ecfdf5", stroke: "#10b981", text: "#065f46" },
    gap:        { label: "Gap",        fill: "#fff7ed", stroke: "#ea580c", text: "#9a3412" },
    excluded:   { label: "Excluded",   fill: "#ffffff", stroke: "#2563eb", text: "#1d4ed8" },
    downstream: { label: "Downstream", fill: "#f5f3ff", stroke: "#7c3aed", text: "#4c1d95" },
    review:     { label: "Review",     fill: "#f0fdfa", stroke: "#0d9488", text: "#115e59" },
    action:     { label: "Action",     fill: "#fef2f2", stroke: "#dc2626", text: "#991b1b" }
  };

  var EDGE_COLORS = {
    flow: "#64748b",
    matched: "#10b981",
    gap: "#ea580c"
  };

  var NODES = [
    {
      id: "ingest",
      step: 1,
      x: 20, y: 155, w: 145, h: 76,
      hue: "source",
      shortTitle: "Source Ingest",
      stack: "Git Hooks · OpenAPI · Schema Repo",
      tagline: "Pull canonical specs and release changelogs from upstream systems.",
      narration: "Step 1: Upstream specs enter the pipeline as immutable versioned snapshots.",
      mdFile: "content/ingest.md"
    },
    {
      id: "normalize",
      step: 2,
      x: 205, y: 155, w: 145, h: 76,
      hue: "mirror",
      shortTitle: "Normalize Mirror",
      stack: "CLI Parser · JSON Schema",
      tagline: "Convert raw upstream artifacts into a uniform internal representation.",
      narration: "Step 2: Tooling strips formatting noise so diffs compare meaning, not whitespace.",
      mdFile: "content/normalize.md"
    },
    {
      id: "analyze",
      step: 3,
      x: 390, y: 155, w: 145, h: 76,
      hue: "analysis",
      shortTitle: "Diff & Classify",
      stack: "Diff Engine · Policy Rules",
      tagline: "Compare normalized snapshots against published docs and route each delta.",
      narration: "Step 3: Every detected change branches into Matched, Gap, or Review.",
      mdFile: "content/analyze.md"
    },
    {
      id: "matched",
      step: 4,
      x: 595, y: 35, w: 150, h: 72,
      hue: "matched",
      shortTitle: "Verified Match",
      stack: "Automated Checks · CI Gate",
      tagline: "Confirm documentation already aligns with upstream behavior.",
      narration: "Step 4: Passing items carry forward automatically without writer intervention.",
      mdFile: "content/matched.md"
    },
    {
      id: "gaps",
      step: 5,
      x: 595, y: 157, w: 150, h: 72,
      hue: "gap",
      shortTitle: "Detected Gaps",
      stack: "Issue Tracker · Drift Report",
      tagline: "Flag missing endpoints, deprecated fields, and undocumented behavior.",
      narration: "Step 5: Unmatched changes generate structured work items before release.",
      mdFile: "content/gaps.md"
    },
    {
      id: "review",
      step: 6,
      x: 595, y: 279, w: 150, h: 72,
      hue: "review",
      shortTitle: "Editorial Review",
      stack: "Pull Request · Subject Experts",
      tagline: "Author fixes for flagged gaps and verify technical accuracy.",
      narration: "Step 6: Writers and engineers sign off on new or updated Markdown prose.",
      mdFile: "content/review.md"
    },
    {
      id: "publish",
      step: 7,
      x: 805, y: 155, w: 150, h: 76,
      hue: "downstream",
      shortTitle: "Static Publish",
      stack: "GitHub Pages · Markdown Assets",
      tagline: "Ship approved static pages and Markdown files directly to readers.",
      narration: "Step 7: GitHub Pages serves the updated site over HTTPS with zero build step.",
      mdFile: "content/publish.md"
    }
  ];

  var EDGES = [
    { from: "ingest",    to: "normalize", kind: "flow",    label: "raw spec",   d: "M 165 193 C 185 193 185 193 205 193" },
    { from: "normalize", to: "analyze",   kind: "flow",    label: "normalized", d: "M 350 193 C 370 193 370 193 390 193" },
    { from: "analyze",   to: "matched",   kind: "matched", label: "auto-pass",  d: "M 535 180 C 565 180 565 71 595 71" },
    { from: "analyze",   to: "gaps",      kind: "gap",     label: "flagged",    d: "M 535 193 C 565 193 565 193 595 193" },
    { from: "analyze",   to: "review",    kind: "flow",    label: "queued",     d: "M 535 206 C 565 206 565 315 595 315" },
    { from: "gaps",      to: "review",    kind: "gap",     label: "work item",  labelDx: 8, d: "M 670 229 C 670 254 670 254 670 279" },
    { from: "matched",   to: "publish",   kind: "matched", label: "approved",   d: "M 745 71 C 775 71 775 180 805 180" },
    { from: "review",    to: "publish",   kind: "flow",    label: "signed off", d: "M 745 315 C 775 315 775 206 805 206" }
  ];

  // State
  var selectedIndex = 0;
  var playTimer = null;
  var markdownCache = new Map();
  var nodeElements = new Map();
  var edgeElements = [];

  // DOM refs
  var canvasEl = document.getElementById("usd-flow-canvas");
  var legendEl = document.getElementById("usd-flow-legend");
  var narrationEl = document.getElementById("usd-flow-narration");
  var kickerEl = document.getElementById("usd-flow-kicker");
  var titleEl = document.getElementById("usd-flow-title");
  var taglineEl = document.getElementById("usd-flow-tagline");
  var bodyEl = document.getElementById("usd-flow-body");
  var counterEl = document.getElementById("usd-flow-counter");
  var prevBtn = document.getElementById("usd-flow-prev");
  var nextBtn = document.getElementById("usd-flow-next");
  var playBtn = document.getElementById("usd-flow-play");

  function cubicMidpoint(d) {
    var nums = d.replace(/[MC]/g, "").trim().split(/[\s,]+/).map(Number);
    var mt = 0.5;
    var t = 0.5;
    return {
      x: mt*mt*mt*nums[0] + 3*mt*mt*t*nums[2] + 3*mt*t*t*nums[4] + t*t*t*nums[6],
      y: mt*mt*mt*nums[1] + 3*mt*mt*t*nums[3] + 3*mt*t*t*nums[5] + t*t*t*nums[7]
    };
  }

  function svgEl(tag, attrs) {
    var el = document.createElementNS(SVG_NS, tag);
    if (attrs) {
      Object.keys(attrs).forEach(function (k) {
        el.setAttribute(k, String(attrs[k]));
      });
    }
    return el;
  }

  function buildDiagram() {
    var svg = svgEl("svg", {
      viewBox: "0 0 975 385",
      class: "usd-flow-svg",
      role: "img",
      "aria-label": "Interactive architecture flow diagram"
    });

    // Arrowhead markers
    var defs = svgEl("defs");
    Object.keys(EDGE_COLORS).forEach(function (kind) {
      var marker = svgEl("marker", {
        id: "usd-arrow-" + kind,
        viewBox: "0 0 10 10",
        refX: 8.5,
        refY: 5,
        markerWidth: 6,
        markerHeight: 6,
        orient: "auto-start-reverse"
      });
      var tip = svgEl("path", {
        d: "M 0 1.5 L 9 5 L 0 8.5 z",
        fill: EDGE_COLORS[kind]
      });
      marker.appendChild(tip);
      defs.appendChild(marker);
    });
    svg.appendChild(defs);

    // Edges layer
    var edgesGroup = svgEl("g", { class: "usd-flow-edges" });
    var labelsGroup = svgEl("g", { class: "usd-flow-edge-labels", "aria-hidden": "true" });
    EDGES.forEach(function (edge) {
      var path = svgEl("path", {
        d: edge.d,
        class: "usd-flow-edge",
        stroke: EDGE_COLORS[edge.kind] || EDGE_COLORS.flow,
        "marker-end": "url(#usd-arrow-" + (edge.kind || "flow") + ")"
      });
      edgesGroup.appendChild(path);

      var labelEl = null;
      if (edge.label) {
        var mid = cubicMidpoint(edge.d);
        var dx = edge.labelDx || 0;
        var text = svgEl("text", {
          x: mid.x + dx,
          y: mid.y - 7,
          class: "usd-flow-edge-label",
          "text-anchor": dx ? "start" : "middle"
        });
        text.textContent = edge.label;
        labelsGroup.appendChild(text);
        labelEl = text;
      }

      edgeElements.push({ edge: edge, el: path, labelEl: labelEl });
    });
    svg.appendChild(edgesGroup);
    svg.appendChild(labelsGroup);

    // Nodes layer
    var nodesGroup = svgEl("g", { class: "usd-flow-nodes" });
    NODES.forEach(function (node, idx) {
      var palette = HUES[node.hue] || HUES.mirror;
      var g = svgEl("g", {
        class: "usd-flow-node",
        tabindex: "0",
        role: "button",
        "aria-label": "Step " + node.step + ": " + node.shortTitle
      });

      var ring = svgEl("rect", {
        class: "usd-flow-node-ring",
        x: node.x - 4,
        y: node.y - 4,
        width: node.w + 8,
        height: node.h + 8,
        rx: 13
      });

      var rect = svgEl("rect", {
        class: "usd-flow-node-rect",
        x: node.x,
        y: node.y,
        width: node.w,
        height: node.h,
        rx: 10,
        fill: palette.fill,
        stroke: palette.stroke,
        "stroke-width": 2
      });

      var badge = svgEl("text", {
        x: node.x + 12,
        y: node.y + 22,
        fill: palette.stroke,
        "font-size": "11",
        "font-weight": "700",
        "letter-spacing": "0.04em"
      });
      badge.textContent = "STEP " + node.step;

      var title = svgEl("text", {
        x: node.x + 12,
        y: node.y + 46,
        fill: palette.text,
        "font-size": "14",
        "font-weight": "700"
      });
      title.textContent = node.shortTitle;

      var sub = svgEl("text", {
        x: node.x + 12,
        y: node.y + 63,
        fill: palette.text,
        "font-size": "10.5",
        opacity: "0.72"
      });
      sub.textContent = palette.label;

      g.appendChild(ring);
      g.appendChild(rect);
      g.appendChild(badge);
      g.appendChild(title);
      g.appendChild(sub);

      g.addEventListener("click", function () {
        stopPlay();
        selectNode(idx, true);
      });

      g.addEventListener("keydown", function (evt) {
        if (evt.key === "Enter" || evt.key === " ") {
          evt.preventDefault();
          stopPlay();
          selectNode(idx, true);
        }
      });

      nodesGroup.appendChild(g);
      nodeElements.set(node.id, g);
    });
    svg.appendChild(nodesGroup);

    canvasEl.textContent = "";
    canvasEl.appendChild(svg);
  }

  function buildLegend() {
    var seen = {};
    legendEl.textContent = "";

    NODES.forEach(function (node) {
      if (seen[node.hue]) return;
      seen[node.hue] = true;
      var palette = HUES[node.hue];
      if (!palette) return;

      var item = document.createElement("span");
      item.className = "usd-flow-legend-item";

      var swatch = document.createElement("span");
      swatch.className = "usd-flow-legend-swatch";
      swatch.style.backgroundColor = palette.fill;
      swatch.style.borderColor = palette.stroke;

      var label = document.createElement("span");
      label.textContent = palette.label;

      item.appendChild(swatch);
      item.appendChild(label);
      legendEl.appendChild(item);
    });
  }

  function clearElement(el) {
    while (el.firstChild) {
      el.removeChild(el.firstChild);
    }
  }

  function renderMarkdownInto(container, rawMarkdown) {
    clearElement(container);
    // Optional upgrade path: if vendored marked + DOMPurify are present, use them.
    if (window.marked && typeof window.marked.parse === "function" && window.DOMPurify && typeof window.DOMPurify.sanitize === "function") {
      container.innerHTML = window.DOMPurify.sanitize(window.marked.parse(rawMarkdown));
      return;
    }
    // Default path: zero-dependency safe DOM renderer (no innerHTML).
    if (window.MiniMd && typeof window.MiniMd.renderToFragment === "function") {
      container.appendChild(window.MiniMd.renderToFragment(rawMarkdown));
      return;
    }
    var pre = document.createElement("pre");
    pre.textContent = rawMarkdown;
    container.appendChild(pre);
  }

  function renderFetchError(container, node, err) {
    clearElement(container);
    var box = document.createElement("div");
    box.className = "usd-flow-error";

    var heading = document.createElement("strong");
    heading.textContent = "Could not load " + node.mdFile;
    box.appendChild(heading);

    var p = document.createElement("p");
    if (window.location.protocol === "file:") {
      p.textContent = "Browsers block fetch() on file:// URLs. Run a local static server from the project folder instead, such as ";
      var cmd = document.createElement("code");
      cmd.textContent = "python3 -m http.server 8000";
      p.appendChild(cmd);
      p.appendChild(document.createTextNode(", or deploy to GitHub Pages."));
    } else {
      p.textContent = "Request failed (" + (err && err.message ? err.message : "unknown error") + "). Confirm the Markdown file exists at that relative path.";
    }
    box.appendChild(p);
    container.appendChild(box);
  }

  function loadNodeMarkdown(node) {
    if (markdownCache.has(node.id)) {
      renderMarkdownInto(bodyEl, markdownCache.get(node.id));
      return;
    }

    clearElement(bodyEl);
    var loading = document.createElement("p");
    loading.className = "usd-flow-loading";
    loading.textContent = "Loading " + node.mdFile + "…";
    bodyEl.appendChild(loading);

    var requestedId = node.id;

    fetch(node.mdFile)
      .then(function (response) {
        if (!response.ok) {
          throw new Error("HTTP " + response.status);
        }
        return response.text();
      })
      .then(function (markdown) {
        markdownCache.set(requestedId, markdown);
        // Guard against race conditions if user already switched nodes
        if (NODES[selectedIndex].id === requestedId) {
          renderMarkdownInto(bodyEl, markdown);
        }
      })
      .catch(function (err) {
        if (NODES[selectedIndex].id === requestedId) {
          renderFetchError(bodyEl, node, err);
        }
      });
  }

  function selectNode(index, updateHash) {
    var total = NODES.length;
    selectedIndex = ((index % total) + total) % total;
    var node = NODES[selectedIndex];

    // Update diagram selection state
    nodeElements.forEach(function (el, id) {
      var isSelected = id === node.id;
      el.classList.toggle("is-selected", isSelected);
      el.setAttribute("aria-pressed", isSelected ? "true" : "false");
    });

    // Highlight connected edges
    edgeElements.forEach(function (item) {
      var touches = item.edge.from === node.id || item.edge.to === node.id;
      item.el.classList.toggle("is-highlighted", touches);
      item.el.classList.toggle("is-dimmed", !touches);
      if (item.labelEl) {
        item.labelEl.classList.toggle("is-highlighted", touches);
        item.labelEl.classList.toggle("is-dimmed", !touches);
      }
    });

    // Update header & inspector chrome (strictly textContent)
    counterEl.textContent = node.step + " / " + total;
    narrationEl.textContent = node.narration;
    kickerEl.textContent = "Step " + node.step + " of " + total + " · " + node.stack;
    titleEl.textContent = node.shortTitle;
    taglineEl.textContent = node.tagline;

    if (updateHash && window.history && window.history.replaceState) {
      window.history.replaceState(null, "", "#" + node.id);
    }

    loadNodeMarkdown(node);
  }

  function stopPlay() {
    if (playTimer !== null) {
      window.clearInterval(playTimer);
      playTimer = null;
    }
    playBtn.setAttribute("aria-pressed", "false");
    playBtn.textContent = "▶ Play";
  }

  function togglePlay() {
    if (playTimer !== null) {
      stopPlay();
      return;
    }
    playBtn.setAttribute("aria-pressed", "true");
    playBtn.textContent = "■ Stop";
    playTimer = window.setInterval(function () {
      selectNode(selectedIndex + 1, true);
    }, PLAY_INTERVAL_MS);
  }

  function bindControls() {
    prevBtn.addEventListener("click", function () {
      stopPlay();
      selectNode(selectedIndex - 1, true);
    });

    nextBtn.addEventListener("click", function () {
      stopPlay();
      selectNode(selectedIndex + 1, true);
    });

    playBtn.addEventListener("click", togglePlay);

    document.addEventListener("keydown", function (evt) {
      if (evt.target && (evt.target.tagName === "INPUT" || evt.target.tagName === "TEXTAREA")) {
        return;
      }
      if (evt.key === "ArrowRight") {
        stopPlay();
        selectNode(selectedIndex + 1, true);
      } else if (evt.key === "ArrowLeft") {
        stopPlay();
        selectNode(selectedIndex - 1, true);
      }
    });
  }

  function initialIndexFromHash() {
    var hash = window.location.hash.replace(/^#/, "");
    if (!hash) return 0;
    for (var i = 0; i < NODES.length; i += 1) {
      if (NODES[i].id === hash) return i;
    }
    return 0;
  }

  buildDiagram();
  buildLegend();
  bindControls();
  selectNode(initialIndexFromHash(), false);
})();

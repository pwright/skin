(function () {
  "use strict";

  var SVG_NS = "http://www.w3.org/2000/svg";
  var PLAY_INTERVAL_MS = 3500;

  var HUES = {
    source:     { label: "Client",      fill: "#eff6ff", stroke: "#3b82f6", text: "#1e3a8a" },
    mirror:     { label: "Infra",       fill: "#f1f5f9", stroke: "#64748b", text: "#1e293b" },
    mkl:        { label: "MKL",         fill: "#fef9c3", stroke: "#ca8a04", text: "#713f12" },
    strategy:   { label: "Strategy",    fill: "#fce7f3", stroke: "#db2777", text: "#831843" },
    routing:    { label: "Routing Key", fill: "#f0fdfa", stroke: "#0d9488", text: "#115e59" },
    connector:  { label: "Connector",   fill: "#fff7ed", stroke: "#ea580c", text: "#9a3412" },
    matched:    { label: "Workload",    fill: "#ecfdf5", stroke: "#10b981", text: "#065f46" },
    downstream: { label: "Network",     fill: "#f5f3ff", stroke: "#7c3aed", text: "#4c1d95" },
    skupper:    { label: "Router",      fill: "#dcfce7", stroke: "#16a34a", text: "#14532d" }
  };

  var EDGE_COLOR = "#f97316";

  // Layout (viewBox "0 0 1025 545"):
  //   Row 1 (y≈30):  Client application (left), MKL (center)
  //   Row 2 (y≈185): Routing Key A (left), Routing strategy (center), Routing Key B (right)
  //   Row 3 (y≈325): Workload A (far-left), Connector A (left), Connector B (right), Workload B (far-right)
  //   Row 4 (y≈445): Site (far-left), Skupper router (center), Inter-Site Link (far-right)

  var NODES = [
    {
      id: "sk2-site",
      step: 1,
      x: 20, y: 455, w: 120, h: 70,
      hue: "mirror",
      shortTitle: "Site",
      stack: "Kubernetes namespace · Docker network",
      tagline: "A logical network boundary where Skupper is deployed.",
      narration: "Step 1: A site is an isolated network boundary — every Skupper component runs inside one.",
      mdFile: "content/sk2-site.md"
    },
    {
      id: "sk2-router",
      step: 2,
      x: 415, y: 445, w: 165, h: 70,
      hue: "skupper",
      shortTitle: "Skupper router",
      stack: "skupper-router · AMQP 1.0",
      tagline: "The core data-plane process that forwards traffic between services.",
      narration: "Step 2: Every site runs one Skupper router; it handles all inter-site message routing via AMQP 1.0.",
      mdFile: "content/sk2-router.md"
    },
    {
      id: "sk2-link",
      step: 3,
      x: 840, y: 455, w: 165, h: 70,
      hue: "downstream",
      shortTitle: "Inter-Site Link",
      stack: "mTLS · skupper token",
      tagline: "A secure tunnel connecting two Skupper routers across network boundaries.",
      narration: "Step 3: An Inter-Site Link is an mTLS tunnel between two routers, established from a one-time token.",
      mdFile: "content/sk2-link.md"
    },
    {
      id: "sk2-client",
      step: 4,
      x: 20, y: 55, w: 155, h: 70,
      hue: "source",
      shortTitle: "Client application",
      stack: "Any language · Any protocol",
      tagline: "An application that initiates a connection to the MKL endpoint.",
      narration: "Step 4: The client connects to the MKL's local endpoint — it needs no Skupper SDK or awareness.",
      mdFile: "content/sk2-client.md"
    },
    {
      id: "sk2-mkl",
      step: 5,
      x: 445, y: 30, w: 185, h: 80,
      hue: "mkl",
      shortTitle: "MultiKeyListener (MKL)",
      stack: "skupper listener · multiple routing keys",
      tagline: "One endpoint that listens for connections across multiple routing keys.",
      narration: "Step 5: The MultiKeyListener (MKL) exposes a single local endpoint and can serve multiple routing keys using a configurable routing strategy.",
      mdFile: "content/sk2-mkl.md"
    },
    {
      id: "sk2-strategy",
      step: 6,
      x: 445, y: 190, w: 185, h: 70,
      hue: "strategy",
      shortTitle: "Routing strategy",
      stack: "priority · weighted",
      tagline: "Selects a routing key per connection using priority or weighted rules.",
      narration: "Step 6: The routing strategy decides which routing key — and therefore which Connector — handles each incoming connection.",
      mdFile: "content/sk2-strategy.md"
    },
    {
      id: "sk2-keya",
      step: 7,
      x: 200, y: 185, w: 145, h: 70,
      hue: "routing",
      shortTitle: "Routing Key A",
      stack: "string identifier · shared name",
      tagline: "Pairs the MKL with Connector A across sites.",
      narration: "Step 7: Routing Key A is a shared string — the MKL listens for it, and Connector A declares it on the other side.",
      mdFile: "content/sk2-keya.md"
    },
    {
      id: "sk2-keyb",
      step: 8,
      x: 680, y: 185, w: 145, h: 70,
      hue: "routing",
      shortTitle: "Routing Key B",
      stack: "string identifier · shared name",
      tagline: "Pairs the MKL with Connector B across sites.",
      narration: "Step 8: Routing Key B works the same way as Key A but routes traffic to a different Connector and workload.",
      mdFile: "content/sk2-keyb.md"
    },
    {
      id: "sk2-connA",
      step: 9,
      x: 215, y: 325, w: 145, h: 70,
      hue: "connector",
      shortTitle: "Connector A",
      stack: "skupper connector · selector",
      tagline: "Binds Routing Key A to Workload A and forwards traffic to it.",
      narration: "Step 9: Connector A watches for traffic arriving with Routing Key A and forwards each connection to Workload A.",
      mdFile: "content/sk2-connA.md"
    },
    {
      id: "sk2-connB",
      step: 10,
      x: 600, y: 325, w: 145, h: 70,
      hue: "connector",
      shortTitle: "Connector B",
      stack: "skupper connector · selector",
      tagline: "Binds Routing Key B to Workload B and forwards traffic to it.",
      narration: "Step 10: Connector B does the same for Routing Key B — traffic selected by the strategy for key B lands here.",
      mdFile: "content/sk2-connB.md"
    },
    {
      id: "sk2-wlA",
      step: 11,
      x: 20, y: 325, w: 130, h: 70,
      hue: "matched",
      shortTitle: "Workload A",
      stack: "Pod · Service · container",
      tagline: "The application that receives connections forwarded by Connector A.",
      narration: "Step 11: Workload A receives traffic exactly as it would from a local caller — no Skupper awareness required.",
      mdFile: "content/sk2-wlA.md"
    },
    {
      id: "sk2-wlB",
      step: 12,
      x: 840, y: 325, w: 145, h: 70,
      hue: "matched",
      shortTitle: "Workload B",
      stack: "Pod · Service · container",
      tagline: "The application that receives connections forwarded by Connector B.",
      narration: "Step 12: Workload B receives traffic from Connector B — it too is unmodified and unaware of the Skupper layer.",
      mdFile: "content/sk2-wlB.md"
    }
  ];

  // Node key edge points (derived from x/y/w/h above):
  //   sk2-client  right=(175,90)
  //   sk2-mkl     left=(445,70)  bottom-left=(490,110)  bottom-center=(537,110)  bottom-right=(595,110)
  //   sk2-strategy top=(532,190) left=(445,225) right=(630,225)
  //   sk2-keya    top=(272,185)  right=(345,220)  bottom=(272,255)
  //   sk2-keyb    top=(752,185)  left=(680,220)   bottom=(752,255)
  //   sk2-connA   top=(287,325)  left=(215,360)   bottom=(287,395)
  //   sk2-connB   top=(672,325)  right=(745,360)  bottom=(672,395)
  //   sk2-wlA     right=(150,360)
  //   sk2-wlB     left=(840,360)
  //   sk2-site    right=(140,490)
  //   sk2-router  left=(415,480) right=(580,480) top=(497,445)
  //   sk2-link    left=(840,490)

  var EDGES = [
    {
      from: "sk2-client", to: "sk2-mkl",
      kind: "flow", label: "connects to",
      d: "M 175 90 C 310 90 310 70 445 70"
    },
    {
      from: "sk2-mkl", to: "sk2-keya",
      kind: "flow", label: "listens for (key A)",
      d: "M 490 110 C 490 147 272 147 272 185"
    },
    {
      from: "sk2-mkl", to: "sk2-keyb",
      kind: "flow", label: "listens for (key B)",
      d: "M 595 110 C 595 147 752 147 752 185"
    },
    {
      from: "sk2-mkl", to: "sk2-strategy",
      kind: "flow", label: "",
      dashed: true,
      d: "M 537 110 C 537 150 532 150 532 190"
    },
    {
      from: "sk2-strategy", to: "sk2-keya",
      kind: "flow", label: "",
      dashed: true,
      d: "M 445 225 C 395 225 395 220 345 220"
    },
    {
      from: "sk2-strategy", to: "sk2-keyb",
      kind: "flow", label: "",
      dashed: true,
      d: "M 630 225 C 655 225 655 220 680 220"
    },
    {
      from: "sk2-keya", to: "sk2-connA",
      kind: "flow", label: "uses routing key",
      d: "M 272 255 C 272 290 287 290 287 325"
    },
    {
      from: "sk2-keyb", to: "sk2-connB",
      kind: "flow", label: "uses routing key",
      d: "M 752 255 C 752 290 672 290 672 325"
    },
    {
      from: "sk2-connA", to: "sk2-wlA",
      kind: "flow", label: "targets",
      d: "M 215 360 C 182 360 182 360 150 360"
    },
    {
      from: "sk2-connB", to: "sk2-wlB",
      kind: "flow", label: "targets",
      d: "M 745 360 C 792 360 792 360 840 360"
    },
    {
      from: "sk2-connA", to: "sk2-router",
      kind: "flow", label: "forwards matching traffic to",
      d: "M 287 395 C 287 420 450 420 450 445"
    },
    {
      from: "sk2-connB", to: "sk2-router",
      kind: "flow", label: "forwards matching traffic to",
      d: "M 672 395 C 672 420 545 420 545 445"
    },
    {
      from: "sk2-mkl", to: "sk2-router",
      kind: "flow", label: "implements endpoint for",
      d: "M 460 110 C 400 220 400 380 415 480"
    },
    {
      from: "sk2-site", to: "sk2-router",
      kind: "flow", label: "has router",
      d: "M 140 490 C 277 490 277 480 415 480"
    },
    {
      from: "sk2-router", to: "sk2-link",
      kind: "flow", label: "communicates across sites via",
      d: "M 580 480 C 710 480 710 490 840 490"
    }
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
      viewBox: "0 0 1025 545",
      class: "usd-flow-svg",
      role: "img",
      "aria-label": "Skupper MultiKeyListener network diagram"
    });

    var defs = svgEl("defs");
    var marker = svgEl("marker", {
      id: "usd-arrow-flow",
      viewBox: "0 0 10 10",
      refX: 8.5,
      refY: 5,
      markerWidth: 6,
      markerHeight: 6,
      orient: "auto-start-reverse"
    });
    var tip = svgEl("path", { d: "M 0 1.5 L 9 5 L 0 8.5 z", fill: EDGE_COLOR });
    marker.appendChild(tip);
    defs.appendChild(marker);
    svg.appendChild(defs);

    var edgesGroup = svgEl("g", { class: "usd-flow-edges" });
    var labelsGroup = svgEl("g", { class: "usd-flow-edge-labels", "aria-hidden": "true" });

    EDGES.forEach(function (edge) {
      var path = svgEl("path", {
        d: edge.d,
        class: "usd-flow-edge",
        stroke: EDGE_COLOR,
        "marker-end": "url(#usd-arrow-flow)"
      });
      if (edge.dashed) {
        path.setAttribute("stroke-dasharray", "5 4");
      }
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
        "font-size": "13",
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
    while (el.firstChild) { el.removeChild(el.firstChild); }
  }

  function renderMarkdownInto(container, rawMarkdown) {
    clearElement(container);
    if (window.marked && typeof window.marked.parse === "function" && window.DOMPurify && typeof window.DOMPurify.sanitize === "function") {
      container.innerHTML = window.DOMPurify.sanitize(window.marked.parse(rawMarkdown));
      return;
    }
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
        if (!response.ok) { throw new Error("HTTP " + response.status); }
        return response.text();
      })
      .then(function (markdown) {
        markdownCache.set(requestedId, markdown);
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

    nodeElements.forEach(function (el, id) {
      var isSelected = id === node.id;
      el.classList.toggle("is-selected", isSelected);
      el.setAttribute("aria-pressed", isSelected ? "true" : "false");
    });

    edgeElements.forEach(function (item) {
      var touches = item.edge.from === node.id || item.edge.to === node.id;
      item.el.classList.toggle("is-highlighted", touches);
      item.el.classList.toggle("is-dimmed", !touches);
      if (item.labelEl) {
        item.labelEl.classList.toggle("is-highlighted", touches);
        item.labelEl.classList.toggle("is-dimmed", !touches);
      }
    });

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
    if (playTimer !== null) { stopPlay(); return; }
    playBtn.setAttribute("aria-pressed", "true");
    playBtn.textContent = "■ Stop";
    playTimer = window.setInterval(function () {
      selectNode(selectedIndex + 1, true);
    }, PLAY_INTERVAL_MS);
  }

  function bindControls() {
    prevBtn.addEventListener("click", function () { stopPlay(); selectNode(selectedIndex - 1, true); });
    nextBtn.addEventListener("click", function () { stopPlay(); selectNode(selectedIndex + 1, true); });
    playBtn.addEventListener("click", togglePlay);

    document.addEventListener("keydown", function (evt) {
      if (evt.target && (evt.target.tagName === "INPUT" || evt.target.tagName === "TEXTAREA")) return;
      if (evt.key === "ArrowRight") { stopPlay(); selectNode(selectedIndex + 1, true); }
      else if (evt.key === "ArrowLeft") { stopPlay(); selectNode(selectedIndex - 1, true); }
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

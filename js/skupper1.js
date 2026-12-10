(function () {
  "use strict";

  var SVG_NS = "http://www.w3.org/2000/svg";
  var PLAY_INTERVAL_MS = 3500;

  var HUES = {
    source:     { label: "Client",    fill: "#eff6ff", stroke: "#3b82f6", text: "#1e3a8a" },
    mirror:     { label: "Infra",     fill: "#f1f5f9", stroke: "#64748b", text: "#1e293b" },
    analysis:   { label: "Listener",  fill: "#fffbeb", stroke: "#d97706", text: "#78350f" },
    review:     { label: "Policy",    fill: "#f0fdfa", stroke: "#0d9488", text: "#115e59" },
    gap:        { label: "Connector", fill: "#fff7ed", stroke: "#ea580c", text: "#9a3412" },
    matched:    { label: "Workload",  fill: "#ecfdf5", stroke: "#10b981", text: "#065f46" },
    downstream: { label: "Network",   fill: "#f5f3ff", stroke: "#7c3aed", text: "#4c1d95" },
    skupper:    { label: "Router",    fill: "#dcfce7", stroke: "#16a34a", text: "#14532d" }
  };

  var EDGE_COLORS = {
    flow: "#f97316"
  };

  // Layout (viewBox "0 0 1010 420"):
  //   Top row    (y≈70):  Routing Key, workload
  //   Middle row (y≈190): Client application, Listener, Connector
  //   Bottom row (y≈320): site, Skupper router, Inter-Site Link

  var NODES = [
    {
      id: "sk-site",
      step: 1,
      x: 15, y: 330, w: 120, h: 70,
      hue: "mirror",
      shortTitle: "site",
      stack: "Kubernetes namespace · Docker network",
      tagline: "A logical network boundary where Skupper is deployed.",
      narration: "Step 1: A site is an isolated network — a namespace or Docker network — that participates in the Skupper application network.",
      mdFile: "content/sk-site.md"
    },
    {
      id: "sk-router",
      step: 2,
      x: 260, y: 320, w: 165, h: 70,
      hue: "skupper",
      shortTitle: "Skupper router",
      stack: "skupper-router · AMQP 1.0",
      tagline: "The core data-plane process that forwards traffic between services.",
      narration: "Step 2: Every site runs one Skupper router; it handles all inter-site message routing via AMQP 1.0.",
      mdFile: "content/sk-router.md"
    },
    {
      id: "sk-link",
      step: 3,
      x: 620, y: 330, w: 165, h: 70,
      hue: "downstream",
      shortTitle: "Inter-Site Link",
      stack: "mTLS · skupper token",
      tagline: "A secure tunnel connecting two Skupper routers across network boundaries.",
      narration: "Step 3: An Inter-Site Link is a mutual-TLS connection formed from a one-time token; it bridges two routers across any network boundary.",
      mdFile: "content/sk-link.md"
    },
    {
      id: "sk-client",
      step: 4,
      x: 15, y: 190, w: 155, h: 70,
      hue: "source",
      shortTitle: "Client application",
      stack: "Any language · Any protocol",
      tagline: "An application that initiates a connection to an exposed service.",
      narration: "Step 4: The client application connects to a local Listener as if the target service were running in the same site.",
      mdFile: "content/sk-client.md"
    },
    {
      id: "sk-listener",
      step: 5,
      x: 200, y: 190, w: 145, h: 70,
      hue: "analysis",
      shortTitle: "Listener",
      stack: "skupper listener · local port",
      tagline: "Exposes a virtual service endpoint on a local host and port.",
      narration: "Step 5: The Listener binds a local address; any connection to it is forwarded through the router to the matching Connector.",
      mdFile: "content/sk-listener.md"
    },
    {
      id: "sk-routingkey",
      step: 6,
      x: 390, y: 70, w: 145, h: 70,
      hue: "review",
      shortTitle: "Routing Key",
      stack: "string identifier · shared name",
      tagline: "The shared name that pairs a Listener with its Connector across sites.",
      narration: "Step 6: The Routing Key is a string both the Listener and Connector declare; the router uses it to stitch the two ends together.",
      mdFile: "content/sk-routingkey.md"
    },
    {
      id: "sk-connector",
      step: 7,
      x: 580, y: 190, w: 145, h: 70,
      hue: "gap",
      shortTitle: "Connector",
      stack: "skupper connector · selector",
      tagline: "Binds a routing key to a local workload and forwards traffic to it.",
      narration: "Step 7: The Connector watches for traffic arriving with its routing key and forwards it to the target workload pod or service.",
      mdFile: "content/sk-connector.md"
    },
    {
      id: "sk-workload",
      step: 8,
      x: 840, y: 70, w: 145, h: 70,
      hue: "matched",
      shortTitle: "workload",
      stack: "Pod · Service · container",
      tagline: "The actual application that receives the forwarded connection.",
      narration: "Step 8: The workload is an ordinary pod or service — it receives traffic exactly as it would from a local caller, with no Skupper awareness required.",
      mdFile: "content/sk-workload.md"
    }
  ];

  var EDGES = [
    {
      from: "sk-client", to: "sk-listener",
      kind: "flow", label: "connects to",
      d: "M 170 225 C 185 225 185 225 200 225"
    },
    {
      from: "sk-listener", to: "sk-routingkey",
      kind: "flow", label: "uses routing key",
      d: "M 272 190 C 272 155 462 140 462 140"
    },
    {
      from: "sk-routingkey", to: "sk-connector",
      kind: "flow", label: "uses routing key",
      d: "M 462 140 C 462 165 652 165 652 190"
    },
    {
      from: "sk-connector", to: "sk-workload",
      kind: "flow", label: "targets",
      d: "M 725 215 C 782 215 782 105 840 105"
    },
    {
      from: "sk-site", to: "sk-router",
      kind: "flow", label: "has router",
      d: "M 135 365 C 197 365 197 355 260 355"
    },
    {
      from: "sk-listener", to: "sk-router",
      kind: "flow", label: "implements endpoint for",
      d: "M 272 260 C 272 290 310 290 310 320"
    },
    {
      from: "sk-connector", to: "sk-router",
      kind: "flow", label: "forwards matching traffic to",
      d: "M 652 260 C 652 295 380 295 380 320"
    },
    {
      from: "sk-router", to: "sk-link",
      kind: "flow", label: "communicates across sites via",
      d: "M 425 355 C 522 355 522 365 620 365"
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
      viewBox: "0 0 1010 420",
      class: "usd-flow-svg",
      role: "img",
      "aria-label": "Skupper network model diagram"
    });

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

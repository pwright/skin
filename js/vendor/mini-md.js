/* mini-md.js — Zero-dependency safe DOM Markdown renderer (classic script, no innerHTML)
 * Supports: headings (#..####), paragraphs, blockquotes (>), unordered/ordered lists,
 * fenced code blocks (```), horizontal rules (---), inline **bold**, *italic*, `code`, and safe [links](url).
 */
(function (global) {
  "use strict";

  function isSafeHref(url) {
    var trimmed = url.trim();
    if (!trimmed) return false;
    if (trimmed.indexOf("https://") === 0 || trimmed.indexOf("http://") === 0) return true;
    if (trimmed.indexOf("#") === 0 || trimmed.indexOf("./") === 0 || trimmed.indexOf("../") === 0) return true;
    if (/^[a-zA-Z0-9/_.-]+$/.test(trimmed)) return true;
    return false;
  }

  function appendInline(parent, text) {
    var tokenRe = /(`[^`]+`|\*\*[^*]+\*\*|\*[^*]+\*|\[[^\]]+\]\([^)]+\))/g;
    var lastIndex = 0;
    var match;

    while ((match = tokenRe.exec(text)) !== null) {
      if (match.index > lastIndex) {
        parent.appendChild(document.createTextNode(text.slice(lastIndex, match.index)));
      }
      var token = match[0];

      if (token.charAt(0) === "`") {
        var code = document.createElement("code");
        code.textContent = token.slice(1, -1);
        parent.appendChild(code);
      } else if (token.slice(0, 2) === "**") {
        var strong = document.createElement("strong");
        appendInline(strong, token.slice(2, -2));
        parent.appendChild(strong);
      } else if (token.charAt(0) === "*") {
        var em = document.createElement("em");
        appendInline(em, token.slice(1, -1));
        parent.appendChild(em);
      } else if (token.charAt(0) === "[") {
        var parts = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(token);
        if (parts && isSafeHref(parts[2])) {
          var a = document.createElement("a");
          a.textContent = parts[1];
          a.setAttribute("href", parts[2].trim());
          if (/^https?:\/\//.test(parts[2].trim())) {
            a.setAttribute("target", "_blank");
            a.setAttribute("rel", "noopener noreferrer");
          }
          parent.appendChild(a);
        } else {
          parent.appendChild(document.createTextNode(token));
        }
      }

      lastIndex = tokenRe.lastIndex;
    }

    if (lastIndex < text.length) {
      parent.appendChild(document.createTextNode(text.slice(lastIndex)));
    }
  }

  function renderToFragment(markdown) {
    var frag = document.createDocumentFragment();
    var lines = String(markdown || "").replace(/\r\n?/g, "\n").split("\n");
    var i = 0;

    while (i < lines.length) {
      var line = lines[i];
      var trimmed = line.trim();

      if (!trimmed) {
        i += 1;
        continue;
      }

      // Fenced code block
      if (trimmed.indexOf("```") === 0) {
        var codeLines = [];
        i += 1;
        while (i < lines.length && lines[i].trim().indexOf("```") !== 0) {
          codeLines.push(lines[i]);
          i += 1;
        }
        if (i < lines.length) i += 1;
        var pre = document.createElement("pre");
        var codeEl = document.createElement("code");
        codeEl.textContent = codeLines.join("\n");
        pre.appendChild(codeEl);
        frag.appendChild(pre);
        continue;
      }

      // Horizontal rule
      if (/^([-*_])\1{2,}$/.test(trimmed)) {
        frag.appendChild(document.createElement("hr"));
        i += 1;
        continue;
      }

      // Heading (# to ####)
      var headingMatch = /^(#{1,4})\s+(.+)$/.exec(trimmed);
      if (headingMatch) {
        var level = headingMatch[1].length;
        var heading = document.createElement("h" + level);
        appendInline(heading, headingMatch[2].trim());
        frag.appendChild(heading);
        i += 1;
        continue;
      }

      // Blockquote
      if (trimmed.indexOf(">") === 0) {
        var quoteLines = [];
        while (i < lines.length && lines[i].trim().indexOf(">") === 0) {
          quoteLines.push(lines[i].trim().replace(/^>\s?/, ""));
          i += 1;
        }
        var bq = document.createElement("blockquote");
        var bqP = document.createElement("p");
        appendInline(bqP, quoteLines.join(" "));
        bq.appendChild(bqP);
        frag.appendChild(bq);
        continue;
      }

      // Unordered list
      if (/^[-*+]\s+/.test(trimmed)) {
        var ul = document.createElement("ul");
        while (i < lines.length && /^[-*+]\s+/.test(lines[i].trim())) {
          var li = document.createElement("li");
          appendInline(li, lines[i].trim().replace(/^[-*+]\s+/, ""));
          ul.appendChild(li);
          i += 1;
        }
        frag.appendChild(ul);
        continue;
      }

      // Ordered list
      if (/^\d+\.\s+/.test(trimmed)) {
        var ol = document.createElement("ol");
        while (i < lines.length && /^\d+\.\s+/.test(lines[i].trim())) {
          var oli = document.createElement("li");
          appendInline(oli, lines[i].trim().replace(/^\d+\.\s+/, ""));
          ol.appendChild(oli);
          i += 1;
        }
        frag.appendChild(ol);
        continue;
      }

      // Paragraph (collect contiguous plain lines)
      var paraLines = [];
      while (
        i < lines.length &&
        lines[i].trim() &&
        lines[i].trim().indexOf("```") !== 0 &&
        !/^(#{1,4})\s+/.test(lines[i].trim()) &&
        lines[i].trim().indexOf(">") !== 0 &&
        !/^[-*+]\s+/.test(lines[i].trim()) &&
        !/^\d+\.\s+/.test(lines[i].trim()) &&
        !/^([-*_])\1{2,}$/.test(lines[i].trim())
      ) {
        paraLines.push(lines[i].trim());
        i += 1;
      }
      var p = document.createElement("p");
      appendInline(p, paraLines.join(" "));
      frag.appendChild(p);
    }

    return frag;
  }

  global.MiniMd = {
    renderToFragment: renderToFragment
  };
})(window);

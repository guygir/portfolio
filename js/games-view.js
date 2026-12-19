/* Game shelf view: draws window.GAME_MAP (js/games.js) as a star map on games.html. No network calls. */
(function () {
  "use strict";

  var games = window.GAMES, root = window.GAME_MAP;
  var map = document.getElementById("map");
  var panel = document.getElementById("panel");
  var picks = document.getElementById("picks");
  if (!Array.isArray(games) || !root) {
    panel.textContent = "The game list is missing or empty.";
    return;
  }

  function weight(w) { return w <= 1.5 ? "Very light" : w <= 2 ? "Light" : w <= 3 ? "Medium" : "Hard"; }
  var byTitle = {};
  games.forEach(function (g) { byTitle[g.title] = g; });

  function el(tag, cls, text) {
    var node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text != null) node.textContent = text;
    return node;
  }
  function svg(tag, attrs) {
    var node = document.createElementNS("http://www.w3.org/2000/svg", tag);
    Object.keys(attrs).forEach(function (k) { node.setAttribute(k, attrs[k]); });
    return node;
  }
  function range(a, unit) { return (a[0] === a[1] ? a[0] : a[0] + "–" + a[1]) + " " + unit; }

  /* ---------- Read the tree ---------- */
  var nodes = [], leaves = 0, maxDepth = 0;
  (function walk(n, parent, answer, depth) {
    n.parent = parent; n.answer = answer; n.depth = depth; n.leaf = !n.q;
    nodes.push(n);
    if (n.leaf) { n.u = leaves++; return; }
    maxDepth = Math.max(maxDepth, depth);
    /* Most forks are yes or no. A fork with "ways" has any number of answers. */
    n.kids = n.ways ? n.ways.map(function (w) { return { answer: w.a, say: w.say || w.a, to: w.to }; })
      : [{ answer: "yes", say: "Yes", to: n.yes }, { answer: "no", say: "No", to: n.no }];
    n.kids.forEach(function (k) { walk(k.to, n, k.answer, depth + 1); });
    n.u = (n.kids[0].to.u + n.kids[n.kids.length - 1].to.u) / 2;
  })(root, null, "", 0);

  var here = root;                       /* where you are standing */
  function trail(n) { var t = []; for (; n; n = n.parent) t.unshift(n); return t; }

  /* ---------- Draw ---------- */
  /* Wide screens show the whole map. Phones show one step at a time: the way you came,
     the fork you are on and its answers. */
  var mode = "whole";

  var wrap = document.getElementById("mapwrap");
  var narrow = window.matchMedia("(max-width: 700px)");
  var calm = window.matchMedia("(prefers-reduced-motion: reduce)");
  var lines = svg("svg", { viewBox: "0 0 100 100", preserveAspectRatio: "none", "aria-hidden": "true" });
  map.appendChild(lines);

  var shown = [], ends = 0, deep = 0, sideways = false, height = 440, tx = 0;

  /* Which part of the tree is on the map, and where each node sits across it. */
  function pick() {
    /* Step view (phones): only the way you came, the fork you are on, and its answers. */
    var base = root, path = mode === "step" ? trail(here) : null;
    shown = []; ends = 0; deep = 0;
    (function walk(n, d) {
      n.rel = d; n.end = n.leaf || (!!path && path.indexOf(n) === -1);
      shown.push(n);
      if (n.end) { n.v = ends++; return; }
      deep = Math.max(deep, d);
      var kids = n.kids.map(function (k) { return k.to; });
      if (path && n !== here) kids = kids.filter(function (k) { return path.indexOf(k) !== -1; });
      kids.forEach(function (k) { walk(k, d + 1); });
      n.v = (kids[0].v + kids[kids.length - 1].v) / 2;
    })(base, 0);
    return base;
  }

  /* Upright: the map runs top to bottom. Sideways (phones, big maps): left to right, names beside the stars. */
  function place(n) {
    var along = n.end ? 1 : n.rel / (deep + 1);
    var across = (n.v + 0.5) / ends;
    return sideways
      ? { x: 7 + along * 38, y: 3 + across * 94 }
      : { x: 2 + across * 96, y: 9 + along * (91 - 11000 / height) };
  }

  function draw() {
    mode = narrow.matches ? "step" : "whole";
    var base = pick();
    sideways = false;
    height = sideways ? Math.max(240, ends * 38) : Math.min(440, 190 + 50 * (deep + 1));
    map.classList.toggle("sideways", sideways);
    wrap.classList.toggle("pan", mode === "pan");
    map.style.height = height + "px";
    map.style.width = mode === "pan" ? Math.max(wrap.clientWidth - 48, ends * 86) + "px" : "";
    var tight = !sideways && map.offsetWidth / ends < 70;

    while (lines.firstChild) lines.removeChild(lines.firstChild);
    Array.prototype.slice.call(map.querySelectorAll("button, .way")).forEach(function (b) { b.remove(); });

    shown.forEach(function (n) {
      var p = place(n);
      n.pos = p; n.line = n.way = null;
      if (n !== base) {
        var a = n.parent.pos, d;
        if (sideways) { var mx = (a.x + p.x) / 2; d = "M" + a.x + "," + a.y + " C" + mx + "," + a.y + " " + mx + "," + p.y + " " + p.x + "," + p.y; }
        else { var my = (a.y + p.y) / 2; d = "M" + a.x + "," + a.y + " C" + a.x + "," + my + " " + p.x + "," + my + " " + p.x + "," + p.y; }
        n.line = svg("path", { d: d });
        lines.appendChild(n.line);
        n.way = el("span", "way", n.answer);
        /* On a many-way fork the labels sit nearer their own branch, so they don't pile up. */
        var f = n.parent.ways ? 0.78 : 0.5, g = n.parent.ways ? 0.5 : f;
        n.way.style.left = a.x + (p.x - a.x) * f + "%";
        n.way.style.top = a.y + (p.y - a.y) * g + "%";
        map.appendChild(n.way);
      }
      var b = el("button", n.leaf ? "star" + (tight && n.v % 2 ? " low" : "") : "fork" + (n.end ? " ahead" : ""));
      b.type = "button";
      b.style.left = p.x + "%";
      b.style.top = p.y + "%";
      b.appendChild(el("i"));
      var label = el("span", "name");
      if (n.leaf && n.name) { var nb = el("b", "", n.name); if (n.group) nb.insertBefore(el("em", "", n.group + ", "), nb.firstChild); label.appendChild(nb); label.appendChild(el("small", "", n.games.length + (n.games.length === 1 ? " game" : " games"))); }
      else if (n.leaf) n.games.forEach(function (t) { label.appendChild(el("b", "", t)); });
      else label.textContent = n.label || n.short || n.q;
      b.appendChild(label);
      b.setAttribute("aria-label", n.leaf ? "Go to " + n.games.join(" and ") : "Go to the question: " + n.q);
      b.addEventListener("click", function () { go(n); });
      n.button = b;
      map.appendChild(b);
    });
    mark();
    centre(false);
  }

  function mark() {
    var path = trail(here);
    shown.forEach(function (n) {
      var on = path.indexOf(n) !== -1;
      n.button.classList.toggle("on", on);
      n.button.classList.toggle("here", n === here);
      if (n === here) n.button.setAttribute("aria-current", "step"); else n.button.removeAttribute("aria-current");
      if (n.line) { n.line.classList.toggle("on", on); n.way.classList.toggle("on", on); }
    });
    /* Lit lines are drawn last so they sit on top of the faint ones. */
    path.forEach(function (n) { if (n.line && shown.indexOf(n) !== -1) lines.appendChild(n.line); });
  }

  /* ---------- Pan view: the map is wider than the page and slides under your finger ---------- */
  function clamp(t) {
    var W = map.offsetWidth, w = wrap.clientWidth;
    return W <= w ? (w - W) / 2 : Math.max(w - W - 24, Math.min(24, t));
  }
  function slide(t, smooth) {
    tx = t;
    map.classList.toggle("gliding", !!smooth && !calm.matches);
    map.style.transform = "translateX(" + tx + "px)";
  }
  function centre(smooth) {
    if (mode !== "pan") { map.style.transform = ""; return; }
    slide(clamp(wrap.clientWidth / 2 - here.pos.x / 100 * map.offsetWidth), smooth);
  }
  (function () {
    var from = null, moved = false;
    wrap.addEventListener("pointerdown", function (e) {
      if (mode !== "pan" || (e.pointerType === "mouse" && e.button !== 0)) return;
      from = { x: e.clientX, tx: tx }; moved = false;
    });
    window.addEventListener("pointermove", function (e) {
      if (!from) return;
      var dx = e.clientX - from.x;
      if (!moved && Math.abs(dx) < 6) return;
      moved = true;
      wrap.classList.add("dragging");
      slide(clamp(from.tx + dx), false);
    });
    function drop() { from = null; wrap.classList.remove("dragging"); }
    window.addEventListener("pointerup", drop);
    window.addEventListener("pointercancel", drop);
    /* A drag that ends on a star should not count as a click on it. */
    wrap.addEventListener("click", function (e) { if (moved) { e.stopPropagation(); e.preventDefault(); moved = false; } }, true);
  })();

  /* ---------- Panel ---------- */
  function link(text, href) {
    var a = el("a", "", text);
    a.href = href; a.target = "_blank"; a.rel = "noopener";
    return a;
  }
  function card(g) {
    var li = el("li", "game");
    if (g.img) {
      var frame = el("span", "box");
      var img = el("img");
      img.src = g.img; img.alt = g.title + " box"; img.loading = "lazy"; img.width = 92;
      frame.appendChild(img);
      li.appendChild(frame);
    }
    var text = el("div", "text");
    var name = el("h3");
    name.appendChild(el("span", "hl", g.title));
    text.appendChild(name);
    text.appendChild(el("p", "meta", range(g.players, "players") + " \u00b7 " + range(g.mins, "min") + " \u00b7 " + weight(g.weight)));
    text.appendChild(el("p", "about", g.about));
    if (g.video || g.bgg) {
      var links = el("p", "links");
      if (g.video) links.appendChild(link("How to play \u25b8", g.video));
      if (g.bgg) links.appendChild(link("On BoardGameGeek \u2197", "https://boardgamegeek.com/boardgame/" + g.bgg));
      text.appendChild(links);
    }
    li.appendChild(text);
    return li;
  }
  function action(text, cls, fn) {
    var b = el("button", cls, text);
    b.type = "button";
    b.addEventListener("click", fn);
    return b;
  }

  function show(focus) {
    var was = picks.offsetHeight;
    panel.textContent = "";
    picks.textContent = "";
    picks.style.height = "";
    var path = trail(here);
    if (path.length > 1) {
      var crumbs = el("p", "crumbs");
      path.slice(1).forEach(function (n) {
        var c = el("span", "", (n.parent.short || n.parent.q) + " ");
        c.appendChild(el("b", n.answer === "no" ? "no" : "yes", n.answer));
        crumbs.appendChild(c);
      });
      panel.appendChild(crumbs);
    }
    var first;
    if (here.leaf) {
      panel.appendChild(el("h2", "", here.games.length === 1 ? "Bring this one." : "Bring one of these."));
      var list = el("ul", "shelf");
      here.games.forEach(function (t) { if (byTitle[t]) list.appendChild(card(byTitle[t])); });
      picks.appendChild(list);
    } else {
      panel.appendChild(el("h2", "", here.q));
      var pick = el("p", here.ways ? "pick many" : "pick");
      here.kids.forEach(function (k) {
        var b = action(k.say, here.ways ? "way" : k.answer, function () { go(k.to, true); });
        if (!first) first = b;
        pick.appendChild(b);
      });
      panel.appendChild(pick);
    }
    if (here.parent) {
      var more = el("p", "more");
      more.appendChild(action("← Back", "", function () { go(here.parent, true); }));
      more.appendChild(action("Start over", "", function () { go(root, true); }));
      panel.appendChild(more);
      if (!first) first = more.firstChild;
    }
    panel.classList.remove("swap"); void panel.offsetWidth; panel.classList.add("swap");
    picks.classList.remove("swap"); void picks.offsetWidth; picks.classList.add("swap");
    /* Open or close the shelf by sliding, so the map moves down instead of jumping. */
    var now = picks.offsetHeight;
    if (was !== now && !calm.matches) {
      picks.style.height = was + "px";
      void picks.offsetWidth;
      picks.classList.add("sliding");
      picks.style.height = now + "px";
      clearTimeout(show.timer);
      show.timer = setTimeout(function () { picks.classList.remove("sliding"); picks.style.height = ""; }, 520);
    }
    if (focus && first) first.focus({ preventScroll: true });
  }

  function go(n, focus) {
    here = n;
    if (mode === "step") draw(); else { mark(); centre(true); }
    show(focus);
  }

  draw();
  show(false);
  if (narrow.addEventListener) narrow.addEventListener("change", draw); else narrow.addListener(draw);
  window.addEventListener("resize", function () { if (mode === "pan") draw(); });
})();

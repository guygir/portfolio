/* Cards view: renders window.CARDS (js/cards.js) on cards.html. No network calls of its own. */
(function () {
  "use strict";

  var data = window.CARDS;
  var grid = document.getElementById("grid");
  var showing = document.getElementById("showing");
  if (!data || !Array.isArray(data.cards) || !data.cards.length) {
    showing.textContent = "The card snapshot is missing or empty.";
    return;
  }

  var cards = data.cards;
  var state = { set: "", sort: "value" };

  var usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });
  function money(n) { return usd.format(n); }
  function value(c) { return c.price * c.qty; }
  function sum(list, fn) { return list.reduce(function (t, c) { return t + fn(c); }, 0); }
  function plural(n, word) { return n + " " + word + (n === 1 ? "" : "s"); }

  function el(tag, cls, text) {
    var node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text != null) node.textContent = text;
    return node;
  }

  function niceDate(iso) {
    var p = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || "");
    if (!p) return iso || "";
    var months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    return Number(p[3]) + " " + months[Number(p[2]) - 1] + " " + p[1];
  }

  /* ---------- Header ---------- */
  var copies = sum(cards, function (c) { return c.qty; });
  var pf = data.portfolio;
  document.getElementById("stat-total").textContent = money(pf ? pf.value : sum(cards, value));
  var count = document.getElementById("stat-count");
  count.textContent = String(pf ? pf.cards : cards.length);
  var note = [];
  if (pf && pf.sealed) note.push("plus " + pf.sealed + " sealed");
  if (pf && cards.length < pf.cards + (pf.sealed || 0)) note.push("top " + cards.length + " shown");
  if (pf) { if (note.length) count.appendChild(el("small", "", note.join(" · "))); }
  else if (copies !== cards.length) count.appendChild(el("small", "", copies + " with duplicates"));
  document.getElementById("stat-date").textContent = niceDate(data.updated);
  document.getElementById("stats").hidden = false;
  document.getElementById("foot-note").textContent =
    "Market prices from " + (data.source || "the source") + ", refreshed weekly; snapshot of " +
    niceDate(data.updated) + ". " +
    (data.changeSince ? "Changes are since " + niceDate(data.changeSince) + ". " : "") +
    "Prices are per card, in US dollars.";

  /* ---------- Set filter ---------- */
  var counts = {};
  var setNames = [];
  cards.forEach(function (c) {
    if (!(c.set in counts)) { counts[c.set] = 0; setNames.push(c.set); }
    counts[c.set] += 1;
  });
  setNames.sort(function (a, b) { return counts[b] - counts[a] || a.localeCompare(b); });

  var setsBox = document.getElementById("sets");
  function addSetButton(label, key, n) {
    var b = el("button", "", label);
    b.type = "button";
    b.dataset.set = key;
    b.setAttribute("aria-pressed", String(key === state.set));
    b.appendChild(el("span", "", String(n)));
    setsBox.appendChild(b);
  }
  addSetButton("All", "", cards.length);
  setNames.forEach(function (name) { addSetButton(name, name, counts[name]); });

  setsBox.addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (!b) return;
    state.set = b.dataset.set;
    Array.prototype.forEach.call(setsBox.children, function (x) {
      x.setAttribute("aria-pressed", String(x === b));
    });
    render();
  });

  var sortSel = document.getElementById("sort");
  sortSel.addEventListener("change", function () { state.sort = sortSel.value; render(); });
  document.getElementById("controls").hidden = false;

  /* ---------- Grid ---------- */
  var sorters = {
    value: function (a, b) { return value(b) - value(a) || a.name.localeCompare(b.name); },
    change: function (a, b) { return b.changePct - a.changePct || a.name.localeCompare(b.name); },
    name: function (a, b) { return a.name.localeCompare(b.name); }
  };

  function cardNode(c) {
    var li = el("li", "card");

    var art = el("div", "art");
    var img = document.createElement("img");
    img.alt = "";
    img.loading = "lazy";
    img.decoding = "async";
    img.referrerPolicy = "no-referrer";
    img.addEventListener("error", function () { img.remove(); art.classList.add("missing"); });
    img.src = c.img;
    art.appendChild(img);
    if (c.qty > 1) {
      var q = el("span", "qty", "×" + c.qty);
      q.setAttribute("aria-label", c.qty + " copies");
      art.appendChild(q);
    }
    li.appendChild(art);

    li.appendChild(el("h2", "", c.name));
    li.appendChild(el("p", "meta", [c.set, c.number].filter(Boolean).join(" · ")));

    var m = el("p", "money");
    m.appendChild(el("span", "price", money(value(c))));
    if (c.qty > 1) m.appendChild(el("span", "each", money(c.price) + " each"));
    var dir = c.change > 0 ? "up" : c.change < 0 ? "down" : "";
    var arrow = dir === "up" ? "▲" : dir === "down" ? "▼" : "";
    var chg = el("span", "chg" + (dir ? " " + dir : ""),
      (arrow ? arrow + " " : "") + money(Math.abs(c.change)) + " (" + Math.abs(c.changePct).toFixed(2) + "%)");
    chg.setAttribute("aria-label",
      (dir === "up" ? "Up " : dir === "down" ? "Down " : "No change, ") +
      money(Math.abs(c.change)) + ", " + Math.abs(c.changePct).toFixed(2) + " percent");
    if (data.changeSince) m.appendChild(chg);
    li.appendChild(m);

    return li;
  }

  function render() {
    var list = cards.filter(function (c) { return !state.set || c.set === state.set; });
    list.sort(sorters[state.sort] || sorters.value);
    var frag = document.createDocumentFragment();
    list.forEach(function (c) { frag.appendChild(cardNode(c)); });
    grid.textContent = "";
    grid.appendChild(frag);
    showing.textContent = "Showing " + plural(list.length, "card") + " worth " + money(sum(list, value)) +
      (state.set ? " in " + state.set : "") + ".";
  }

  render();
})();

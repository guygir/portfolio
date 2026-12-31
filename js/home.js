(function () {
  const ITEMS = window.ITEMS || [];
  const ENTRIES = (window.TIMELINE && window.TIMELINE.entries) || [];
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const img = (p) => p;
  const byId = (id) => ITEMS.find((it) => it.id === id);
  const FEATURED = ["zipnn", "llmd", "klafi", "holdemle", "skystore", "conveyor", "listdraft"].map(byId).filter(Boolean);
  const TAGS = { work: "Research", games: "Game", projects: "Tool" };

  /* When a box changes height, slide the content below it instead of letting it jump. */
  function slider(box) {
    let depth = 0, end = null;
    return (fn) => {
      if (depth || !box || matchMedia("(prefers-reduced-motion: reduce)").matches) return fn();
      const from = box.getBoundingClientRect().height;
      depth++;
      try { fn(); } finally { depth--; }
      clearTimeout(end);
      box.style.transition = "none";
      box.style.height = "";
      const to = box.getBoundingClientRect().height;
      if (Math.abs(to - from) < 1) return;
      box.style.height = from + "px";
      void box.offsetHeight;
      box.style.transition = "height 320ms cubic-bezier(0.2, 0.7, 0.2, 1)";
      box.style.height = to + "px";
      end = setTimeout(() => { box.style.transition = ""; box.style.height = ""; }, 360);
    };
  }

  /* ----- Timeline: work on the middle line, studies above, games below ----- */
  const tl = $("tl"), tlCard = $("tl-card");
  const find = (re) => ENTRIES.find((e) => re.test(e.title)) || { year: "", title: "", detail: "" };
  const thesis = find(/Scheduling Games/), ibm = find(/IBM Research/), galaxy = byId("galaxy");
  /* One column per year: everything from the same year shares an x. Columns are not evenly spaced. */
  const YR = { 2019: 14, 2021: 27, 2023: 52, 2024: 70, 2025: 80, 2026: 89 };
  const START = 5, FORK = 8, NOW = 98, MY = 50, TY = 23, GY = 77, F = 6;
  const up = (fx, y) => "M" + fx + "," + MY + " C" + (fx + 3.5) + "," + MY + " " + (fx + 2.5) + "," + y + " " + (fx + F) + "," + y;
  const down = (x, y) => " L" + x + "," + y + " C" + (x + 3.5) + "," + y + " " + (x + 2.5) + "," + MY + " " + (x + F) + "," + MY;
  $("p-main").setAttribute("d", "M" + START + "," + MY + " L" + NOW + "," + MY);
  $("p-next").setAttribute("d", "M" + NOW + "," + MY + " L99.5," + MY);
  $("p-thesis").setAttribute("d", up(FORK, TY) + down(YR[2023] - 14, TY) + " " + up(YR[2023] - F, TY) + " L" + NOW + "," + TY);
  $("p-branch").setAttribute("d", up(FORK, GY) + " L" + NOW + "," + GY);

  const nodes = [];
  const tlSlide = slider(tlCard);
  function addNode(cls, x, y, year, label, sub, card, delay) {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "node " + cls;
    b.style.left = x + "%";
    b.style.top = y + "%";
    b.style.transitionDelay = delay + "ms";
    b.setAttribute("aria-pressed", "false");
    b.setAttribute("aria-label", card.title + ", " + card.yr);
    b.innerHTML = "<i></i><span>" + (year ? "<small>" + esc(year) + "</small>" : "") + "<b>" + esc(label) + "</b>" + (sub ? "<em>" + esc(sub) + "</em>" : "") + "</span>";
    const show = () => tlSlide(() => {
      nodes.forEach((n) => n.setAttribute("aria-pressed", String(n === b)));
      tlCard.innerHTML = '<div class="yr">' + esc(card.yr) + "</div><h3>" + esc(card.title) + "</h3><p>" + esc(card.text) + "</p>" + (card.more || "");
      tlCard.classList.remove("swap"); void tlCard.offsetWidth; tlCard.classList.add("swap");
    });
    b.addEventListener("click", show);
    b.addEventListener("mouseenter", show);
    b.addEventListener("focus", show);
    tl.appendChild(b);
    nodes.push(b);
    return show;
  }
  const entryCard = (e, more) => ({ yr: e.year, title: e.title, text: e.detail, more: more || "" });
  const line = (html) => '<p style="margin-top:8px">' + html + "</p>";
  const ext = (href, text) => '<a href="' + esc(href) + '" target="_blank" rel="noopener noreferrer">' + text + "</a>";
  const slidesHTML = thesis.slides ? '<a href="' + esc(thesis.slides) + '">Slides (PDF) ↓</a>' : "";
  const award = ibm.award
    ? '<p class="award"><b>' + esc(ibm.award) + "</b>" + esc(ibm.note || "") + (ibm.link ? " " + ext(ibm.link, "llm-d-kv-cache repo ↗") : "") + "</p>"
    : "";
  const pickLink = (id, text) => '<a href="#work" data-pick="' + id + '">' + text + "</a>";
  const ibmSum = '<ul class="tl-sum">' +
    "<li><b>2 papers</b><span>" + pickLink("zipnn", "ZipNN") + " (IEEE CLOUD 2025) · " + pickLink("skystore", "SkyStore") + " (VLDB 2025)</span></li>" +
    '<li><b>1 patent</b><span><a href="#publications">Efficient Exponent Compression for Large AI Models</a></span></li>' +
    "<li><b>Now</b><span>" + pickLink("llmd", "llm-d") + ": distributed LLM inference on Kubernetes. " + esc((byId("llmd") || {}).more || "") + "</span></li></ul>";
  const thesisAward = thesis.award ? '<p class="award"><b>' + esc(thesis.award) + "</b>" + esc(thesis.note || "") + "</p>" : "";
  const itch = ITEMS.filter((it) => /itch\.io\//.test(it.href || "")).length;
  let e;
  /* Work. Labels read: year, title, company. */
  e = find(/Pepperi/); addNode("is-main", START, MY, e.year, "Technical Consultant", "Pepperi", entryCard(e), 250);
  e = find(/Teaching Assistant/); addNode("is-main", YR[2021], MY, e.year, "Teaching & Research Assistant", "Tel Aviv University", entryCard(e), 360);
  e = find(/Club Tech/); addNode("is-main flip", YR[2023], MY, e.year, "Unity Developer", "Club Tech", entryCard(e), 470);
  const showDefault = addNode("is-main flip is-now", YR[2024], MY, ibm.year + " · current", "AI Platforms Research Engineer", "IBM Research",
    { yr: ibm.year + " · current", title: ibm.title, text: ibm.detail, more: ibmSum + award }, 580);
  /* Studies */
  e = find(/B\.Sc/); addNode("is-thesis", YR[2019], TY, e.year, "B.Sc. CS & Math", "Tel Aviv University", entryCard(e), 700);
  e = find(/Reichman/); addNode("is-thesis", YR[2023], TY, e.year, "M.Sc. CS", "Reichman University", entryCard(e), 810);
  addNode("is-thesis", YR[2025], TY, "In progress", "M.Sc. thesis", "Scheduling Games",
    { yr: "Thesis · in progress", title: thesis.title2 || thesis.title, text: thesis.detail, more: thesisAward + line('<a href="#work" data-pick="iagt">See it below ↓</a>') }, 920);
  addNode("is-thesis flip", YR[2026], TY, thesis.year, "Talk", "Israel AGT Day",
    { yr: thesis.year, title: thesis.talk || "Talk", text: "A talk about my thesis, at Israel AGT Day, January 2026.", more: slidesHTML ? line(slidesHTML) : "" }, 1030);
  /* Games */
  if (galaxy) {
    addNode("is-branch", YR[2019], GY, "2019", "My first game", "itch.io",
      { yr: "Since March 2019", title: itch + " games on itch.io",
        text: "Self-taught in Unity and C#. " + galaxy.title + " was the first, in March 2019; " + (itch - 1) + " more followed.",
        more: line(ext("https://guygir.itch.io", "All games on itch.io ↗") + ' &nbsp; <a href="#work" data-pick="galaxy">See them below ↓</a>') }, 700);
  }
  const gameNode = (id, x, yr, when, what, flip, delay) => {
    const it = byId(id);
    if (!it) return;
    addNode("is-branch" + (flip ? " flip" : ""), x, GY, yr, it.title, what,
      { yr: when, title: it.title, text: it.blurb + (it.more ? " " + it.more : ""),
        more: line((it.href ? ext(it.href, "Open it ↗") + " &nbsp; " : "") + '<a href="#work" data-pick="' + id + '">See it below ↓</a>') }, delay);
  };
  addNode("is-branch", YR[2025] + 1.5, GY, "2025", "Riftbound", "Card collection",
    { yr: "October 2025", title: "Riftbound collection", text: "Collecting since set 1, Origins.",
      more: line('<a href="cards.html">Open the binder →</a>') }, 1000);
  gameNode("gamerev", YR[2024], "2024", "2024", "Game reviews", false, 1080);
  { const it = byId("conveyor");
    if (it) addNode("is-branch flip", YR[2026] + 1, GY, "2026", it.title, "First board game",
      { yr: "2026", title: it.title, text: "The first board game I designed. " + it.blurb + " Honourable mention (ציון לשבח) at אתגר בקופסא 2026.",
        more: line((it.href ? ext(it.href, "Play it online ↗") + " &nbsp; " : "") + (it.award ? ext(it.award.href, "The competition ↗") + " &nbsp; " : "") + '<a href="#work" data-pick="conveyor">See it below ↓</a> &nbsp; <a href="games.html">My shelfie →</a>') }, 1120); }
  gameNode("klafi", YR[2026] + 7, "2026", "September 2026", "Card game", false, 1160);
  showDefault();
  tlCard.addEventListener("click", (ev) => {
    const a = ev.target.closest("[data-pick]");
    if (a) pick(a.dataset.pick);
  });
  if (thesis.slides) {
    const s = $("agt-slides"), n = $("note-talk");
    if (s) s.outerHTML = slidesHTML;
    if (n) n.setAttribute("href", thesis.slides);
  }

  /* ----- Work: category tabs + honeycomb + detail ----- */
  const comb = $("comb"), detail = $("detail"), tabs = $("tabs");
  const HIDE = new Set(["istrc", "boxscore"]);
  const on = (it) => !HIDE.has(it.id) && it.status !== "archive";
  /* "In focus" is hand-picked: what has top priority right now, not everything that is live. */
  const LIVE = ["llmd", "iagt", "navaltora", "klafi", "gamerev"];
  const CATS = [
    { key: "live", label: "In focus", groups: [
      { label: "Research", list: () => LIVE.map(byId).filter((it) => it && it.section === "work") },
      { label: "Side projects", list: () => LIVE.map(byId).filter((it) => it && it.section !== "work") },
    ] },
    { key: "work", label: "Research", groups: [
      { label: "IBM Research", list: () => ITEMS.filter((it) => on(it) && it.section === "work" && it.id !== "iagt") },
      { label: "M.Sc. thesis", list: () => ITEMS.filter((it) => it.id === "iagt") },
    ] },
    { key: "games", label: "Games", groups: [
      { label: "Standalone games", row: true, list: () => ITEMS.filter((it) => on(it) && it.section === "games" && !it.poc) },
      { label: "Published on itch.io", link: "https://guygir.itch.io",
        list: () => ITEMS.filter((it) => it.section === "games" && /itch\.io/.test(it.href || "")) },
      { label: "Proofs of concept", row: true, list: () => ITEMS.filter((it) => on(it) && it.section === "games" && it.poc) },
    ] },
    { key: "projects", label: "Tools", groups: [
      { list: () => ITEMS.filter((it) => on(it) && it.section === "projects" && !it.skill) },
      { label: "Skills", row: true, list: () => ITEMS.filter((it) => on(it) && it.skill) },
    ] },
  ];
  const itemsOf = (c) => c.groups.reduce((all, g) => all.concat(g.list()), []);
  const catOf = (it) => CATS.find((c) => itemsOf(c).includes(it));
  let cat = null;
  const slide = slider(document.querySelector(".work"));
  function showCat(key, keep) { slide(() => showCatNow(key, keep)); }
  function pick(id, quiet) { slide(() => pickNow(id, quiet)); }
  function showCatNow(key, keep) {
    const c = CATS.find((x) => x.key === key);
    if (!c) return;
    cat = key;
    tabs.querySelectorAll("button").forEach((b) => b.setAttribute("aria-selected", String(b.dataset.cat === key)));
    comb.innerHTML = c.groups.map((g) => {
      /* Keep the cluster roughly square: a honeycomb (c, c-1, c…) when it fits exactly, otherwise full rows. */
      const list = g.list(), n = list.length, base = Math.max(1, Math.ceil(Math.sqrt(n)));
      if (!n) return "";
      const honey = (c) => { for (let t = 0, r = 0; r < c && t < n; r++) { t += r % 2 ? c - 1 : c; if (t === n) return true; } return false; };
      const cols = g.row ? n : honey(base) ? base : honey(base + 1) ? base + 1 : base, even = !honey(cols) && n > cols, rows = [];
      for (let i = 0, r = 0; i < n; r++) { const k = r % 2 && !even ? cols - 1 : cols; rows.push(list.slice(i, i + k)); i += k; }
      return (g.label ? '<p class="comb-label">' + esc(g.label) + (g.link ? " · " + ext(g.link, "see all ↗") : "") + "</p>" : "") +
        '<div class="comb-group' + (even ? " even" : "") + '" style="--cols:' + cols + '">' +
        rows.map((r, i) => '<div class="comb-row' + (i % 2 ? " odd" : "") + '">' + r.map(hexHTML).join("") + "</div>").join("") + "</div>";
    }).join("");
    const first = itemsOf(c)[0];
    if (!keep && first) pick(first.id);
  }
  function pickNow(id, quiet) {
    const it = byId(id);
    if (!it) return;
    const cur = CATS.find((x) => x.key === cat);
    const c = cur && itemsOf(cur).includes(it) ? cur : catOf(it);
    if (c && c.key !== cat) showCat(c.key, true);
    document.querySelectorAll("[data-id]").forEach((el) => el.setAttribute("aria-pressed", String(el.dataset.id === id)));
    detail.style.setProperty("--accent", it.accentInk || it.accent || "");
    const links = [];
    if (it.explore) links.push('<a href="' + esc(img(it.explore)) + '">Learn more →</a>');
    if (it.href) links.push('<a href="' + esc(it.href) + '" target="_blank" rel="noopener noreferrer">Open project ↗</a>');
    if (it.award) links.push('<a href="' + esc(it.award.href) + '" target="_blank" rel="noopener noreferrer">' + esc(it.award.text) + "</a>");
    if (it.slides) links.push('<a href="' + esc(it.slides) + '">Slides ↓</a>');
    detail.innerHTML =
      '<figure><img src="' + esc(img(it.cover)) + '" alt="' + esc(it.title) + '" />' +
      (it.hover && it.hover !== it.cover ? '<img src="' + esc(img(it.hover)) + '" alt="" />' : "") + "</figure>" +
      '<div class="tag">' + esc((it.skill && it.tag) || TAGS[it.section] || it.tag) + (it.status === "archive" ? " · Archive" : "") + "</div>" +
      "<h3>" + esc(it.title) + "</h3>" +
      "<p>" + esc(it.blurb + (it.more ? " " + it.more : "")) + "</p>" +
      (it.detail ? '<p class="meta">' + esc(it.detail) + "</p>" : "") +
      (links.length ? '<div class="links">' + links.join("") + "</div>" : "");
    if (!quiet) { detail.classList.remove("swap"); void detail.offsetWidth; detail.classList.add("swap"); }
  }
  /* Sticker art: [background, SVG] drawn in a 100×115 box; keep shapes inside x 20–80, y 18–72. */
  const hx = (cx, cy, r, attrs) => {
    const w = r * 0.866, h = r / 2;
    return '<polygon points="' + [[cx, cy - r], [cx + w, cy - h], [cx + w, cy + h], [cx, cy + r], [cx - w, cy + h], [cx - w, cy - h]].map((p) => p.join(",")).join(" ") + '" ' + attrs + "/>";
  };
  const INK = "#1B1D22", SUN = "#FFD166", RED = "#E5534B";
  const STICKER = {
    /* Research */
    zipnn: [INK,
      '<g fill="#fff"><ellipse cx="42" cy="28" rx="5.5" ry="14" transform="rotate(-10 42 28)"/><ellipse cx="58" cy="28" rx="5.5" ry="14" transform="rotate(10 58 28)"/><ellipse cx="50" cy="50" rx="16" ry="14"/><ellipse cx="50" cy="74" rx="18" ry="11"/></g>' +
      '<g fill="#fff" stroke="' + INK + '" stroke-width="2.4"><circle cx="43.5" cy="49" r="5.5"/><circle cx="56.5" cy="49" r="5.5"/></g><path d="M47 56q3 3 6 0" fill="none" stroke="' + INK + '" stroke-width="1.8" stroke-linecap="round"/>'],
    llmd: ["#F3E9F4",
      '<g fill="none" stroke-width="4.2" stroke-linejoin="round" transform="translate(50 46) scale(1.18) translate(-50 -45.4)">' +
      hx(62, 32.2, 9.9, 'stroke="#7F317F"') + '<path d="M62,22.3 L44,32.7" stroke="#7F317F"/>' +
      hx(38, 44.9, 9.9, 'stroke="#7F317F"') + '<path d="M29.4,49.85 L48.3,60.7" stroke="#7F317F"/>' +
      hx(62, 58.6, 9.9, 'stroke="#4D4D4D"') + '<path d="M70.57,53.65 L70.57,41.6" stroke="#4D4D4D"/>' +
      "</g>"],
    skystore: ["#4A90D9",
      '<circle cx="73" cy="25" r="7" fill="' + SUN + '"/>' +
      '<g fill="#fff"><circle cx="36" cy="40" r="9"/><circle cx="48" cy="33" r="12"/><circle cx="61" cy="40" r="9"/><rect x="27" y="40" width="43" height="9" rx="4.5"/></g>' +
      '<g fill="#1F5FA8"><rect x="33" y="55" width="34" height="5.5" rx="2.75"/><rect x="33" y="64" width="34" height="5.5" rx="2.75"/></g>'],
    iagt: ["#5B5BD6",
      '<rect x="23" y="22" width="3" height="48" rx="1.5" fill="#fff"/>' +
      '<rect x="29" y="25" width="20" height="10" rx="3" fill="#fff"/><rect x="51" y="25" width="27" height="10" rx="3" fill="' + SUN + '"/>' +
      '<rect x="29" y="41" width="33" height="10" rx="3" fill="' + SUN + '"/><rect x="64" y="41" width="12" height="10" rx="3" fill="#fff"/>' +
      '<rect x="29" y="57" width="14" height="10" rx="3" fill="#fff"/><rect x="45" y="57" width="22" height="10" rx="3" fill="' + RED + '"/>'],
    istrc: ["#2F9E77",
      '<rect x="33" y="21" width="24" height="48" rx="5" fill="#fff"/><rect x="38" y="26" width="14" height="10" rx="2" fill="#1B6B50"/>' +
      '<path d="M47 41l-7 11h5l-2 10 9-13h-5z" fill="' + SUN + '" stroke="#C99A1E" stroke-width="1"/>' +
      '<path d="M57 34h5q6 0 6 6v12q0 5 4 5" fill="none" stroke="' + INK + '" stroke-width="3.5" stroke-linecap="round"/><rect x="68" y="56" width="9" height="11" rx="2.5" fill="' + INK + '"/>'],
    /* Games */
    klafi: ["#1F7A72",
      '<rect x="33" y="19" width="34" height="52" rx="3" fill="#EFE8D6"/><rect x="33" y="19" width="34" height="6" rx="2" fill="#C9A24A"/>' +
      '<circle cx="50" cy="42" r="11" fill="#1F6F68"/><g fill="#EFE8D6"><path d="M43 39.5l7-4.5 7 4.5z"/><rect x="44" y="41" width="2.4" height="6"/><rect x="48.8" y="41" width="2.4" height="6"/><rect x="53.6" y="41" width="2.4" height="6"/><rect x="43" y="47.5" width="14" height="2"/></g>' +
      '<rect x="40" y="59" width="20" height="3" rx="1.5" fill="#C9A24A"/>'],
    holdemle: ["#2F9E77",
      '<rect x="32" y="20" width="17" height="25" rx="3" fill="#fff" transform="rotate(-9 40 32)"/><rect x="51" y="20" width="17" height="25" rx="3" fill="#fff" transform="rotate(9 60 32)"/>' +
      '<circle cx="40.5" cy="32" r="4" fill="' + RED + '"/><circle cx="59.5" cy="32" r="4" fill="' + INK + '"/>' +
      '<g><rect x="20" y="54" width="10" height="10" rx="2.5" fill="' + SUN + '"/><rect x="32.5" y="54" width="10" height="10" rx="2.5" fill="#fff"/><rect x="45" y="54" width="10" height="10" rx="2.5" fill="' + SUN + '"/><rect x="57.5" y="54" width="10" height="10" rx="2.5" fill="#1B6B50"/><rect x="70" y="54" width="10" height="10" rx="2.5" fill="#fff"/></g>'],
    conveyor: ["#F0A24A",
      '<rect x="25" y="39" width="13" height="13" rx="2.5" fill="#fff"/><rect x="43" y="35" width="17" height="17" rx="3" fill="' + RED + '"/><circle cx="71" cy="45" r="7" fill="#fff"/>' +
      '<rect x="16" y="53" width="68" height="14" rx="7" fill="' + INK + '"/>' +
      '<g fill="#F0A24A"><circle cx="25" cy="60" r="3.2"/><circle cx="41.5" cy="60" r="3.2"/><circle cx="58.5" cy="60" r="3.2"/><circle cx="75" cy="60" r="3.2"/></g>'],
    listdraft: ["#F2C230",
      '<rect x="29" y="18" width="42" height="52" rx="5" fill="#fff"/>' +
      '<g><rect x="35" y="25" width="8" height="8" rx="2" fill="' + RED + '"/><rect x="35" y="38" width="8" height="8" rx="2" fill="#4A90D9"/><rect x="35" y="51" width="8" height="8" rx="2" fill="#2F9E77"/></g>' +
      '<g fill="#C5CAD3"><rect x="47" y="27" width="18" height="4" rx="2"/><rect x="47" y="40" width="14" height="4" rx="2"/><rect x="47" y="53" width="18" height="4" rx="2"/></g>'],
    packrat: ["#B5532E",
      '<rect x="31" y="18" width="38" height="54" rx="5" fill="#fff"/><rect x="34.5" y="21.5" width="31" height="47" rx="3" fill="none" stroke="#B5532E" stroke-width="1.6" opacity="0.45"/>' +
      '<g fill="#B5532E"><ellipse cx="50" cy="52" rx="8.5" ry="7"/><circle cx="38.8" cy="43.5" r="3.6"/><circle cx="46" cy="36.5" r="3.6"/><circle cx="54" cy="36.5" r="3.6"/><circle cx="61.2" cy="43.5" r="3.6"/></g>'],
    u20: ["#2D3FA8",
      '<circle cx="50" cy="44" r="21" fill="#F08A3C"/><g fill="none" stroke="' + INK + '" stroke-width="2.4"><path d="M29 44h42M50 23v42"/><path d="M35 29q11 15 0 30M65 29q-11 15 0 30"/></g>'],
    /* Tools */
    wc26: ["#1E8E5A",
      '<circle cx="50" cy="44" r="21" fill="#fff"/><path d="M50 34l9 6.5-3.5 10.5h-11L41 40.5z" fill="' + INK + '"/>' +
      '<g stroke="' + INK + '" stroke-width="2.4" stroke-linecap="round"><path d="M50 34v-10M59 40.5l9.5-3M55.5 51l6 8.5M44.500 51l-6 8.5M41 40.5l-9.500-3"/></g>'],
    bbfantasy: ["#F2C230",
      '<path d="M37 22l7-3q6 6 12 0l7 3 8 11-8 6v30H37V39l-8-6z" fill="#fff"/><path d="M50 40l2.800 5.700 6.300.9-4.600 4.400 1.100 6.200-5.600-3-5.600 3 1.100-6.200-4.600-4.400 6.300-.9z" fill="' + RED + '"/>'],
    riftrade: ["#1FA2A6",
      '<rect x="23" y="26" width="21" height="31" rx="3.5" fill="#fff" transform="rotate(-7 33 41)"/><rect x="56" y="26" width="21" height="31" rx="3.5" fill="' + SUN + '" transform="rotate(7 67 41)"/>' +
      '<g fill="none" stroke="#0E4E50" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M43 36h13M52 32l4 4-4 4"/><path d="M57 48H44M48 44l-4 4 4 4"/></g>'],
    gamerev: ["#E0679B",
      '<rect x="22" y="31" width="56" height="28" rx="14" fill="#fff"/><path d="M34 45h10M39 40v10" stroke="' + INK + '" stroke-width="3.6" stroke-linecap="round"/><circle cx="60" cy="41" r="3.6" fill="' + RED + '"/><circle cx="67" cy="48" r="3.6" fill="' + SUN + '" stroke="#C99A1E" stroke-width="1"/>'],
    trending: [RED,
      '<g fill="rgba(255,255,255,0.28)"><rect x="24" y="54" width="9" height="14" rx="2"/><rect x="38" y="46" width="9" height="22" rx="2"/><rect x="52" y="50" width="9" height="18" rx="2"/><rect x="66" y="36" width="9" height="32" rx="2"/></g>' +
      '<g fill="none" stroke="#fff" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"><path d="M25 52l15-12 12 7 21-21"/><path d="M62 25h12v12"/></g>'],
    classmatch: ["#4A90D9",
      '<g stroke="#fff" stroke-width="2.6" stroke-linecap="round"><path d="M34 28l28 8M34 44l28-8M34 60l28-6M34 44l28 10"/></g>' +
      '<g fill="#fff"><circle cx="31" cy="28" r="6"/><circle cx="31" cy="44" r="6"/><circle cx="31" cy="60" r="6"/></g><g fill="' + SUN + '"><rect x="61" y="29" width="14" height="14" rx="3.5"/><rect x="61" y="48" width="14" height="14" rx="3.5"/></g>'],
    boxscore: ["#B9772E",
      '<rect x="21" y="24" width="58" height="42" rx="3" fill="#EDBE74" stroke="#fff" stroke-width="2.6"/><g fill="none" stroke="#fff" stroke-width="2.2"><path d="M50 24v42"/><circle cx="50" cy="45" r="7"/><path d="M21 36h10v18H21M79 36H69v18h10"/></g>'],
    booktocourse: ["#24324A",
      '<path d="M16 30q7-3 14 0v26q-7-3-14 0z" fill="#fff"/><path d="M30 30q7-3 14 0v26q-7-3-14 0z" fill="#E9E3D6"/><path d="M30 30v26" stroke="#24324A" stroke-width="1.2"/>' +
      '<path d="M48 43h9M54 39l4 4-4 4" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<path d="M66 40v7q7 4.5 14 0v-7z" fill="#E0B24A"/><path d="M61 38.500l12-6 12 6-12 6z" fill="' + SUN + '"/>' +
      '<path d="M85 38.500v9" stroke="' + SUN + '" stroke-width="1.6" stroke-linecap="round"/><circle cx="85" cy="49" r="2" fill="' + SUN + '"/>'],
    gametutor: ["#5B3FA0",
      '<rect x="20" y="20" width="50" height="38" rx="4" fill="#fff"/><rect x="25" y="25" width="17" height="15" rx="2" fill="#C9BEEA"/><path d="M25 40l6-7 4 4 3-3 4 6z" fill="#5B3FA0"/>' +
      '<g fill="#C5CAD3"><rect x="46" y="26" width="19" height="3.2" rx="1.6"/><rect x="46" y="32" width="15" height="3.2" rx="1.6"/><rect x="25" y="45" width="40" height="3.2" rx="1.6"/><rect x="25" y="51" width="30" height="3.2" rx="1.6"/></g>' +
      '<rect x="56" y="46" width="24" height="24" rx="5" fill="' + SUN + '"/><g fill="' + INK + '"><circle cx="62" cy="52" r="2.3"/><circle cx="74" cy="52" r="2.3"/><circle cx="68" cy="58" r="2.3"/><circle cx="62" cy="64" r="2.3"/><circle cx="74" cy="64" r="2.3"/></g>'],
    /* Archive */
    rps: ["#55607A",
      '<circle cx="31" cy="45" r="9.5" fill="#fff"/><rect x="43" y="33" width="15" height="23" rx="2.5" fill="' + SUN + '"/>' +
      '<g fill="none" stroke="' + RED + '" stroke-width="3.4" stroke-linecap="round"><path d="M65 31l10 19M75 31L65 50"/><circle cx="64" cy="55" r="4"/><circle cx="76" cy="55" r="4"/></g>'],
    arrows: ["#C0392B",
      '<rect x="42" y="20" width="16" height="24" rx="2" fill="' + SUN + '" transform="rotate(8 50 32)"/><rect x="29" y="40" width="42" height="29" rx="4" fill="#fff"/><rect x="39" y="45" width="22" height="3.5" rx="1.75" fill="' + INK + '"/>' +
      '<path d="M43 58l5 5 9-10" fill="none" stroke="#C0392B" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/>'],
    insecurities: ["#E3A92B",
      '<path d="M26 30l8 18H18z M26 40l9 20H17z" fill="#3A2E1A"/><rect x="24" y="58" width="4" height="8" fill="#3A2E1A"/>' +
      '<rect x="44" y="40" width="11" height="24" rx="5.5" fill="#3B82C4"/><rect x="62" y="48" width="13" height="16" rx="6.5" fill="' + RED + '"/><rect x="18" y="64" width="64" height="5" rx="2.5" fill="#3A2E1A"/>'],
    "wonderful-life": ["#2B2F3A",
      '<path d="M50 34c-3-7-13-5-13 2 0 6 8 10 13 15 5-5 13-9 13-15 0-7-10-9-13-2z" fill="' + RED + '" transform="translate(0 -12)"/>' +
      '<path d="M18 56h16l6-12 8 24 8-20 4 8h22" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>'],
    sivan: ["#8A5A3C",
      '<rect x="35" y="26" width="30" height="34" fill="#F2C9A0"/><rect x="33" y="20" width="34" height="10" fill="#3A2416"/><rect x="33" y="28" width="5" height="12" fill="#3A2416"/><rect x="62" y="28" width="5" height="12" fill="#3A2416"/>' +
      '<g fill="' + INK + '"><rect x="40" y="37" width="6" height="6"/><rect x="54" y="37" width="6" height="6"/></g><rect x="35" y="50" width="30" height="14" fill="#5C3A22"/><rect x="44" y="53" width="12" height="3.5" fill="#F2C9A0"/>'],
    xxkiller: [INK,
      '<rect x="25" y="21" width="50" height="36" rx="4" fill="none" stroke="#fff" stroke-width="3.6"/><g fill="#fff"><rect x="37" y="31" width="7" height="7"/><rect x="56" y="31" width="7" height="7"/><rect x="38" y="45" width="24" height="3.6"/><rect x="45" y="57" width="10" height="7"/><rect x="35" y="64" width="30" height="4.500" rx="2"/></g>'],
    galaxy: ["#5B3FA0",
      '<g fill="' + SUN + '"><circle cx="26" cy="28" r="2"/><circle cx="76" cy="60" r="2"/><circle cx="72" cy="24" r="1.600"/><circle cx="28" cy="62" r="1.600"/></g>' +
      '<circle cx="50" cy="44" r="15" fill="#EDE7F8"/><ellipse cx="50" cy="44" rx="28" ry="7" fill="none" stroke="#F08AC0" stroke-width="3.6" transform="rotate(-18 50 44)"/><path d="M36 39a15 15 0 0 1 28 0" fill="#EDE7F8"/>'],
    emotions: ["#E0679B",
      '<circle cx="50" cy="44" r="21" fill="' + SUN + '"/><g fill="' + INK + '"><circle cx="42.500" cy="39" r="3"/><circle cx="57.500" cy="39" r="3"/></g><path d="M40 49q10 10 20 0" fill="none" stroke="' + INK + '" stroke-width="3.2" stroke-linecap="round"/>'],
    matching: ["#3B82C4",
      '<rect x="29" y="23" width="19" height="19" rx="4" fill="' + SUN + '"/><rect x="52" y="23" width="19" height="19" rx="4" fill="#fff"/><rect x="29" y="46" width="19" height="19" rx="4" fill="#fff"/><rect x="52" y="46" width="19" height="19" rx="4" fill="' + SUN + '"/>' +
      '<g fill="#B8860B"><circle cx="38.500" cy="32.500" r="4"/><circle cx="61.500" cy="55.500" r="4"/></g>'],
    digest: ["#3B4CC0",
      '<rect x="28" y="21" width="44" height="48" rx="4" fill="#fff"/><rect x="34" y="27" width="32" height="6" rx="2" fill="' + INK + '"/><rect x="34" y="38" width="14" height="13" rx="2" fill="' + SUN + '"/>' +
      '<g fill="#C5CAD3"><rect x="52" y="38" width="14" height="3.4" rx="1.7"/><rect x="52" y="43.800" width="14" height="3.4" rx="1.7"/><rect x="52" y="49" width="10" height="3.4" rx="1.7"/><rect x="34" y="56" width="32" height="3.4" rx="1.7"/><rect x="34" y="62" width="22" height="3.4" rx="1.7"/></g>'],
    chores: ["#5BA85B",
      '<rect x="30" y="22" width="40" height="48" rx="5" fill="#fff"/><rect x="42" y="18" width="16" height="8" rx="3" fill="' + INK + '"/>' +
      '<g fill="none" stroke="#2F7D32" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M36 36l3 3 5-6M36 49l3 3 5-6"/></g><rect x="36" y="58" width="7" height="7" rx="1.500" fill="none" stroke="#C5CAD3" stroke-width="2"/>' +
      '<g fill="#C5CAD3"><rect x="48" y="34" width="16" height="3.6" rx="1.800"/><rect x="48" y="47" width="13" height="3.6" rx="1.800"/><rect x="48" y="60" width="16" height="3.6" rx="1.800"/></g>'],
    japan: ["#F3EEE3",
      '<circle cx="50" cy="44" r="19" fill="' + RED + '"/><g fill="' + INK + '"><rect x="27" y="29" width="46" height="5.500" rx="2"/><rect x="32" y="39" width="36" height="4"/><rect x="36" y="33" width="5" height="36"/><rect x="59" y="33" width="5" height="36"/></g>'],
    seam: ["#4A90D9",
      '<rect x="24" y="23" width="52" height="43" rx="4" fill="#fff"/><circle cx="64" cy="34" r="5" fill="' + SUN + '"/><path d="M28 62l14-20 9 12 6-7 15 15z" fill="#2F9E77"/>' +
      '<path d="M50 23c-7 9 6 13 0 22s5 12 0 21" fill="none" stroke="' + RED + '" stroke-width="3" stroke-dasharray="5 3.500" stroke-linecap="round"/>'],
    people: ["#F0A24A",
      '<g fill="#fff"><rect x="26" y="50" width="12" height="18" rx="2.500"/><rect x="44" y="38" width="12" height="30" rx="2.500"/><rect x="62" y="45" width="12" height="23" rx="2.500"/></g>' +
      '<g fill="' + INK + '"><circle cx="32" cy="41" r="5.500"/><circle cx="50" cy="29" r="5.500"/><circle cx="68" cy="36" r="5.500"/></g>'],
    hwcheck: ["#2F9E77",
      '<rect x="28" y="20" width="38" height="49" rx="4" fill="#fff"/><g fill="#C5CAD3"><rect x="34" y="28" width="26" height="3.6" rx="1.800"/><rect x="34" y="36" width="20" height="3.6" rx="1.800"/><rect x="34" y="44" width="24" height="3.6" rx="1.800"/><rect x="34" y="52" width="14" height="3.6" rx="1.800"/></g>' +
      '<circle cx="66" cy="57" r="12" fill="' + RED + '" stroke="#2F9E77" stroke-width="3"/><path d="M60 57l4.500 4.500 8-9" fill="none" stroke="#fff" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>'],
    hrcc: ["#7E57C2",
      '<rect x="25" y="28" width="28" height="41" rx="4" fill="#fff"/><path d="M39 36v14M32 43h14" stroke="' + RED + '" stroke-width="4.500" stroke-linecap="round"/><rect x="35" y="57" width="8" height="12" fill="#C5CAD3"/>' +
      '<path d="M56 44h8M56 56h8" stroke="#fff" stroke-width="2.600" stroke-linecap="round"/><circle cx="70" cy="42" r="6.500" fill="' + SUN + '"/><circle cx="70" cy="57" r="6.500" fill="#fff"/><path d="M70 48.500v2" stroke="#fff" stroke-width="2.600"/>'],
    navaltora: ["#F3EEE3",
      '<g transform="translate(50 41) scale(0.47) translate(-60 -60)"><circle cx="60" cy="60" r="58" fill="#1f2f5c"/><circle cx="60" cy="60" r="49" fill="none" stroke="#fff" stroke-width="9"/><circle cx="60" cy="60" r="49" fill="none" stroke="#c8973a" stroke-width="9" stroke-dasharray="12.83 12.83"/><circle cx="60" cy="60" r="29" fill="none" stroke="#7fa3e0" stroke-width="5" stroke-dasharray="7.59 7.59"/><g stroke="#31457e" stroke-width="1.2"><line x1="60" y1="60" x2="60" y2="20"/><line x1="60" y1="60" x2="94.6" y2="40"/><line x1="60" y1="60" x2="94.6" y2="80"/><line x1="60" y1="60" x2="60" y2="100"/><line x1="60" y1="60" x2="25.4" y2="80"/><line x1="60" y1="60" x2="25.4" y2="40"/></g><circle cx="60" cy="60" r="11" fill="#c8973a"/><circle cx="60" cy="60" r="3" fill="#1f2f5c"/></g>'],
  };
  const hexHTML = (it) => {
    const st = STICKER[it.id];
    const color = st ? st[0] : it.accent || INK;
    const art = st ? st[1] : '<text x="50" y="54" text-anchor="middle" font-size="26" font-weight="700" fill="#fff">' + esc((it.icon && it.icon.initials) || it.title.slice(0, 2)) + "</text>";
    return '<button type="button" class="hex" data-id="' + esc(it.id) + '" aria-pressed="false" aria-label="' + esc(it.title + " — " + it.blurb) + '" style="--c:' + esc(color) + '">' +
      '<span class="face"><svg viewBox="0 0 100 115" aria-hidden="true">' + art + '<path d="M0 76H100V115H0Z" fill="rgba(20,22,28,0.82)"/></svg></span>' +
      '<span class="name' + ((it.short || it.title).length > 11 ? " long" : "") + '">' + esc(it.short || it.title) + "</span></button>";
  };
  tabs.innerHTML = CATS.map((c) =>
    '<button type="button" role="tab" data-cat="' + c.key + '" aria-selected="false">' + c.label + "<span>" + itemsOf(c).length + "</span></button>").join("");
  tabs.addEventListener("click", (ev) => { const b = ev.target.closest("[data-cat]"); if (b) showCat(b.dataset.cat); });
  $("work").addEventListener("click", (ev) => { const b = ev.target.closest("button[data-id]"); if (b) pick(b.dataset.id); });
  comb.addEventListener("mouseover", (ev) => { const b = ev.target.closest(".hex"); if (b && b.getAttribute("aria-pressed") !== "true") pick(b.dataset.id); });
  comb.addEventListener("focusin", (ev) => { const b = ev.target.closest(".hex"); if (b && b.getAttribute("aria-pressed") !== "true") pick(b.dataset.id); });
  showCat("live", true);
  pick(LIVE[0], true);

  /* ----- GitHub calendar ----- */
  const snap = window.CONTRIBUTIONS_SNAPSHOT;
  if (snap && snap.days) {
    const WED = "2026-07-01";
    $("cal").innerHTML = snap.days.map((d) => d.date === WED
      ? '<i class="wed" tabindex="0" data-tip="1 July: I got married that day!" aria-label="1 July 2026: I got married that day!"></i>'
      : '<i data-l="' + d.level + '" title="' + d.date + ": " + d.count + '"></i>').join("");
    const active = snap.days.filter((d) => d.count > 0).length;
    $("cal-note").innerHTML = "<b>" + snap.total + " contributions</b> on " + active + " days · " +
      '<a href="https://github.com/' + esc(snap.user) + '" target="_blank" rel="noopener noreferrer">github.com/' + esc(snap.user) + "</a>";
  } else {
    $("activity").hidden = true;
  }

  /* ----- Portrait sliding puzzle ----- */
  const slot = $("photo-slot"), photoHTML = slot.innerHTML, role = $("id-role"), roleText = role.textContent;
  function startPuzzle() {
    let t = [0, 1, 2, 3, 4, 5, 6, 7, 8], moves = 0;
    const near = (a, b) => (Math.abs(a - b) === 3) || (Math.abs(a - b) === 1 && Math.floor(a / 3) === Math.floor(b / 3));
    const swap = (i) => { const k = t.indexOf(8); if (!near(i, k)) return false; t[k] = t[i]; t[i] = 8; return true; };
    for (let n = 0; n < 80; n++) swap(Math.floor(Math.random() * 9));
    if (t.every((v, i) => v === i)) swap(5);
    const box = document.createElement("div");
    box.className = "puzzle";
    const draw = () => {
      box.innerHTML = t.map((v, i) => v === 8
        ? '<button type="button" class="blank" tabindex="-1" aria-hidden="true"></button>'
        : '<button type="button" data-i="' + i + '" aria-label="Tile ' + (v + 1) + '" style="background-position:' + (v % 3) * 50 + "% " + Math.floor(v / 3) * 50 + '%"></button>').join("");
    };
    box.addEventListener("click", (ev) => {
      const b = ev.target.closest("[data-i]");
      if (!b || !swap(+b.dataset.i)) return;
      moves++;
      role.textContent = moves + (moves === 1 ? " move" : " moves") + " · Esc to give up";
      if (t.every((v, i) => v === i)) return end("Solved in " + moves + " moves. Back to work.");
      draw();
    });
    const onKey = (ev) => { if (ev.key === "Escape") end(roleText); };
    function end(msg) {
      document.removeEventListener("keydown", onKey);
      slot.innerHTML = photoHTML;
      $("photo").addEventListener("click", startPuzzle);
      role.textContent = msg;
      if (msg !== roleText) setTimeout(() => { role.textContent = roleText; }, 3200);
    }
    document.addEventListener("keydown", onKey);
    draw();
    slot.innerHTML = "";
    slot.appendChild(box);
    role.textContent = "Slide the tiles · Esc to give up";
  }
  $("photo").addEventListener("click", startPuzzle);

  /* Photos cycle when more than one file exists. First in the list is the default. */
  const PHOTOS = ["images/profile/guy-portrait.jpg?v=3"];
  const nextBtn = $("photo-next");
  Promise.all(PHOTOS.map((src) => new Promise((ok) => { const im = new Image(); im.onload = () => ok(src); im.onerror = () => ok(null); im.src = src; })))
    .then((found) => {
      const have = found.filter(Boolean);
      let at = 0, timer = null;
      const show = (i) => {
        at = (i + have.length) % have.length;
        slot.style.setProperty("--photo", 'url("../' + have[at] + '")');
        const im = slot.querySelector("#photo img");
        if (im) im.src = have[at];
      };
      /* Every return from the puzzle restores the original markup, so re-apply the current photo. */
      new MutationObserver(() => { const im = slot.querySelector("#photo img"); if (im && have[at] && !im.src.endsWith(have[at])) im.src = have[at]; }).observe(slot, { childList: true });
      if (!have.length) return;
      show(0);
      if (have.length < 2) return;
      nextBtn.hidden = false;
      const auto = () => { clearInterval(timer); if (!matchMedia("(prefers-reduced-motion: reduce)").matches) timer = setInterval(() => { if (slot.querySelector("#photo")) show(at + 1); }, 7000); };
      nextBtn.addEventListener("click", () => { show(at + 1); auto(); });
      auto();
    });

  /* ----- Section dots, reveal, keys ----- */
  const secs = Array.from(document.querySelectorAll("[data-nav]"));
  const dots = $("dots");
  dots.innerHTML = secs.map((s) => '<a href="#' + s.id + '"><span>' + esc(s.dataset.nav) + "</span></a>").join("");
  const dotEls = Array.from(dots.children);
  dotEls.forEach((a, i) => a.setAttribute("aria-label", secs[i].dataset.nav));
  const spy = () => {
    const mid = scrollY + innerHeight * 0.45;
    let cur = 0;
    secs.forEach((s, i) => { if (s.getBoundingClientRect().top + scrollY <= mid) cur = i; });
    dotEls.forEach((a, i) => a.classList.toggle("on", i === cur));
    return cur;
  };
  addEventListener("scroll", spy, { passive: true });
  spy();

  const io = new IntersectionObserver((list) => list.forEach((en) => {
    if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
  }), { threshold: 0.25 });
  document.querySelectorAll(".reveal, .tl").forEach((el) => io.observe(el));

  addEventListener("keydown", (ev) => {
    if (ev.metaKey || ev.ctrlKey || ev.altKey || /INPUT|TEXTAREA/.test(ev.target.tagName)) return;
    const k = ev.key.toLowerCase();
    if (k !== "j" && k !== "k") return;
    const next = Math.min(secs.length - 1, Math.max(0, spy() + (k === "j" ? 1 : -1)));
    secs[next].scrollIntoView({ block: "start" });
  });

  /* ----- Print CV ----- */
  const row = (a, b, c) => '<div class="row"><span>' + esc(a) + "</span><p><b>" + esc(b) + "</b>" + (c ? " — " + esc(c) : "") + "</p></div>";
  const pubs = Array.from(document.querySelectorAll(".pubs li")).map((li) =>
    row(li.querySelector(".where b").textContent, li.querySelector("h3").textContent, li.querySelector(".where").firstChild.textContent.trim() + " · " + li.querySelector("p").textContent));
  $("print-cv").innerHTML =
    "<h1>Guy Girmonsky</h1>" +
    '<p class="sub">Research engineer on AI platforms at IBM. M.Sc. student at Reichman University.</p>' +
    '<p class="reach">guygir@gmail.com · github.com/guygir · guygir.itch.io</p>' +
    "<h2>Experience &amp; education</h2>" + ENTRIES.map((e) => row(e.year, e.title, [e.detail, e.award, e.note].filter(Boolean).join(" "))).join("") +
    "<h2>Papers, patent, talk &amp; awards</h2>" + pubs.join("") +
    "<h2>Selected projects</h2>" + FEATURED.map((it) => row(TAGS[it.section] || it.tag, it.title, it.blurb + (it.href ? " " + it.href.replace(/^https?:\/\//, "") : ""))).join("");

  /* On phones the timeline and the activity calendar scroll sideways: start them at the newest end. */
  const toEnd = () => document.querySelectorAll(".tl-scroll, .cal-wrap").forEach((b) => { b.scrollLeft = b.scrollWidth; });
  toEnd();
  window.addEventListener("load", toEnd);
})();

/* Visitor count from GoatCounter (unique visitors). Stays hidden if the counter is off or blocked. */
(() => {
  const box = document.getElementById("visits");
  if (!box) return;
  const base = "https://guygir.goatcounter.com/counter/TOTAL.json";
  /* GoatCounter's cache keys on start/end only and never seems to expire, so
     a far-future "end" that moves every 10 minutes gives a fresh URL. */
  const slot = Math.floor((Date.now() - Date.UTC(2026, 11, 21)) / 6e5);
  const end = new Date(Date.UTC(2030, 0, 1) + slot * 864e5).toISOString().slice(0, 10);
  const get = (q) => fetch(base + "?end=" + end + q).then((r) => (r.ok ? r.json() : null)).catch(() => null);
  const day = new Date().toISOString().slice(0, 10);
  Promise.all([get(""), get("&start=" + day)]).then(([all, today]) => {
    if (!all || !all.count) return;
    box.textContent = "Hey! You found me 🙂 " + all.count + " visitors" + (today && today.count ? " · " + today.count + " today" : "");
    box.hidden = false;
  });
})();

/* Video card: plays muted while on screen, pauses off screen. No autoplay attribute,
   so nothing moves before this runs and reduced motion can start on the poster. */
(() => {
  const box = document.getElementById("reel");
  if (!box) return;
  const video = box.querySelector("video"), play = box.querySelector(".reel-play"), sound = box.querySelector(".reel-sound");
  let wanted = !matchMedia("(prefers-reduced-motion: reduce)").matches, seen = false;
  video.muted = true;
  const sync = () => {
    if (!wanted || !seen || document.hidden) return video.pause();
    video.play().catch((e) => {
      /* Browser refused to resume with sound: carry on muted. */
      if (e.name === "NotAllowedError" && !video.muted) { video.muted = true; video.play().catch(() => {}); }
    });
  };
  const paint = () => {
    box.classList.toggle("playing", !video.paused);
    box.classList.toggle("sound", !video.muted);
    play.setAttribute("aria-label", video.paused ? "Play video" : "Pause video");
    sound.setAttribute("aria-label", video.muted ? "Unmute video" : "Mute video");
  };
  ["play", "pause", "volumechange"].forEach((e) => video.addEventListener(e, paint));
  play.addEventListener("click", () => { wanted = video.paused; sync(); });
  sound.addEventListener("click", () => { video.muted = !video.muted; });
  document.addEventListener("visibilitychange", sync);
  new IntersectionObserver((list) => { seen = list[list.length - 1].isIntersecting; sync(); }, { threshold: 0.25 }).observe(video);
  paint();
})();

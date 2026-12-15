(function () {
  const selectedGrid = document.getElementById("selected-grid");
  const indexTabs = document.getElementById("index-tabs");
  const indexList = document.getElementById("index-list");
  const indexNote = document.getElementById("index-note");
  const inspectEl = document.getElementById("inspect");

  const SELECTED_IDS = ["zipnn", "llmd", "klafi", "holdemle"];
  const TABS = [
    { key: "active", label: "All", note: "All active research, games, and small tools." },
    { key: "work", label: "Research", note: "Published systems, inference infrastructure, and thesis work." },
    { key: "games", label: "Games", note: "Playable experiments, daily puzzles, and tabletop ideas." },
    { key: "projects", label: "Tools", note: "Small utilities for real groups and communities." },
    { key: "archive", label: "Archive", note: "Earlier games, coursework, and parked experiments." },
  ];
  const FOCUSABLE = "a[href], button:not([disabled]), [tabindex='0']";
  const SWIPE_MIN = 40;
  const TAP_SLOP = 10;

  let activeTab = "active";
  let stack = [];
  let cursor = 0;
  let shot = 0;
  let lastFocus = null;
  let suppressClickUntil = 0;

  function esc(value) {
    return String(value || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/"/g, "&quot;");
  }

  function items() {
    return window.ITEMS || [];
  }

  function byId(id) {
    return items().find((item) => item.id === id);
  }

  function categoryOf(item) {
    if (item.section === "work") return "Research";
    if (item.section === "games") return "Game";
    return "Tool";
  }

  function shotsOf(item) {
    if (!item) return [];
    const list = [item.cover, item.hover].filter(Boolean);
    return list.filter((src, i) => list.indexOf(src) === i);
  }

  function padNum(n) {
    return String(n).padStart(2, "0");
  }

  function itemsForTab(key) {
    const all = items();
    if (key === "archive") return all.filter((item) => item.status === "archive");
    if (key === "work" || key === "games" || key === "projects") {
      return all.filter((item) => item.status === "active" && item.section === key);
    }
    return all.filter((item) => item.status === "active");
  }

  function selectedItems() {
    return SELECTED_IDS.map(byId).filter(Boolean);
  }

  function cardHTML(item) {
    return (
      '<article class="work-card reveal" data-item="' + esc(item.id) + '">' +
        '<button type="button" class="card-trigger" data-open="' + esc(item.id) + '" data-group="selected" aria-haspopup="dialog">' +
          '<span class="card-frame">' +
            '<img class="img-a" src="' + esc(item.cover) + '" alt="' + esc(item.title) + '" width="1600" height="1000" loading="eager" decoding="async">' +
            '<img class="img-b" src="' + esc(item.hover) + '" alt="" width="1600" height="1000" loading="lazy" decoding="async">' +
          "</span>" +
          '<span class="card-meta">' +
            '<span class="card-row">' +
              '<strong class="card-title">' + esc(item.title) + "</strong>" +
              '<span class="card-cat">' + esc(categoryOf(item)) + "</span>" +
            "</span>" +
            '<span class="card-blurb">' + esc(item.blurb) + "</span>" +
          "</span>" +
        "</button>" +
      "</article>"
    );
  }

  function renderSelected() {
    if (!selectedGrid) return;
    selectedGrid.innerHTML = selectedItems().map(cardHTML).join("");
  }

  function renderTabs() {
    if (!indexTabs) return;
    indexTabs.innerHTML = TABS.map((tab) => {
      const on = tab.key === activeTab;
      return (
        '<button type="button" role="tab" class="index-tab' + (on ? " is-active" : "") + '"' +
          ' data-tab="' + esc(tab.key) + '"' +
          ' aria-selected="' + (on ? "true" : "false") + '">' +
          esc(tab.label) +
        "</button>"
      );
    }).join("");
  }

  function rowHTML(item, i) {
    return (
      '<button type="button" class="index-row" data-open="' + esc(item.id) + '" data-group="index" aria-haspopup="dialog">' +
        '<span class="row-num">' + padNum(i + 1) + "</span>" +
        '<span class="row-title">' + esc(item.title) + "</span>" +
        '<span class="row-cat">' + esc(categoryOf(item)) + "</span>" +
        '<span class="row-arrow" aria-hidden="true">→</span>' +
      "</button>"
    );
  }

  function setPreview(item) {
    const img = document.getElementById("preview-img");
    if (!img || !item) return;
    const title = document.getElementById("preview-title");
    const cat = document.getElementById("preview-cat");
    if (img.getAttribute("src") !== item.cover) {
      img.src = item.cover;
      img.classList.remove("swap");
      void img.offsetWidth;
      img.classList.add("swap");
    }
    if (title) title.textContent = item.title;
    if (cat) cat.textContent = categoryOf(item);
  }

  function renderIndex() {
    if (!indexList) return;
    const list = itemsForTab(activeTab);
    indexList.innerHTML = list.map(rowHTML).join("");
    if (list.length) setPreview(list[0]);
  }

  function renderTimeline() {
    const list = document.getElementById("timeline");
    if (!list || !window.TIMELINE) return;
    const rows = (window.TIMELINE.entries || []).filter((row) => row && !row.todo && row.render !== false);
    const VISIBLE = 4;
    list.innerHTML = rows.map((row, i) => {
      const talk = row.talk
        ? '<span class="timeline-talk">' +
            esc(row.talk) +
            (row.slides
              ? ' · <a href="' + esc(row.slides) + '">Slides</a>'
              : ' · <span class="slides-muted">Slides (coming soon)</span>') +
          "</span>"
        : "";
      return (
        '<li class="' + (i >= VISIBLE ? "is-extra" : "") + '">' +
          '<span class="when">' + esc(row.year) + "</span>" +
          '<span class="what">' +
            "<strong>" + esc(row.title) + "</strong>" +
            "<small>" + esc(row.detail) + "</small>" +
            talk +
          "</span>" +
        "</li>"
      );
    }).join("");

    const more = document.getElementById("timeline-more");
    if (more && rows.length > VISIBLE) {
      more.hidden = false;
      more.addEventListener("click", () => {
        const open = list.classList.toggle("is-expanded");
        more.innerHTML = open
          ? 'Show less <span aria-hidden="true">↑</span>'
          : 'Show earlier <span aria-hidden="true">↓</span>';
      });
    }
  }

  function renderStrip() {
    const track = document.getElementById("strip-track");
    if (!track) return;
    const picks = items()
      .filter((item) => item.status === "active" && item.cover && item.cover.endsWith(".jpg"))
      .slice(0, 10);
    const set = picks.map((item) =>
      '<figure><img src="' + esc(item.cover) + '" alt="" width="432" height="270" loading="lazy" decoding="async"></figure>'
    ).join("");
    track.innerHTML = set + set;
  }

  let revealObserver = null;
  function observeReveals(scope) {
    const nodes = [...(scope || document).querySelectorAll(".reveal:not(.in)")];
    if (!nodes.length) return;
    if (!("IntersectionObserver" in window)) {
      nodes.forEach((el) => el.classList.add("in"));
      return;
    }
    if (!revealObserver) {
      revealObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("in");
            revealObserver.unobserve(entry.target);
          }
        });
      }, { threshold: 0.1, rootMargin: "0px 0px -6% 0px" });
    }
    nodes.forEach((el) => {
      const rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight && rect.bottom > 0) {
        el.classList.add("in");
      } else {
        revealObserver.observe(el);
      }
    });
  }

  function setChromeInert(on) {
    ["chrome", "top", "footer"].forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.toggleAttribute("inert", on);
    });
  }

  function focusable() {
    return [...inspectEl.querySelectorAll(FOCUSABLE)].filter((el) => !el.disabled && el.tabIndex !== -1 && !el.hidden);
  }

  function syncThumbs(item) {
    const thumbs = document.getElementById("sheet-thumbs");
    const shots = shotsOf(item);
    if (!thumbs) return;
    if (shots.length < 2) {
      thumbs.hidden = true;
      thumbs.innerHTML = "";
      return;
    }
    thumbs.hidden = false;
    thumbs.innerHTML = shots.map((src, i) => (
      '<button type="button" class="sheet-thumb' + (i === shot ? " on" : "") + '"' +
        ' data-shot="' + i + '"' +
        ' aria-label="Image ' + (i + 1) + " of " + shots.length + '"' +
        ' aria-pressed="' + (i === shot ? "true" : "false") + '">' +
        '<img src="' + esc(src) + '" alt="" width="160" height="100">' +
      "</button>"
    )).join("");
  }

  function showShot(item, index) {
    const shots = shotsOf(item);
    if (!shots.length) return;
    shot = ((index % shots.length) + shots.length) % shots.length;
    const img = document.getElementById("sheet-img");
    if (img) {
      img.src = shots[shot];
      img.alt = item.title + (shots.length > 1 ? " (" + (shot + 1) + " of " + shots.length + ")" : "");
    }
    syncThumbs(item);
  }

  function fillSheet(item, startShot) {
    const fileEl = document.getElementById("sheet-file");
    if (fileEl) {
      fileEl.textContent = categoryOf(item) + " · " + padNum(cursor + 1) + " / " + padNum(stack.length);
    }
    const posEl = document.getElementById("sheet-pos");
    if (posEl) {
      posEl.textContent = padNum(cursor + 1) + " / " + padNum(stack.length);
    }
    const frame = document.getElementById("sheet-frame");
    if (frame) {
      frame.innerHTML = '<img id="sheet-img" alt="" width="1600" height="1000">';
    }
    shot = 0;
    showShot(item, startShot || 0);

    document.getElementById("sheet-title").textContent = item.title;
    document.getElementById("sheet-detail").textContent = item.detail || categoryOf(item);
    document.getElementById("sheet-story").textContent = item.story || item.blurb;

    const talkEl = document.getElementById("sheet-talk");
    if (talkEl) {
      if (item.talk) {
        talkEl.hidden = false;
        talkEl.innerHTML = esc(item.talk) + (item.slides
          ? ' · <a href="' + esc(item.slides) + '">Slides</a>'
          : ' · <span class="slides-muted">Slides (coming soon)</span>');
      } else {
        talkEl.hidden = true;
        talkEl.textContent = "";
      }
    }

    const enter = document.getElementById("sheet-enter");
    const secondary = document.getElementById("sheet-secondary");
    if (item.explore) {
      enter.hidden = false;
      enter.href = item.explore;
      enter.removeAttribute("target");
      enter.removeAttribute("rel");
      enter.textContent = "Explore " + item.title + " →";
      if (secondary && item.href) {
        secondary.hidden = false;
        secondary.href = item.href;
        secondary.textContent = "Open project ↗";
      } else if (secondary) {
        secondary.hidden = true;
        secondary.removeAttribute("href");
      }
    } else if (item.href) {
      enter.hidden = false;
      enter.href = item.href;
      enter.target = "_blank";
      enter.rel = "noopener noreferrer";
      enter.textContent = "Open project ↗";
      if (secondary) {
        secondary.hidden = true;
        secondary.removeAttribute("href");
      }
    } else {
      enter.hidden = true;
      enter.removeAttribute("href");
      if (secondary) {
        secondary.hidden = true;
        secondary.removeAttribute("href");
      }
    }

    document.getElementById("sheet-prev").disabled = stack.length < 2;
    document.getElementById("sheet-next").disabled = stack.length < 2;
  }

  function focusSheetAction() {
    const enter = document.getElementById("sheet-enter");
    if (enter && !enter.hidden) enter.focus();
    else {
      const closeBtn = inspectEl.querySelector(".sheet-close");
      if (closeBtn) closeBtn.focus();
    }
  }

  function openInspect(id, ids, triggerEl) {
    const item = byId(id);
    if (!item || !inspectEl) return;
    lastFocus = triggerEl || document.activeElement;
    stack = (ids && ids.length ? ids : [id]).filter((key) => byId(key));
    cursor = stack.indexOf(id);
    if (cursor < 0) {
      stack = [id];
      cursor = 0;
    }
    fillSheet(byId(stack[cursor]), 0);
    inspectEl.hidden = false;
    void inspectEl.offsetWidth;
    inspectEl.classList.add("is-open");
    document.body.classList.add("inspect-open");
    setChromeInert(true);
    focusSheetAction();
  }

  function closeInspect() {
    if (!inspectEl || inspectEl.hidden) return;
    inspectEl.classList.remove("is-open");
    inspectEl.hidden = true;
    document.body.classList.remove("inspect-open");
    setChromeInert(false);
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  function step(delta) {
    if (stack.length < 2) return;
    cursor = (cursor + delta + stack.length) % stack.length;
    fillSheet(byId(stack[cursor]), 0);
  }

  function isSwipe(dx, dy) {
    return Math.abs(dx) >= SWIPE_MIN && Math.abs(dx) > Math.abs(dy) * 1.2;
  }

  function bindFrameSwipe(frame, onSwipe) {
    let pointerTrack = null;
    frame.addEventListener("pointerdown", (event) => {
      if (!event.isPrimary || event.pointerType === "touch") return;
      if (event.pointerType === "mouse" && event.button !== 0) return;
      pointerTrack = { id: event.pointerId, x0: event.clientX, y0: event.clientY, dragged: false };
    });
    window.addEventListener("pointermove", (event) => {
      if (!pointerTrack || event.pointerId !== pointerTrack.id) return;
      if (Math.abs(event.clientX - pointerTrack.x0) > TAP_SLOP || Math.abs(event.clientY - pointerTrack.y0) > TAP_SLOP) {
        pointerTrack.dragged = true;
      }
    });
    window.addEventListener("pointerup", (event) => {
      if (!pointerTrack || event.pointerId !== pointerTrack.id) return;
      const dx = event.clientX - pointerTrack.x0;
      const dy = event.clientY - pointerTrack.y0;
      const wasDragged = pointerTrack.dragged;
      pointerTrack = null;
      if (isSwipe(dx, dy)) {
        suppressClickUntil = performance.now() + 400;
        onSwipe(dx < 0 ? 1 : -1);
      } else if (wasDragged) {
        suppressClickUntil = performance.now() + 400;
      }
    });

    let touch = null;
    frame.addEventListener("touchstart", (event) => {
      if (event.touches.length !== 1) { touch = null; return; }
      const t = event.touches[0];
      touch = { id: t.identifier, x0: t.clientX, y0: t.clientY, lock: "" };
    }, { passive: true });
    frame.addEventListener("touchmove", (event) => {
      if (!touch) return;
      const t = [...event.changedTouches].find((item) => item.identifier === touch.id);
      if (!t) return;
      const dx = t.clientX - touch.x0;
      const dy = t.clientY - touch.y0;
      if (!touch.lock && (Math.abs(dx) > TAP_SLOP || Math.abs(dy) > TAP_SLOP)) {
        touch.lock = Math.abs(dx) > Math.abs(dy) ? "x" : "y";
      }
      if (touch.lock === "y") { touch = null; return; }
      if (touch.lock === "x" && event.cancelable) event.preventDefault();
    }, { passive: false });
    frame.addEventListener("touchend", (event) => {
      if (!touch) return;
      const t = [...event.changedTouches].find((item) => item.identifier === touch.id);
      if (!t) return;
      const done = touch;
      touch = null;
      if (done.lock !== "x") return;
      const dx = t.clientX - done.x0;
      const dy = t.clientY - done.y0;
      if (isSwipe(dx, dy)) {
        suppressClickUntil = performance.now() + 400;
        onSwipe(dx < 0 ? 1 : -1);
      }
    }, { passive: true });
  }

  function bindNavHighlight() {
    const navLinks = [...document.querySelectorAll(".site-nav a[href^='#']")];
    if (!navLinks.length) return;
    const sections = navLinks
      .map((a) => document.querySelector(a.getAttribute("href")))
      .filter(Boolean);
    const setActive = (id) => {
      navLinks.forEach((a) => {
        a.classList.toggle("is-current", a.getAttribute("href") === "#" + id);
      });
    };
    let tick = 0;
    const update = () => {
      tick = 0;
      const threshold = 140;
      let current = sections[0] ? sections[0].id : "";
      for (let i = 0; i < sections.length; i += 1) {
        if (sections[i].getBoundingClientRect().top <= threshold) {
          current = sections[i].id;
        }
      }
      if (window.innerHeight + window.scrollY >= document.body.scrollHeight - 24) {
        current = sections[sections.length - 1].id;
      }
      setActive(current);
    };
    const onScroll = () => {
      if (!tick) tick = requestAnimationFrame(update);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    update();
  }

  function handleOpenTrigger(trigger) {
    const id = trigger.dataset.open;
    const group = trigger.dataset.group;
    const ids = group === "selected"
      ? selectedItems().map((item) => item.id)
      : itemsForTab(activeTab).map((item) => item.id);
    openInspect(id, ids, trigger);
  }

  if (selectedGrid) {
    selectedGrid.addEventListener("click", (event) => {
      const trigger = event.target.closest("[data-open]");
      if (trigger && selectedGrid.contains(trigger)) handleOpenTrigger(trigger);
    });
  }

  if (indexList) {
    indexList.addEventListener("click", (event) => {
      const trigger = event.target.closest("[data-open]");
      if (trigger && indexList.contains(trigger)) handleOpenTrigger(trigger);
    });
    const previewFromEvent = (event) => {
      const row = event.target.closest("[data-open]");
      if (row && indexList.contains(row)) setPreview(byId(row.dataset.open));
    };
    indexList.addEventListener("mouseover", previewFromEvent);
    indexList.addEventListener("focusin", previewFromEvent);
  }

  if (indexTabs) {
    indexTabs.addEventListener("click", (event) => {
      const tab = event.target.closest("[data-tab]");
      if (!tab) return;
      const next = tab.dataset.tab;
      if (next === activeTab) return;
      activeTab = next;
      renderTabs();
      renderIndex();
    });
  }

  if (inspectEl) {
    inspectEl.addEventListener("click", (event) => {
      if (event.target.closest("[data-close]")) closeInspect();
      const thumb = event.target.closest("[data-shot]");
      if (thumb) {
        const item = byId(stack[cursor]);
        if (item) showShot(item, Number(thumb.dataset.shot));
      }
    });
    const frame = document.getElementById("sheet-frame");
    if (frame) {
      bindFrameSwipe(frame, (delta) => {
        const item = byId(stack[cursor]);
        if (!item) return;
        if (shotsOf(item).length > 1) showShot(item, shot + delta);
        else step(delta);
      });
      frame.addEventListener("dragstart", (event) => event.preventDefault());
    }
    document.getElementById("sheet-prev").addEventListener("click", () => step(-1));
    document.getElementById("sheet-next").addEventListener("click", () => step(1));
  }

  document.addEventListener("click", (event) => {
    if (suppressClickUntil && performance.now() < suppressClickUntil) {
      suppressClickUntil = 0;
      event.preventDefault();
      event.stopPropagation();
    }
  }, true);

  document.addEventListener("keydown", (event) => {
    if (!inspectEl || inspectEl.hidden) return;
    if (event.key === "Escape") {
      event.preventDefault();
      closeInspect();
      return;
    }
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      step(-1);
      return;
    }
    if (event.key === "ArrowRight") {
      event.preventDefault();
      step(1);
      return;
    }
    if (event.key === "Tab") {
      const nodes = focusable();
      if (!nodes.length) return;
      const first = nodes[0];
      const last = nodes[nodes.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }
  });

  function applyHashTab() {
    const hash = (location.hash || "").replace("#", "");
    if (hash === "games" || hash === "projects" || hash === "work" || hash === "archive") {
      activeTab = hash;
      renderTabs();
      renderIndex();
      const indexSec = document.getElementById("index");
      if (indexSec) indexSec.scrollIntoView({ behavior: "smooth" });
    }
  }

  window.addEventListener("hashchange", applyHashTab);

  renderSelected();
  renderTabs();
  renderIndex();
  renderTimeline();
  renderStrip();
  observeReveals(document);
  bindNavHighlight();
  applyHashTab();
})();

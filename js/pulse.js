(function () {
  const WEEKS = 53;

  const board = document.getElementById("pulse-board");
  const months = document.getElementById("pulse-months");
  const totalEl = document.getElementById("pulse-total");
  if (!board) return;

  let activity = {
    contributions: (window.CONTRIBUTIONS_SNAPSHOT && window.CONTRIBUTIONS_SNAPSHOT.days) || [],
    events: (window.ACTIVITY_SNAPSHOT && window.ACTIVITY_SNAPSHOT.days) || [],
    total: window.CONTRIBUTIONS_SNAPSHOT && window.CONTRIBUTIONS_SNAPSHOT.total,
  };

  function pad(n) { return String(n).padStart(2, "0"); }
  function iso(date) {
    return date.getFullYear() + "-" + pad(date.getMonth() + 1) + "-" + pad(date.getDate());
  }
  function sundayOf(date) {
    const next = new Date(date.getFullYear(), date.getMonth(), date.getDate(), 12);
    next.setDate(next.getDate() - next.getDay());
    return next;
  }
  function monthLabel(date) {
    return date.toLocaleString("en", { month: "short", day: "numeric" });
  }

  function calendar(source) {
    const heat = {};
    (source.contributions || []).forEach((day) => { heat[day.date] = day; });
    const routed = {};
    (source.events || []).forEach((day) => { routed[day.date] = day; });
    const start = sundayOf(new Date());
    start.setDate(start.getDate() - (WEEKS - 1) * 7);
    const list = [];
    for (let i = 0; i < WEEKS * 7; i += 1) {
      const date = new Date(start);
      date.setDate(start.getDate() + i);
      const key = iso(date);
      const rec = heat[key] || {};
      const ev = routed[key] || {};
      list.push({
        date: key,
        count: rec.count || 0,
        level: rec.level || 0,
        commits: ev.commits || 0,
        prs: ev.prs || 0,
        repos: ev.repos || {},
      });
    }
    return list;
  }

  function fitMonthLabels() {
    if (!months) return;
    const labels = [...months.querySelectorAll("span")].filter((el) => el.textContent);
    for (let i = 0; i < labels.length - 1; i += 1) {
      const curr = labels[i];
      const next = labels[i + 1];
      if (!curr.textContent || !next.textContent) continue;
      if (curr.getBoundingClientRect().right > next.getBoundingClientRect().left - 4) {
        curr.textContent = "";
      }
    }
  }

  function renderBoard() {
    const cells = calendar(activity);
    if (totalEl) {
      const sum = activity.total || cells.reduce((n, cell) => n + cell.count, 0);
      totalEl.textContent = sum ? sum.toLocaleString("en") + " contributions" : "";
    }
    if (months) {
      let prev = "";
      months.innerHTML = cells.filter((_, i) => i % 7 === 0).map((cell) => {
        const label = new Date(cell.date + "T12:00:00").toLocaleString("en", { month: "short" });
        const show = label !== prev;
        prev = label;
        return "<span>" + (show ? label : "") + "</span>";
      }).join("");
      const shown = [...months.querySelectorAll("span")].filter((el) => el.textContent);
      if (shown.length) shown[shown.length - 1].classList.add("is-end");
      requestAnimationFrame(fitMonthLabels);
    }
    board.innerHTML = cells.map((cell, index) => {
      const classes = ["pulse-cell", "lv-" + cell.level];
      if (cell.prs) classes.push("is-pr");
      const bits = [];
      if (cell.count) bits.push(cell.count + (cell.count === 1 ? " contribution" : " contributions"));
      else bits.push("No contributions");
      if (cell.prs) bits.push(cell.prs + (cell.prs === 1 ? " pull request" : " pull requests"));
      const names = Object.keys(cell.repos).map((repo) => repo.split("/")[1]).join(", ");
      const title = monthLabel(new Date(cell.date + "T12:00:00")) + " · " + bits.join(" · ") + (names ? " · " + names : "");
      return '<span class="' + classes.join(" ") + '" data-i="' + index + '" title="' + title + '"></span>';
    }).join("");
  }

  renderBoard();
  if (typeof window.loadActivity === "function") {
    window.loadActivity().then((data) => {
      activity = data;
      renderBoard();
    }).catch(function () {});
  }

  let monthTimer = 0;
  window.addEventListener("resize", () => {
    clearTimeout(monthTimer);
    monthTimer = setTimeout(renderBoard, 120);
  });
})();

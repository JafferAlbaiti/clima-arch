/* =====================================
   CLIMA ARCH
   Development Journal
   Version 1.0
   Reads journal-data.js and draws a timeline.
===================================== */

(function () {

  const box = document.getElementById("journal-list");
  if (!box) { return; }

  if (typeof CLIMA_JOURNAL === "undefined") {
    box.textContent = "The journal data file (journal-data.js) did not load.";
    return;
  }

  function el(tag, cls, txt) {
    const n = document.createElement(tag);
    if (cls) { n.className = cls; }
    if (txt !== undefined) { n.textContent = txt; }
    return n;
  }

  function list(items) {
    const ul = el("ul");
    items.forEach(t => ul.appendChild(el("li", "", t)));
    return ul;
  }

  // live counts
  const stats = document.getElementById("journal-stats");
  if (stats) {
    const tools = document.querySelectorAll(".tool-card").length;
    const places = typeof CLIMA_LOCATIONS !== "undefined" ? Object.keys(CLIMA_LOCATIONS).length : 0;
    const mats = typeof CLIMA_MATERIALS !== "undefined" ? CLIMA_MATERIALS.length : 0;
    [[tools, "tools"], [places, "places"], [mats, "materials"], [CLIMA_JOURNAL.length, "journal entries"]]
      .forEach(pair => {
        const s = el("div", "jr-stat");
        s.appendChild(el("strong", "", String(pair[0])));
        s.appendChild(el("span", "", pair[1]));
        stats.appendChild(s);
      });
  }

  CLIMA_JOURNAL.forEach((entry, i) => {
    const d = el("details", "jr-card");
    if (i === 0) { d.open = true; }

    const s = el("summary");
    s.appendChild(el("span", "jr-when", entry.when));
    s.appendChild(el("span", "jr-title", entry.title));
    s.appendChild(el("span", "jr-summary", entry.summary));
    d.appendChild(s);

    const body = el("div", "jr-body");

    if (entry.built && entry.built.length) {
      body.appendChild(el("p", "jr-sub", "WHAT WAS BUILT"));
      body.appendChild(list(entry.built));
    }

    if (entry.problems && entry.problems.length) {
      body.appendChild(el("p", "jr-sub jr-warn", "WHAT WENT WRONG AND HOW IT WAS FIXED"));
      entry.problems.forEach(p => {
        const item = el("div", "jr-problem");
        item.appendChild(el("p", "jr-problem-text", p.problem));
        item.appendChild(el("p", "jr-fix", "Fix: " + p.fix));
        body.appendChild(item);
      });
    }

    if (entry.decision) {
      body.appendChild(el("p", "jr-sub", "DECISION"));
      body.appendChild(el("p", "jr-decision", entry.decision));
    }

    d.appendChild(body);
    box.appendChild(d);
  });

})();

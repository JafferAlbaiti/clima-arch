/* =====================================
   CLIMA ARCH
   Climate Design Library (module 09)
   Version 1.0
   Reads library-data.js. Picks the climate
   from the Climate Study when it is loaded.
===================================== */

(function () {

  const $ = id => document.getElementById(id);

  const DATA = typeof CLIMA_LIBRARY !== "undefined" ? CLIMA_LIBRARY : null;
  const box = $("lib-list");

  if (!box) { return; }

  if (!DATA) {
    box.textContent = "The library data file (library-data.js) did not load.";
    return;
  }

  const state = { climate: "humid", chosen: false };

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

  function renderControls() {
    const row = $("lib-climate");
    row.innerHTML = "";
    Object.keys(DATA).forEach(key => {
      const b = el("button", "choice-button", DATA[key].label);
      b.type = "button";
      b.setAttribute("aria-pressed", String(key === state.climate));
      b.addEventListener("click", () => {
        state.climate = key;
        state.chosen = true;
        renderControls();
        renderList();
      });
      row.appendChild(b);
    });
  }

  function renderList() {
    const c = DATA[state.climate];
    $("lib-summary").textContent = c.summary;
    $("lib-places").textContent = "Typical of: " + c.places;

    const open = new Set();
    box.querySelectorAll("details[open]").forEach(d => open.add(d.dataset.key));

    box.innerHTML = "";

    c.topics.forEach(t => {
      const d = el("details", "lib-card");
      d.dataset.key = t.key;
      if (open.has(t.key)) { d.open = true; }

      const s = el("summary");
      s.appendChild(el("span", "lib-name", t.name));
      s.appendChild(el("span", "lib-count", t.do.length + " do · " + t.avoid.length + " avoid"));
      d.appendChild(s);

      const body = el("div", "lib-body");
      body.appendChild(el("p", "lib-sub", "DO"));
      body.appendChild(list(t.do));
      body.appendChild(el("p", "lib-sub lib-avoid", "AVOID"));
      body.appendChild(list(t.avoid));

      if (t.tool && $(t.tool)) {
        const a = el("a", "lib-link", "Open the related tool ↗");
        a.href = "#" + t.tool;
        body.appendChild(a);
      }

      d.appendChild(body);
      box.appendChild(d);
    });
  }

  function readClimate() {
    const node = $("climate-type");
    if (!node || state.chosen) { return; }
    const t = node.textContent.toLowerCase();
    let found = null;
    if (t.indexOf("humid") !== -1) { found = "humid"; }
    else if (t.indexOf("hot-dry") !== -1) { found = "dry"; }
    else if (t.indexOf("highland") !== -1) { found = "highland"; }
    else if (t.indexOf("moderate") !== -1) { found = "moderate"; }
    if (found && found !== state.climate && DATA[found]) {
      state.climate = found;
      renderControls();
      renderList();
    }
  }

  const node = $("climate-type");
  if (node && typeof MutationObserver !== "undefined") {
    new MutationObserver(readClimate).observe(node, { childList: true, characterData: true, subtree: true });
  }

  const sel = $("location");
  if (sel) { sel.addEventListener("change", () => { state.chosen = false; }); }

  window.ClimaLibrary = {
    climateLabel() { return DATA[state.climate].label; },
    topics() { return DATA[state.climate].topics.map(t => t.name); }
  };

  renderControls();
  renderList();
  readClimate();

})();

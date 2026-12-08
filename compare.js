/* =====================================
   CLIMA ARCH
   Project Comparison Module
   Version 1.0
   Saves the current settings of the tools as Concept A or B,
   then compares the two on the same criteria.
===================================== */

(function () {

  const $ = id => document.getElementById(id);

  const rowsBox = $("cmp-rows");

  if (!rowsBox || !$("cmp-save-a")) {
    console.error("CLIMA ARCH comparison module could not start.");
    return;
  }

  const STORAGE_KEY = "clima-concepts-v1";

  const concepts = { A: null, B: null };
  let materialKey = "brick";


  /* ---------- reading the other tools ---------- */

  function read(id) {
    const node = $(id);
    return node ? node.textContent.trim() : "";
  }

  function pressed(containerId) {
    const box = $(containerId);
    const node = box ? box.querySelector('[aria-pressed="true"]') : null;
    return node ? node.textContent.trim() : "";
  }

  function number(text) {
    const value = parseFloat(String(text).replace(/[^0-9.\-]/g, ""));
    return isNaN(value) ? null : value;
  }

  function sunOnWall(faceKey) {

    const bars = $("facade-bars");
    if (!bars) { return null; }

    const rows = Array.from(bars.children);

    for (let i = 0; i < rows.length; i++) {
      const name = rows[i].querySelector(".facade-name");
      const value = rows[i].querySelector(".facade-value");
      if (name && value && name.textContent.trim() === faceKey) {
        return number(value.textContent);
      }
    }

    return null;
  }

  function snapshot(slot) {

    const nameField = $("cmp-name");
    const typed = nameField ? nameField.value.trim() : "";

    const faceKey = pressed("day-face");

    const list = window.ClimaMaterials
      ? window.ClimaMaterials.list()
      : [];
    const material = list.find(m => m.key === materialKey) || null;

    const dayTips = Array.from(
      ($("day-tips") || { children: [] }).children
    ).map(n => n.textContent);

    const verdictBox = $("vent-verdict");

    return {
      name: typed || ("Concept " + slot),
      site: read("orient-site-name") || read("climate-site-name"),
      face: faceKey,
      sunPercent: sunOnWall(faceKey),
      airflow: pressed("vent-mode"),
      roomDepth: pressed("vent-depth"),
      ventOk: !!(verdictBox && verdictBox.classList.contains("good")),
      openable: read("v-open"),
      df: number(read("d-df")),
      rating: read("d-rating"),
      depthPass: dayTips.some(t => t.indexOf("passes the depth test") !== -1),
      glassFloor: read("d-floor"),
      material: material ? material.name : "",
      u: material ? material.u : null,
      mass: material ? material.mass : null,
      fit: material ? material.fit : "",
      climate: window.ClimaMaterials
        ? window.ClimaMaterials.climateLabel() : ""
    };
  }


  /* ---------- comparing ---------- */

  const RATING_SCORE = {
    "Well lit": 3, "Very bright": 2, "Dim": 1, "Very dark": 0
  };

  const FIT_SCORE = { "Good fit": 2, "Fair fit": 1, "Poor fit": 0 };

  function pick(a, b, higherWins) {
    if (a === null || b === null || a === b) { return ""; }
    const aWins = higherWins ? a > b : a < b;
    return aWins ? "A" : "B";
  }

  function buildRows(a, b) {

    const dash = v => (v === null || v === undefined || v === "") ? "–" : v;

    return [
      {
        label: "Site",
        a: dash(a.site), b: dash(b.site), win: ""
      },
      {
        label: "Window wall faces",
        a: dash(a.face), b: dash(b.face), win: ""
      },
      {
        label: "Sun on the window wall · lower is better",
        a: a.sunPercent === null ? "–" : a.sunPercent + "%",
        b: b.sunPercent === null ? "–" : b.sunPercent + "%",
        win: pick(a.sunPercent, b.sunPercent, false)
      },
      {
        label: "Airflow type",
        a: dash(a.airflow) + " · " + dash(a.roomDepth) + " deep",
        b: dash(b.airflow) + " · " + dash(b.roomDepth) + " deep",
        win: ""
      },
      {
        label: "Ventilation check",
        a: a.ventOk ? "Works" : "Needs work",
        b: b.ventOk ? "Works" : "Needs work",
        win: pick(a.ventOk ? 1 : 0, b.ventOk ? 1 : 0, true)
      },
      {
        label: "Openable area needed",
        a: dash(a.openable), b: dash(b.openable), win: ""
      },
      {
        label: "Average daylight factor",
        a: a.df === null ? "–" : a.df.toFixed(1) + "%",
        b: b.df === null ? "–" : b.df.toFixed(1) + "%",
        win: ""
      },
      {
        label: "Daylight rating",
        a: dash(a.rating), b: dash(b.rating),
        win: pick(
          RATING_SCORE[a.rating] === undefined ? null : RATING_SCORE[a.rating],
          RATING_SCORE[b.rating] === undefined ? null : RATING_SCORE[b.rating],
          true
        )
      },
      {
        label: "Room depth test for daylight",
        a: a.depthPass ? "Passes" : "Too deep",
        b: b.depthPass ? "Passes" : "Too deep",
        win: pick(a.depthPass ? 1 : 0, b.depthPass ? 1 : 0, true)
      },
      {
        label: "Glass area vs floor",
        a: dash(a.glassFloor), b: dash(b.glassFloor), win: ""
      },
      {
        label: "Wall material",
        a: dash(a.material), b: dash(b.material), win: ""
      },
      {
        label: "Wall U-value · lower is better",
        a: a.u === null ? "–" : a.u.toFixed(2) + " W/m²K",
        b: b.u === null ? "–" : b.u.toFixed(2) + " W/m²K",
        win: pick(
          a.u === null ? null : Math.round(a.u * 100),
          b.u === null ? null : Math.round(b.u * 100),
          false
        )
      },
      {
        label: "Wall weight",
        a: a.mass === null ? "–" : Math.round(a.mass) + " kg/m²",
        b: b.mass === null ? "–" : Math.round(b.mass) + " kg/m²",
        win: ""
      },
      {
        label: "Fit for the climate",
        a: dash(a.fit), b: dash(b.fit),
        win: pick(
          FIT_SCORE[a.fit] === undefined ? null : FIT_SCORE[a.fit],
          FIT_SCORE[b.fit] === undefined ? null : FIT_SCORE[b.fit],
          true
        )
      }
    ];
  }


  /* ---------- drawing ---------- */

  function el(tag, className, content) {
    const node = document.createElement(tag);
    if (className) { node.className = className; }
    if (content !== undefined) { node.textContent = content; }
    return node;
  }

  function loadStored() {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      const data = raw ? JSON.parse(raw) : {};
      concepts.A = data.A || null;
      concepts.B = data.B || null;
    } catch (error) {
      concepts.A = null;
      concepts.B = null;
    }
  }

  function store() {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(concepts));
    } catch (error) {
      setStatus("Saved for now. This browser will not keep it after you close the page.");
    }
  }

  function setStatus(message) {
    const node = $("cmp-status");
    if (node) { node.textContent = message; }
  }

  function renderMaterialButtons() {

    const box = $("cmp-material");
    box.innerHTML = "";

    const list = window.ClimaMaterials ? window.ClimaMaterials.list() : [];

    list.forEach(m => {
      const button = el("button", "choice-button", m.name);
      button.type = "button";
      button.setAttribute("aria-pressed", String(m.key === materialKey));
      button.addEventListener("click", () => {
        materialKey = m.key;
        renderMaterialButtons();
      });
      box.appendChild(button);
    });
  }

  function conceptCard(slot, data) {

    const card = el("details", "mat-card cmp-concept");

    const summary = el("summary");
    const head = el("div", "mat-head");
    head.appendChild(el("strong", "mat-name",
      data ? data.name : "Concept " + slot + " is empty"));
    head.appendChild(el("span", "mat-fit " + (data ? "good" : "fair"),
      data ? "Saved" : "Empty"));
    summary.appendChild(head);

    summary.appendChild(el("div", "mat-meta",
      data
        ? data.site + " · " + data.material
        : "Set up the tools above, then press Save as Concept " + slot + "."
    ));

    card.appendChild(summary);

    if (data) {

      const body = el("div", "mat-body");
      const list = el("ul", "");

      [
        "Window wall faces " + data.face +
          (data.sunPercent === null ? "" : " (" + data.sunPercent + "% sun)"),
        "Ventilation: " + data.airflow + " airflow, " + data.roomDepth +
          " deep room. " + (data.ventOk ? "Works." : "Needs work."),
        "Daylight: " + (data.df === null ? "–" : data.df.toFixed(1) + "%") +
          " · " + data.rating,
        "Wall: " + data.material + " · " + data.fit +
          " for a " + data.climate.toLowerCase() + " climate"
      ].forEach(t => list.appendChild(el("li", "", t)));

      body.appendChild(list);

      const clear = el("button", "choice-button", "Remove Concept " + slot);
      clear.type = "button";
      clear.addEventListener("click", () => {
        concepts[slot] = null;
        store();
        renderAll();
        setStatus("Concept " + slot + " removed.");
      });
      body.appendChild(clear);

      card.appendChild(body);
    }

    return card;
  }

  function renderConcepts() {

    const box = $("cmp-concepts");
    box.innerHTML = "";
    box.appendChild(conceptCard("A", concepts.A));
    box.appendChild(conceptCard("B", concepts.B));
  }

  function renderResult() {

    const result = $("cmp-result");
    rowsBox.innerHTML = "";

    if (!concepts.A || !concepts.B) {
      result.hidden = true;
      return;
    }

    result.hidden = false;

    const a = concepts.A;
    const b = concepts.B;

    const rows = buildRows(a, b);

    let winsA = 0;
    let winsB = 0;
    let counted = 0;

    rows.forEach(row => {
      if (row.win) { counted += 1; }
      if (row.win === "A") { winsA += 1; }
      if (row.win === "B") { winsB += 1; }
    });

    let verdict;

    if (winsA === winsB) {
      verdict = "The two concepts are level on the " + counted +
        " measurable criteria (" + winsA + " each). Look at the rows " +
        "below to decide what matters most for this building.";
    } else {
      const leader = winsA > winsB ? a : b;
      const lead = Math.max(winsA, winsB);
      verdict = leader.name + " does better on " + lead + " of " +
        counted + " criteria. This only counts the criteria these " +
        "tools can measure, so use it as a guide to the conversation, " +
        "not a final answer.";
    }

    setText("cmp-count", rows.length + " rows");
    setText("cmp-verdict", verdict);
    setText("cmp-head-a", a.name);
    setText("cmp-head-b", b.name);
    setText("cmp-score", a.name + " " + winsA + "  ·  " + winsB + " " + b.name);

    rows.forEach(row => {

      const line = el("div", "cmp-row");
      line.appendChild(el("p", "cmp-label", row.label));

      const pair = el("div", "cmp-pair");

      const cellA = el("div", "cmp-cell" + (row.win === "A" ? " win" : ""));
      cellA.appendChild(el("span", "", a.name));
      cellA.appendChild(el("strong", "", row.a));

      const cellB = el("div", "cmp-cell" + (row.win === "B" ? " win" : ""));
      cellB.appendChild(el("span", "", b.name));
      cellB.appendChild(el("strong", "", row.b));

      pair.appendChild(cellA);
      pair.appendChild(cellB);
      line.appendChild(pair);
      rowsBox.appendChild(line);
    });
  }

  function setText(id, text) {
    const node = $(id);
    if (node) { node.textContent = text; }
  }

  function renderAll() {
    renderConcepts();
    renderResult();
  }

  function save(slot) {

    concepts[slot] = snapshot(slot);
    store();
    renderAll();

    const field = $("cmp-name");
    if (field) { field.value = ""; }

    setStatus(
      "Saved as Concept " + slot + ". " +
      (concepts.A && concepts.B
        ? "Scroll down to see the comparison."
        : "Now change the tools and save the other concept.")
    );
  }

  $("cmp-save-a").addEventListener("click", () => save("A"));
  $("cmp-save-b").addEventListener("click", () => save("B"));

  loadStored();
  renderMaterialButtons();
  renderAll();

})();

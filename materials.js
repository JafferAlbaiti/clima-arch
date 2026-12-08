/* =====================================
   CLIMA ARCH
   Materials Library Module
   Version 1.0
   Values are typical figures from published tables.
   Early design guidance. Test local materials.
===================================== */

(function () {

  const $ = id => document.getElementById(id);

  const listBox = $("mat-list");

  if (!listBox) {
    console.error("CLIMA ARCH materials module could not start.");
    return;
  }

  // lambda = thermal conductivity, W/mK (lower insulates better)
  // density in kg/m3, thickness in metres (typical single wall)
  // The materials live in materials-data.js, which loads first.
  // To add a material, edit materials-data.js. Do not edit it here.
  const MATERIALS = typeof CLIMA_MATERIALS !== "undefined"
    ? CLIMA_MATERIALS : [];

  const CLIMATES = {
    humid: {
      label: "Warm-humid",
      note: "Light walls that do not hold heat do best, as long as they are shaded and ventilated.",
      prefer: "light"
    },
    dry: {
      label: "Hot-dry",
      note: "Heavy walls soak up the day's heat and release it at night. Shade them well.",
      prefer: "heavy"
    },
    highland: {
      label: "Temperate highland",
      note: "Medium to heavy walls with decent insulation keep cool nights from chilling the rooms.",
      prefer: "medium"
    },
    moderate: {
      label: "Warm moderate",
      note: "Medium walls balance daytime heat and cool nights. Shade and ventilation matter more than the material.",
      prefer: "medium"
    }
  };

  const state = { climate: "humid", climateChosen: false, group: "All" };

  const SOURCES = typeof CLIMA_MATERIAL_SOURCES !== "undefined"
    ? CLIMA_MATERIAL_SOURCES : {};


  /* ---------- calculations ---------- */

  const R_SURFACES = 0.17; // inside 0.13 + outside 0.04, m2K/W

  function uValue(material) {
    return 1 / (R_SURFACES + material.thickness / material.lambda);
  }

  function massPerArea(material) {
    return material.density * material.thickness;
  }

  function massClass(mass) {
    if (mass < 150) { return "light"; }
    if (mass < 300) { return "medium"; }
    return "heavy";
  }

  function fit(material) {

    const kind = massClass(massPerArea(material));
    const prefer = CLIMATES[state.climate].prefer;

    if (kind === prefer) { return { label: "Good fit", rank: 0, level: "good" }; }

    const adjacent =
      (kind === "medium") || (prefer === "medium");

    return adjacent
      ? { label: "Fair fit", rank: 1, level: "fair" }
      : { label: "Poor fit", rank: 2, level: "poor" };
  }

  const MASS_WORDS = {
    light: "Light",
    medium: "Medium weight",
    heavy: "Heavy"
  };


  /* ---------- drawing ---------- */

  function text(tag, className, content) {
    const node = document.createElement(tag);
    if (className) { node.className = className; }
    node.textContent = content;
    return node;
  }

  function addList(parent, title, items) {
    parent.appendChild(text("p", "mat-subtitle", title));
    const list = document.createElement("ul");
    items.forEach(item => list.appendChild(text("li", "", item)));
    parent.appendChild(list);
  }

  function renderControls() {

    const climateBox = $("mat-climate");
    climateBox.innerHTML = "";

    Object.keys(CLIMATES).forEach(key => {
      const button = text("button", "choice-button", CLIMATES[key].label);
      button.type = "button";
      button.setAttribute("aria-pressed", String(key === state.climate));
      button.addEventListener("click", () => {
        state.climate = key;
        state.climateChosen = true;
        renderControls();
        renderList();
      });
      climateBox.appendChild(button);
    });

    const groupBox = $("mat-group");
    groupBox.innerHTML = "";

    const groupNames = ["All"];
    MATERIALS.forEach(item => {
      if (groupNames.indexOf(item.group) === -1) {
        groupNames.push(item.group);
      }
    });

    groupNames.forEach(name => {
      const button = text("button", "choice-button", name);
      button.type = "button";
      button.setAttribute("aria-pressed", String(name === state.group));
      button.addEventListener("click", () => {
        state.group = name;
        renderControls();
        renderList();
      });
      groupBox.appendChild(button);
    });
  }

  function renderList() {

    const openKeys = new Set();
    listBox.querySelectorAll("details[open]").forEach(node => {
      openKeys.add(node.dataset.key);
    });

    listBox.innerHTML = "";

    setText("mat-climate-note", CLIMATES[state.climate].note);

    const rows = MATERIALS
      .filter(m => state.group === "All" || m.group === state.group)
      .map(m => ({ m, f: fit(m), u: uValue(m), mass: massPerArea(m) }))
      .sort((a, b) => a.f.rank - b.f.rank || a.u - b.u);

    const maxU = Math.max.apply(null, rows.map(r => r.u).concat([1]));

    rows.forEach(row => {

      const m = row.m;

      const card = document.createElement("details");
      card.className = "mat-card";
      card.dataset.key = m.key;
      if (openKeys.has(m.key)) { card.open = true; }

      const summary = document.createElement("summary");

      const head = document.createElement("div");
      head.className = "mat-head";
      head.appendChild(text("strong", "mat-name", m.name));
      head.appendChild(text("span", "mat-fit " + row.f.level, row.f.label));
      summary.appendChild(head);

      const meta = document.createElement("div");
      meta.className = "mat-meta";
      meta.appendChild(text("span", "",
        MASS_WORDS[massClass(row.mass)] + " · " +
        Math.round(row.mass) + " kg/m²"));
      meta.appendChild(text("span", "",
        "U-value " + row.u.toFixed(2) + " W/m²K"));
      summary.appendChild(meta);

      const bar = document.createElement("div");
      bar.className = "mat-bar";
      const fill = document.createElement("span");
      fill.style.width = Math.max(row.u / maxU * 100, 4) + "%";
      bar.appendChild(fill);
      summary.appendChild(bar);

      card.appendChild(summary);

      const body = document.createElement("div");
      body.className = "mat-body";

      const facts = document.createElement("div");
      facts.className = "solar-results mat-facts";

      [
        ["Thermal conductivity",
          m.lambda.toFixed(2) + " W/mK"],
        ["Density", m.density + " kg/m³"],
        ["Typical thickness", Math.round(m.thickness * 1000) + " mm"],
        ["Group", m.group]
      ].forEach(pair => {
        const item = document.createElement("div");
        item.className = "result-card";
        item.appendChild(text("span", "", pair[0]));
        item.appendChild(text("strong", "", pair[1]));
        facts.appendChild(item);
      });

      body.appendChild(facts);

      if (m.range) {
        body.appendChild(text("p", "mat-range", m.range + "."));
      }

      body.appendChild(text("p", "mat-uses", "Used for: " + m.uses));
      addList(body, "STRENGTHS", m.good);
      addList(body, "WATCH OUT FOR", m.watch);
      body.appendChild(text("p", "mat-carbon", "Carbon: " + m.carbon));

      const src = SOURCES[m.source] ||
        { label: "Source not listed", url: "#" };
      const sourceLine = document.createElement("p");
      sourceLine.className = "mat-source";
      sourceLine.appendChild(document.createTextNode("Source: "));
      const link = document.createElement("a");
      link.href = src.url;
      link.target = "_blank";
      link.rel = "noopener";
      link.textContent = src.label;
      sourceLine.appendChild(link);
      body.appendChild(sourceLine);

      card.appendChild(body);
      listBox.appendChild(card);
    });
  }

  function setText(id, content) {
    const node = $(id);
    if (node) { node.textContent = content; }
  }


  /* ---------- link to the Climate Study ---------- */

  function readClimateType() {

    const node = $("climate-type");
    if (!node || state.climateChosen) { return; }

    const content = node.textContent.toLowerCase();
    let found = null;

    if (content.indexOf("humid") !== -1) { found = "humid"; }
    else if (content.indexOf("hot-dry") !== -1) { found = "dry"; }
    else if (content.indexOf("highland") !== -1) { found = "highland"; }
    else if (content.indexOf("moderate") !== -1) { found = "moderate"; }

    if (found && found !== state.climate) {
      state.climate = found;
      renderControls();
      renderList();
    }
  }

  const climateTypeNode = $("climate-type");
  if (climateTypeNode && typeof MutationObserver !== "undefined") {
    new MutationObserver(readClimateType).observe(
      climateTypeNode,
      { childList: true, characterData: true, subtree: true }
    );
  }

  const locationSelect = $("location");
  if (locationSelect) {
    locationSelect.addEventListener("change", () => {
      state.climateChosen = false;
    });
  }

  // Read-only access for the comparison tool
  window.ClimaMaterials = {
    list() {
      return MATERIALS.map(m => ({
        key: m.key,
        name: m.name,
        u: uValue(m),
        mass: massPerArea(m),
        massWord: MASS_WORDS[massClass(massPerArea(m))],
        fit: fit(m).label
      }));
    },
    climateLabel() {
      return CLIMATES[state.climate].label;
    }
  };

  renderControls();
  renderList();
  readClimateType();

  /* ---------- safety net ----------
     If materials.css did not load (for example the file is
     missing or named differently), add the same styles here so
     the library never shows unstyled. */

  const FALLBACK_CSS = "/* =====================================\n   CLIMA ARCH\n   Materials Library styles\n   Version 1.0\n===================================== */\n\n.mat-section {\n  padding: clamp(40px, 6vw, 70px) clamp(14px, 5vw, 7%);\n  background: #ffffff;\n}\n\n.mat-section .solar-panel {\n  background: #f6f7f5;\n}\n\n#mat-climate-note {\n  margin-top: 12px;\n  padding: 12px 14px;\n  background: var(--green-soft);\n  color: var(--green-dark);\n  font-size: 13px;\n}\n\n#mat-list {\n  margin-top: 18px;\n  display: grid;\n  gap: 10px;\n}\n\n.mat-card {\n  border: 1px solid var(--line);\n  background: #fff;\n}\n\n.mat-card summary {\n  display: block;\n  padding: 16px;\n  cursor: pointer;\n  list-style: none;\n  -webkit-tap-highlight-color: transparent;\n}\n\n.mat-card summary::-webkit-details-marker { display: none; }\n\n.mat-head {\n  display: flex;\n  flex-wrap: wrap;\n  align-items: center;\n  justify-content: space-between;\n  gap: 8px;\n}\n\n.mat-name {\n  font-size: 15px;\n  color: var(--ink);\n}\n\n.mat-fit {\n  padding: 3px 10px;\n  font-size: 10px;\n  font-weight: 700;\n  letter-spacing: 0.04em;\n}\n\n.mat-fit.good { background: var(--green-soft); color: var(--green); }\n.mat-fit.fair { background: #f4efe3; color: #8a6d2f; }\n.mat-fit.poor { background: #f8ece6; color: #a4482a; }\n\n.mat-meta {\n  display: flex;\n  flex-wrap: wrap;\n  gap: 4px 16px;\n  margin-top: 8px;\n  color: var(--muted);\n  font-size: 11px;\n}\n\n.mat-bar {\n  height: 6px;\n  margin-top: 10px;\n  background: #ecefeb;\n}\n\n.mat-bar span {\n  display: block;\n  height: 100%;\n  background: #c4693f;\n}\n\n.mat-body {\n  padding: 4px 16px 18px;\n  border-top: 1px solid var(--line);\n}\n\n.mat-facts { margin-top: 14px; }\n\n.mat-subtitle {\n  margin-top: 14px;\n  color: var(--muted);\n  font-size: 10px;\n  letter-spacing: 0.08em;\n}\n\n.mat-body ul {\n  margin: 6px 0 0 18px;\n  font-size: 13px;\n  line-height: 1.7;\n  color: var(--text);\n}\n\n.mat-uses,\n.mat-carbon,\n.mat-range,\n.mat-source {\n  margin-top: 12px;\n  font-size: 12px;\n  color: var(--text);\n}\n\n.mat-source a {\n  color: var(--green);\n  text-decoration: underline;\n}\n\n.mat-roof {\n  margin-top: 18px;\n}\n";

  function ensureStyles() {

    const section = $("materials");
    if (!section || !window.getComputedStyle) { return; }

    const padding = window.getComputedStyle(section).paddingTop;

    if (padding === "0px" && !$("mat-style-fallback")) {
      const style = document.createElement("style");
      style.id = "mat-style-fallback";
      style.textContent = FALLBACK_CSS;
      document.head.appendChild(style);
    }
  }

  ensureStyles();
  window.addEventListener("load", ensureStyles);

})();

/* =====================================
   CLIMA ARCH
   Natural Ventilation Planner
   Version 1.0
   Rule-of-thumb design guidance. Not a CFD or engineering study.
===================================== */

(function () {

  const $ = id => document.getElementById(id);

  const SVG_NS = "http://www.w3.org/2000/svg";

  const diagram = $("vent-diagram");
  const locationSelect = $("location");

  if (!diagram || typeof CLIMA_LOCATIONS === "undefined") {
    console.error("CLIMA ARCH ventilation module could not start.");
    return;
  }

  const DIRECTIONS = [
    { key: "N",  name: "north",      azimuth: 0 },
    { key: "NE", name: "north-east", azimuth: 45 },
    { key: "E",  name: "east",       azimuth: 90 },
    { key: "SE", name: "south-east", azimuth: 135 },
    { key: "S",  name: "south",      azimuth: 180 },
    { key: "SW", name: "south-west", azimuth: 225 },
    { key: "W",  name: "west",       azimuth: 270 },
    { key: "NW", name: "north-west", azimuth: 315 }
  ];

  const CLIMATES = {
    humid: {
      label: "Warm-humid",
      percent: 20,
      summary: "Move as much air as possible. Air movement is what cools people when humidity is high.",
      tips: [
        "Aim for cross-ventilation in every habitable room, with openings on two opposite or adjacent walls.",
        "Use large, shaded, easily opened windows, louvres or breeze-blocks. Keep them open day and night.",
        "Raise the floor and use high ceilings with a ridge or gable vent so hot air can leave.",
        "Use light walls and a ventilated roof. Heavy walls hold the night's heat in a humid climate.",
        "Wide eaves or verandahs keep rain out, so windows can stay open in a storm."
      ]
    },
    dry: {
      label: "Hot-dry",
      percent: 8,
      summary: "Ventilate at night and seal against the heat by day. Daytime breezes only bring in hot air.",
      tips: [
        "Keep windows small and shaded. Close them in the heat of the day.",
        "Open everything at night to flush out heat, then close up before sunrise.",
        "Use thick walls and a courtyard or shaded outdoor room, so the cool night air is stored.",
        "Put openings high on the shaded side and use stack ventilation to pull hot air out.",
        "Plan wind catchers or a high outlet where the air is dusty or hot at ground level."
      ]
    },
    highland: {
      label: "Temperate highland",
      percent: 10,
      summary: "Ventilate for fresh air, not for cooling. Nights are cool, so keep the heat in.",
      tips: [
        "Use openings you can control: smaller windows with adjustable vents so you can open or close them.",
        "Provide permanent small vents high up for fresh air, and cooking or damp spaces with their own outlet.",
        "Let the morning sun warm the rooms, then ventilate in the afternoon if it gets stuffy.",
        "Do not over-ventilate at night. Draughts cost comfort when it is cool.",
        "Medium to heavy walls smooth out the daily swing between cool nights and warm afternoons."
      ]
    },
    moderate: {
      label: "Warm moderate",
      percent: 15,
      summary: "Mixed conditions. Design for good cross-ventilation but keep every opening controllable.",
      tips: [
        "Plan cross-ventilation for the warmest months and make every opening closable.",
        "Shade every window, and keep the larger openings on the side away from afternoon sun.",
        "Use a high-level outlet or roof vent so heat can escape.",
        "Combine moderate wall mass with night ventilation to take the edge off hot afternoons.",
        "Check the wind direction on the actual site before fixing window positions."
      ]
    }
  };

  const MODES = [
    { key: "cross",  label: "Cross" },
    { key: "single", label: "Single-sided" },
    { key: "stack",  label: "Stack" }
  ];

  const DEPTHS = [3, 4, 5, 6, 8, 10];
  const WIDTHS = [3, 4, 5, 6];
  const CEILINGS = [2.7, 3.0, 3.6];

  const state = {
    mode: "cross",
    depth: 5,
    width: 4,
    ceiling: 3.0,
    wind: "E",
    climate: "humid",
    climateChosen: false
  };


  /* ---------- tiny helpers ---------- */

  function svg(tag, attributes, text) {
    const node = document.createElementNS(SVG_NS, tag);
    Object.keys(attributes || {}).forEach(name => {
      node.setAttribute(name, attributes[name]);
    });
    if (text !== undefined) { node.textContent = text; }
    return node;
  }

  function setText(id, text) {
    const node = $(id);
    if (node) { node.textContent = text; }
  }

  function buttonGroup(containerId, items, getValue, onPick) {

    const box = $(containerId);
    box.innerHTML = "";

    items.forEach(item => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "choice-button";
      button.textContent = item.label;
      if (item.title) { button.title = item.title; }
      button.setAttribute(
        "aria-pressed",
        String(item.value === getValue())
      );
      button.addEventListener("click", () => {
        onPick(item.value);
        renderControls();
        renderAll();
      });
      box.appendChild(button);
    });
  }

  function renderControls() {

    buttonGroup(
      "vent-mode",
      MODES.map(m => ({ value: m.key, label: m.label })),
      () => state.mode,
      value => { state.mode = value; }
    );

    buttonGroup(
      "vent-depth",
      DEPTHS.map(d => ({ value: d, label: d + " m" })),
      () => state.depth,
      value => { state.depth = value; }
    );

    buttonGroup(
      "vent-width",
      WIDTHS.map(w => ({ value: w, label: w + " m" })),
      () => state.width,
      value => { state.width = value; }
    );

    buttonGroup(
      "vent-ceiling",
      CEILINGS.map(c => ({ value: c, label: c.toFixed(1) + " m" })),
      () => state.ceiling,
      value => { state.ceiling = value; }
    );

    buttonGroup(
      "vent-wind",
      DIRECTIONS.map(d => ({
        value: d.key, label: d.key, title: "Wind from the " + d.name
      })),
      () => state.wind,
      value => { state.wind = value; }
    );

    buttonGroup(
      "vent-climate",
      Object.keys(CLIMATES).map(key => ({
        value: key, label: CLIMATES[key].label
      })),
      () => state.climate,
      value => { state.climate = value; state.climateChosen = true; }
    );
  }


  /* ---------- numbers ---------- */

  function compute() {

    const climate = CLIMATES[state.climate];
    const area = state.depth * state.width;

    const crossReach = 5 * state.ceiling;
    const singleReach = 2 * state.ceiling;

    const free = area * climate.percent / 100;
    const inlet = free * 0.45;
    const outlet = free * 0.55;

    return {
      climate, area, crossReach, singleReach, free, inlet, outlet
    };
  }

  function renderResults() {

    const n = compute();

    setText("v-area", n.area.toFixed(0) + " m²");
    setText("v-open", n.free.toFixed(1) + " m²");
    setText("v-inlet", n.inlet.toFixed(1) + " m²");
    setText("v-outlet", n.outlet.toFixed(1) + " m²");
    setText("v-cross-reach", n.crossReach.toFixed(1) + " m");
    setText("v-single-reach", n.singleReach.toFixed(1) + " m");

    let verdict;
    let good = true;

    if (state.mode === "cross") {

      if (state.depth <= n.crossReach) {
        verdict =
          "Cross-ventilation can serve a room " + state.depth +
          " m deep with a " + state.ceiling.toFixed(1) +
          " m ceiling. Keep the path between the inlet and outlet " +
          "clear of walls and heavy furniture.";
      } else {
        good = false;
        verdict =
          "This room is deeper than cross-ventilation normally " +
          "reaches (about " + n.crossReach.toFixed(1) + " m). " +
          "Add a courtyard, a light well or a roof vent, or " +
          "make the room narrower.";
      }

    } else if (state.mode === "single") {

      if (state.depth <= n.singleReach) {
        verdict =
          "Single-sided ventilation can work for a room this " +
          "shallow (up to about " + n.singleReach.toFixed(1) +
          " m), but it moves little air. Use two windows on " +
          "the same wall, spaced as far apart as possible.";
      } else {
        good = false;
        verdict =
          "Single-sided ventilation reaches only about " +
          n.singleReach.toFixed(1) + " m into a room with this " +
          "ceiling height, so the back of a " + state.depth +
          " m room stays stuffy. Add openings on a second wall.";
      }

    } else {

      verdict =
        "Stack ventilation needs a low inlet and a high outlet at " +
        "least about 2 m apart in height. It works best when the " +
        "air inside is warmer than outside, so it is weak on cool " +
        "mornings and cannot replace cross-ventilation on still, " +
        "hot afternoons.";
    }

    const box = $("vent-verdict");
    box.textContent = verdict;
    box.className = "vent-verdict " + (good ? "good" : "warn");

    setText("vent-climate-title", n.climate.label);
    setText("vent-climate-note", n.climate.summary);

    const list = $("vent-tips");
    list.innerHTML = "";
    n.climate.tips.forEach(text => {
      const item = document.createElement("li");
      item.textContent = text;
      list.appendChild(item);
    });

    const dir = DIRECTIONS.find(d => d.key === state.wind);
    const lee = DIRECTIONS.find(
      d => d.azimuth === (dir.azimuth + 180) % 360
    );

    setText(
      "vent-wind-note",
      "With wind from the " + dir.name + ", put the main inlet on " +
      "the " + dir.name + " side and the larger outlet on the " +
      lee.name + " side. Small differences in wind direction " +
      "matter less than keeping the path between them open. " +
      "If the inlet wall faces east or west, shade it as well."
    );
  }


  /* ---------- diagram ---------- */

  function arrowDefs(root) {

    const defs = svg("defs");
    const marker = svg("marker", {
      id: "vent-arrowhead", viewBox: "0 0 10 10",
      refX: 8, refY: 5, markerWidth: 7, markerHeight: 7,
      orient: "auto-start-reverse"
    });
    marker.appendChild(svg("path", {
      d: "M 0 0 L 10 5 L 0 10 z", fill: "#3f7f9a"
    }));
    defs.appendChild(marker);
    root.appendChild(defs);
  }

  function flowLine(x1, y1, x2, y2, extra) {
    return svg("line", Object.assign({
      x1, y1, x2, y2, class: "flow-line",
      "marker-end": "url(#vent-arrowhead)"
    }, extra || {}));
  }

  function drawPlan(root) {

    const direction = DIRECTIONS.find(d => d.key === state.wind);

    // Schematic: wind blows left to right through the room, then
    // the group is rotated so the windward wall points toward
    // the real wind direction (north is up).
    const longSide = Math.max(state.depth, state.width);
    const scale = 150 / longSide;

    const roomWidth = state.depth * scale;
    const roomHeight = state.width * scale;

    const cx = 180;
    const cy = 150;

    const group = svg("g", {
      transform: "rotate(" + (direction.azimuth - 270) + " " + cx + " " + cy + ")"
    });

    const left = cx - roomWidth / 2;
    const right = cx + roomWidth / 2;
    const top = cy - roomHeight / 2;
    const bottom = cy + roomHeight / 2;

    group.appendChild(svg("rect", {
      x: left, y: top, width: roomWidth, height: roomHeight,
      class: "plan-room"
    }));

    const gap = Math.min(roomHeight * 0.5, 44);

    function opening(x, size, kind) {
      group.appendChild(svg("rect", {
        x: x - 3, y: cy - size / 2, width: 6, height: size,
        class: "plan-opening " + kind
      }));
    }

    const inletSize = gap * 0.8;
    const outletSize = gap;

    opening(left, inletSize, "inlet");

    if (state.mode === "cross") {
      opening(right, outletSize, "outlet");
    }

    const lines = [-0.3, 0, 0.3];

    lines.forEach(offset => {

      const y = cy + offset * inletSize;

      if (state.mode === "cross") {

        group.appendChild(flowLine(left - 52, y, right + 52, y));

      } else if (state.mode === "single") {

        const reach = Math.min(
          2 * state.ceiling * scale, roomWidth
        );

        group.appendChild(flowLine(
          left - 52, y, left + reach * 0.9, y,
          { class: "flow-line short" }
        ));

        // zone the air reaches
        group.appendChild(svg("rect", {
          x: left, y: top, width: reach, height: roomHeight,
          class: "plan-zone"
        }));

      } else {

        group.appendChild(flowLine(left - 52, y, cx - 10, y));
      }
    });

    root.appendChild(group);

    // North arrow (not rotated)
    const north = svg("g", { class: "north-arrow" });
    north.appendChild(svg("line", {
      x1: 330, y1: 58, x2: 330, y2: 22,
      stroke: "#414743", "stroke-width": 2,
      "marker-end": "url(#vent-arrowhead)"
    }));
    north.appendChild(svg("text", {
      x: 330, y: 76, "text-anchor": "middle", class: "plan-label"
    }, "N"));
    root.appendChild(north);

    root.appendChild(svg("text", {
      x: 16, y: 292, class: "plan-label"
    }, "Plan view · wind from the " + direction.name));
  }

  function drawSection(root) {

    // Section through a room: low inlet, high outlet
    const w = 220;
    const h = 150;
    const x0 = 70;
    const floor = 240;

    root.appendChild(svg("path", {
      d: "M " + x0 + " " + floor + " L " + (x0 + w) + " " + floor +
         " L " + (x0 + w) + " " + (floor - h) +
         " L " + (x0 + w / 2) + " " + (floor - h - 40) +
         " L " + x0 + " " + (floor - h) + " Z",
      class: "plan-room"
    }));

    root.appendChild(svg("line", {
      x1: 20, y1: floor, x2: 340, y2: floor,
      stroke: "#858b86", "stroke-width": 2
    }));

    // low inlet (left), high outlet (roof ridge)
    root.appendChild(svg("rect", {
      x: x0 - 3, y: floor - 50, width: 6, height: 36,
      class: "plan-opening inlet"
    }));

    root.appendChild(svg("rect", {
      x: x0 + w / 2 - 22, y: floor - h - 46, width: 44, height: 7,
      class: "plan-opening outlet"
    }));

    root.appendChild(flowLine(24, floor - 32, x0 + 40, floor - 32));

    // warm air rising
    [-30, 0, 30].forEach(offset => {
      root.appendChild(flowLine(
        x0 + w / 2 + offset, floor - 20,
        x0 + w / 2 + offset * 0.4, floor - h - 56,
        { class: "flow-line warm" }
      ));
    });

    root.appendChild(svg("text", {
      x: 16, y: 292, class: "plan-label"
    }, "Section · cool air in low, warm air out high"));
  }

  function renderDiagram() {

    diagram.innerHTML = "";
    arrowDefs(diagram);

    if (state.mode === "stack") {
      drawSection(diagram);
    } else {
      drawPlan(diagram);
    }
  }

  function renderAll() {
    renderResults();
    renderDiagram();
  }


  /* ---------- link to the Climate Study ---------- */

  function readClimateType() {

    const node = $("climate-type");
    if (!node || state.climateChosen) { return; }

    const text = node.textContent.toLowerCase();
    let found = null;

    if (text.indexOf("humid") !== -1) { found = "humid"; }
    else if (text.indexOf("hot-dry") !== -1) { found = "dry"; }
    else if (text.indexOf("highland") !== -1) { found = "highland"; }
    else if (text.indexOf("moderate") !== -1) { found = "moderate"; }

    if (found && found !== state.climate) {
      state.climate = found;
      renderControls();
      renderAll();
    }
  }

  const climateTypeNode = $("climate-type");
  if (climateTypeNode && typeof MutationObserver !== "undefined") {
    new MutationObserver(readClimateType).observe(
      climateTypeNode,
      { childList: true, characterData: true, subtree: true }
    );
  }

  function updateSite() {

    const key = locationSelect ? locationSelect.value : "kampala";
    const place = CLIMA_LOCATIONS[key] || CLIMA_LOCATIONS.kampala;

    const latitude =
      Math.abs(place.latitude).toFixed(2) + "° " +
      (place.latitude >= 0 ? "N" : "S");

    const longitude =
      Math.abs(place.longitude).toFixed(2) + "° " +
      (place.longitude >= 0 ? "E" : "W");

    setText("vent-site-name", place.name + ", " + place.country);
    setText("vent-site-detail", latitude + " · " + longitude);
  }

  if (locationSelect) {
    locationSelect.addEventListener("change", () => {
      state.climateChosen = false;
      updateSite();
    });
  }

  updateSite();
  renderControls();
  renderAll();
  readClimateType();

})();

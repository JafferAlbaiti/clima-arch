/* =====================================
   CLIMA ARCH
   Daylight Analysis Module
   Version 1.0
   Based on the BRE average daylight factor formula
   and room depth limit. Early design guidance only.
===================================== */

(function () {

  const $ = id => document.getElementById(id);
  const SVG_NS = "http://www.w3.org/2000/svg";

  const diagram = $("day-diagram");
  const locationSelect = $("location");

  if (!diagram || typeof CLIMA_LOCATIONS === "undefined") {
    console.error("CLIMA ARCH daylight module could not start.");
    return;
  }

  const FACES = [
    { key: "N",  name: "north" },
    { key: "NE", name: "north-east" },
    { key: "E",  name: "east" },
    { key: "SE", name: "south-east" },
    { key: "S",  name: "south" },
    { key: "SW", name: "south-west" },
    { key: "W",  name: "west" },
    { key: "NW", name: "north-west" }
  ];

  const DEPTHS = [3, 4, 5, 6, 8, 10];
  const WIDTHS = [3, 4, 5, 6];
  const CEILINGS = [2.7, 3.0, 3.6];
  const HEADS = [2.1, 2.4, 2.7, 3.0];
  const SILLS = [0.6, 0.9, 1.2];
  const RATIOS = [10, 20, 30, 40];

  const SURFACES = [
    { value: 0.7, label: "Light" },
    { value: 0.5, label: "Medium" },
    { value: 0.3, label: "Dark" }
  ];

  const OUTSIDE = [
    { value: 90, label: "Open", note: "an open view of the sky" },
    { value: 60, label: "Trees / low buildings", note: "trees or low buildings in front" },
    { value: 40, label: "Tall buildings", note: "tall buildings close by" }
  ];

  const OVERHANGS = [
    { value: 0,   label: "None" },
    { value: 0.6, label: "0.6 m" },
    { value: 1.2, label: "1.2 m" }
  ];

  const state = {
    depth: 5,
    width: 4,
    ceiling: 3.0,
    head: 2.4,
    sill: 0.9,
    ratio: 20,
    face: "N",
    reflect: 0.5,
    outside: 90,
    overhang: 0
  };


  /* ---------- helpers ---------- */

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
        keepValuesValid();
        renderControls();
        renderAll();
      });
      box.appendChild(button);
    });
  }

  // A window head cannot be higher than the ceiling, and the sill
  // must stay clearly below the head.
  function keepValuesValid() {

    if (state.head > state.ceiling) {
      state.head = Math.max.apply(
        null, HEADS.filter(h => h <= state.ceiling)
      );
    }

    if (state.sill > state.head - 0.6) {
      state.sill = Math.min.apply(
        null, SILLS.filter(s => s <= state.head - 0.6)
      );
    }
  }

  function renderControls() {

    buttonGroup("day-depth",
      DEPTHS.map(v => ({ value: v, label: v + " m" })),
      () => state.depth, v => { state.depth = v; });

    buttonGroup("day-width",
      WIDTHS.map(v => ({ value: v, label: v + " m" })),
      () => state.width, v => { state.width = v; });

    buttonGroup("day-ceiling",
      CEILINGS.map(v => ({ value: v, label: v.toFixed(1) + " m" })),
      () => state.ceiling, v => { state.ceiling = v; });

    buttonGroup("day-head",
      HEADS.filter(v => v <= state.ceiling)
           .map(v => ({ value: v, label: v.toFixed(1) + " m" })),
      () => state.head, v => { state.head = v; });

    buttonGroup("day-sill",
      SILLS.filter(v => v <= state.head - 0.6)
           .map(v => ({ value: v, label: v.toFixed(1) + " m" })),
      () => state.sill, v => { state.sill = v; });

    buttonGroup("day-ratio",
      RATIOS.map(v => ({ value: v, label: v + "%" })),
      () => state.ratio, v => { state.ratio = v; });

    buttonGroup("day-face",
      FACES.map(f => ({
        value: f.key, label: f.key, title: "Window wall faces " + f.name
      })),
      () => state.face, v => { state.face = v; });

    buttonGroup("day-surface",
      SURFACES.map(s => ({ value: s.value, label: s.label })),
      () => state.reflect, v => { state.reflect = v; });

    buttonGroup("day-outside",
      OUTSIDE.map(o => ({ value: o.value, label: o.label })),
      () => state.outside, v => { state.outside = v; });

    buttonGroup("day-overhang",
      OVERHANGS.map(o => ({ value: o.value, label: o.label })),
      () => state.overhang, v => { state.overhang = v; });
  }


  /* ---------- calculation ---------- */

  function compute() {

    const L = state.depth;
    const W = state.width;
    const C = state.ceiling;
    const H = state.head;

    const windowHeight = H - state.sill;
    const wallArea = W * C;

    // Glazing area, limited so the window fits in the wall
    const wantedArea = wallArea * state.ratio / 100;
    const maxArea = W * 0.9 * windowHeight;
    const glazing = Math.min(wantedArea, maxArea);
    const windowWidth = glazing / windowHeight;
    const actualRatio = glazing / wallArea * 100;

    // Visible sky angle seen from the middle of the window
    let sky = state.outside;

    if (state.overhang > 0) {
      const blocked = Math.atan(
        (windowHeight / 2) / state.overhang
      ) * 180 / Math.PI;
      sky = Math.min(sky, blocked);
    }

    // Surfaces inside the room
    const surfaceArea = 2 * (L * W + L * C + W * C);
    const R = state.reflect;
    const T = 0.7; // clear glass, allowing for frames and dirt

    // Average daylight factor, percent (BRE)
    const df = (T * glazing * sky) /
               (surfaceArea * (1 - R * R));

    // Room depth limit (BRE): L/W + L/H <= 2 / (1 - R)
    const depthTest = L / W + L / H;
    const depthLimit = 2 / (1 - R);

    // Rule-of-thumb depth that gets useful daylight
    const daylitDepth = 2 * H;

    return {
      windowHeight, windowWidth, glazing, actualRatio,
      floorRatio: glazing / (L * W) * 100,
      sky, df, depthTest, depthLimit, daylitDepth,
      windowFits: wantedArea <= maxArea + 0.001
    };
  }

  function rate(df) {
    if (df < 1)  { return { label: "Very dark", level: "warn" }; }
    if (df < 2)  { return { label: "Dim", level: "warn" }; }
    if (df <= 5) { return { label: "Well lit", level: "good" }; }
    return { label: "Very bright", level: "warn" };
  }

  function renderResults() {

    const n = compute();
    const rating = rate(n.df);
    const face = FACES.find(f => f.key === state.face);
    const outside = OUTSIDE.find(o => o.value === state.outside);

    setText("d-df", n.df.toFixed(1) + "%");
    setText("d-rating", rating.label);
    setText("d-daylit", Math.min(n.daylitDepth, state.depth).toFixed(1) +
      " of " + state.depth + " m");
    setText("d-window", n.windowWidth.toFixed(1) + " × " +
      n.windowHeight.toFixed(1) + " m");
    setText("d-glazing", n.actualRatio.toFixed(0) + "% of wall");
    setText("d-floor", n.floorRatio.toFixed(0) + "% of floor");

    // Verdict
    let verdict;

    if (n.df < 1) {
      verdict =
        "Only about " + n.df.toFixed(1) + "% of the outdoor light " +
        "reaches the room on average. It will need electric light " +
        "all day.";
    } else if (n.df < 2) {
      verdict =
        "Daylight is thin (average daylight factor " +
        n.df.toFixed(1) + "%). The room will often need electric " +
        "light, especially at the back.";
    } else if (n.df <= 5) {
      verdict =
        "Good daylight. An average daylight factor of " +
        n.df.toFixed(1) + "% usually means the room looks daylit " +
        "for most of the day without the lights on.";
    } else {
      verdict =
        "A lot of daylight (" + n.df.toFixed(1) + "%). That is good " +
        "for light, but in this climate large openings also bring " +
        "heat and glare. Think about shading or smaller windows.";
    }

    const box = $("day-verdict");
    box.textContent = verdict;
    box.className = "vent-verdict " + rating.level;

    // Suggestions
    const tips = [];

    if (n.depthTest > n.depthLimit) {
      tips.push(
        "The room is too deep for windows on one wall. The depth " +
        "test gives " + n.depthTest.toFixed(1) + " against a limit " +
        "of " + n.depthLimit.toFixed(1) + ". Add a window on " +
        "another wall, a roof light or clerestory, or make the " +
        "room shallower."
      );
    } else {
      tips.push(
        "The room passes the depth test (" + n.depthTest.toFixed(1) +
        " against a limit of " + n.depthLimit.toFixed(1) + "), so " +
        "windows on this one wall can light the whole room."
      );
    }

    if (state.depth > n.daylitDepth) {
      tips.push(
        "Daylight is strongest within about " +
        n.daylitDepth.toFixed(1) + " m of the window (twice the " +
        "window head height). Put desks, study and work areas " +
        "inside that zone, and storage, bathrooms or stairs " +
        "further back."
      );
    }

    if (n.df < 2) {
      if (state.head < state.ceiling) {
        tips.push(
          "Raise the window head toward the ceiling. Higher " +
          "windows throw light much deeper into the room."
        );
      }
      if (state.reflect < 0.7) {
        tips.push(
          "Paint the ceiling and back wall a light colour. " +
          "Light surfaces bounce daylight toward the back."
        );
      }
      if (state.overhang > 0) {
        tips.push(
          "The overhang blocks a lot of sky light. Keep it only " +
          "where the sun needs shading, or add a light shelf to " +
          "bounce light up onto the ceiling."
        );
      }
      if (state.ratio < 30) {
        tips.push(
          "A larger window would help, but check the shading " +
          "and heat first."
        );
      }
    }

    if (n.df > 5) {
      tips.push(
        "Reduce the window size or add shading, such as louvres, " +
        "a verandah or a deeper overhang."
      );
    }

    if (state.face === "E" || state.face === "W" ||
        state.face === "SE" || state.face === "SW" ||
        state.face === "NE" || state.face === "NW") {
      tips.push(
        "A window on the " + face.name + " wall gets low, direct " +
        "sun that causes glare and heat. Use vertical fins or " +
        "screens, or move the main windows to the north or south " +
        "wall (see Orientation & Shading)."
      );
    } else {
      tips.push(
        "A " + face.name + " window gets the steadiest light " +
        "with the least low-angle glare near the equator. " +
        "Shade it from the high midday sun with an overhang."
      );
    }

    if (n.floorRatio > 25) {
      tips.push(
        "Glazing is more than a quarter of the floor area, which " +
        "can overheat the room in warm weather."
      );
    }

    if (!n.windowFits) {
      tips.push(
        "The window size you chose is limited to fit the wall. " +
        "Use a taller window or a second window to add more."
      );
    }

    if (state.outside < 90) {
      tips.push(
        "Your view is limited by " + outside.note + ", which " +
        "cuts the daylight. Keep trees and nearby buildings " +
        "as far from the window as you can."
      );
    }

    const list = $("day-tips");
    list.innerHTML = "";
    tips.forEach(text => {
      const item = document.createElement("li");
      item.textContent = text;
      list.appendChild(item);
    });
  }


  /* ---------- diagram: section through the room ---------- */

  function renderDiagram() {

    diagram.innerHTML = "";

    const n = compute();

    const scale = Math.min(
      320 / state.depth, 150 / state.ceiling, 55
    );

    const x0 = 64;
    const floor = 205;
    const roomWidth = state.depth * scale;
    const roomHeight = state.ceiling * scale;
    const top = floor - roomHeight;

    const defs = svg("defs");

    const gradient = svg("linearGradient", {
      id: "day-gradient", gradientUnits: "userSpaceOnUse",
      x1: x0, y1: 0, x2: x0 + roomWidth, y2: 0
    });
    gradient.appendChild(svg("stop", {
      offset: "0", "stop-color": "#f3c94b", "stop-opacity": "0.75"
    }));
    gradient.appendChild(svg("stop", {
      offset: "1", "stop-color": "#f3c94b", "stop-opacity": "0.03"
    }));
    defs.appendChild(gradient);

    const marker = svg("marker", {
      id: "day-arrowhead", viewBox: "0 0 10 10", refX: 8, refY: 5,
      markerWidth: 7, markerHeight: 7, orient: "auto-start-reverse"
    });
    marker.appendChild(svg("path", {
      d: "M 0 0 L 10 5 L 0 10 z", fill: "#e0a800"
    }));
    defs.appendChild(marker);
    diagram.appendChild(defs);

    // Daylight gradient inside the room
    diagram.appendChild(svg("rect", {
      x: x0, y: top, width: roomWidth, height: roomHeight,
      fill: "url(#day-gradient)"
    }));

    // Dark zone beyond the useful daylight depth
    const limit = Math.min(n.daylitDepth, state.depth);

    if (state.depth > n.daylitDepth) {
      diagram.appendChild(svg("rect", {
        x: x0 + limit * scale, y: top,
        width: (state.depth - limit) * scale, height: roomHeight,
        class: "dark-zone"
      }));
    }

    diagram.appendChild(svg("line", {
      x1: x0 + limit * scale, x2: x0 + limit * scale,
      y1: top, y2: floor, class: "limit-line"
    }));

    diagram.appendChild(svg("text", {
      x: x0 + limit * scale, y: top - 6, "text-anchor":
      limit * scale > 190 ? "end" : "start", class: "plan-label"
    }, "Strong daylight to " + limit.toFixed(1) + " m"));

    // Room outline
    diagram.appendChild(svg("rect", {
      x: x0, y: top, width: roomWidth, height: roomHeight,
      class: "plan-room", fill: "none"
    }));

    diagram.appendChild(svg("line", {
      x1: 20, x2: 390, y1: floor, y2: floor,
      stroke: "#858b86", "stroke-width": 2
    }));

    // Window on the left wall
    diagram.appendChild(svg("rect", {
      x: x0 - 4, y: floor - state.head * scale,
      width: 8, height: n.windowHeight * scale,
      class: "plan-opening inlet"
    }));

    // Overhang
    if (state.overhang > 0) {
      diagram.appendChild(svg("line", {
        x1: x0 - state.overhang * scale, x2: x0,
        y1: floor - state.head * scale, y2: floor - state.head * scale,
        stroke: "#414743", "stroke-width": 4, "stroke-linecap": "round"
      }));
    }

    // Light rays
    const windowMid =
      floor - (state.head - n.windowHeight / 2) * scale;

    [-0.3, 0, 0.3].forEach(offset => {
      const y = windowMid + offset * n.windowHeight * scale;
      diagram.appendChild(svg("line", {
        x1: 10, y1: y - 28, x2: x0 - 8, y2: y,
        stroke: "#e0a800", "stroke-width": 2, "stroke-dasharray": "6 4",
        "marker-end": "url(#day-arrowhead)"
      }));
    });

    // Back of room label
    diagram.appendChild(svg("text", {
      x: x0 + roomWidth / 2, y: floor + 20, "text-anchor": "middle",
      class: "plan-label"
    }, "Room depth " + state.depth + " m · ceiling " +
       state.ceiling.toFixed(1) + " m"));

    diagram.appendChild(svg("text", {
      x: 16, y: 232, class: "plan-label"
    }, "Section · window on the left wall"));
  }

  function renderAll() {
    renderResults();
    renderDiagram();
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

    setText("day-site-name", place.name + ", " + place.country);
    setText("day-site-detail", latitude + " · " + longitude);
  }

  if (locationSelect) {
    locationSelect.addEventListener("change", updateSite);
  }

  updateSite();
  keepValuesValid();
  renderControls();
  renderAll();

})();

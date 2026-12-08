/* =====================================
   CLIMA ARCH
   Orientation and Shading Module
   Version 1.0
   Uses the sun engine from app.js.
   Direct sun only. Early design guidance.
===================================== */

(function () {

  const $ = id => document.getElementById(id);

  const locationSelect = $("location");
  const barsBox = $("facade-bars");
  const shadeTable = $("shade-table");
  const seasonSvg = $("season-chart");

  if (
    !locationSelect || !barsBox || !shadeTable || !seasonSvg ||
    typeof CLIMA_LOCATIONS === "undefined" ||
    typeof sunAt !== "function" ||
    typeof calculateSolarDay !== "function"
  ) {
    console.error(
      "CLIMA ARCH orientation module could not start. " +
      "Check the HTML IDs and that app.js loads first."
    );
    return;
  }

  const SVG_NS = "http://www.w3.org/2000/svg";

  const FACADES = [
    { key: "N",  name: "North",     azimuth: 0 },
    { key: "NE", name: "North-east", azimuth: 45 },
    { key: "E",  name: "East",      azimuth: 90 },
    { key: "SE", name: "South-east", azimuth: 135 },
    { key: "S",  name: "South",     azimuth: 180 },
    { key: "SW", name: "South-west", azimuth: 225 },
    { key: "W",  name: "West",      azimuth: 270 },
    { key: "NW", name: "North-west", azimuth: 315 }
  ];

  const KEY_DATES = [
    { month: 3,  day: 20, short: "Mar 20", label: "March equinox",     color: "#5b9a80", dash: "" },
    { month: 6,  day: 21, short: "Jun 21", label: "June solstice",     color: "#c4693f", dash: "" },
    { month: 9,  day: 22, short: "Sep 22", label: "September equinox", color: "#c6ad83", dash: "6 4" },
    { month: 12, day: 21, short: "Dec 21", label: "December solstice", color: "#5b7f95", dash: "" }
  ];

  const WINDOW_HEIGHTS = [0.9, 1.2, 1.5, 2.1];

  let selectedFacade = "N";
  let windowHeight = 1.2;
  let defaultFacadeChosen = false;
  let lastExposure = null;

  const year = new Date().getFullYear();


  /* ---------- helpers ---------- */

  function getPlace() {
    return CLIMA_LOCATIONS[locationSelect.value] ||
           CLIMA_LOCATIONS.kampala;
  }

  const rad = degrees => degrees * Math.PI / 180;
  const deg = radians => radians * 180 / Math.PI;

  function setText(id, text) {
    const element = $(id);
    if (element) { element.textContent = text; }
  }

  function el(tag, attributes, text) {
    const node = document.createElementNS(SVG_NS, tag);
    Object.keys(attributes || {}).forEach(name => {
      node.setAttribute(name, attributes[name]);
    });
    if (text !== undefined) { node.textContent = text; }
    return node;
  }

  // Strength of direct sunlight after passing through the
  // atmosphere (simple clear-sky air-mass model).
  function beamStrength(elevation) {
    const safe = Math.max(elevation, 3);
    const airMass = 1 / Math.sin(rad(safe));
    return Math.pow(0.7, Math.pow(airMass, 0.678));
  }

  function wallFactor(sun, wallAzimuth) {
    const value =
      Math.cos(rad(sun.elevation)) *
      Math.cos(rad(sun.azimuth - wallAzimuth));
    return value > 0 ? value : 0;
  }

  function shortDuration(hours) {
    return typeof formatDuration === "function"
      ? formatDuration(hours)
      : hours.toFixed(1) + " h";
  }


  /* ---------- 1. how much sun each wall receives ---------- */

  function computeExposure(place) {

    const totals = {};
    FACADES.forEach(f => {
      totals[f.key] = { morning: 0, afternoon: 0 };
    });

    // Sample the 1st and 15th of every month, every 20 minutes
    for (let month = 1; month <= 12; month++) {
      [1, 15].forEach(day => {

        const solar = calculateSolarDay(year, month, day, place);
        const noon = solar.solarNoon;

        for (let hour = 4; hour < 20; hour += 1 / 3) {

          const sun = sunAt(year, month, day, hour, place);

          if (sun.elevation <= 2) { continue; }

          const strength = beamStrength(sun.elevation);
          const half = hour < noon ? "morning" : "afternoon";

          FACADES.forEach(f => {
            totals[f.key][half] +=
              wallFactor(sun, f.azimuth) * strength;
          });
        }
      });
    }

    let maximum = 0;
    FACADES.forEach(f => {
      const t = totals[f.key];
      t.total = t.morning + t.afternoon;
      maximum = Math.max(maximum, t.total);
    });

    FACADES.forEach(f => {
      const t = totals[f.key];
      t.percent = maximum > 0 ? t.total / maximum * 100 : 0;
      t.morningShare = t.total > 0 ? t.morning / t.total : 0;
    });

    return totals;
  }

  function renderBars(exposure) {

    barsBox.innerHTML = "";

    const ranked = FACADES.slice().sort(
      (a, b) => exposure[a.key].total - exposure[b.key].total
    );

    const lowest = ranked[0].key;
    const highest = ranked[ranked.length - 1].key;

    FACADES.forEach(f => {

      const data = exposure[f.key];

      const row = document.createElement("div");
      row.className = "facade-row";

      const label = document.createElement("span");
      label.className = "facade-name";
      label.textContent = f.key;
      label.title = f.name;

      const track = document.createElement("div");
      track.className = "facade-track";

      const fill = document.createElement("div");
      fill.className = "facade-fill";
      fill.style.width = Math.max(data.percent, 1.5) + "%";

      const morning = document.createElement("span");
      morning.className = "fill-morning";
      morning.style.width = (data.morningShare * 100) + "%";

      const afternoon = document.createElement("span");
      afternoon.className = "fill-afternoon";
      afternoon.style.width = ((1 - data.morningShare) * 100) + "%";

      fill.appendChild(morning);
      fill.appendChild(afternoon);
      track.appendChild(fill);

      const value = document.createElement("span");
      value.className = "facade-value";
      value.textContent = Math.round(data.percent) + "%";

      if (f.key === lowest) {
        value.textContent += " · lowest";
        row.classList.add("is-lowest");
      }
      if (f.key === highest) {
        value.textContent += " · highest";
        row.classList.add("is-highest");
      }

      row.appendChild(label);
      row.appendChild(track);
      row.appendChild(value);
      barsBox.appendChild(row);
    });

    return { lowest, highest };
  }

  function renderAdvice(place, exposure, extremes) {

    const nameOf = key =>
      FACADES.find(f => f.key === key).name.toLowerCase();

    const northSouth = exposure.N.total + exposure.S.total;
    const eastWest = exposure.E.total + exposure.W.total;

    let headline;
    let points = [];

    if (eastWest > northSouth * 1.15) {

      headline = "Long side facing north and south";

      points.push(
        "Run the long axis of the building east–west. The long " +
        "walls then face north and south, which receive the least " +
        "harsh sun at " + place.name + "."
      );
      points.push(
        "Keep the east and west walls short with few or small " +
        "openings. The low morning and afternoon sun is hard to " +
        "shade, and those walls receive about " +
        Math.round(eastWest / northSouth * 10) / 10 +
        " times as much sun as the north and south walls."
      );

    } else if (northSouth > eastWest * 1.15) {

      headline = "Long side facing east and west";

      points.push(
        "At this latitude the north and south walls receive " +
        "more sun than the east and west walls, so place the " +
        "long walls facing east and west if the plot allows."
      );
      points.push(
        "Shade the north and south openings with deeper overhangs."
      );

    } else {

      headline = "Orientation matters less here";

      points.push(
        "All four main walls receive a similar amount of sun. " +
        "Let the plot, views and prevailing wind decide the " +
        "orientation, and shade every opening."
      );
    }

    points.push(
      "Most exposed wall: " + nameOf(extremes.highest) +
      ". Least exposed: " + nameOf(extremes.lowest) + "."
    );

    const eastMorning =
      Math.round(exposure.E.morningShare * 100);
    const westAfternoon =
      Math.round((1 - exposure.W.morningShare) * 100);

    points.push(
      "East walls get " + eastMorning + "% of their sun in the " +
      "morning, west walls get " + westAfternoon + "% in the " +
      "afternoon, when the day is already hot. Put bedrooms and " +
      "living spaces away from the west wall, and stores, " +
      "stairs and service rooms on it."
    );

    setText("orient-headline", headline);

    const list = $("orient-points");
    list.innerHTML = "";
    points.forEach(text => {
      const item = document.createElement("li");
      item.textContent = text;
      list.appendChild(item);
    });
  }


  /* ---------- 2. overhang and shading calculator ---------- */

  function renderFacadeButtons() {

    const box = $("facade-buttons");
    box.innerHTML = "";

    FACADES.forEach(f => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "choice-button";
      button.textContent = f.key;
      button.title = f.name;
      button.setAttribute(
        "aria-pressed",
        String(f.key === selectedFacade)
      );
      button.addEventListener("click", () => {
        selectedFacade = f.key;
        defaultFacadeChosen = true;
        renderFacadeButtons();
        renderShading();
      });
      box.appendChild(button);
    });

    const heights = $("height-buttons");
    heights.innerHTML = "";

    WINDOW_HEIGHTS.forEach(h => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "choice-button";
      button.textContent = h.toFixed(1) + " m";
      button.setAttribute("aria-pressed", String(h === windowHeight));
      button.addEventListener("click", () => {
        windowHeight = h;
        renderFacadeButtons();
        renderShading();
      });
      heights.appendChild(button);
    });
  }

  function shadingForDate(place, facade, date) {

    const solar = calculateSolarDay(
      year, date.month, date.day, place
    );

    let sunHours = 0;
    let worstVsa = null;

    for (let hour = 4; hour < 20; hour += 0.25) {

      const sun = sunAt(year, date.month, date.day, hour, place);

      if (sun.elevation <= 0) { continue; }

      const factor = wallFactor(sun, facade.azimuth);

      if (factor <= 0.02) { continue; }

      sunHours += 0.25;

      // Only design for the sun above 20 degrees. Lower sun is
      // better handled by fins, screens or trees.
      if (sun.elevation >= 20 && factor > 0.1) {

        const vsa = deg(Math.atan(
          Math.tan(rad(sun.elevation)) /
          Math.cos(rad(sun.azimuth - facade.azimuth))
        ));

        if (worstVsa === null || vsa < worstVsa) {
          worstVsa = vsa;
        }
      }
    }

    let overhang = null;
    if (worstVsa !== null) {
      overhang = windowHeight / Math.tan(rad(worstVsa));
    }

    return { sunHours, overhang, solar };
  }

  function renderShading() {

    const place = getPlace();
    const facade = FACADES.find(f => f.key === selectedFacade);

    shadeTable.innerHTML = "";

    let practicalMax = 0;
    let impractical = 0;

    KEY_DATES.forEach(date => {

      const result = shadingForDate(place, facade, date);

      const row = document.createElement("div");
      row.className = "shade-row";

      const name = document.createElement("span");
      name.className = "shade-date";
      name.textContent = date.short;

      const sun = document.createElement("span");
      sun.className = "shade-sun";
      sun.textContent = result.sunHours < 0.25
        ? "No direct sun"
        : shortDuration(result.sunHours) + " of sun";

      const need = document.createElement("strong");
      need.className = "shade-need";

      if (result.sunHours < 0.25) {
        need.textContent = "Not needed";
      } else if (result.overhang === null) {
        need.textContent = "Low sun only";
      } else if (result.overhang > 1.5) {
        need.textContent = "Overhang not enough";
        need.classList.add("warn");
        impractical += 1;
      } else {
        need.textContent = result.overhang.toFixed(2) + " m";
        practicalMax = Math.max(practicalMax, result.overhang);
      }

      row.appendChild(name);
      row.appendChild(sun);
      row.appendChild(need);
      shadeTable.appendChild(row);
    });

    let summary;

    if (practicalMax === 0 && impractical === 0) {
      summary =
        "The " + facade.name.toLowerCase() + " wall gets little " +
        "direct sun on the key dates. A small overhang of 0.3–0.5 m " +
        "still protects the window from rain.";
    } else if (impractical === 0) {
      summary =
        "A horizontal overhang of about " +
        (Math.ceil(practicalMax * 10) / 10).toFixed(1) +
        " m above a " + windowHeight.toFixed(1) +
        " m window shades it whenever the sun is above 20° " +
        "on the four key dates.";
    } else {
      summary =
        "A horizontal overhang does not shade this " +
        facade.name.toLowerCase() + " window on every key date " +
        "because the sun is too low. Use vertical fins, a screen, " +
        "deep verandah, or trees, or keep the opening small.";
    }

    setText("shade-summary", summary);
    setText("shade-facade-label", facade.name + " wall · " +
      windowHeight.toFixed(1) + " m window");
  }


  /* ---------- 3. seasonal sun-path comparison ---------- */

  function renderSeason(place) {

    const width = 640;
    const height = 270;
    const left = 44;
    const right = 16;
    const top = 16;
    const bottom = 34;

    const startHour = 5;
    const endHour = 19;

    const x = hour =>
      left + (hour - startHour) / (endHour - startHour) *
      (width - left - right);

    const y = elevation =>
      top + (1 - elevation / 90) * (height - top - bottom);

    seasonSvg.innerHTML = "";

    [0, 30, 60, 90].forEach(value => {
      seasonSvg.appendChild(el("line", {
        x1: left, x2: width - right, y1: y(value), y2: y(value),
        class: "chart-grid"
      }));
      seasonSvg.appendChild(el("text", {
        x: left - 8, y: y(value) + 4,
        "text-anchor": "end", class: "axis-label"
      }, value + "°"));
    });

    for (let hour = 6; hour <= 18; hour += 2) {
      seasonSvg.appendChild(el("text", {
        x: x(hour), y: height - 10,
        "text-anchor": "middle", class: "axis-label"
      }, String(hour).padStart(2, "0") + ":00"));
    }

    KEY_DATES.forEach(date => {

      const points = [];

      for (let hour = startHour; hour <= endHour; hour += 0.25) {
        const sun = sunAt(year, date.month, date.day, hour, place);
        if (sun.elevation >= 0) {
          points.push(
            x(hour).toFixed(1) + "," + y(sun.elevation).toFixed(1)
          );
        }
      }

      const attributes = {
        points: points.join(" "),
        fill: "none",
        stroke: date.color,
        "stroke-width": 2.6,
        "stroke-linecap": "round",
        "stroke-linejoin": "round"
      };

      if (date.dash) { attributes["stroke-dasharray"] = date.dash; }

      seasonSvg.appendChild(el("polyline", attributes));
    });

    const cards = $("season-cards");
    cards.innerHTML = "";

    KEY_DATES.forEach(date => {

      const solar = calculateSolarDay(
        year, date.month, date.day, place
      );

      const noon = sunAt(
        year, date.month, date.day, solar.solarNoon, place
      );

      const direction = typeof compassDirection === "function"
        ? compassDirection(noon.azimuth)
        : Math.round(noon.azimuth) + "°";

      const card = document.createElement("div");
      card.className = "result-card season-card";

      const label = document.createElement("span");
      label.textContent = date.short + " · " + date.label;
      label.style.borderLeft = "3px solid " + date.color;
      label.style.paddingLeft = "7px";

      const value = document.createElement("strong");
      value.textContent =
        "Noon sun " + Math.round(noon.elevation) + "° " + direction;

      const detail = document.createElement("em");
      detail.textContent =
        solar.dayLength === null
          ? "No sunrise or sunset"
          : "Day length " + shortDuration(solar.dayLength);

      card.appendChild(label);
      card.appendChild(value);
      card.appendChild(detail);
      cards.appendChild(card);
    });
  }


  /* ---------- run ---------- */

  let lastKey = null;

  function updateSite(place) {

    const latitude =
      Math.abs(place.latitude).toFixed(2) + "° " +
      (place.latitude >= 0 ? "N" : "S");

    const longitude =
      Math.abs(place.longitude).toFixed(2) + "° " +
      (place.longitude >= 0 ? "E" : "W");

    setText("orient-site-name", place.name + ", " + place.country);
    setText("orient-site-detail", latitude + " · " + longitude);
  }

  function refresh() {

    const place = getPlace();
    updateSite(place);

    const key = locationSelect.value;

    if (key !== lastKey || !lastExposure) {
      lastExposure = computeExposure(place);
      lastKey = key;
    }

    const extremes = renderBars(lastExposure);
    renderAdvice(place, lastExposure, extremes);

    // Start the calculator on the least exposed wall, unless the
    // person has already picked one.
    if (!defaultFacadeChosen) {
      selectedFacade = extremes.lowest;
    }

    renderFacadeButtons();
    renderShading();
    renderSeason(place);
  }

  locationSelect.addEventListener("change", () => {
    defaultFacadeChosen = false;
    refresh();
  });

  refresh();

  window.addEventListener("load", refresh);

})();

/* =====================================
   CLIMA ARCH
   Climate Study Module
   Version 1.0
   Data: NASA POWER long-term monthly averages
===================================== */

(function () {

  const MONTH_KEYS = [
    "JAN", "FEB", "MAR", "APR", "MAY", "JUN",
    "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"
  ];

  const MONTH_NAMES = [
    "Jan", "Feb", "Mar", "Apr", "May", "Jun",
    "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"
  ];

  const DAYS_IN_MONTH = [
    31, 28.25, 31, 30, 31, 30,
    31, 31, 30, 31, 30, 31
  ];

  const $ = id => document.getElementById(id);

  const locationSelect = $("location");
  const loadButton = $("load-climate");
  const loadLabel = $("load-climate-label");
  const statusMessage = $("climate-status");
  const output = $("climate-output");

  if (
    !locationSelect || !loadButton || !statusMessage || !output ||
    typeof CLIMA_LOCATIONS === "undefined"
  ) {
    console.error(
      "CLIMA ARCH climate module could not start. " +
      "Check the required HTML IDs and that app.js loads first."
    );
    return;
  }


  /* =====================================
     01. SMALL HELPERS
  ===================================== */

  function getPlace() {
    return CLIMA_LOCATIONS[locationSelect.value] ||
           CLIMA_LOCATIONS.kampala;
  }

  function setText(id, text) {
    const element = $(id);

    if (element) {
      element.textContent = text;
    }
  }

  function setStatus(text) {
    statusMessage.textContent = text;
  }

  function valid(list) {
    return list.filter(value => value !== null);
  }

  function average(list) {

    const values = valid(list);

    if (values.length === 0) {
      return null;
    }

    return values.reduce((sum, value) => sum + value, 0) / values.length;
  }

  function indexOfExtreme(list, wantMax) {

    let best = -1;

    list.forEach((value, index) => {

      if (value === null) {
        return;
      }

      if (
        best === -1 ||
        (wantMax ? value > list[best] : value < list[best])
      ) {
        best = index;
      }
    });

    return best;
  }

  function niceScale(minimum, maximum, ticks) {

    const range = (maximum - minimum) || 1;
    const rough = range / ticks;
    const magnitude = Math.pow(10, Math.floor(Math.log10(rough)));
    const normal = rough / magnitude;

    let step;

    if (normal <= 1) {
      step = 1;
    } else if (normal <= 2) {
      step = 2;
    } else if (normal <= 5) {
      step = 5;
    } else {
      step = 10;
    }

    step *= magnitude;

    return {
      min: Math.floor(minimum / step) * step,
      max: Math.ceil(maximum / step) * step,
      step
    };
  }

  function formatNumber(value, decimals) {
    return value.toFixed(decimals);
  }


  /* =====================================
     02. GET THE CLIMATE DATA
  ===================================== */

  const PARAMETERS = [
    "T2M", "T2M_MAX", "T2M_MIN",
    "PRECTOTCORR", "RH2M", "WS10M"
  ];

  function cacheKeyFor(place) {
    return (
      "clima-climate-v1:" +
      place.latitude.toFixed(3) + "," +
      place.longitude.toFixed(3)
    );
  }

  function readCache(key) {

    try {
      const saved = window.localStorage.getItem(key);
      return saved ? JSON.parse(saved) : null;
    } catch (error) {
      return null;
    }
  }

  function writeCache(key, data) {

    try {
      window.localStorage.setItem(key, JSON.stringify(data));
    } catch (error) {
      // Saving is only a convenience, so ignore problems.
    }
  }

  async function fetchClimate(place) {

    const key = cacheKeyFor(place);
    const saved = readCache(key);

    if (saved) {
      return saved;
    }

    const url =
      "https://power.larc.nasa.gov/api/temporal/climatology/point" +
      "?parameters=" + PARAMETERS.join(",") +
      "&community=SB" +
      "&longitude=" + place.longitude +
      "&latitude=" + place.latitude +
      "&format=JSON";

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 25000);

    let response;

    try {
      response = await fetch(url, { signal: controller.signal });
    } finally {
      clearTimeout(timer);
    }

    if (!response.ok) {
      throw new Error(
        "The climate service answered with status " +
        response.status + "."
      );
    }

    const json = await response.json();

    const parameter =
      json && json.properties && json.properties.parameter;

    if (!parameter || !parameter.T2M) {
      throw new Error(
        "The climate service returned data in an unexpected format."
      );
    }

    const fill =
      json.header && typeof json.header.fill_value === "number"
        ? json.header.fill_value
        : -999;

    function read(name) {

      return MONTH_KEYS.map(month => {

        const value = parameter[name] && parameter[name][month];

        return (
          typeof value === "number" &&
          value !== fill &&
          value > -900
        ) ? value : null;
      });
    }

    const data = {
      temp: read("T2M"),
      tmax: read("T2M_MAX"),
      tmin: read("T2M_MIN"),
      rain: read("PRECTOTCORR"),
      rh: read("RH2M"),
      wind: read("WS10M")
    };

    writeCache(key, data);

    return data;
  }


  /* =====================================
     03. WORK OUT THE SUMMARY
  ===================================== */

  function summarise(data) {

    const rainMonthly = data.rain.map((value, index) =>
      value === null ? null : value * DAYS_IN_MONTH[index]
    );

    const rainValues = valid(rainMonthly);

    return {
      meanTemp: average(data.temp),
      hottest: indexOfExtreme(data.temp, true),
      coolest: indexOfExtreme(data.temp, false),
      rainMonthly,
      annualRain: rainValues.length
        ? rainValues.reduce((sum, value) => sum + value, 0)
        : null,
      wettest: indexOfExtreme(rainMonthly, true),
      driest: indexOfExtreme(rainMonthly, false),
      meanHumidity: average(data.rh),
      meanWind: average(data.wind)
    };
  }

  function monthText(list, index, unit, decimals) {

    if (index < 0 || list[index] === null) {
      return "n/a";
    }

    return (
      MONTH_NAMES[index] + " · " +
      formatNumber(list[index], decimals) + " " + unit
    );
  }


  /* =====================================
     04. SIMPLE DESIGN-CLIMATE SCREENING
     A rough guide for early design only.
  ===================================== */

  function classify(summary) {

    const temp = summary.meanTemp;
    const humidity = summary.meanHumidity;
    const rain = summary.annualRain;

    if (temp === null || humidity === null || rain === null) {
      return null;
    }

    if (temp < 20) {
      return {
        name: "Temperate highland",
        note:
          "Mild days and cool nights. Warmth and comfort matter " +
          "more than heat.",
        tips: [
          "Let low morning sun into the east side of main rooms for gentle warmth.",
          "Insulate the roof and use some thermal mass to soften cool nights.",
          "Keep ventilation controllable so rooms can be closed up when it is cold.",
          "Plan for draught-free windows and doors."
        ]
      };
    }

    if (humidity >= 65 && rain >= 1000) {
      return {
        name: "Warm-humid",
        note:
          "Steady warmth with high humidity and plenty of rain. " +
          "Air movement is the main comfort tool.",
        tips: [
          "Open the building to breezes with openings on opposite walls for cross-ventilation.",
          "Keep east and west windows small and shaded; use deep verandas and overhangs.",
          "Use a light, well-ventilated roof so heat escapes instead of building up.",
          "Raise floors and detail walls so they dry quickly after heavy rain."
        ]
      };
    }

    if (humidity < 50 || rain < 500) {
      return {
        name: "Hot-dry",
        note:
          "Strong sun, low humidity and little rain. Shade and " +
          "heat storage matter most.",
        tips: [
          "Use thick, heavy walls that absorb daytime heat and release it at night.",
          "Keep windows small and shaded; consider courtyards for cool shaded space.",
          "Ventilate at night to cool the building, and close up during the hottest hours.",
          "Use a light-coloured, reflective roof."
        ]
      };
    }

    return {
      name: "Warm, moderate (composite)",
      note:
        "Neither strongly humid nor strongly dry. Seasons may " +
        "differ, so flexibility helps.",
      tips: [
        "Use adjustable shading so sun can be welcomed or blocked by season.",
        "Provide cross-ventilation that can also be closed in cool or dusty spells.",
        "Choose moderate thermal mass to even out day and night temperatures.",
        "Protect west-facing openings from strong afternoon sun."
      ]
    };
  }


  /* =====================================
     05. DRAW THE CHARTS
  ===================================== */

  function chartSize(svg) {

    const width = Math.max(
      280,
      Math.round(svg.getBoundingClientRect().width) || 600
    );

    return { width, height: width < 480 ? 230 : 270 };
  }

  function monthLabel(index, width) {

    return width < 480
      ? MONTH_NAMES[index].charAt(0)
      : MONTH_NAMES[index];
  }

  function drawTemperatureChart(data) {

    const svg = $("climate-temp-chart");

    if (!svg) {
      return;
    }

    const all = valid(data.tmax).concat(valid(data.tmin), valid(data.temp));

    if (all.length === 0) {
      svg.innerHTML = "";
      return;
    }

    const { width, height } = chartSize(svg);
    const margin = { left: 40, right: 14, top: 14, bottom: 28 };

    const scale = niceScale(
      Math.min.apply(null, all) - 1,
      Math.max.apply(null, all) + 1,
      4
    );

    const plotWidth = width - margin.left - margin.right;

    const x = index => margin.left + (index + 0.5) / 12 * plotWidth;

    const y = value =>
      margin.top +
      (1 - (value - scale.min) / (scale.max - scale.min)) *
      (height - margin.top - margin.bottom);

    svg.setAttribute("viewBox", `0 0 ${width} ${height}`);

    let grid = "";

    for (let value = scale.min; value <= scale.max + 1e-9; value += scale.step) {

      grid +=
        `<line class="chart-grid" x1="${margin.left}" ` +
        `x2="${width - margin.right}" ` +
        `y1="${y(value).toFixed(1)}" y2="${y(value).toFixed(1)}"/>` +
        `<text class="axis-label" x="${margin.left - 8}" ` +
        `y="${(y(value) + 4).toFixed(1)}" text-anchor="end">` +
        `${Math.round(value)}°</text>`;
    }

    MONTH_NAMES.forEach((name, index) => {

      grid +=
        `<text class="axis-label" x="${x(index).toFixed(1)}" ` +
        `y="${height - 8}" text-anchor="middle">` +
        `${monthLabel(index, width)}</text>`;
    });

    function line(list) {

      let path = "";

      list.forEach((value, index) => {

        if (value === null) {
          return;
        }

        path +=
          (path ? " L" : "M") +
          x(index).toFixed(1) + " " + y(value).toFixed(1);
      });

      return path;
    }

    let band = "";

    if (
      data.tmax.every(value => value !== null) &&
      data.tmin.every(value => value !== null)
    ) {

      let top = "";
      let bottom = "";

      for (let index = 0; index < 12; index++) {
        top += (index ? " L" : "M") +
          x(index).toFixed(1) + " " + y(data.tmax[index]).toFixed(1);
      }

      for (let index = 11; index >= 0; index--) {
        bottom += " L" +
          x(index).toFixed(1) + " " + y(data.tmin[index]).toFixed(1);
      }

      band = `<path class="temp-band" d="${top}${bottom} Z"/>`;
    }

    let dots = "";

    data.temp.forEach((value, index) => {

      if (value !== null) {
        dots +=
          `<circle class="temp-dot" cx="${x(index).toFixed(1)}" ` +
          `cy="${y(value).toFixed(1)}" r="3.5"/>`;
      }
    });

    svg.innerHTML =
      grid +
      band +
      `<path class="line-max" d="${line(data.tmax)}"/>` +
      `<path class="line-min" d="${line(data.tmin)}"/>` +
      `<path class="line-mean" d="${line(data.temp)}"/>` +
      dots;
  }

  function drawRainChart(summary) {

    const svg = $("climate-rain-chart");

    if (!svg) {
      return;
    }

    const values = valid(summary.rainMonthly);

    if (values.length === 0) {
      svg.innerHTML = "";
      return;
    }

    const { width, height } = chartSize(svg);
    const margin = { left: 42, right: 14, top: 18, bottom: 28 };

    const scale = niceScale(0, Math.max.apply(null, values), 4);

    const plotWidth = width - margin.left - margin.right;
    const slot = plotWidth / 12;
    const barWidth = slot * 0.62;

    const x = index => margin.left + (index + 0.5) * slot;

    const y = value =>
      margin.top +
      (1 - (value - scale.min) / (scale.max - scale.min)) *
      (height - margin.top - margin.bottom);

    svg.setAttribute("viewBox", `0 0 ${width} ${height}`);

    let grid = "";

    for (let value = scale.min; value <= scale.max + 1e-9; value += scale.step) {

      grid +=
        `<line class="chart-grid" x1="${margin.left}" ` +
        `x2="${width - margin.right}" ` +
        `y1="${y(value).toFixed(1)}" y2="${y(value).toFixed(1)}"/>` +
        `<text class="axis-label" x="${margin.left - 8}" ` +
        `y="${(y(value) + 4).toFixed(1)}" text-anchor="end">` +
        `${Math.round(value)}</text>`;
    }

    let bars = "";

    summary.rainMonthly.forEach((value, index) => {

      grid +=
        `<text class="axis-label" x="${x(index).toFixed(1)}" ` +
        `y="${height - 8}" text-anchor="middle">` +
        `${monthLabel(index, width)}</text>`;

      if (value === null) {
        return;
      }

      const top = y(value);
      const base = y(0);

      bars +=
        `<rect class="rain-bar" x="${(x(index) - barWidth / 2).toFixed(1)}" ` +
        `y="${top.toFixed(1)}" width="${barWidth.toFixed(1)}" ` +
        `height="${Math.max(0, base - top).toFixed(1)}" rx="3"/>`;

      if (width >= 480) {
        bars +=
          `<text class="bar-label" x="${x(index).toFixed(1)}" ` +
          `y="${(top - 5).toFixed(1)}" text-anchor="middle">` +
          `${Math.round(value)}</text>`;
      }
    });

    svg.innerHTML = grid + bars;
  }


  /* =====================================
     06. SHOW THE RESULTS
  ===================================== */

  let lastData = null;
  let lastSummary = null;

  function render(data) {

    const summary = summarise(data);

    lastData = data;
    lastSummary = summary;

    setText(
      "c-mean-temp",
      summary.meanTemp === null
        ? "n/a"
        : formatNumber(summary.meanTemp, 1) + " °C"
    );

    setText("c-warmest", monthText(data.temp, summary.hottest, "°C", 1));
    setText("c-coolest", monthText(data.temp, summary.coolest, "°C", 1));

    setText(
      "c-rain",
      summary.annualRain === null
        ? "n/a"
        : Math.round(summary.annualRain) + " mm"
    );

    setText(
      "c-wettest",
      monthText(summary.rainMonthly, summary.wettest, "mm", 0)
    );

    setText(
      "c-driest",
      monthText(summary.rainMonthly, summary.driest, "mm", 0)
    );

    setText(
      "c-humidity",
      summary.meanHumidity === null
        ? "n/a"
        : Math.round(summary.meanHumidity) + " %"
    );

    setText(
      "c-wind",
      summary.meanWind === null
        ? "n/a"
        : formatNumber(summary.meanWind, 1) + " m/s"
    );

    const type = classify(summary);
    const tips = $("climate-tips");

    if (type) {

      setText("climate-type", type.name);
      setText("climate-type-note", type.note);

      if (tips) {
        tips.replaceChildren(
          ...type.tips.map(text => {
            const item = document.createElement("li");
            item.textContent = text;
            return item;
          })
        );
      }

    } else {

      setText("climate-type", "Not enough data");
      setText(
        "climate-type-note",
        "The service did not return all values needed for a screening."
      );

      if (tips) {
        tips.replaceChildren();
      }
    }

    // Show the section first so the charts can measure their width
    output.hidden = false;

    drawTemperatureChart(data);
    drawRainChart(summary);
  }


  /* =====================================
     07. LOAD, ERRORS AND LOCATION CHANGES
  ===================================== */

  let loadedOnce = false;
  let requestNumber = 0;

  function updateSite() {

    const place = getPlace();

    const latitude =
      Math.abs(place.latitude).toFixed(2) + "° " +
      (place.latitude >= 0 ? "N" : "S");

    const longitude =
      Math.abs(place.longitude).toFixed(2) + "° " +
      (place.longitude >= 0 ? "E" : "W");

    setText("climate-site-name", place.name + ", " + place.country);
    setText("climate-site-detail", latitude + " · " + longitude);

    if (loadLabel) {
      loadLabel.textContent = loadedOnce
        ? "Reload climate data"
        : "Load climate data";
    }
  }

  function friendlyError(error) {

    if (error && error.name === "AbortError") {
      return "The climate service took too long to answer. Please try again.";
    }

    if (error && error.name === "TypeError") {
      return (
        "Could not reach the climate service. " +
        "Check your internet connection and try again."
      );
    }

    return (error && error.message) || "Something went wrong. Please try again.";
  }

  async function load() {

    const place = getPlace();
    const mine = ++requestNumber;

    loadButton.disabled = true;
    output.hidden = true;

    setStatus("Loading climate data for " + place.name + "…");

    try {

      const data = await fetchClimate(place);

      if (mine !== requestNumber) {
        return;
      }

      loadedOnce = true;
      updateSite();
      render(data);

      setStatus(
        "Long-term climate averages for " + place.name + ", " +
        place.country + "."
      );

    } catch (error) {

      if (mine !== requestNumber) {
        return;
      }

      setStatus(friendlyError(error));

    } finally {

      if (mine === requestNumber) {
        loadButton.disabled = false;
      }
    }
  }

  loadButton.addEventListener("click", load);

  locationSelect.addEventListener("change", () => {

    updateSite();

    if (loadedOnce) {

      load();

    } else {

      output.hidden = true;

      setStatus(
        "Press the button to load long-term climate averages " +
        "for this site."
      );
    }
  });

  let resizeTimer = null;

  window.addEventListener("resize", () => {

    clearTimeout(resizeTimer);

    resizeTimer = setTimeout(() => {

      if (lastData && !output.hidden) {
        drawTemperatureChart(lastData);
        drawRainChart(lastSummary);
      }
    }, 150);
  });

  updateSite();

})();

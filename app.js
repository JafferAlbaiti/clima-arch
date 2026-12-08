/* =====================================
   CLIMA ARCH
   Solar Analysis Engine
   Version 2.0
   Multi-location East Africa Edition
===================================== */


/* =====================================
   01. EAST AFRICAN LOCATION DATABASE
   (timezone = standard UTC offset in hours)
===================================== */

// The list of places lives in locations.js, which loads first.
// To add a place, edit locations.js. Do not edit it here.
if (typeof CLIMA_LOCATIONS === "undefined") {
  console.error("CLIMA ARCH: locations.js did not load before app.js.");
}


/* =====================================
   02. FIND HTML ELEMENTS
===================================== */

const dateInput = document.getElementById("study-date");
const timeInput = document.getElementById("study-time");
const locationInput = document.getElementById("location");

const calculateButton = document.getElementById("calculate-sun");

const elevationOutput = document.getElementById("elevation");
const azimuthOutput = document.getElementById("azimuth");
const conditionOutput = document.getElementById("condition");
const messageOutput = document.getElementById("solar-message");

const sunriseOutput = document.getElementById("sunrise");
const solarNoonOutput = document.getElementById("solar-noon");
const sunsetOutput = document.getElementById("sunset");
const dayLengthOutput = document.getElementById("day-length");
const peakElevationOutput = document.getElementById("peak-elevation");

const resultsGrid = document.getElementById("solar-results");
const timezoneLabel = document.getElementById("timezone-label");


/* =====================================
   03. FILL THE LOCATION LIST
   (one source of truth: CLIMA_LOCATIONS)
===================================== */

/* If locations.js did not load, keep the site working with Kampala only */
if (typeof CLIMA_LOCATIONS === "undefined") {
  console.error("locations.js did not load. Using Kampala only.");
  window.CLIMA_LOCATIONS = {
    kampala: { name: "Kampala", country: "Uganda", region: "Central", latitude: 0.3476, longitude: 32.5825, timezone: 3 }
  };
}

function populateLocationSelect() {

  if (!locationInput || locationInput.options.length > 0) {
    return;
  }

  const groups = {};

  Object.keys(CLIMA_LOCATIONS).forEach(key => {

    const place = CLIMA_LOCATIONS[key];

    if (!groups[place.country]) {

      const group = document.createElement("optgroup");
      group.label = place.country.toUpperCase();

      groups[place.country] = group;
      locationInput.appendChild(group);
    }

    const option = document.createElement("option");
    option.value = key;
    option.textContent = `${place.name}, ${place.country}`;
    option.dataset.region = place.region || "";

    groups[place.country].appendChild(option);
  });

  locationInput.value = "kampala";
}

populateLocationSelect();


/* =====================================
   04. MATHEMATICAL HELPERS
===================================== */

function toRadians(degrees) {
  return degrees * Math.PI / 180;
}

function toDegrees(radians) {
  return radians * 180 / Math.PI;
}

function clamp(value, minimum, maximum) {
  return Math.max(minimum, Math.min(maximum, value));
}


/* =====================================
   05. LOCATION AND DATE HELPERS
===================================== */

function getSelectedLocation() {

  const selectedKey = locationInput
    ? locationInput.value
    : "kampala";

  return CLIMA_LOCATIONS[selectedKey] ||
         CLIMA_LOCATIONS.kampala;
}

function setDefaultDateTime() {

  const now = new Date();

  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");

  const hours = String(now.getHours()).padStart(2, "0");
  const minutes = String(now.getMinutes()).padStart(2, "0");

  if (!dateInput.value) {
    dateInput.value = `${year}-${month}-${day}`;
  }

  if (!timeInput.value) {
    timeInput.value = `${hours}:${minutes}`;
  }
}

function parseDateValue(value) {

  const [year, month, day] = value.split("-").map(Number);

  return { year, month, day };
}

function parseTimeValue(value) {

  const [hours, minutes] = value.split(":").map(Number);

  return hours + minutes / 60;
}

function dayOfYear(year, month, day) {

  return Math.floor(
    (Date.UTC(year, month - 1, day) - Date.UTC(year, 0, 0)) /
    86400000
  );
}

function isLeap(year) {
  return (year % 4 === 0 && year % 100 !== 0) ||
         year % 400 === 0;
}


/* =====================================
   06. FORMATTING
===================================== */

function formatSolarTime(decimalTime) {

  if (decimalTime === null || !Number.isFinite(decimalTime)) {
    return "Unavailable";
  }

  const totalMinutes = Math.round(decimalTime * 60);

  const normalizedMinutes =
    ((totalMinutes % 1440) + 1440) % 1440;

  const hours = Math.floor(normalizedMinutes / 60);
  const minutes = normalizedMinutes % 60;

  return (
    String(hours).padStart(2, "0") +
    ":" +
    String(minutes).padStart(2, "0")
  );
}

function formatDuration(decimalHours) {

  if (decimalHours === null || !Number.isFinite(decimalHours)) {
    return "Unavailable";
  }

  const totalMinutes = Math.round(decimalHours * 60);

  return (
    Math.floor(totalMinutes / 60) +
    " h " +
    String(totalMinutes % 60).padStart(2, "0") +
    " min"
  );
}

const COMPASS_POINTS = [
  "N", "NNE", "NE", "ENE",
  "E", "ESE", "SE", "SSE",
  "S", "SSW", "SW", "WSW",
  "W", "WNW", "NW", "NNW"
];

function compassDirection(azimuth) {

  const index = Math.round(azimuth / 22.5) % 16;

  return COMPASS_POINTS[index];
}


/* =====================================
   07. SOLAR PARAMETERS
   Equation of time and declination
   (NOAA fractional-year approximation)
===================================== */

function solarParameters(year, month, day, decimalHour) {

  const daysInYear = isLeap(year) ? 366 : 365;
  const dayNumber = dayOfYear(year, month, day);

  // Fractional year in radians
  const gamma =
    2 * Math.PI / daysInYear *
    (dayNumber - 1 + (decimalHour - 12) / 24);

  // Equation of time in minutes
  const equationOfTime =
    229.18 * (
      0.000075 +
      0.001868 * Math.cos(gamma) -
      0.032077 * Math.sin(gamma) -
      0.014615 * Math.cos(2 * gamma) -
      0.040849 * Math.sin(2 * gamma)
    );

  // Solar declination in radians
  const declination =
    0.006918 -
    0.399912 * Math.cos(gamma) +
    0.070257 * Math.sin(gamma) -
    0.006758 * Math.cos(2 * gamma) +
    0.000907 * Math.sin(2 * gamma) -
    0.002697 * Math.cos(3 * gamma) +
    0.00148 * Math.sin(3 * gamma);

  return { equationOfTime, declination };
}


/* =====================================
   08. SUN POSITION AT ANY MOMENT
===================================== */

function sunAt(year, month, day, decimalHour, location) {

  const { equationOfTime, declination } =
    solarParameters(year, month, day, decimalHour);

  // Longitude correction against the standard meridian
  const standardMeridian = location.timezone * 15;
  const longitudeOffset =
    4 * (location.longitude - standardMeridian);

  // True solar time, minutes
  const solarTime =
    decimalHour * 60 + equationOfTime + longitudeOffset;

  const hourAngle = solarTime / 4 - 180;

  const latitude = toRadians(location.latitude);
  const hourAngleRadians = toRadians(hourAngle);

  // Elevation
  const sinElevation =
    Math.sin(latitude) * Math.sin(declination) +
    Math.cos(latitude) * Math.cos(declination) *
    Math.cos(hourAngleRadians);

  const elevation = toDegrees(
    Math.asin(clamp(sinElevation, -1, 1))
  );

  // Azimuth, degrees clockwise from true north
  const azimuthRadians = Math.atan2(
    Math.sin(hourAngleRadians),
    Math.cos(hourAngleRadians) * Math.sin(latitude) -
    Math.tan(declination) * Math.cos(latitude)
  );

  const azimuth =
    ((toDegrees(azimuthRadians) + 180) % 360 + 360) % 360;

  return {
    elevation,
    azimuth,
    declination: toDegrees(declination)
  };
}


/* =====================================
   09. SUNRISE, SUNSET, NOON, DAY LENGTH
   Uses the standard -0.833° horizon,
   which includes atmospheric refraction.
===================================== */

function calculateSolarDay(year, month, day, location) {

  const { equationOfTime, declination } =
    solarParameters(year, month, day, 12);

  const latitude = toRadians(location.latitude);
  const standardMeridian = location.timezone * 15;
  const longitudeOffset =
    4 * (location.longitude - standardMeridian);

  const solarNoon =
    12 - equationOfTime / 60 - longitudeOffset / 60;

  const cosHourAngle =
    (
      Math.sin(toRadians(-0.833)) -
      Math.sin(latitude) * Math.sin(declination)
    ) /
    (Math.cos(latitude) * Math.cos(declination));

  let sunrise = null;
  let sunset = null;
  let dayLength = null;
  let sunriseAzimuth = null;
  let sunsetAzimuth = null;

  if (cosHourAngle >= -1 && cosHourAngle <= 1) {

    const hourAngleDegrees =
      toDegrees(Math.acos(cosHourAngle));

    sunrise = solarNoon - hourAngleDegrees / 15;
    sunset = solarNoon + hourAngleDegrees / 15;
    dayLength = 2 * hourAngleDegrees / 15;

    sunriseAzimuth =
      sunAt(year, month, day, sunrise, location).azimuth;

    sunsetAzimuth =
      sunAt(year, month, day, sunset, location).azimuth;
  }

  const declinationDegrees = toDegrees(declination);

  const peakElevation =
    90 - Math.abs(location.latitude - declinationDegrees);

  return {
    sunrise,
    sunset,
    solarNoon,
    dayLength,
    sunriseAzimuth,
    sunsetAzimuth,
    peakElevation,
    declination: declinationDegrees
  };
}


/* =====================================
   10. FULL CALCULATION FOR THE FORM
===================================== */

function calculateSolarPosition(date, time, location) {

  const { year, month, day } = parseDateValue(date);
  const decimalHour = parseTimeValue(time);

  const position =
    sunAt(year, month, day, decimalHour, location);

  const solarDay =
    calculateSolarDay(year, month, day, location);

  return Object.assign({}, position, solarDay, {
    year,
    month,
    day,
    decimalHour
  });
}


/* =====================================
   11. SOLAR CONDITION AND ADVICE
===================================== */

function getSolarCondition(elevation) {

  if (elevation <= 0) {
    return "Below horizon";
  }

  if (elevation < 15) {
    return "Low sunlight";
  }

  if (elevation < 45) {
    return "Moderate sunlight";
  }

  return "High sunlight";
}

function buildSolarAdvice(location, result) {

  const direction = compassDirection(result.azimuth);

  const opening =
    `For ${location.name}, ${location.country}, the sun is ` +
    `${result.elevation.toFixed(1)}° above the horizon, ` +
    `bearing ${result.azimuth.toFixed(1)}° (${direction}). `;

  let tip;

  if (result.elevation >= 60) {
    tip =
      "With the sun this high, the roof takes most of the heat. " +
      "Prioritise roof insulation, ventilated roof voids and deep " +
      "overhangs, while the walls receive little direct sun.";
  } else if (result.elevation >= 30) {
    tip =
      "At this mid-height angle, horizontal overhangs and deep " +
      "verandas shade windows well on the sunward facade.";
  } else {
    tip =
      "Low-angle sun reaches deep into rooms and is hard to " +
      "block with overhangs. Vertical fins, louvres or trees " +
      "work better on east and west facades.";
  }

  return opening + tip;
}


/* =====================================
   12. SOLAR COMPASS (SKY DOME)
   Centre = directly overhead (90°)
   Outer ring = horizon (0°)
===================================== */

const COMPASS_CENTER_X = 160;
const COMPASS_CENTER_Y = 105;
const COMPASS_RADIUS = 75;

function skyPoint(azimuth, elevation) {

  const distance =
    COMPASS_RADIUS * (90 - clamp(elevation, 0, 90)) / 90;

  const angle = toRadians(azimuth);

  return {
    x: COMPASS_CENTER_X + distance * Math.sin(angle),
    y: COMPASS_CENTER_Y - distance * Math.cos(angle)
  };
}

function placeMarker(element, point) {

  if (!element) {
    return;
  }

  element.setAttribute("cx", point.x.toFixed(2));
  element.setAttribute("cy", point.y.toFixed(2));
  element.style.display = "";
}

function updateSolarCompass(result) {

  const marker = document.getElementById("sun-marker");
  const ray = document.getElementById("sun-ray");
  const sunriseMarker = document.getElementById("sunrise-marker");
  const sunsetMarker = document.getElementById("sunset-marker");
  const reading = document.getElementById("compass-reading");

  if (!marker || !reading) {
    return;
  }

  if (sunriseMarker) {
    if (result.sunriseAzimuth !== null) {
      placeMarker(
        sunriseMarker,
        skyPoint(result.sunriseAzimuth, 0)
      );
    } else {
      sunriseMarker.style.display = "none";
    }
  }

  if (sunsetMarker) {
    if (result.sunsetAzimuth !== null) {
      placeMarker(
        sunsetMarker,
        skyPoint(result.sunsetAzimuth, 0)
      );
    } else {
      sunsetMarker.style.display = "none";
    }
  }

  if (result.elevation <= 0) {

    marker.style.display = "none";

    if (ray) {
      ray.style.display = "none";
    }

    reading.textContent = "Sun is below the horizon.";
    return;
  }

  const point = skyPoint(result.azimuth, result.elevation);

  placeMarker(marker, point);

  if (ray) {
    ray.setAttribute("x2", point.x.toFixed(2));
    ray.setAttribute("y2", point.y.toFixed(2));
    ray.style.display = "";
  }

  reading.textContent =
    `Sun direction: ${result.azimuth.toFixed(1)}° ` +
    `(${compassDirection(result.azimuth)}) · ` +
    `${result.elevation.toFixed(1)}° above the horizon`;
}


/* =====================================
   13. SUN PATH CHART
   Elevation through the day (04:00-20:00)
===================================== */

let lastSunPathContext = null;

function drawSunPath(context) {

  const svg = document.getElementById("sun-path");

  if (!svg || !context) {
    return;
  }

  const width = Math.max(
    280,
    Math.round(svg.getBoundingClientRect().width) || 600
  );

  const height = width < 480 ? 220 : 260;

  const margin = { left: 38, right: 14, top: 14, bottom: 30 };

  const startHour = 4;
  const endHour = 20;

  const x = hour =>
    margin.left +
    (hour - startHour) / (endHour - startHour) *
    (width - margin.left - margin.right);

  const y = elevation =>
    margin.top +
    (1 - elevation / 90) *
    (height - margin.top - margin.bottom);

  svg.setAttribute("viewBox", `0 0 ${width} ${height}`);

  let grid = "";

  [0, 30, 60, 90].forEach(elevation => {

    grid +=
      `<line class="path-grid" x1="${margin.left}" ` +
      `x2="${width - margin.right}" ` +
      `y1="${y(elevation).toFixed(1)}" ` +
      `y2="${y(elevation).toFixed(1)}"/>` +
      `<text class="axis-label" x="${margin.left - 8}" ` +
      `y="${(y(elevation) + 4).toFixed(1)}" ` +
      `text-anchor="end">${elevation}°</text>`;
  });

  const labelStep = width < 480 ? 4 : 2;

  for (let hour = startHour; hour <= endHour; hour += labelStep) {

    grid +=
      `<text class="axis-label" x="${x(hour).toFixed(1)}" ` +
      `y="${height - 9}" text-anchor="middle">` +
      `${String(hour).padStart(2, "0")}:00</text>`;
  }

  // Curve
  let line = "";

  for (let hour = startHour; hour <= endHour + 0.001; hour += 1 / 12) {

    const position = sunAt(
      context.year,
      context.month,
      context.day,
      hour,
      context.location
    );

    const elevation = Math.max(0, position.elevation);

    line +=
      (line ? " L" : "M") +
      x(hour).toFixed(1) + " " +
      y(elevation).toFixed(1);
  }

  const area =
    line +
    ` L${x(endHour).toFixed(1)} ${y(0).toFixed(1)}` +
    ` L${x(startHour).toFixed(1)} ${y(0).toFixed(1)} Z`;

  let markers = "";

  // Sunrise and sunset
  [context.sunrise, context.sunset].forEach(hour => {

    if (
      hour !== null &&
      hour >= startHour &&
      hour <= endHour
    ) {
      markers +=
        `<circle class="path-edge" cx="${x(hour).toFixed(1)}" ` +
        `cy="${y(0).toFixed(1)}" r="4"/>`;
    }
  });

  // Current time
  const now = context.decimalHour;

  if (now >= startHour && now <= endHour) {

    const current = sunAt(
      context.year,
      context.month,
      context.day,
      now,
      context.location
    );

    const above = current.elevation > 0;

    markers +=
      `<line class="path-now" x1="${x(now).toFixed(1)}" ` +
      `x2="${x(now).toFixed(1)}" y1="${y(90).toFixed(1)}" ` +
      `y2="${y(0).toFixed(1)}"/>` +
      `<circle class="path-dot${above ? "" : " below"}" ` +
      `cx="${x(now).toFixed(1)}" ` +
      `cy="${y(Math.max(0, current.elevation)).toFixed(1)}" r="6"/>`;
  }

  svg.innerHTML =
    `<defs>` +
    `<linearGradient id="path-fill" x1="0" y1="0" x2="0" y2="1">` +
    `<stop offset="0" stop-color="#c6ad83" stop-opacity="0.5"/>` +
    `<stop offset="1" stop-color="#c6ad83" stop-opacity="0.03"/>` +
    `</linearGradient></defs>` +
    grid +
    `<path d="${area}" fill="url(#path-fill)"/>` +
    `<path class="path-line" d="${line}"/>` +
    markers;
}

let resizeTimer = null;

window.addEventListener("resize", () => {

  clearTimeout(resizeTimer);

  resizeTimer = setTimeout(
    () => drawSunPath(lastSunPathContext),
    150
  );
});


/* =====================================
   14. DISPLAY SOLAR RESULTS
===================================== */

function displaySolarResults() {

  const selectedDate = dateInput.value;
  const selectedTime = timeInput.value;
  const location = getSelectedLocation();

  if (!selectedDate || !selectedTime) {
    messageOutput.textContent =
      "Please select both a date and a time.";
    return;
  }

  const result = calculateSolarPosition(
    selectedDate,
    selectedTime,
    location
  );

  elevationOutput.textContent =
    `${result.elevation.toFixed(2)}°`;

  azimuthOutput.textContent =
    `${result.azimuth.toFixed(1)}° ${compassDirection(result.azimuth)}`;

  conditionOutput.textContent =
    getSolarCondition(result.elevation);

  sunriseOutput.textContent = formatSolarTime(result.sunrise);
  solarNoonOutput.textContent = formatSolarTime(result.solarNoon);
  sunsetOutput.textContent = formatSolarTime(result.sunset);
  dayLengthOutput.textContent = formatDuration(result.dayLength);

  peakElevationOutput.textContent =
    `${result.peakElevation.toFixed(1)}°`;

  if (timezoneLabel) {

    const offset = `UTC+${location.timezone}`;

    timezoneLabel.textContent =
      (location.timezone === 3
        ? "EAST AFRICA TIME"
        : "CENTRAL AFRICA TIME") +
      ` · ${offset}`;
  }

  updateSolarCompass(result);

  lastSunPathContext = {
    year: result.year,
    month: result.month,
    day: result.day,
    decimalHour: result.decimalHour,
    location,
    sunrise: result.sunrise,
    sunset: result.sunset
  };

  drawSunPath(lastSunPathContext);

  if (result.elevation <= 0) {

    messageOutput.textContent =
      `In ${location.name}, ${location.country}, the sun is ` +
      "below the horizon at this time. Direct sunlight is not " +
      "reaching the site.";

  } else {

    messageOutput.textContent =
      buildSolarAdvice(location, result);
  }

  if (resultsGrid) {
    resultsGrid.classList.remove("flash");
    void resultsGrid.offsetWidth;
    resultsGrid.classList.add("flash");
  }
}


/* =====================================
   15. SHARED API FOR THE PICKERS
===================================== */

window.ClimaArch = {

  formatTime: formatSolarTime,

  getSolarDay() {

    if (!dateInput || !dateInput.value) {
      return null;
    }

    const { year, month, day } = parseDateValue(dateInput.value);

    return calculateSolarDay(
      year,
      month,
      day,
      getSelectedLocation()
    );
  }
};


/* =====================================
   16. START APPLICATION
===================================== */

function startClimaArch() {

  const requiredElements = [
    dateInput,
    timeInput,
    locationInput,
    calculateButton,
    elevationOutput,
    azimuthOutput,
    conditionOutput,
    messageOutput,
    sunriseOutput,
    solarNoonOutput,
    sunsetOutput,
    dayLengthOutput,
    peakElevationOutput
  ];

  if (requiredElements.some(element => !element)) {

    console.error(
      "CLIMA ARCH could not start. Check the required HTML IDs."
    );

    return;
  }

  setDefaultDateTime();

  calculateButton.addEventListener(
    "click",
    displaySolarResults
  );

  // Results update automatically whenever an input changes
  [dateInput, timeInput, locationInput].forEach(input => {
    input.addEventListener("change", displaySolarResults);
  });

  displaySolarResults();
}


if (document.readyState === "loading") {

  document.addEventListener(
    "DOMContentLoaded",
    startClimaArch
  );

} else {

  startClimaArch();

}
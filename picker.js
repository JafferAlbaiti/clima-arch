/* =====================================
   CLIMA ARCH
   Glass Calendar, Clock and Location Pickers
   Version 2.0
===================================== */

function startClimaPickers() {

  const $ = id => document.getElementById(id);

  const dateInput = $("study-date");
  const timeInput = $("study-time");
  const locationSelect = $("location");

  const calendarMonth = $("calendar-month");
  const calendarDays = $("calendar-days");
  const selectedMonthName = $("selected-month-name");
  const selectedDayNumber = $("selected-day-number");
  const selectedDateLabel = $("selected-date-label");
  const keyDates = $("key-dates");

  const viewMonthButton = $("view-month");
  const viewWeekButton = $("view-week");

  const hourTrigger = $("hour-trigger");
  const hourText = $("hour-trigger-text");
  const hourMenu = $("hour-menu");

  const minuteTrigger = $("minute-trigger");
  const minuteText = $("minute-trigger-text");
  const minuteMenu = $("minute-menu");

  const displayHour = $("display-hour");
  const displayMinute = $("display-minute");
  const displayPeriod = $("display-period");
  const time24 = $("time-24h");

  const amButton = $("am-button");
  const pmButton = $("pm-button");

  if (
    !dateInput || !timeInput || !calendarDays ||
    !hourTrigger || !hourMenu || !minuteTrigger || !minuteMenu ||
    !locationSelect
  ) {
    console.error("CLIMA ARCH calendar or clock elements are missing.");
    return;
  }


  /* ---------- HELPERS ---------- */

  const pad = value => String(value).padStart(2, "0");

  const noon = (year, month, day) =>
    new Date(year, month, day, 12);

  const localDateValue = date =>
    `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;

  function parseLocalDate(value) {
    const [year, month, day] = value.split("-").map(Number);
    return noon(year, month - 1, day);
  }

  const sameDay = (a, b) =>
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate();

  function fire(element) {
    element.dispatchEvent(new Event("input", { bubbles: true }));
    element.dispatchEvent(new Event("change", { bubbles: true }));
  }


  /* ---------- STATE ---------- */

  const today = new Date();

  let selectedDate = dateInput.value
    ? parseLocalDate(dateInput.value)
    : noon(today.getFullYear(), today.getMonth(), today.getDate());

  let viewDate = new Date(selectedDate);
  let calendarView = "month";

  const startingTime = (timeInput.value ||
    `${pad(today.getHours())}:${pad(today.getMinutes())}`
  ).split(":").map(Number);

  let hour24 = startingTime[0] || 0;
  let minute = startingTime[1] || 0;


  /* =====================================
     CALENDAR
  ===================================== */

  function commitDate() {
    dateInput.value = localDateValue(selectedDate);
    fire(dateInput);
  }

  function monthCells() {

    const year = viewDate.getFullYear();
    const month = viewDate.getMonth();
    const firstWeekday = new Date(year, month, 1).getDay();

    const cells = [];

    for (let i = 0; i < 42; i++) {

      const date = noon(year, month, 1 - firstWeekday + i);

      cells.push({
        date,
        outside: date.getMonth() !== month
      });
    }

    return cells;
  }

  function weekCells() {

    const start = noon(
      viewDate.getFullYear(),
      viewDate.getMonth(),
      viewDate.getDate() - viewDate.getDay()
    );

    const cells = [];

    for (let i = 0; i < 7; i++) {

      cells.push({
        date: noon(
          start.getFullYear(),
          start.getMonth(),
          start.getDate() + i
        ),
        outside: false
      });
    }

    return cells;
  }

  function renderCalendar() {

    const cells = calendarView === "month"
      ? monthCells()
      : weekCells();

    if (calendarView === "month") {

      calendarMonth.textContent =
        viewDate.toLocaleString("en", {
          month: "long",
          year: "numeric"
        });

    } else {

      const first = cells[0].date;
      const last = cells[6].date;

      const short = { day: "numeric", month: "short" };

      calendarMonth.textContent =
        `${first.toLocaleDateString("en", short)} – ` +
        `${last.toLocaleDateString("en", short)}, ${last.getFullYear()}`;
    }

    selectedMonthName.textContent =
      selectedDate.toLocaleString("en", { month: "long" });

    selectedDayNumber.textContent = selectedDate.getDate();

    const summaryDate = $("summary-date");
    const summaryWeekday = $("summary-weekday");

    if (summaryDate) {
      summaryDate.textContent =
        selectedDate.toLocaleDateString("en", {
          day: "numeric",
          month: "short"
        });
    }

    if (summaryWeekday) {
      summaryWeekday.textContent =
        selectedDate.toLocaleDateString("en", { weekday: "short" });
    }

    selectedDateLabel.textContent =
      selectedDate.toLocaleDateString("en", {
        weekday: "long",
        day: "numeric",
        month: "short",
        year: "numeric"
      });

    calendarDays.classList.toggle(
      "week-view",
      calendarView === "week"
    );

    const now = new Date();
    const buttons = [];

    cells.forEach(cell => {

      const button = document.createElement("button");

      button.type = "button";
      button.textContent = cell.date.getDate();

      button.setAttribute(
        "aria-label",
        cell.date.toLocaleDateString("en", {
          weekday: "long",
          day: "numeric",
          month: "long",
          year: "numeric"
        })
      );

      if (cell.outside) {
        button.classList.add("muted-day");
      }

      if (sameDay(cell.date, now)) {
        button.classList.add("today");
      }

      const isSelected = sameDay(cell.date, selectedDate);

      if (isSelected) {
        button.classList.add("selected");
      }

      button.setAttribute("aria-pressed", String(isSelected));

      button.addEventListener("click", () => selectDate(cell.date));

      buttons.push(button);
    });

    calendarDays.replaceChildren(...buttons);

    renderKeyDates();
  }

  function selectDate(date) {

    selectedDate = noon(
      date.getFullYear(),
      date.getMonth(),
      date.getDate()
    );

    viewDate = new Date(selectedDate);

    commitDate();
    renderCalendar();
  }


  /* ---------- Equinoxes and solstices ---------- */

  const KEY_DATES = [
    { label: "Mar equinox",  month: 2,  day: 20 },
    { label: "Jun solstice", month: 5,  day: 21 },
    { label: "Sep equinox",  month: 8,  day: 22 },
    { label: "Dec solstice", month: 11, day: 21 }
  ];

  function renderKeyDates() {

    if (!keyDates) {
      return;
    }

    const year = selectedDate.getFullYear();

    const buttons = KEY_DATES.map(item => {

      const date = noon(year, item.month, item.day);
      const button = document.createElement("button");

      button.type = "button";
      button.className = "pill-button";
      button.textContent = item.label;

      button.setAttribute(
        "aria-pressed",
        String(sameDay(date, selectedDate))
      );

      button.addEventListener("click", () => selectDate(date));

      return button;
    });

    keyDates.replaceChildren(...buttons);
  }


  /* ---------- Calendar controls ---------- */

  function setView(view) {

    calendarView = view;
    viewDate = new Date(selectedDate);

    viewMonthButton.setAttribute("aria-pressed", String(view === "month"));
    viewWeekButton.setAttribute("aria-pressed", String(view === "week"));

    renderCalendar();
  }

  function movePeriod(direction) {

    if (calendarView === "month") {

      viewDate = noon(
        viewDate.getFullYear(),
        viewDate.getMonth() + direction,
        1
      );

    } else {

      viewDate = noon(
        viewDate.getFullYear(),
        viewDate.getMonth(),
        viewDate.getDate() + 7 * direction
      );
    }

    renderCalendar();
  }

  viewMonthButton.addEventListener("click", () => setView("month"));
  viewWeekButton.addEventListener("click", () => setView("week"));

  $("prev-month").addEventListener("click", () => movePeriod(-1));
  $("next-month").addEventListener("click", () => movePeriod(1));

  $("today-button").addEventListener("click", () => selectDate(new Date()));


  /* =====================================
     CLOCK
  ===================================== */

  /* ---------- Hour and minute glass rectangles ---------- */

  const numberMenus = [];

  function closeNumberMenus(except) {

    numberMenus.forEach(item => {
      if (item !== except) {
        item.close(false);
      }
    });
  }

  function setupNumberMenu(config) {

    const panel = config.menu;
    const field = config.trigger;

    const item = { panel, field, close };

    function build() {

      const options = [];

      for (let i = 0; i < config.count; i++) {

        const value = config.first + i;
        const button = document.createElement("button");

        button.type = "button";
        button.className = "field-option";
        button.setAttribute("role", "option");
        button.textContent = pad(value);

        button.setAttribute(
          "aria-selected",
          String(value === config.current())
        );

        button.addEventListener("click", () => {
          config.pick(value);
          close(true);
        });

        options.push(button);
      }

      panel.replaceChildren(...options);
    }

    function open() {

      closeNumberMenus(item);

      if (locationMenuIsOpen()) {
        closeLocationMenu();
      }

      build();

      panel.hidden = false;
      field.setAttribute("aria-expanded", "true");

      // Centre the current value instantly, then let scrolling be smooth
      const selected = panel.querySelector('[aria-selected="true"]');

      if (selected) {
        panel.style.scrollBehavior = "auto";

        panel.scrollTop =
          selected.offsetTop -
          (panel.clientHeight - selected.offsetHeight) / 2;

        panel.style.scrollBehavior = "";
      }
    }

    function close(returnFocus) {

      panel.hidden = true;
      field.setAttribute("aria-expanded", "false");

      if (returnFocus) {
        field.focus();
      }
    }

    field.addEventListener("click", () => {

      if (panel.hidden) {
        open();
      } else {
        close(false);
      }
    });

    // Arrow keys nudge the value without opening the list
    field.addEventListener("keydown", event => {

      if (event.key === "ArrowUp" || event.key === "ArrowDown") {

        event.preventDefault();

        nudgeMinutes(
          (event.key === "ArrowUp" ? 1 : -1) * config.step
        );
      }
    });

    numberMenus.push(item);
  }

  setupNumberMenu({
    trigger: hourTrigger,
    menu: hourMenu,
    first: 1,
    count: 12,
    step: 60,
    current: () => hour24 % 12 || 12,
    pick: value =>
      setTime((value % 12) + (hour24 >= 12 ? 12 : 0), minute)
  });

  setupNumberMenu({
    trigger: minuteTrigger,
    menu: minuteMenu,
    first: 0,
    count: 60,
    step: 1,
    current: () => minute,
    pick: value => setTime(hour24, value)
  });

  document.addEventListener("pointerdown", event => {

    numberMenus.forEach(item => {

      if (
        !item.panel.hidden &&
        !item.panel.contains(event.target) &&
        !item.field.contains(event.target)
      ) {
        item.close(false);
      }
    });
  });

  document.addEventListener("keydown", event => {

    if (event.key === "Escape") {
      closeNumberMenus(null);
    }
  });

  function renderTime() {

    const period = hour24 >= 12 ? "PM" : "AM";
    const hour12 = hour24 % 12 || 12;

    displayHour.textContent = pad(hour12);
    displayMinute.textContent = pad(minute);
    displayPeriod.textContent = period;

    const summaryTime = $("summary-time");
    const summaryPeriod = $("summary-period");

    if (summaryTime) {
      summaryTime.textContent = `${pad(hour12)}:${pad(minute)}`;
    }

    if (summaryPeriod) {
      summaryPeriod.textContent = period;
    }

    if (time24) {
      time24.textContent = `24H · ${pad(hour24)}:${pad(minute)}`;
    }

    amButton.setAttribute("aria-pressed", String(period === "AM"));
    pmButton.setAttribute("aria-pressed", String(period === "PM"));

    hourText.textContent = pad(hour12);
    minuteText.textContent = pad(minute);
  }

  function setTime(newHour, newMinute, quiet) {

    hour24 = ((newHour % 24) + 24) % 24;
    minute = clampMinute(newMinute);

    renderTime();

    timeInput.value = `${pad(hour24)}:${pad(minute)}`;

    if (!quiet) {
      fire(timeInput);
    }
  }

  function clampMinute(value) {
    return Math.max(0, Math.min(59, Math.round(value)));
  }

  function nudgeMinutes(delta) {

    const total =
      (hour24 * 60 + minute + delta + 1440) % 1440;

    setTime(Math.floor(total / 60), total % 60);
  }

  amButton.addEventListener("click", () => {
    setTime(hour24 % 12, minute);
  });

  pmButton.addEventListener("click", () => {
    setTime((hour24 % 12) + 12, minute);
  });

  $("minute-minus").addEventListener("click", () => nudgeMinutes(-1));
  $("minute-plus").addEventListener("click", () => nudgeMinutes(1));

  $("now-button").addEventListener("click", () => {
    const now = new Date();
    setTime(now.getHours(), now.getMinutes());
  });


  /* ---------- Sunrise / noon / sunset presets ---------- */

  const presets = [
    { id: "preset-sunrise", label: "Sunrise",    key: "sunrise" },
    { id: "preset-noon",    label: "Solar noon", key: "solarNoon" },
    { id: "preset-sunset",  label: "Sunset",     key: "sunset" }
  ];

  function updatePresets() {

    const api = window.ClimaArch;
    const day = api ? api.getSolarDay() : null;

    presets.forEach(preset => {

      const button = $(preset.id);

      if (!button) {
        return;
      }

      const value = day ? day[preset.key] : null;

      button.disabled = value === null || value === undefined;

      button.textContent = button.disabled
        ? preset.label
        : `${preset.label} ${api.formatTime(value)}`;

      button.dataset.value = button.disabled ? "" : value;
    });
  }

  presets.forEach(preset => {

    const button = $(preset.id);

    if (!button) {
      return;
    }

    button.addEventListener("click", () => {

      if (!button.dataset.value) {
        return;
      }

      const total = Math.round(Number(button.dataset.value) * 60);
      const normalized = ((total % 1440) + 1440) % 1440;

      setTime(Math.floor(normalized / 60), normalized % 60);
    });
  });

  dateInput.addEventListener("change", updatePresets);
  locationSelect.addEventListener("change", updatePresets);


  /* =====================================
     LOCATION DROPDOWN (replaces native menu)
  ===================================== */

  const trigger = $("location-trigger");
  const triggerText = $("location-trigger-text");
  const menu = $("location-menu");
  const list = $("location-list");
  const search = $("location-search");

  function currentLocationText() {

    const option = locationSelect.options[locationSelect.selectedIndex];

    return option ? option.textContent : "Choose a location";
  }

  let countryFilter = "All";

  function titleCase(text) {
    return text.toLowerCase().replace(/(^|\s)\S/g, c => c.toUpperCase());
  }

  function buildCountryChips() {

    const box = $("location-countries");

    if (!box) {
      return;
    }

    const labels = ["All"].concat(
      Array.from(locationSelect.querySelectorAll("optgroup"))
        .map(group => group.label)
    );

    const chips = labels.map(label => {

      const chip = document.createElement("button");

      chip.type = "button";
      chip.className = "country-chip";
      chip.textContent = label === "All" ? "All" : titleCase(label);
      chip.setAttribute("aria-pressed", String(label === countryFilter));

      chip.addEventListener("click", () => {
        countryFilter = label;
        buildCountryChips();
        buildLocationList(search.value);
      });

      return chip;
    });

    box.replaceChildren(...chips);
  }

  function buildLocationList(filter) {

    const query = (filter || "").trim().toLowerCase();
    const items = [];

    Array.from(locationSelect.querySelectorAll("optgroup"))
      .forEach(group => {

        if (countryFilter !== "All" && group.label !== countryFilter) {
          return;
        }

        // Match the place, its country and its region
        const options = Array.from(group.querySelectorAll("option"))
          .filter(option =>
            !query ||
            (
              option.textContent + " " + (option.dataset.region || "")
            ).toLowerCase().includes(query)
          );

        if (options.length === 0) {
          return;
        }

        const heading = document.createElement("div");
        heading.className = "location-group";
        heading.textContent = group.label;
        items.push(heading);

        // Group the places of this country by region
        const regions = [];
        const byRegion = {};

        options.forEach(option => {

          const region = option.dataset.region || "";

          if (!byRegion[region]) {
            byRegion[region] = [];
            regions.push(region);
          }

          byRegion[region].push(option);
        });

        regions.forEach(region => {

          if (region) {
            const sub = document.createElement("div");
            sub.className = "location-region";
            sub.textContent = region;
            items.push(sub);
          }

          byRegion[region].forEach(option => {

            const button = document.createElement("button");

            button.type = "button";
            button.className = "location-option";
            button.setAttribute("role", "option");
            button.dataset.value = option.value;
            button.textContent = option.textContent;

            button.setAttribute(
              "aria-selected",
              String(option.value === locationSelect.value)
            );

            button.addEventListener("click", () => {

              locationSelect.value = option.value;

              triggerText.textContent = currentLocationText();

              fire(locationSelect);
              closeMenu(true);
            });

            items.push(button);
          });
        });
      });

    if (items.length === 0) {

      const empty = document.createElement("div");
      empty.className = "location-empty";
      empty.textContent = "No matching place found.";
      items.push(empty);
    }

    list.replaceChildren(...items);
  }

  function locationMenuIsOpen() {
    return Boolean(menu) && !menu.hidden;
  }

  function closeLocationMenu() {
    closeMenu(false);
  }

  function openMenu() {

    closeNumberMenus(null);

    search.value = "";
    countryFilter = "All";
    buildCountryChips();
    buildLocationList("");

    menu.hidden = false;
    trigger.setAttribute("aria-expanded", "true");

    const selected = list.querySelector('[aria-selected="true"]');

    if (selected) {
      selected.scrollIntoView({ block: "nearest" });
    }

    // Only auto-focus search with a mouse; touch keyboards are intrusive
    if (window.matchMedia && window.matchMedia("(pointer: fine)").matches) {
      search.focus();
    }
  }

  function closeMenu(returnFocus) {

    menu.hidden = true;
    trigger.setAttribute("aria-expanded", "false");

    if (returnFocus) {
      trigger.focus();
    }
  }

  if (trigger && menu && list && search && triggerText) {

    triggerText.textContent = currentLocationText();

    trigger.addEventListener("click", () => {

      if (menu.hidden) {
        openMenu();
      } else {
        closeMenu(false);
      }
    });

    search.addEventListener("input", () => {
      buildLocationList(search.value);
    });

    document.addEventListener("pointerdown", event => {

      if (
      !menu.hidden &&
        !menu.contains(event.target) &&
        !trigger.contains(event.target)
      ) {
        closeMenu(false);
      }
    });

    document.addEventListener("keydown", event => {

      if (event.key === "Escape" && !menu.hidden) {
        closeMenu(true);
      }
    });
  }


  /* =====================================
     "SELECT DATE" / "SELECT TIME" BUTTONS
     Each card starts collapsed and opens on tap.
  ===================================== */

  function setupCollapsible(openId, doneId, summaryId, bodyId, onClose) {

    const openButton = $(openId);
    const doneButton = $(doneId);
    const summary = $(summaryId);
    const body = $(bodyId);

    if (!openButton || !doneButton || !summary || !body) {
      return;
    }

    openButton.addEventListener("click", () => {
      summary.hidden = true;
      body.hidden = false;
      openButton.setAttribute("aria-expanded", "true");
    });

    doneButton.addEventListener("click", () => {

      body.hidden = true;
      summary.hidden = false;
      openButton.setAttribute("aria-expanded", "false");

      if (onClose) {
        onClose();
      }

      openButton.focus({ preventScroll: true });
    });
  }

  setupCollapsible(
    "open-date", "done-date", "date-summary", "date-body"
  );

  setupCollapsible(
    "open-time", "done-time", "time-summary", "time-body",
    () => closeNumberMenus(null)
  );


  /* =====================================
     INITIALIZE
  ===================================== */

  viewMonthButton.setAttribute("aria-pressed", "true");
  viewWeekButton.setAttribute("aria-pressed", "false");

  setTime(hour24, minute);   // also fires change for the solar engine
  commitDate();
  renderCalendar();
  updatePresets();
}


if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", startClimaPickers);
} else {
  startClimaPickers();
}

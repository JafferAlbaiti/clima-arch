/* =====================================
   CLIMA ARCH
   Project Report Module
   Version 1.0
   Collects the results shown by the other tools into one
   printable report. Save as PDF from the print screen.
   Saved reports stay on this device only.
===================================== */

(function () {

  const $ = id => document.getElementById(id);

  const sheet = $("report-sheet");
  const buildButton = $("report-build");

  if (!sheet || !buildButton) {
    console.error("CLIMA ARCH report module could not start.");
    return;
  }

  const STORAGE_KEY = "clima-reports-v1";
  const MAX_SAVED = 8;

  const PARTS = [
    { key: "solar",       label: "Solar" },
    { key: "climate",     label: "Climate" },
    { key: "orientation", label: "Orientation" },
    { key: "ventilation", label: "Ventilation" },
    { key: "daylight",    label: "Daylight" },
    { key: "materials",   label: "Materials" },
    { key: "compare",     label: "Comparison" }
  ];

  const chosen = {};
  PARTS.forEach(p => { chosen[p.key] = true; });

  let lastHtml = "";


  /* ---------- small readers ---------- */

  function read(id) {
    const node = $(id);
    return node ? node.textContent.trim() : "";
  }

  function pressed(containerId) {
    const box = $(containerId);
    if (!box) { return ""; }
    const node = box.querySelector('[aria-pressed="true"]');
    return node ? node.textContent.trim() : "";
  }

  function items(listId) {
    const box = $(listId);
    return box
      ? Array.from(box.children).map(n => n.textContent.trim())
      : [];
  }

  function has(value) {
    return value && value !== "--";
  }

  function el(tag, className, content) {
    const node = document.createElement(tag);
    if (className) { node.className = className; }
    if (content !== undefined) { node.textContent = content; }
    return node;
  }

  // A collapsed card. Tap the card to show what is inside.
  function makeCard(root, label, title, subtitle) {

    const card = el("details", "rp-card");

    const summary = el("summary", "rp-card-summary");
    const text = el("div", "rp-card-text");
    text.appendChild(el("p", "rp-eyebrow", label));
    text.appendChild(el("h3", "", title));
    if (subtitle) { text.appendChild(el("p", "rp-sub", subtitle)); }
    summary.appendChild(text);
    summary.appendChild(el("span", "rp-chevron", ""));

    const body = el("div", "rp-card-body");

    card.appendChild(summary);
    card.appendChild(body);
    root.appendChild(card);

    return body;
  }

  function facts(container, pairs) {

    const valid = pairs.filter(p => has(p[1]));
    if (!valid.length) { return; }

    const grid = el("dl", "rp-facts");

    valid.forEach(pair => {
      const cell = el("div", "rp-fact");
      cell.appendChild(el("dt", "", pair[0]));
      cell.appendChild(el("dd", "", pair[1]));
      grid.appendChild(cell);
    });

    container.appendChild(grid);
  }

  function bullets(container, list) {
    const clean = list.filter(Boolean);
    if (!clean.length) { return; }
    const ul = el("ul", "rp-list");
    clean.forEach(t => ul.appendChild(el("li", "", t)));
    container.appendChild(ul);
  }

  function para(container, content) {
    if (content) { container.appendChild(el("p", "rp-text", content)); }
  }

  function inputs(container, text) {
    if (text) { container.appendChild(el("p", "rp-inputs", text)); }
  }


  // Copy the drawing with its colours, so it prints correctly
  // outside the section it normally lives in.
  function cloneSvg(id) {

    const source = $(id);
    if (!source || !source.children.length) { return null; }

    const copy = source.cloneNode(true);

    const from = [source].concat(
      Array.from(source.querySelectorAll("*"))
    );
    const to = [copy].concat(
      Array.from(copy.querySelectorAll("*"))
    );

    const properties = [
      "fill", "stroke", "stroke-width", "stroke-dasharray",
      "stroke-linecap", "stroke-linejoin", "opacity",
      "fill-opacity", "stroke-opacity", "font-size",
      "font-weight", "font-family", "text-anchor"
    ];

    from.forEach((node, index) => {
      if (index === 0) { return; }
      const computed = window.getComputedStyle(node);
      let style = "";
      properties.forEach(name => {
        const value = computed.getPropertyValue(name);
        if (value) { style += name + ":" + value + ";"; }
      });
      style += "animation:none;";
      to[index].setAttribute("style", style);
    });

    copy.removeAttribute("id");
    copy.setAttribute("class", "rp-svg");
    copy.removeAttribute("style");

    return copy;
  }

  function addDrawing(container, id, caption) {

    const svg = cloneSvg(id);
    if (!svg) { return; }

    const figure = el("figure", "rp-figure");
    figure.appendChild(svg);
    figure.appendChild(el("figcaption", "", caption));
    container.appendChild(figure);
  }


  /* ---------- the sections ---------- */

  function placeName() {
    return read("orient-site-name") || read("climate-site-name") ||
           "Selected site";
  }

  function placeDetail() {
    return read("orient-site-detail") || read("climate-site-detail");
  }

  function climateLoaded() {
    const output = $("climate-output");
    return output && !output.hidden && has(read("climate-type"));
  }

  function buildSolar(root) {

    const section = makeCard(
      root, "01 · SOLAR ANALYSIS", "Sun position and daylight hours",
      has(read("elevation"))
        ? "Sun " + read("elevation") + " · day length " + read("day-length")
        : ""
    );

    inputs(section,
      "Date " + read("summary-date") + " " + read("summary-weekday") +
      " · time " + read("summary-time") + " " + read("summary-period") +
      " · " + read("timezone-label"));

    facts(section, [
      ["Sun height", read("elevation")],
      ["Sun direction", read("azimuth")],
      ["Condition", read("condition")],
      ["Sunrise", read("sunrise")],
      ["Solar noon", read("solar-noon")],
      ["Sunset", read("sunset")],
      ["Day length", read("day-length")],
      ["Highest sun that day", read("peak-elevation")]
    ]);

    para(section, read("solar-message"));

    addDrawing(section, "sun-path", "Sun height through the selected day.");
    addDrawing(section, "sun-compass", "Sun position in the sky dome.");

  }

  function buildClimate(root) {

    const section = makeCard(
      root, "02 · CLIMATE STUDY", "Long-term climate",
      climateLoaded() ? read("climate-type") : "Not loaded yet"
    );

    if (!climateLoaded()) {
      para(section,
        "The climate data was not loaded when this report was made. " +
        "Open the Climate Study and press Load climate data.");
      return;
    }

    facts(section, [
      ["Average temperature", read("c-mean-temp")],
      ["Warmest month", read("c-warmest")],
      ["Coolest month", read("c-coolest")],
      ["Yearly rainfall", read("c-rain")],
      ["Wettest month", read("c-wettest")],
      ["Driest month", read("c-driest")],
      ["Average humidity", read("c-humidity")],
      ["Average wind (10 m)", read("c-wind")]
    ]);

    para(section, "Design climate: " + read("climate-type") +
      ". " + read("climate-type-note"));
    bullets(section, items("climate-tips"));

    addDrawing(section, "climate-temp-chart", "Monthly temperature.");
    addDrawing(section, "climate-rain-chart", "Monthly rainfall.");

    para(section, "Climate data: NASA POWER (CC BY 4.0). Regional grid " +
      "averages, which can differ from a local weather station.");

  }

  function buildOrientation(root) {

    const section = makeCard(
      root, "03 · ORIENTATION & SHADING", "Orientation and shading",
      read("orient-headline")
    );

    bullets(section, items("orient-points"));

    const bars = $("facade-bars");
    if (bars) {
      const rows = Array.from(bars.children).map(row => {
        const name = row.querySelector(".facade-name");
        const value = row.querySelector(".facade-value");
        return (name ? name.textContent : "") + " wall: " +
               (value ? value.textContent : "");
      });
      para(section, "Direct sun on each wall, relative to the most " +
        "exposed wall:");
      bullets(section, rows);
    }

    inputs(section,
      "Overhang calculator: " + read("shade-facade-label"));

    const table = $("shade-table");
    if (table) {
      bullets(section, Array.from(table.children).map(
        r => Array.from(r.children).map(c => c.textContent).join(" · ")
      ));
    }

    para(section, read("shade-summary"));
    addDrawing(section, "season-chart",
      "Sun height on the equinoxes and solstices.");

  }

  function buildVentilation(root) {

    const section = makeCard(
      root, "04 · NATURAL VENTILATION", "Natural ventilation",
      read("vent-climate-title") + " · " + pressed("vent-mode") +
      " airflow"
    );

    inputs(section,
      "Room " + pressed("vent-depth") + " deep × " +
      pressed("vent-width") + " wide × " + pressed("vent-ceiling") +
      " ceiling · wind from " + pressed("vent-wind") +
      " · airflow type: " + pressed("vent-mode"));

    para(section, read("vent-verdict"));
    para(section, read("vent-wind-note"));

    facts(section, [
      ["Floor area", read("v-area")],
      ["Total openable area", read("v-open")],
      ["Inlet (windward)", read("v-inlet")],
      ["Outlet (leeward)", read("v-outlet")],
      ["Cross-vent reach", read("v-cross-reach")],
      ["Single-sided reach", read("v-single-reach")]
    ]);

    para(section, read("vent-climate-note"));
    bullets(section, items("vent-tips"));
    addDrawing(section, "vent-diagram", "Airflow through the room.");

  }

  function buildDaylight(root) {

    const section = makeCard(
      root, "05 · DAYLIGHT ANALYSIS", "Daylight in the room",
      has(read("d-df"))
        ? "Daylight factor " + read("d-df") + " · " + read("d-rating")
        : ""
    );

    inputs(section,
      "Room " + pressed("day-depth") + " deep × " +
      pressed("day-width") + " wide × " + pressed("day-ceiling") +
      " ceiling · surfaces " + pressed("day-surface") +
      " · window wall faces " + pressed("day-face") +
      " · window top " + pressed("day-head") +
      ", sill " + pressed("day-sill") +
      ", glass " + pressed("day-ratio") +
      " of the wall · view " + pressed("day-outside") +
      " · overhang " + pressed("day-overhang"));

    para(section, read("day-verdict"));

    facts(section, [
      ["Average daylight factor", read("d-df")],
      ["Rating", read("d-rating")],
      ["Strong daylight reaches", read("d-daylit")],
      ["Window size", read("d-window")],
      ["Glass area", read("d-glazing")],
      ["Glass vs floor", read("d-floor")]
    ]);

    bullets(section, items("day-tips"));
    addDrawing(section, "day-diagram", "Daylight in section.");

  }

  function buildMaterials(root) {

    const section = makeCard(
      root, "06 · MATERIALS", "Wall materials for this climate",
      pressed("mat-climate") + " climate"
    );

    const cards = $("mat-list");
    const rows = [];

    if (cards) {
      Array.from(cards.children).forEach(card => {
        const name = card.querySelector(".mat-name");
        const fit = card.querySelector(".mat-fit");
        const meta = card.querySelector(".mat-meta");
        if (name && fit) {
          rows.push(
            name.textContent + " · " + fit.textContent +
            (meta ? " · " + meta.textContent : "")
          );
        }
      });
    }

    inputs(section, "Design climate: " + pressed("mat-climate"));
    para(section, read("mat-climate-note"));
    bullets(section, rows);

    para(section, "Values are typical published figures. Test local " +
      "materials before building.");

  }


  function buildCompare(root) {

    const result = $("cmp-result");
    if (!result || result.hidden) { return; }

    const section = makeCard(
      root, "07 · PROJECT COMPARISON",
      read("cmp-head-a") + " and " + read("cmp-head-b"),
      read("cmp-score")
    );

    para(section, read("cmp-verdict"));

    const rows = Array.from($("cmp-rows").children).map(row => {
      const label = row.querySelector(".cmp-label").textContent;
      const cells = Array.from(row.querySelectorAll(".cmp-cell")).map(c => {
        const value = c.querySelector("strong").textContent;
        return c.querySelector("span").textContent + ": " + value;
      });
      return label + " — " + cells.join("  |  ");
    });

    bullets(section, rows);
  }


  /* ---------- summary of the main findings ---------- */

  function keyFindings() {

    const list = [];

    if (chosen.orientation && has(read("orient-headline"))) {
      list.push("Orientation: " + read("orient-headline") + ".");
    }

    if (chosen.orientation && has(read("shade-summary"))) {
      list.push("Shading: " + read("shade-summary"));
    }

    if (chosen.climate && climateLoaded()) {
      list.push("Design climate: " + read("climate-type") + ".");
    }

    if (chosen.ventilation && has(read("vent-verdict"))) {
      list.push("Ventilation: " + read("vent-verdict"));
    }

    if (chosen.daylight && has(read("d-df"))) {
      list.push(
        "Daylight: average daylight factor " + read("d-df") +
        " (" + read("d-rating").toLowerCase() + ")."
      );
    }

    if (chosen.materials) {
      const cards = $("mat-list");
      if (cards) {
        const good = Array.from(cards.children)
          .filter(c => {
            const f = c.querySelector(".mat-fit");
            return f && f.textContent === "Good fit";
          })
          .map(c => c.querySelector(".mat-name").textContent);

        if (good.length) {
          list.push("Materials that suit this climate: " +
            good.join(", ") + ".");
        }
      }
    }

    if (chosen.compare) {
      const result = $("cmp-result");
      if (result && !result.hidden) {
        list.push("Comparison: " + read("cmp-verdict"));
      }
    }

    return list;
  }


  /* ---------- build, save, print ---------- */

  function buildReport() {

    if (!PARTS.some(p => chosen[p.key])) {
      setStatus(
        "Nothing is switched on. Tap at least one item under " +
        "\"Include in the report\" (a tick means it is included), " +
        "then press Create report again."
      );
      return;
    }

    sheet.innerHTML = "";

    const name = ($("report-name").value || "").trim() ||
                 "Untitled project";
    const author = ($("report-author").value || "").trim();
    const notes = ($("report-notes").value || "").trim();

    const today = new Date().toLocaleDateString("en-GB", {
      day: "numeric", month: "long", year: "numeric"
    });

    const top = el("header", "rp-top");
    top.appendChild(el("p", "rp-brand", "CLIMA ARCH · SITE & DESIGN REPORT"));
    top.appendChild(el("h2", "", name));

    const meta = el("p", "rp-meta");
    meta.textContent =
      placeName() + " · " + placeDetail() +
      " · " + today + (author ? " · Prepared by " + author : "");
    top.appendChild(meta);
    sheet.appendChild(top);

    const findings = keyFindings();

    if (findings.length) {
      const box = makeCard(
        sheet, "SUMMARY", "Key findings",
        findings.length + " main points"
      );
      bullets(box, findings);
    }

    if (notes) {
      const box = makeCard(
        sheet, "NOTES", "Project notes",
        notes.length > 60 ? notes.slice(0, 60) + "…" : notes
      );
      para(box, notes);
    }

    if (chosen.solar)       { buildSolar(sheet); }
    if (chosen.climate)     { buildClimate(sheet); }
    if (chosen.orientation) { buildOrientation(sheet); }
    if (chosen.ventilation) { buildVentilation(sheet); }
    if (chosen.daylight)    { buildDaylight(sheet); }
    if (chosen.materials)   { buildMaterials(sheet); }
    if (chosen.compare)     { buildCompare(sheet); }

    const foot = el("p", "rp-disclaimer",
      "Prepared with CLIMA ARCH. This report gives preliminary design " +
      "guidance from simplified calculations. It is not an engineering " +
      "analysis and does not replace professional architectural " +
      "approval, structural engineering or local building regulations.");
    sheet.appendChild(foot);

    lastHtml = sheet.innerHTML;

    $("report-toggle").textContent = "Open all cards";
    $("report-actions").hidden = false;
    setStatus("Report ready. Save it, or print it to make a PDF.");

    sheet.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function setStatus(message) {
    const node = $("report-status");
    if (node) { node.textContent = message; }
  }

  function loadSaved() {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      const list = raw ? JSON.parse(raw) : [];
      return Array.isArray(list) ? list : [];
    } catch (error) {
      return [];
    }
  }

  function storeSaved(list) {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
      return true;
    } catch (error) {
      return false;
    }
  }

  function renderSaved() {

    const box = $("report-saved");
    box.innerHTML = "";

    const list = loadSaved();

    $("report-saved-block").hidden = list.length === 0;

    list.forEach(entry => {

      const row = el("div", "saved-row");

      const label = el("div", "saved-label");
      label.appendChild(el("strong", "", entry.name));
      label.appendChild(el("span", "", entry.place + " · " + entry.date));
      row.appendChild(label);

      const open = el("button", "choice-button", "Open");
      open.type = "button";
      open.addEventListener("click", () => {
        sheet.innerHTML = entry.html;
        lastHtml = entry.html;
        $("report-toggle").textContent = "Open all cards";
        $("report-actions").hidden = false;
        setStatus("Opened the saved report \"" + entry.name + "\".");
        sheet.scrollIntoView({ behavior: "smooth", block: "start" });
      });

      const remove = el("button", "choice-button", "Delete");
      remove.type = "button";
      remove.addEventListener("click", () => {
        const next = loadSaved().filter(e => e.id !== entry.id);
        storeSaved(next);
        renderSaved();
      });

      row.appendChild(open);
      row.appendChild(remove);
      box.appendChild(row);
    });
  }

  function saveReport() {

    if (!lastHtml) { return; }

    const name = ($("report-name").value || "").trim() ||
                 "Untitled project";

    const entry = {
      id: String(Date.now()),
      name,
      place: placeName(),
      date: new Date().toLocaleDateString("en-GB"),
      html: lastHtml
    };

    const list = [entry].concat(loadSaved()).slice(0, MAX_SAVED);

    if (storeSaved(list)) {
      renderSaved();
      setStatus("Saved on this device. Up to " + MAX_SAVED +
        " reports are kept.");
    } else {
      setStatus("This browser would not save the report. " +
        "You can still print it as a PDF.");
    }
  }

  let printScreenOpened = false;

  window.addEventListener("beforeprint", () => {
    printScreenOpened = true;
  });

  // Print through a clean hidden page that holds only the report, so the
  // PDF never depends on hiding the rest of the site.
  function collectCss() {
    let css = "";
    Array.from(document.styleSheets).forEach(sheetObj => {
      try {
        Array.from(sheetObj.cssRules).forEach(rule => { css += rule.cssText + "\n"; });
      } catch (error) {
        // a stylesheet from another site cannot be read; skip it
      }
    });
    return css;
  }

  function reportTitle() {
    const h = sheet.querySelector(".rp-top h2, .rp-top h3, h2, h3");
    const name = h ? h.textContent.trim() : "";
    return "CLIMA ARCH report" + (name ? " - " + name : "");
  }

  function printReport() {

    if (!lastHtml) {
      setStatus("Create or open a report first.");
      return;
    }

    setStatus("Opening the print screen…");

    const fontLink = document.querySelector('link[href*="fonts.googleapis"]');

    const frame = document.createElement("iframe");
    frame.setAttribute("aria-hidden", "true");
    frame.style.cssText =
      "position:fixed;left:0;top:0;width:210mm;height:297mm;" +
      "border:0;opacity:0;pointer-events:none;z-index:-1;";
    document.body.appendChild(frame);

    const doc = frame.contentDocument;
    doc.open();
    doc.write(
      "<!doctype html><html lang=\"en\"><head><meta charset=\"utf-8\">" +
      "<title>" + reportTitle().replace(/</g, "") + "</title>" +
      (fontLink ? "<link rel=\"stylesheet\" href=\"" + fontLink.href + "\">" : "") +
      "<style>" + collectCss() + "</style></head><body>" +
      "<div class=\"report-sheet\">" + lastHtml + "</div></body></html>"
    );
    doc.close();

    // open every card so nothing is cut off in the PDF
    doc.querySelectorAll("details").forEach(d => { d.open = true; });

    const cleanup = () => {
      window.setTimeout(() => {
        if (frame.parentNode) { frame.parentNode.removeChild(frame); }
      }, 500);
    };

    const go = () => {
      try {
        frame.contentWindow.addEventListener("afterprint", cleanup);
        frame.contentWindow.focus();
        frame.contentWindow.print();
        setStatus("In the print screen, choose Save as PDF as the destination.");
      } catch (error) {
        setStatus(
          "This browser did not open the print screen. The preview inside " +
          "some apps cannot print. Open this page in Chrome and press " +
          "the button again, or press Copy as text below."
        );
        cleanup();
      }
      // safety: remove the hidden page even if afterprint never fires
      window.setTimeout(cleanup, 120000);
    };

    // give fonts and styles a moment to settle before printing
    const ready = doc.fonts && doc.fonts.ready ? doc.fonts.ready : Promise.resolve();
    Promise.race([ready, new Promise(r => window.setTimeout(r, 1500))])
      .then(() => window.setTimeout(go, 300));
  }

  // Plain-text copy of the report, for pasting into Notes or Docs.
  function reportText() {

    const lines = [];
    const top = sheet.querySelector(".rp-top");

    if (top) {
      lines.push(top.querySelector("h2").textContent.toUpperCase());
      lines.push(top.querySelector(".rp-meta").textContent);
      lines.push("");
    }

    sheet.querySelectorAll(".rp-card").forEach(card => {

      const title = card.querySelector(".rp-eyebrow").textContent +
        " · " + card.querySelector("h3").textContent;
      lines.push(title);
      lines.push("-".repeat(Math.min(title.length, 40)));

      card.querySelectorAll(
        ".rp-card-body > p, .rp-card-body li, .rp-fact"
      ).forEach(node => {
        if (node.classList.contains("rp-fact")) {
          lines.push(
            node.querySelector("dt").textContent + ": " +
            node.querySelector("dd").textContent
          );
        } else if (node.tagName === "LI") {
          lines.push("- " + node.textContent);
        } else {
          lines.push(node.textContent);
        }
      });

      lines.push("");
    });

    const foot = sheet.querySelector(".rp-disclaimer");
    if (foot) { lines.push(foot.textContent); }

    return lines.join("\n");
  }

  function copyReport() {

    if (!lastHtml) {
      setStatus("Create or open a report first.");
      return;
    }

    const text = reportText();

    function fallback() {
      const box = document.createElement("textarea");
      box.value = text;
      box.setAttribute("readonly", "");
      box.style.position = "fixed";
      box.style.opacity = "0";
      document.body.appendChild(box);
      box.select();
      let done = false;
      try { done = document.execCommand("copy"); } catch (error) {}
      document.body.removeChild(box);
      setStatus(
        done
          ? "Report text copied. Paste it into Notes, Docs or a message."
          : "This browser would not copy the text."
      );
    }

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(
        () => setStatus(
          "Report text copied. Paste it into Notes, Docs or a message."
        ),
        fallback
      );
    } else {
      fallback();
    }
  }

  function toggleCards() {

    const cards = Array.from(sheet.querySelectorAll("details.rp-card"));
    if (!cards.length) { return; }

    const anyClosed = cards.some(c => !c.open);
    cards.forEach(c => { c.open = anyClosed; });

    $("report-toggle").textContent =
      anyClosed ? "Close all cards" : "Open all cards";
  }

  // Printing needs every card open. Put them back afterwards.
  let openBeforePrint = [];

  // Hide everything on the page except the report, even though the report
  // now sits inside a tool card.
  function hideAllButReport() {
    const rep = $("report");
    let node = rep;
    while (node && node !== document.body && node.parentElement) {
      const parent = node.parentElement;
      Array.from(parent.children).forEach(ch => {
        if (ch !== node && !/^(SCRIPT|STYLE|LINK)$/.test(ch.tagName)) {
          ch.setAttribute("data-print-hide", "1");
        }
      });
      node = parent;
    }
  }

  function showAllAgain() {
    document.querySelectorAll("[data-print-hide]")
      .forEach(n => n.removeAttribute("data-print-hide"));
  }

  window.addEventListener("beforeprint", () => {
    hideAllButReport();
    const cards = Array.from(sheet.querySelectorAll("details.rp-card"));
    openBeforePrint = cards.map(c => c.open);
    cards.forEach(c => { c.open = true; });
  });

  window.addEventListener("afterprint", () => {
    showAllAgain();
    Array.from(sheet.querySelectorAll("details.rp-card"))
      .forEach((c, i) => { c.open = !!openBeforePrint[i]; });
  });

  function renderPartButtons() {

    const box = $("report-parts");
    box.innerHTML = "";

    PARTS.forEach(part => {
      const button = el(
        "button", "choice-button",
        (chosen[part.key] ? "✓ " : "") + part.label
      );
      button.type = "button";
      button.setAttribute("aria-pressed", String(chosen[part.key]));
      button.addEventListener("click", () => {
        chosen[part.key] = !chosen[part.key];
        renderPartButtons();
      });
      box.appendChild(button);
    });
  }

  buildButton.addEventListener("click", buildReport);
  $("report-save").addEventListener("click", saveReport);
  $("report-print").addEventListener("click", printReport);
  $("report-copy").addEventListener("click", copyReport);
  $("report-toggle").addEventListener("click", toggleCards);

  renderPartButtons();
  renderSaved();

})();

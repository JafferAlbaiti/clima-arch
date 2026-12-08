/* =====================================
   CLIMA ARCH
   Development Journal - DATA FILE
   Version 1.0

   HOW TO ADD AN ENTRY
   -------------------
   Copy one { ... }, block, paste it at the TOP of the
   list (newest first) and change the words.
   Keep the comma after the closing brace.

   when     - the date or week, shown as a small tag
   title    - the entry heading
   summary  - one or two sentences, shown on the card
   built    - list of things made or changed
   problems - list of { problem, fix } pairs (can be empty [])
   decision - one sentence about a choice made (or "")
===================================== */

const CLIMA_JOURNAL = [

  {
    when: "Week 1 · 5 Dec 2026",
    title: "Easier navigation and a design library",
    summary: "The page was getting very long, so the tool cards now open and close, and places can be chosen by country and region.",
    built: [
      "Tool cards at the top open each tool inside the card, and the button changes to Close tool.",
      "Place picker now has country buttons, regional groups and a search box.",
      "Climate Design Library: do and avoid advice for four East African climates."
    ],
    problems: [
      {
        problem: "The page showed with no styling after a file was replaced.",
        fix: "The style.css on the phone was a mixed copy. Replacing the whole file fixed it."
      },
      {
        problem: "The open and close bars did not appear.",
        fix: "The code was moved into index.html so it no longer depends on extra files being named correctly."
      }
    ],
    decision: "Keep every tool reachable from one place instead of a long scroll."
  },

  {
    when: "Week 1",
    title: "Reports, comparison and data files",
    summary: "Results from every tool can be gathered into one report, and two design ideas can be compared side by side.",
    built: [
      "Project Report with cards that expand, save on this device, print or save as PDF, and copy as text.",
      "Project Comparison: save Concept A and B and see which wins on each measure.",
      "Places and materials moved into their own data files so new ones are one edit."
    ],
    problems: [
      {
        problem: "Printing did nothing in the Acode preview, and a download button crashed the app.",
        fix: "The preview cannot print or download files. The download button was removed and a copy-as-text option added. Printing is expected to work once the site is opened in Chrome."
      },
      {
        problem: "The Materials Library showed without styling.",
        fix: "The stylesheet was not loading. The module now adds its own styles if the file is missing."
      }
    ],
    decision: "Show long results as cards that open when pressed, so the page stays short."
  },

  {
    when: "Week 1",
    title: "Orientation, ventilation, daylight and materials",
    summary: "Four design tools that turn the site and climate into practical advice.",
    built: [
      "Orientation and Shading: facade exposure, overhang depth and a seasonal chart.",
      "Natural Ventilation: cross-ventilation reach and openable area for each climate.",
      "Daylight Analysis: average daylight factor and a room-depth check.",
      "Materials Library: wall U-values, weight and fit for each climate, with sources."
    ],
    problems: [],
    decision: "Use published rules of thumb and standard formulas, and show sources, so results can be checked."
  },

  {
    when: "Week 1",
    title: "Solar analysis and climate study",
    summary: "The sun path engine was kept, and a Climate Study was added using long-term climate averages for each place.",
    built: [
      "Sun position, sunrise, sunset and day length for 29 East African places.",
      "Climate Study that classifies the site into a design climate.",
      "Frosted-glass calendar, clock and place picker."
    ],
    problems: [],
    decision: "Choose rectangles and cards instead of circles and native pickers for a consistent look."
  },

  {
    when: "30 Nov 2026",
    title: "Taking over the project",
    summary: "CLIMA ARCH began with another assistant. The existing files were reviewed and a plan was agreed for finishing in two weeks.",
    built: [
      "Reviewed index.html, style.css, app.js and picker.js.",
      "Agreed a roadmap: solar, climate, orientation, ventilation, daylight, materials, reports, comparison, library, journal, content pages and publishing."
    ],
    problems: [],
    decision: "Publish one stable version on GitHub Pages when it works, then keep adding features to it. An offline-first assistant comes later in its own folder."
  }

];

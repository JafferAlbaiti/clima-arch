/* =====================================
   CLIMA ARCH
   Services, Projects and Contact
   Version 1.0   Reads site-data.js
===================================== */

(function () {

  const D = typeof CLIMA_SITE !== "undefined" ? CLIMA_SITE : null;

  function el(tag, cls, txt) {
    const n = document.createElement(tag);
    if (cls) { n.className = cls; }
    if (txt !== undefined) { n.textContent = txt; }
    return n;
  }

  function $(id) { return document.getElementById(id); }

  if (!D) {
    ["about-more", "services-list", "projects-list", "contact-form"].forEach(id => {
      const n = $(id);
      if (n) { n.textContent = "The site content file (site-data.js) did not load."; }
    });
    return;
  }

  /* ---------- About ---------- */
  const about = $("about-more");
  if (about) {
    about.appendChild(el("h3", "", D.about.heading));
    about.appendChild(el("p", "site-text", D.about.story));
    const m = el("p", "site-mission");
    m.appendChild(el("strong", "", "Our mission: "));
    m.appendChild(document.createTextNode(D.about.mission));
    about.appendChild(m);
    const vals = el("div", "site-values");
    D.about.values.forEach(v => {
      const c = el("div", "site-value");
      c.appendChild(el("strong", "", v.name));
      c.appendChild(el("span", "", v.text));
      vals.appendChild(c);
    });
    about.appendChild(vals);
  }

  /* ---------- Services ---------- */
  const sv = $("services-list");
  if (sv) {
    D.services.forEach(s => {
      const d = el("details", "site-card");
      const sum = el("summary");
      sum.appendChild(el("span", "site-card-name", s.name));
      sum.appendChild(el("span", "site-card-sub", s.summary));
      d.appendChild(sum);
      const body = el("div", "site-card-body");
      const ul = el("ul");
      s.details.forEach(t => ul.appendChild(el("li", "", t)));
      body.appendChild(ul);
      if (s.tool && $(s.tool)) {
        const a = el("a", "site-link", "Open this tool ↗");
        a.href = "#" + s.tool;
        body.appendChild(a);
      }
      d.appendChild(body);
      sv.appendChild(d);
    });
  }

  /* ---------- Projects ---------- */
  const pj = $("projects-list");
  if (pj) {
    D.projects.forEach(p => {
      const d = el("details", "site-card");
      const sum = el("summary");
      sum.appendChild(el("span", "site-tag", p.status));
      sum.appendChild(el("span", "site-card-name", p.name));
      sum.appendChild(el("span", "site-card-sub", p.place));
      d.appendChild(sum);
      const body = el("div", "site-card-body");
      body.appendChild(el("p", "site-text", p.summary));
      if (p.link && $(p.link)) {
        const a = el("a", "site-link", "Read the case study ↗");
        a.href = "#" + p.link;
        body.appendChild(a);
      }
      d.appendChild(body);
      pj.appendChild(d);
    });
  }

  /* ---------- Contact ---------- */
  const form = $("contact-form");
  if (form) {
    const C = D.contact;
    const topics = ["Project idea", "Question about a tool", "Collaboration", "Other"];
    const state = { topic: topics[0] };

    form.appendChild(el("p", "site-text", C.note));

    form.appendChild(el("p", "site-label", "TOPIC"));
    const row = el("div", "choice-row");
    function drawTopics() {
      row.innerHTML = "";
      topics.forEach(t => {
        const b = el("button", "choice-button", t);
        b.type = "button";
        b.setAttribute("aria-pressed", String(t === state.topic));
        b.addEventListener("click", () => { state.topic = t; drawTopics(); });
        row.appendChild(b);
      });
    }
    drawTopics();
    form.appendChild(row);

    function field(label, type, id, ph) {
      form.appendChild(el("p", "site-label", label));
      const f = el(type === "textarea" ? "textarea" : "input", "site-field");
      f.id = id;
      if (type !== "textarea") { f.type = type; }
      f.placeholder = ph;
      f.maxLength = type === "textarea" ? 1500 : 80;
      if (type === "textarea") { f.rows = 5; }
      f.setAttribute("autocomplete", "off");
      form.appendChild(f);
      return f;
    }

    const nameF = field("YOUR NAME", "text", "cf-name", "Your name");
    const mailF = field("YOUR EMAIL OR PHONE (OPTIONAL)", "text", "cf-reply", "So we can reply");
    const msgF = field("MESSAGE", "textarea", "cf-message", "Write your message here");

    const status = el("p", "site-status");
    status.setAttribute("role", "status");

    function buildText() {
      let t = "Topic: " + state.topic + "\n";
      if (nameF.value.trim()) { t += "From: " + nameF.value.trim() + "\n"; }
      if (mailF.value.trim()) { t += "Reply to: " + mailF.value.trim() + "\n"; }
      t += "\n" + msgF.value.trim();
      return t;
    }

    function ready() {
      if (!msgF.value.trim()) {
        status.textContent = "Please write a message first.";
        return false;
      }
      return true;
    }

    const actions = el("div", "site-actions");

    if (C.email) {
      const b = el("button", "site-button", "Send by email");
      b.type = "button";
      b.addEventListener("click", () => {
        if (!ready()) { return; }
        // Gmail's web compose page works in any browser, unlike mailto: links
        const url = "https://mail.google.com/mail/?view=cm&fs=1" +
          "&to=" + encodeURIComponent(C.email) +
          "&su=" + encodeURIComponent("CLIMA ARCH: " + state.topic) +
          "&body=" + encodeURIComponent(buildText());
        status.textContent = "Opening Gmail. If it does not open, tap Copy message and send it to " + C.email + ".";
        const w = window.open(url, "_blank");
        if (!w) { window.location.href = url; }
      });
      actions.appendChild(b);
    }

    if (C.whatsapp) {
      const b = el("button", "site-button", "Send on WhatsApp");
      b.type = "button";
      b.addEventListener("click", () => {
        if (!ready()) { return; }
        const text = encodeURIComponent(buildText());
        status.textContent = "Opening WhatsApp. If the WhatsApp page appears, tap Open app.";
        window.location.href = "https://wa.me/" + C.whatsapp + "?text=" + text;
      });
      actions.appendChild(b);
    }

    const copy = el("button", "site-button site-button-light", "Copy message");
    copy.type = "button";
    copy.addEventListener("click", () => {
      if (!ready()) { return; }
      const text = buildText();
      const done = () => { status.textContent = "Message copied."; };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(done, () => { msgF.select(); status.textContent = "Select and copy the message text."; });
      } else {
        msgF.select();
        status.textContent = "Select and copy the message text.";
      }
    });
    actions.appendChild(copy);

    form.appendChild(actions);

    if (!C.email && !C.whatsapp) {
      form.appendChild(el("p", "site-note", "No email or WhatsApp number has been set yet. Add them in site-data.js to turn on sending. Until then, messages can be copied."));
    }

    form.appendChild(status);

    // footer details
    const foot = $("footer-contact");
    if (foot) {
      const bits = [];
      if (C.email) { bits.push(C.email); }
      if (C.place) { bits.push(C.place); }
      foot.textContent = bits.join(" · ");
    }
  }

})();

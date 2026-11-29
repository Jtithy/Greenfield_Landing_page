/* Greenfield School — site behaviour */

/* Mobile menu + dropdowns */
(function () {
  const nav = document.querySelector("nav");
  const toggle = document.querySelector(".nav-toggle");
  if (toggle && nav) {
    toggle.addEventListener("click", () => {
      const open = nav.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", String(open));
    });
  }
  const subs = Array.from(document.querySelectorAll(".has-sub"));
  const closeAll = (except) =>
    subs.forEach((li) => {
      if (li !== except) {
        li.classList.remove("open");
        li.querySelector(":scope > button").setAttribute("aria-expanded", "false");
      }
    });
  subs.forEach((li) => {
    const btn = li.querySelector(":scope > button");
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      const open = li.classList.toggle("open");
      btn.setAttribute("aria-expanded", String(open));
      closeAll(li);
    });
  });
  document.addEventListener("click", () => closeAll());
  document.addEventListener("keydown", (e) => e.key === "Escape" && closeAll());
  // Close menus after choosing a link (mobile + dropdowns)
  document.querySelectorAll("header a[href^='#']").forEach((a) =>
    a.addEventListener("click", () => {
      closeAll();
      if (nav) nav.classList.remove("is-open");
      if (toggle) toggle.setAttribute("aria-expanded", "false");
    })
  );
})();

/* Highlight the nav link for the section being read */
(function () {
  const links = Array.from(document.querySelectorAll(".nav-links a[href^='#']"));
  const map = new Map();
  links.forEach((a) => {
    const s = document.querySelector(a.getAttribute("href"));
    if (s) map.set(s, a);
  });
  if (!map.size || !("IntersectionObserver" in window)) return;
  const io = new IntersectionObserver(
    (entries) =>
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        links.forEach((a) => a.removeAttribute("aria-current"));
        map.get(en.target).setAttribute("aria-current", "true");
      }),
    { rootMargin: "-30% 0px -60% 0px" }
  );
  map.forEach((_, s) => io.observe(s));
})();

/* Academic calendar.
   TODO: replace these sample dates with the school's real calendar.
   type: holiday | exam | event | meeting | term */
(function () {
  const EVENTS = [
    { d: "2026-12-10", t: "Annual examination begins", type: "exam" },
    { d: "2026-12-15", t: "School holiday", type: "holiday" },
    { d: "2026-12-16", t: "Victory Day", type: "holiday" },
    { d: "2026-12-20", t: "Annual Sports Day", type: "event" },
    { d: "2027-01-02", t: "New session begins", type: "term" },
    { d: "2027-01-15", t: "Annual Cultural Program", type: "event" },
    { d: "2027-02-21", t: "International Mother Language Day", type: "holiday" },
    { d: "2027-03-26", t: "Independence Day", type: "holiday" },
    { d: "2027-04-14", t: "Pohela Boishakh", type: "holiday" },
    { d: "2027-04-20", t: "First term examination begins", type: "exam" },
    { d: "2027-05-01", t: "May Day", type: "holiday" },
    { d: "2027-05-12", t: "Parent-teacher meeting", type: "meeting" },
    { d: "2027-07-15", t: "Mid-year assessment begins", type: "exam" },
    { d: "2027-09-08", t: "Inter-class quiz competition", type: "event" },
    { d: "2027-10-14", t: "Parent-teacher meeting", type: "meeting" },
    { d: "2027-11-22", t: "Annual examination begins", type: "exam" },
    { d: "2027-12-16", t: "Victory Day", type: "holiday" },
  ];
  const LABEL = { holiday: "Holiday", exam: "Exam", event: "Event", meeting: "Parent meeting", term: "Term" };
  const grid = document.getElementById("cal-grid");
  if (!grid) return;
  const title = document.getElementById("cal-title");
  const list = document.getElementById("cal-list");
  const pad = (n) => String(n).padStart(2, "0");
  const key = (y, m, d) => `${y}-${pad(m + 1)}-${pad(d)}`;
  const byDate = {};
  EVENTS.forEach((e) => (byDate[e.d] = (byDate[e.d] || []).concat(e)));
  const now = new Date();
  let y = now.getFullYear(), m = now.getMonth(), sel = null;

  function render() {
    title.textContent = new Date(y, m, 1).toLocaleString("en-GB", { month: "long", year: "numeric" });
    const first = new Date(y, m, 1).getDay();
    const days = new Date(y, m + 1, 0).getDate();
    const prev = new Date(y, m, 0).getDate();
    let html = ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"].map((d) => `<div class="dow">${d}</div>`).join("");
    for (let i = first - 1; i >= 0; i--) html += `<div class="day off">${prev - i}</div>`;
    for (let d = 1; d <= days; d++) {
      const k = key(y, m, d), ev = byDate[k] || [], dow = new Date(y, m, d).getDay();
      const isToday = d === now.getDate() && m === now.getMonth() && y === now.getFullYear();
      const cls = ["day", ev.length && "has", isToday && "today", (dow === 5 || dow === 6) && "weekend", sel === k && "sel"].filter(Boolean).join(" ");
      const label = ev.length ? ` aria-label="${d} ${title.textContent}: ${ev.map((e) => e.t).join(", ")}"` : "";
      html += `<${ev.length ? 'button type="button"' : "div"} class="${cls}" data-k="${k}"${label}><b>${d}</b><span class="dots">${ev.map((e) => `<i class="dot t-${e.type}"></i>`).join("")}</span></${ev.length ? "button" : "div"}>`;
    }
    const used = first + days, tail = (7 - (used % 7)) % 7;
    for (let i = 1; i <= tail; i++) html += `<div class="day off">${i}</div>`;
    grid.innerHTML = html;

    const prefix = `${y}-${pad(m + 1)}-`;
    const month = EVENTS.filter((e) => e.d.startsWith(prefix));
    list.innerHTML = month.length
      ? month.map((e) => {
          const dt = new Date(e.d + "T00:00:00");
          return `<li class="${sel === e.d ? "sel" : ""}"><div class="d">${dt.getDate()}<small>${dt.toLocaleString("en-GB", { weekday: "short" })}</small></div><div><strong>${e.t}</strong><span class="tag t-${e.type}">${LABEL[e.type]}</span></div></li>`;
        }).join("")
      : `<li class="cal-empty"><div></div><div>No events this month.</div></li>`;
  }
  grid.addEventListener("click", (e) => {
    const b = e.target.closest(".day.has");
    if (!b) return;
    sel = sel === b.dataset.k ? null : b.dataset.k;
    render();
  });
  document.getElementById("cal-prev").addEventListener("click", () => { m--; if (m < 0) { m = 11; y--; } sel = null; render(); });
  document.getElementById("cal-next").addEventListener("click", () => { m++; if (m > 11) { m = 0; y++; } sel = null; render(); });
  document.getElementById("cal-today").addEventListener("click", () => { y = now.getFullYear(); m = now.getMonth(); sel = null; render(); });
  render();
})();

/* Forms: no backend yet, so open the visitor's email app with the details filled in.
   TODO: swap for a real form endpoint when available. */
(function () {
  const TO = "info@greenfieldschool.edu.bd";
  document.querySelectorAll("form[data-subject]").forEach((form) => {
    const status = form.querySelector(".form-status");
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const data = new FormData(form);
      if (data.get("website")) return; // honeypot: bots fill this in
      const body = Array.from(data.entries())
        .filter(([k, v]) => k !== "website" && v)
        .map(([k, v]) => `${k.replace(/_/g, " ")}: ${v}`)
        .join("\n");
      window.location.href = `mailto:${TO}?subject=${encodeURIComponent(form.dataset.subject)}&body=${encodeURIComponent(body)}`;
      if (status) {
        status.className = "form-status is-success";
        status.textContent = "Your email app should open with the details filled in. Press send to finish.";
      }
    });
  });
})();

/* Footer year */
(function () {
  const y = document.getElementById("year");
  if (y) y.textContent = new Date().getFullYear();
})();

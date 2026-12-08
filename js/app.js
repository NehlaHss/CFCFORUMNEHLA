/* ==========================================================================
   APP — routing, language switching, rendering, galleries, feedback form.
   Content lives in content.js, facts in config.js, questions in form-config.js.
   ========================================================================== */
(function () {
  "use strict";

  const S = window.SITE, C = window.CONTENT, F = window.FORM_CONFIG;
  const VIEWS = ["accueil", "candidature", "parcours", "vision", "avis"];
  const NAV_KEYS = { accueil: "home", candidature: "candidacy", parcours: "journey", vision: "vision", avis: "feedback" };
  const NAV_ICONS = { accueil: "home", candidature: "file", parcours: "route", vision: "eye", avis: "message" };

  let lang = "fr";
  try { const saved = localStorage.getItem("cfc-lang"); if (C[saved]) lang = saved; } catch (e) { /* storage unavailable */ }

  /* ---------- helpers ---------- */
  const $ = (s, r = document) => r.querySelector(s);
  const esc = (v) => String(v == null ? "" : v).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const T = () => C[lang];
  const dims = (id) => { const d = (window.IMG_DIMS || {})[id]; return d ? `width="${d[0]}" height="${d[1]}"` : ""; };
  const loc = (v) => (v && typeof v === "object") ? (v[lang] || v.fr || "") : (v || "");

  const PATHS = {
    home: '<path d="M3 11.5 12 4l9 7.5"/><path d="M5.5 10v9.5h13V10"/><path d="M10 19.5v-5h4v5"/>',
    file: '<rect x="5" y="3" width="14" height="18" rx="3"/><path d="M9 8h6M9 12h6M9 16h4"/>',
    route: '<circle cx="6" cy="18" r="2.2"/><circle cx="18" cy="6" r="2.2"/><path d="M8 18h6.5a3.5 3.5 0 0 0 0-7h-5a3.5 3.5 0 0 1 0-7H16"/>',
    eye: '<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z"/><circle cx="12" cy="12" r="3"/>',
    message: '<path d="M4 5.5h16v10H9l-5 4z"/><path d="M8.5 10.5h.01M12 10.5h.01M15.5 10.5h.01" stroke-width="2.6"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4.5 20.5c1.2-4 4-6 7.5-6s6.3 2 7.5 6"/>',
    users: '<circle cx="9" cy="8" r="3.3"/><path d="M3 19.5c.9-3.3 3.2-5 6-5s5.1 1.7 6 5"/><circle cx="17" cy="9" r="2.6"/><path d="M16.5 14.3c2.3.2 3.9 1.7 4.5 4.2"/>',
    flag: '<path d="M5 21V4"/><path d="M5 4.5h11.5l-2 4 2 4H5"/>',
    spark: '<path d="M12 3v4M12 17v4M3 12h4M17 12h4M5.6 5.6l2.8 2.8M15.6 15.6l2.8 2.8M18.4 5.6l-2.8 2.8M8.4 15.6l-2.8 2.8"/>',
    shield: '<path d="M12 3 4.5 6v5.5c0 4.6 3.2 8.2 7.5 9.5 4.3-1.3 7.5-4.9 7.5-9.5V6z"/><path d="m8.8 12 2.2 2.2 4.4-4.4"/>',
    calendar: '<rect x="3.5" y="5" width="17" height="15.5" rx="3"/><path d="M3.5 10h17M8 3v4M16 3v4"/><path d="M8 14h2M12 14h2M16 14h.5M8 17h2M12 17h2"/>',
    megaphone: '<path d="M3.5 10v4h3l8 4.5v-13l-8 4.5z"/><path d="M18 9.5a3.5 3.5 0 0 1 0 5"/><path d="M7 14l1.2 5h2.3"/>',
    cap: '<path d="m2.5 9 9.5-4.5L21.5 9 12 13.5z"/><path d="M6.5 11v5c0 1.6 2.5 3 5.5 3s5.5-1.4 5.5-3v-5"/><path d="M21.5 9v5"/>',
    kanban: '<rect x="3.5" y="3.5" width="17" height="17" rx="3"/><path d="M8.5 7.5v6M12 7.5v9M15.5 7.5v4"/>',
    chat: '<path d="M4 5h12v8H8l-4 3.5z"/><path d="M16 9h4v8l-3-2.5h-6.5V13"/>',
    code: '<path d="m8.5 8-4 4 4 4M15.5 8l4 4-4 4M13.5 5.5l-3 13"/>',
    lock: '<rect x="5" y="10.5" width="14" height="10" rx="2.5"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5"/><path d="M12 14.5v2.5"/>',
    check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
    arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    back: '<path d="M19 12H5M11 6l-6 6 6 6"/>',
    close: '<path d="M6 6l12 12M18 6 6 18"/>',
    zoom: '<circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5M11 8.5v5M8.5 11h5"/>',
    clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
    pin: '<path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.4"/>',
    building: '<path d="M4 20.5h16"/><path d="M6 20.5V9l6-4.5L18 9v11.5"/><path d="M9.5 20.5v-4h5v4"/><path d="M9 11h.01M12 11h.01M15 11h.01M9 14h.01M12 14h.01M15 14h.01" stroke-width="2.4"/>',
    star: '<path d="m12 3.5 2.6 5.3 5.8.8-4.2 4.1 1 5.8L12 16.8l-5.2 2.7 1-5.8-4.2-4.1 5.8-.8z"/>',
    link: '<path d="M10 14a4.5 4.5 0 0 0 6.4 0l2.8-2.8a4.5 4.5 0 0 0-6.4-6.4L11.5 6"/><path d="M14 10a4.5 4.5 0 0 0-6.4 0l-2.8 2.8a4.5 4.5 0 0 0 6.4 6.4l1.3-1.3"/>'
  };
  const icon = (n, cls = "") => `<svg class="ic ${cls}" viewBox="0 0 24 24" aria-hidden="true">${PATHS[n] || ""}</svg>`;
  const LINKEDIN = '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true" style="fill:currentColor;stroke:none"><path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5zM3 9.75h4V21H3zM9.5 9.75h3.8v1.55h.05c.53-1 1.83-2.05 3.77-2.05 4.03 0 4.78 2.65 4.78 6.1V21h-4v-5.05c0-1.2-.02-2.75-1.68-2.75-1.68 0-1.94 1.3-1.94 2.66V21h-4z"/></svg>';
  const STAR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m12 3.5 2.6 5.3 5.8.8-4.2 4.1 1 5.8L12 16.8l-5.2 2.7 1-5.8-4.2-4.1 5.8-.8z" stroke-linejoin="round"/></svg>';
  const YOU = '<span class="you-badge" aria-hidden="true">YOU</span>';

  /* ---------- shell: nav, footer, language menu ---------- */
  const WAVE = '<svg viewBox="0 0 1440 60" preserveAspectRatio="none" aria-hidden="true"><path d="M0 60V34C180 6 360 0 560 18s380 38 560 22 260-30 320-26v52z" fill="#2a1768" opacity=".35"/><path d="M0 60V44C200 20 420 14 640 30s420 30 560 18 200-18 240-16v44z" fill="#2c176a"/></svg>';
  function renderShell() {
    const t = T();
    $("#topNav").innerHTML = VIEWS.map((v) => `<a href="#${v}" data-v="${v}">${esc(t.nav[NAV_KEYS[v]])}</a>`).join("");
    $("#tabNav").innerHTML = VIEWS.map((v) => `<a href="#${v}" data-v="${v}">${icon(NAV_ICONS[v])}<span>${esc(t.nav[NAV_KEYS[v]])}</span></a>`).join("");
    $("#brandLogo").src = S.images.logoCFC;
    $("#foot").innerHTML = `${WAVE}<div class="wrap foot-in"><span class="badge"><img src="${esc(S.images.logoCFC)}" alt="CFC"></span><p><b>Club Formation des Compétences</b><br>${esc(t.name)} · 2026 – 2027</p>${S.linkedin ? `<a class="in-btn" style="color:#fff" href="${esc(S.linkedin)}" target="_blank" rel="noopener" aria-label="LinkedIn">${LINKEDIN}</a>` : ""}<nav class="dots" aria-label="Pages">${VIEWS.map((v) => `<a href="#${v}" data-v="${v}" aria-label="${esc(t.nav[NAV_KEYS[v]])}"></a>`).join("")}</nav></div>`;
    $("#langCode").textContent = lang.toUpperCase();
    document.querySelectorAll(".lang button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.lang === lang)));
    $(".skip").textContent = t.nav.home;
  }
  const SPARK = '<svg class="spark" viewBox="0 0 60 60" aria-hidden="true"><path d="M10 26 22 30M18 10l9 13M36 6l-2 14" stroke="currentColor" stroke-width="4" stroke-linecap="round" fill="none"/></svg>';
  const cutout = (cls = "") => `<div class="cutout ${cls}">${SPARK}<img src="${esc(S.images.portraitCut)}" alt="${esc(T().name)}" width="820" height="906"></div>`;

  /* ---------- Home ---------- */
  function viewHome() {
    const t = T(), w = t.work, inv = t.invite, P = S.presentation || {};
    const slot = (ic, label, val) => `<span class="slot">${icon(ic)}${esc(label)} : ${val ? `<b>${esc(val)}</b>` : `<span class="tba">${esc(inv.tba)}</span>`}</span>`;
    return `<div class="page"><div class="wrap">
      <section class="hero">
        <div class="hero-txt">
          <h1>${esc(t.name)}</h1>
          <p class="sub">${esc(t.subtitle)}</p>
          <div class="bar"></div>
          <p class="claim">${esc(t.candidacy)}</p>
          <blockquote class="quote">${esc(t.visionLine)}</blockquote>
          <p class="intro">${esc(t.shortIntro)}</p>
          <div class="actions"><a class="btn btn-main" href="#candidature">${esc(t.cta)} ${icon("arrow", "flip")}</a></div>
        </div>
        ${cutout()}
      </section>
      <div class="card invite" id="rendez-vous">
        <div class="invite-row">
          <span class="cal">${icon("calendar")}</span>
          <div><h2>${esc(inv.title)}</h2><p>${esc(inv.text)}</p></div>
          ${P.link ? `<a class="go" href="${esc(P.link)}" target="_blank" rel="noopener" aria-label="${esc(inv.join)}">${icon("arrow", "flip")}</a>` : `<a class="go" href="#vision" aria-label="${esc(t.nav.vision)}">${icon("arrow", "flip")}</a>`}
        </div>
        <div class="slots">${slot("calendar", inv.date, loc(P.date))}${slot("clock", inv.time, loc(P.time))}${slot("pin", inv.place, loc(P.place))}</div>
      </div>
      <section class="work">
        <h2 class="sec-head">${esc(w.title)}</h2>
        <div class="work-grid">
          <article class="card wcard">
            <img class="logo" src="${esc(S.images.logoMasterclass)}" alt="CFC Masterclass" loading="lazy">
            <h3>${esc(w.mcTitle)}</h3>
            <p class="role">${esc(w.mcRole)}</p>
            <p class="facts">${w.mcFacts.map(esc).join(" · ")}</p>
            <div class="axes">${w.mcAxes.map((x) => `<span>${esc(x)}</span>`).join("")}</div>
            <span class="status">${esc(w.mcStatus)}</span>
            <p class="d">${esc(w.mcText)}</p>
          </article>
          <article class="card wcard">
            <span class="ico">${icon("building")}</span>
            <h3>${esc(w.visitTitle)}</h3>
            <p class="facts"><b>${esc(w.visitFact)}</b> ${esc(w.visitFactLabel)}</p>
            <span class="status">${esc(w.visitStatus)}</span>
            <p class="d">${esc(w.visitText)}</p>
          </article>
        </div>
      </section>
    </div></div>`;
  }

  /* ---------- Candidacy ---------- */
  function viewCandidacy() {
    const t = T(), c = t.cand;
    return `<div class="page"><div class="wrap">
      <header class="phead with-pic"><div><h1>${esc(c.title)}</h1><div class="bar"></div><p class="lead">${esc(c.lead)}</p></div>${cutout()}</header>
      <div class="rows">
        ${c.sections.map((s) => `<article class="card row"><span class="ring">${icon(s.icon)}</span><div><h3>${esc(s.h)}</h3><p>${esc(s.p)}</p></div></article>`).join("")}
        <article class="card row msg"><span class="ring">${icon("message")}</span><div><h3>${esc(c.msgTitle)}</h3><p>${esc(c.msg)}</p><p class="sign">— ${esc(c.sign)}</p></div></article>
      </div>
      <div class="next"><a class="btn btn-main" href="#vision">${icon("lock")}${esc(c.next)} ${icon("arrow", "flip")}</a></div>
    </div></div>`;
  }

  /* ---------- Journey ---------- */
  function viewJourney() {
    const t = T(), j = t.journey;
    const tl = [];
    j.academic.forEach((x, i) => {
      tl.push(`<div class="tl">${icon(i === 0 ? "cap" : "file")}<div><b>${esc(x.degree)}</b><span>${esc(x.school)} · ${esc(x.period)}</span></div></div>`);
      if (x.extra) tl.push(`<div class="tl">${icon("star")}<div><b>${esc(x.extra)}</b></div></div>`);
    });
    const photos = S.photos.map((id, i) => `<button type="button" data-g="photos" data-i="${i}" aria-label="${esc(j.photosTitle)} ${i + 1}/${S.photos.length}"><img src="assets/photos/${id}-s.webp" ${dims(id)} alt="" loading="lazy" decoding="async"></button>`).join("");
    const certs = S.certificates.map((id, i) => `<button type="button" data-g="certs" data-i="${i}" aria-label="${esc(j.certsTitle)} ${i + 1}/${S.certificates.length}"><img src="assets/certs/${id}-s.webp" ${dims(id)} alt="" loading="lazy" decoding="async"></button>`).join("");
    return `<div class="page"><div class="wrap">
      <header class="phead"><h1>${esc(j.title)}</h1><div class="bar"></div></header>
      <div class="tline">${tl.join("")}</div>
      <h2 class="sub-h">${esc(j.photosTitle)}</h2>
      <p class="lead2">${esc(j.photosIntro)}</p>
      <div class="pgrid">${photos}</div>
      <h2 class="sub-h">${esc(j.certsTitle)} <small style="font-weight:600;color:var(--muted);font-size:14px">(${esc(j.certsCount)})</small></h2>
      <div class="strip"><div class="cscroll" id="cscroll">${certs}</div>
        <div class="cnav"><button type="button" data-scroll="-1" aria-label="${esc(t.lightbox.prev)}">${icon(lang === "ar" ? "arrow" : "back")}</button><button type="button" data-scroll="1" aria-label="${esc(t.lightbox.next)}">${icon(lang === "ar" ? "back" : "arrow")}</button></div></div>
      <h2 class="sub-h">${esc(j.skillsTitle)}</h2>
      <div class="skills">${j.skills.map((s) => `<div class="skill"><b>${esc(s.h)}</b><p>${s.items.map(esc).join(" · ")}</p>${s.tech ? `<div class="tech">${s.tech.map((x) => `<span>${esc(x)}</span>`).join("")}</div>` : ""}</div>`).join("")}</div>
      ${S.linkedin ? `<div class="in-row"><a class="in-btn" href="${esc(S.linkedin)}" target="_blank" rel="noopener">${esc(j.linkedin)}<i>${LINKEDIN}</i></a></div>` : ""}
    </div></div>`;
  }

  /* ---------- Vision + Club ---------- */
  const LOCKART = '<svg viewBox="0 0 200 220" aria-hidden="true"><defs><linearGradient id="lkb" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f4f2fb"/><stop offset=".55" stop-color="#bdb6d8"/><stop offset="1" stop-color="#8c84ad"/></linearGradient><linearGradient id="lks" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#9a93b8"/><stop offset=".5" stop-color="#f1effa"/><stop offset="1" stop-color="#8d86ab"/></linearGradient></defs><path class="shackle" d="M56 104V72a44 44 0 0 1 88 0v32" fill="none" stroke="url(#lks)" stroke-width="20" stroke-linecap="round"/><rect x="26" y="96" width="148" height="116" rx="26" fill="url(#lkb)"/><rect x="26" y="96" width="148" height="30" rx="15" fill="#fff" opacity=".45"/><circle cx="100" cy="148" r="15" fill="#3b3258"/><path d="M93 154h14l-3 26h-8z" fill="#3b3258"/></svg>';
  function viewVision() {
    const t = T(), v = t.vision, k = t.club, sl = S.slogan;
    const paper = [90, 70, 84, 60, 88, 72, 80].map((w) => `<i style="width:${w}%"></i>`).join("");
    const slogan = sl ? `<div class="slogan">${sl.main ? `<p class="main" lang="${esc(sl.mainLang || "ar")}" dir="rtl">${esc(sl.main)}</p>` : ""}${sl.quote ? `<p class="q" lang="${esc(sl.quoteLang || "en")}" dir="ltr">${esc(sl.quote)}</p>` : ""}</div>` : "";
    return `<div class="page"><div class="curtain l" aria-hidden="true"></div><div class="curtain r" aria-hidden="true"></div><div class="wrap">
      <header class="vhead"><div><h1>${esc(v.title)}</h1><div class="bar"></div></div><div class="lockart"><div class="paper" aria-hidden="true">${paper}</div>${LOCKART}</div></header>
      <section class="card vcore">
        <span class="ring">${icon("lock")}</span>
        <p class="hook">${esc(v.hook)}</p>
        <p class="teaser">${esc(v.teaser)}</p>
        <p class="team">${esc(v.team)}</p>
        <p class="final">${esc(v.final)}</p>
        <a class="soft" href="#rendez-vous">${icon("calendar")}${esc(v.seeInvite)}</a>
      </section>
      <section class="club">
        <div class="chead">
          <div><h1>${esc(k.title)}</h1><p class="nm">${esc(k.name)}</p><span class="meta">${esc(k.meta)}</span></div>
          <div class="cbadge"><img src="${esc(S.images.logoCFC)}" alt="${esc(k.name)} – ${esc(k.nameAr)}" loading="lazy"></div>
        </div>
        ${slogan}
        <div class="chart">
          <div class="pres"><img src="${esc(S.images.portraitFace)}" alt="${esc(t.name)}" loading="lazy"><span>${esc(k.president)} – ${esc(k.candidate)}</span><small>${esc(t.name)}</small></div>
          <div class="vl"></div>
          <div class="seats">${[k.vp, k.sg].map((p) => `<div class="seat">${icon("lock")}<div><b>${esc(p)}</b><small>${esc(k.reserved)}</small></div></div>`).join("")}</div>
          <div class="vl"></div>
          <div class="depts">${k.depts.map((d) => `<div class="dept">${YOU}<span class="code">${esc(d.code)}</span><span class="dn">${esc(d.name)}</span><small>${esc(k.head)} :</small><span class="you">${esc(k.oneOfYou)}</span></div>`).join("")}</div>
        </div>
      </section>
    </div></div>`;
  }

  /* ---------- Feedback form ---------- */
  const formState = { answers: {}, sent: false, sending: false, submissionId: null };

  function questionHTML(q, i) {
    const f = T().form, a = formState.answers[q.id];
    const label = esc(loc(q.label));
    const tag = q.required ? `<span class="req" aria-hidden="true"> *</span>` : "";
    const id = `fq-${q.id}`;
    if (q.type === "single") {
      const opts = q.options.map((o) => `<option value="${esc(o.value)}"${a === o.value ? " selected" : ""}>${esc(o[lang] || o.fr)}</option>`).join("");
      return `<div data-q="${q.id}" id="${id}" style="display:grid;gap:8px"><label class="qlabel" for="${id}-in">${label}${tag}</label><select id="${id}-in" name="${q.id}"><option value="">${esc(f.choose)}</option>${opts}</select><p class="err" role="alert">${esc(f.errRequired)}</p></div>`;
    }
    if (q.type === "multi") {
      const opts = q.options.map((o) => `<label class="choice"><input type="checkbox" name="${q.id}" value="${esc(o.value)}"${Array.isArray(a) && a.includes(o.value) ? " checked" : ""}><span>${esc(o[lang] || o.fr)}</span></label>`).join("");
      return `<fieldset data-q="${q.id}" id="${id}"><legend>${label}${tag}</legend><p class="qhint">${esc(f.multiHint)}</p><div class="choices">${opts}</div><p class="err" role="alert">${esc(f.errRequired)}</p></fieldset>`;
    }
    if (q.type === "rating") {
      const max = q.max || 5, val = Number(a) || 0;
      const stars = Array.from({ length: max }, (_, k) => `<button type="button" data-star="${k + 1}" class="${k < val ? "on" : ""}" aria-label="${k + 1}/${max} – ${esc(f.rating[k] || "")}" aria-pressed="${k + 1 === val}">${STAR}</button>`).join("");
      return `<fieldset data-q="${q.id}" id="${id}"><legend>${label}${tag}</legend><div class="stars" role="group">${stars}<output>${val ? esc(val + "/" + max + " · " + (f.rating[val - 1] || "")) : ""}</output></div><p class="err" role="alert">${esc(f.errRequired)}</p></fieldset>`;
    }
    const field = q.type === "long"
      ? `<textarea id="${id}-in" name="${q.id}" placeholder="${esc(f.placeholder)}" maxlength="2000">${esc(a || "")}</textarea>`
      : `<input type="text" id="${id}-in" name="${q.id}" placeholder="${esc(f.placeholder)}" maxlength="${q.maxLength || 200}" value="${esc(a || "")}" autocomplete="name">`;
    return `<div data-q="${q.id}" id="${id}" style="display:grid;gap:10px"><label class="qlabel" for="${id}-in">${label}${tag}</label>${field}<p class="err" role="alert">${esc(f.errRequired)}</p></div>`;
  }

  const BUBBLES = '<svg class="bubbles" viewBox="0 0 160 130" aria-hidden="true"><defs><linearGradient id="bb1" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#7b5cf0"/><stop offset="1" stop-color="#3a1fa0"/></linearGradient></defs><path d="M70 40h66a16 16 0 0 1 16 16v34a16 16 0 0 1-16 16h-8l4 18-22-18H70a16 16 0 0 1-16-16V56a16 16 0 0 1 16-16z" fill="#c9bdf6"/><path d="M22 10h76a18 18 0 0 1 18 18v36a18 18 0 0 1-18 18H50L26 102l6-20h-10A18 18 0 0 1 4 64V28A18 18 0 0 1 22 10z" fill="url(#bb1)"/><circle cx="38" cy="46" r="7" fill="#fff"/><circle cx="60" cy="46" r="7" fill="#fff"/><circle cx="82" cy="46" r="7" fill="#fff"/></svg>';
  function viewFeedback() {
    const f = T().form;
    const head = `<header class="fhead"><div><h1>${esc(f.title)}</h1><div class="bar"></div><p class="intro">${esc(f.intro)}</p></div>${BUBBLES}</header>`;
    if (formState.sent) {
      return `<div class="page"><div class="wrap" style="max-width:860px">${head}<div class="card done" role="status"><h2>${esc(f.successTitle)}</h2><p>${esc(f.successText)}</p><span class="ok"><i>${icon("check")}</i>${esc(f.saved)}</span><button type="button" class="btn btn-soft" id="again">${esc(f.again)}</button></div></div></div>`;
    }
    const qs = F.questions, singles = qs.filter((q) => q.type === "single"), rest = qs.filter((q) => q.type !== "single");
    return `<div class="page"><div class="wrap" style="max-width:860px">${head}
      <form class="card fb" id="fbForm" novalidate>
        ${singles.length ? `<div class="fgrid">${singles.map(questionHTML).join("")}</div>` : ""}
        ${rest.map(questionHTML).join("")}
        <div class="hp" aria-hidden="true"><label>Website<input type="text" name="website" tabindex="-1" autocomplete="off"></label></div>
        <div class="submit-row">
          <button class="btn btn-main" type="submit" id="fbSubmit"${formState.sending ? " disabled" : ""}>${formState.sending ? `<span class="spin"></span>${esc(f.sending)}` : `${esc(f.submit)} ${icon("arrow", "flip")}`}</button>
          <p class="fstatus" id="fbStatus" aria-live="polite"></p>
        </div>
      </form></div></div>`;
  }

  function readForm(form) {
    F.questions.forEach((q) => {
      if (q.type === "single") { const c = form.querySelector(`select[name="${q.id}"]`); formState.answers[q.id] = c ? c.value : ""; }
      else if (q.type === "multi") { formState.answers[q.id] = [...form.querySelectorAll(`input[name="${q.id}"]:checked`)].map((x) => x.value); }
      else if (q.type === "long" || q.type === "short") { const el = form.querySelector(`[name="${q.id}"]`); formState.answers[q.id] = el ? el.value : ""; }
    });
  }

  function validate(form) {
    let firstBad = null;
    F.questions.forEach((q) => {
      const box = form.querySelector(`[data-q="${q.id}"]`), a = formState.answers[q.id];
      const empty = a == null || a === "" || (Array.isArray(a) && !a.length) || (typeof a === "string" && !a.trim());
      const bad = q.required && empty;
      box.classList.toggle("invalid", bad);
      if (bad && !firstBad) firstBad = box;
    });
    return firstBad;
  }

  function buildPayload() {
    const row = {};
    F.questions.forEach((q) => {
      const a = formState.answers[q.id];
      if (q.type === "multi") row[q.column] = (a || []).join(", ");
      else if (q.type === "rating") row[q.column] = a ? Number(a) : "";
      else row[q.column] = (a || "").toString().trim();
    });
    if (F.languageColumn) row[F.languageColumn] = lang;
    return { submissionId: formState.submissionId, lang, answers: row };
  }

  async function submitForm(form) {
    const f = T().form, status = $("#fbStatus");
    if (formState.sending) return;                       // guard against double clicks
    readForm(form);
    const bad = validate(form);
    if (bad) { status.textContent = f.errSummary; status.className = "fstatus bad"; bad.scrollIntoView({ behavior: "smooth", block: "center" }); return; }
    if (form.website && form.website.value) { formState.sent = true; render("avis"); return; } // honeypot: silently drop bots
    if (!window.GOOGLE_SCRIPT_URL) { status.textContent = f.errConfig; status.className = "fstatus bad"; return; }
    if (!formState.submissionId) formState.submissionId = (crypto.randomUUID ? crypto.randomUUID() : Date.now() + "-" + Math.random().toString(16).slice(2));
    formState.sending = true; render("avis");
    try {
      const res = await fetch(window.GOOGLE_SCRIPT_URL, {
        method: "POST",
        headers: { "Content-Type": "text/plain;charset=utf-8" }, // simple request: no CORS preflight for Apps Script
        body: JSON.stringify(buildPayload())
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.ok) throw new Error(data.error || "HTTP " + res.status);
      formState.sending = false; formState.sent = true; formState.answers = {}; formState.submissionId = null;
      render("avis"); window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err) {
      formState.sending = false; render("avis");
      const st = $("#fbStatus"); st.textContent = f.errNetwork; st.className = "fstatus bad";
      console.error("[CFC form]", err);
    }
  }

  function bindForm() {
    const form = $("#fbForm");
    const again = $("#again");
    if (again) again.addEventListener("click", () => { formState.sent = false; render("avis"); });
    if (!form) return;
    form.addEventListener("submit", (e) => { e.preventDefault(); submitForm(form); });
    form.addEventListener("change", () => readForm(form));
    form.addEventListener("input", () => readForm(form));
    form.querySelectorAll(".stars").forEach((box) => {
      const qid = box.closest("[data-q]").dataset.q;
      box.addEventListener("click", (e) => {
        const b = e.target.closest("button[data-star]"); if (!b) return;
        readForm(form);
        formState.answers[qid] = Number(b.dataset.star);
        const max = box.querySelectorAll("button").length, val = formState.answers[qid], f = T().form;
        box.querySelectorAll("button").forEach((x, k) => { x.classList.toggle("on", k < val); x.setAttribute("aria-pressed", String(k + 1 === val)); });
        box.querySelector("output").textContent = `${val}/${max} · ${f.rating[val - 1] || ""}`;
        box.closest("[data-q]").classList.remove("invalid");
      });
    });
  }

  /* ---------- Lightbox ---------- */
  const lb = { el: $("#lb"), set: [], i: 0 };
  function lbShow() {
    $("#lbImg").src = lb.set[lb.i];
    $("#lbCount").textContent = `${lb.i + 1} / ${lb.set.length}`;
  }
  function lbOpen(group, i) {
    lb.set = group === "photos" ? S.photos.map((id) => `assets/photos/${id}.webp`) : S.certificates.map((id) => `assets/certs/${id}.webp`);
    lb.i = i; lbShow();
    if (lb.el.showModal) lb.el.showModal(); else lb.el.setAttribute("open", "");
  }
  const lbStep = (d) => { lb.i = (lb.i + d + lb.set.length) % lb.set.length; lbShow(); };
  function lbLabels() {
    const l = T().lightbox, rtl = lang === "ar";
    $("#lbPrev").innerHTML = icon(rtl ? "arrow" : "back"); $("#lbPrev").setAttribute("aria-label", l.prev);
    $("#lbNext").innerHTML = icon(rtl ? "back" : "arrow"); $("#lbNext").setAttribute("aria-label", l.next);
    $("#lbClose").innerHTML = icon("close"); $("#lbClose").setAttribute("aria-label", l.close);
  }
  $("#lbPrev").addEventListener("click", () => lbStep(-1));
  $("#lbNext").addEventListener("click", () => lbStep(1));
  $("#lbClose").addEventListener("click", () => lb.el.close ? lb.el.close() : lb.el.removeAttribute("open"));
  lb.el.addEventListener("click", (e) => { if (e.target === lb.el || e.target.tagName === "FIGURE") lb.el.close(); });
  lb.el.addEventListener("keydown", (e) => {
    const rtl = lang === "ar";
    if (e.key === "ArrowRight") lbStep(rtl ? -1 : 1);
    if (e.key === "ArrowLeft") lbStep(rtl ? 1 : -1);
  });
  let tx = null;
  lb.el.addEventListener("touchstart", (e) => { tx = e.touches[0].clientX; }, { passive: true });
  lb.el.addEventListener("touchend", (e) => {
    if (tx == null) return; const dx = e.changedTouches[0].clientX - tx; tx = null;
    if (Math.abs(dx) > 45) lbStep((dx < 0 ? 1 : -1) * (lang === "ar" ? -1 : 1));
  });
  document.addEventListener("click", (e) => {
    const b = e.target.closest("button[data-g]"); if (b) lbOpen(b.dataset.g, Number(b.dataset.i));
    const sc = e.target.closest("button[data-scroll]");
    if (sc) { const box = $("#cscroll"); const dir = Number(sc.dataset.scroll) * (lang === "ar" ? -1 : 1); box.scrollBy({ left: dir * box.clientWidth * 0.8, behavior: "smooth" }); }
    const menu = $("#langMenu"); if (menu.open && !e.target.closest("#langMenu")) menu.removeAttribute("open");
  });

  /* ---------- Router + rendering ---------- */
  const RENDER = { accueil: viewHome, candidature: viewCandidacy, parcours: viewJourney, vision: viewVision, avis: viewFeedback };
  let current = null;

  function render(v) {
    const el = $(`#v-${v}`);
    el.innerHTML = RENDER[v]();
    if (v === "avis") bindForm();
  }

  function renderAll() {
    const t = T();
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
    document.title = `${t.name} – ${t.nav.candidacy}`;
    renderShell(); lbLabels();
    const form = $("#fbForm"); if (form) readForm(form); // keep answers across language switches
    VIEWS.forEach(render);
    markNav();
  }

  function markNav() {
    document.querySelectorAll("[data-v]").forEach((a) => { if (a.dataset.v === current) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current"); });
  }

  function route() {
    let h = (location.hash || "").slice(1);
    let anchor = null;
    if (h === "rendez-vous") { h = "accueil"; anchor = "rendez-vous"; }
    if (!VIEWS.includes(h)) h = "accueil";
    const changed = h !== current;
    current = h;
    document.querySelectorAll(".view").forEach((s) => s.classList.toggle("on", s.dataset.view === h));
    markNav();
    if (anchor) { requestAnimationFrame(() => { const a = document.getElementById(anchor); if (a) a.scrollIntoView({ behavior: "smooth", block: "center" }); }); }
    else if (changed) window.scrollTo(0, 0);
  }

  document.querySelectorAll(".lang button").forEach((b) => b.addEventListener("click", () => {
    if (b.dataset.lang === lang) { $("#langMenu").removeAttribute("open"); return; }
    $("#langMenu").removeAttribute("open");
    lang = b.dataset.lang;
    try { localStorage.setItem("cfc-lang", lang); } catch (e) { /* ignore */ }
    renderAll();
  }));

  window.addEventListener("hashchange", route);
  renderAll();
  route();
})();

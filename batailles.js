/* HistoSwip — onglet Batailles (lot 1)
   - Carte globale (monde, Europe, France) en SVG pur : marqueurs qui pulsent, filtres, liste.
   - Fiche d'une bataille : ambiance (niveau A), récit en étapes (niveau B),
     schéma tactique animé (niveau C) sur une carte locale schématique 100 x 70.
   Aucune dépendance externe : tout fonctionne hors ligne. Les animations passent par des
   transitions CSS (transform, opacity, stroke-dashoffset), peu coûteuses sur mobile.
   Avec prefers-reduced-motion, l'état final de chaque étape s'affiche sans animation.
   XP et série : ceux de app.js (+5 XP par étape lue, une seule fois par étape). */
window.HistoBatailles = (() => {
  "use strict";

  const $ = (sel) => document.querySelector(sel);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const SVGNS = "http://www.w3.org/2000/svg";
  const XP_STEP = 5;
  const AUTO_DELAY = 8000; // lecture automatique : une étape toutes les 8 s
  const audioBtn = () => (window.HistoAudio ? window.HistoAudio.button() : "");
  const reduced = () => window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  let DATA = null, GEO = null, loading = null, api = null;
  let mapReady = false;
  const ui = { view: "carte", f: { epoque: [], type: [], result: [] } };

  const load = () => loading || (loading = Promise.all(["data/batailles.json", "data/batailles-geo.json"].map((u) =>
    fetch(u).then((r) => { if (!r.ok) throw new Error(u); return r.json(); })))
    .then(([d, g]) => { DATA = d; GEO = g; return d; })
    .catch((e) => { loading = null; throw e; }));

  const byId = (id) => DATA.battles.find((b) => b.id === id);
  const labelOf = (list, id) => (DATA[list].find((x) => x.id === id) || { label: id }).label;
  const fmtYear = (y) => (y < 0 ? `${-y} av. J.-C.` : String(y));
  const stepId = (b, i) => `bat:${b.id}:${i + 1}`;
  const stepsDone = (b) => b.steps.filter((_, i) => api && api.state().done[stepId(b, i)]).length;
  const pct = (b) => Math.round((stepsDone(b) / b.steps.length) * 100);

  function remember() {
    api.state().lastByTab.batailles = { view: ui.view, f: ui.f };
    api.save();
  }

  /* =====================================================================
     Carte globale
     ===================================================================== */
  const P = { W: 4000, latMax: 78 };
  const miller = (lat) => 1.25 * Math.log(Math.tan(Math.PI / 4 + 0.4 * lat * Math.PI / 180));
  function project(lon, lat) {
    const R = P.W / (2 * Math.PI);
    return [(lon + 180) / 360 * P.W, (miller(P.latMax) - miller(lat)) * R];
  }
  const PRESETS = { // [lonMin, latMin, lonMax, latMax]
    france: [-5.5, 41.2, 10, 51.4],
    europe: [-12, 28, 35, 60], // lot V5 : jusqu'à 28° N et 35° E pour Héliopolis (Égypte)
    monde: [-180, -56, 180, 78],
  };
  let vb = null; // viewBox courant {x, y, w, h}
  let full = null;

  function boundsBox(b) {
    const [x1, y1] = project(b[0], b[3]);
    const [x2, y2] = project(b[2], b[1]);
    return fitAspect({ x: x1, y: y1, w: x2 - x1, h: y2 - y1 });
  }
  function aspect() {
    const r = $("#bat-map").getBoundingClientRect();
    return r.width && r.height ? r.width / r.height : 1.1;
  }
  // Élargit une boîte pour qu'elle ait les proportions de l'écran (aucune déformation).
  function fitAspect(b) {
    const a = aspect();
    let { x, y, w, h } = b;
    if (w / h < a) { const nw = h * a; x -= (nw - w) / 2; w = nw; } else { const nh = w / a; y -= (nh - h) / 2; h = nh; }
    return clamp({ x, y, w, h });
  }
  function clamp(b) {
    const maxW = full.w * 1.05, minW = 60;
    let { x, y, w, h } = b;
    const a = w / h;
    if (w > maxW) { w = maxW; h = w / a; }
    if (w < minW) { w = minW; h = w / a; }
    const cx = Math.min(Math.max(x + w / 2, 0), full.w), cy = Math.min(Math.max(y + h / 2, 0), full.h);
    return { x: cx - w / 2, y: cy - h / 2, w, h };
  }

  let rafPending = false;
  function applyView() {
    if (rafPending) return;
    rafPending = true;
    requestAnimationFrame(() => {
      rafPending = false;
      const svg = $("#bat-map");
      svg.setAttribute("viewBox", `${vb.x} ${vb.y} ${vb.w} ${vb.h}`);
      // Marqueurs : taille constante à l'écran, quel que soit le zoom.
      const px = svg.getBoundingClientRect().width || 360;
      const k = vb.w / px;
      svg.style.setProperty("--k", k);
      svg.querySelectorAll(".bat-mk").forEach((g) => {
        g.setAttribute("transform", `translate(${g.dataset.x} ${g.dataset.y}) scale(${k})`);
      });
      placeLabels(svg, k, px);
      svg.querySelector(".bat-borders").style.strokeWidth = (0.9 * k).toFixed(3);
      svg.querySelector(".bat-land").style.strokeWidth = (0.9 * k).toFixed(3);
      svg.querySelector(".bat-fr").style.strokeWidth = (1.4 * k).toFixed(3);
      document.querySelectorAll(".bat-zoom [data-zoom]").forEach((btn) => btn.setAttribute("aria-pressed", String(btn.dataset.zoom === currentPreset)));
    });
  }
  // Étiquettes des marqueurs : à droite si la place est libre, sinon à gauche, sinon masquée
  // (le nom reste lisible en zoomant ; un toucher sur un groupe zoome dessus).
  function placeLabels(svg, k, W) {
    const mks = [...svg.querySelectorAll(".bat-mk")].map((g) => ({ g, x: (+g.dataset.x - vb.x) / k, y: (+g.dataset.y - vb.y) / k }));
    const boxes = mks.map((m) => [m.x - 9, m.y - 9, m.x + 9, m.y + 9]);
    const free = (b) => b[0] >= 2 && b[2] <= W - 2 && !boxes.some((o) => b[0] < o[2] && b[2] > o[0] && b[1] < o[3] && b[3] > o[1]);
    for (const m of mks) {
      const t = m.g.querySelector(".bat-mk-label");
      let tw = +m.g.dataset.tw || 0;
      if (!tw) { t.style.display = ""; tw = t.getComputedTextLength(); if (tw) m.g.dataset.tw = tw; else continue; }
      // à droite, à gauche, au-dessus, en dessous : [boîte, x, y, ancrage]
      const spots = [
        [[m.x + 12, m.y - 9, m.x + 14 + tw, m.y + 6], 13, 4, "start"],
        [[m.x - 14 - tw, m.y - 9, m.x - 12, m.y + 6], -13, 4, "end"],
        [[m.x - tw / 2 - 2, m.y - 27, m.x + tw / 2 + 2, m.y - 11], 0, -14, "middle"],
        [[m.x - tw / 2 - 2, m.y + 11, m.x + tw / 2 + 2, m.y + 27], 0, 24, "middle"],
      ];
      const spot = spots.find((c) => free(c[0]));
      t.style.display = spot ? "" : "none";
      if (!spot) continue;
      boxes.push(spot[0]);
      t.setAttribute("x", spot[1]);
      t.setAttribute("y", spot[2]);
      t.setAttribute("text-anchor", spot[3]);
    }
  }
  let currentPreset = "europe";
  function setPreset(name, animate = true) {
    currentPreset = name;
    animateTo(boundsBox(PRESETS[name]), animate ? 450 : 0);
  }
  let animId = 0;
  function animateTo(target, ms, done) {
    const from = vb || target;
    const id = ++animId;
    if (!ms || reduced()) { vb = target; applyView(); if (done) done(); return; }
    const t0 = performance.now();
    const ease = (t) => 1 - Math.pow(1 - t, 3);
    const tick = (now) => {
      if (id !== animId) return;
      const t = Math.min(1, (now - t0) / ms), e = ease(t);
      vb = { x: from.x + (target.x - from.x) * e, y: from.y + (target.y - from.y) * e, w: from.w + (target.w - from.w) * e, h: from.h + (target.h - from.h) * e };
      applyView();
      if (t < 1) requestAnimationFrame(tick); else if (done) done();
    };
    requestAnimationFrame(tick);
  }

  function buildMap() {
    const svg = $("#bat-map");
    full = { x: 0, y: 0, w: GEO.viewBox[2], h: GEO.viewBox[3] };
    svg.setAttribute("preserveAspectRatio", "xMidYMid meet");
    svg.innerHTML = `<rect class="bat-sea" x="-4000" y="-4000" width="12000" height="10000"/>
      <path class="bat-land" d="${GEO.land}"/>
      <path class="bat-borders" d="${GEO.borders}"/>
      <path class="bat-fr" d="${GEO.france}"/>
      <g id="bat-markers"></g>`;
    bindPanZoom(svg);
    mapReady = true;
  }

  function renderMarkers(list) {
    const g = $("#bat-markers");
    g.innerHTML = list.map((b) => {
      const [x, y] = project(b.place.lon, b.place.lat);
      return `<g class="bat-mk era-${b.epoque}" data-battle="${b.id}" data-x="${x.toFixed(1)}" data-y="${y.toFixed(1)}" transform="translate(${x} ${y})"
        role="button" tabindex="0" aria-label="${esc(b.name.includes(b.short) && b.name.startsWith(b.short) ? b.name : `${b.short}, ${b.name}`)}, ${esc(b.date)}">
        <circle class="bat-pulse" r="13"/><circle class="bat-hit" r="22"/><circle class="bat-dot" r="8"/>
        <text class="bat-mk-label" x="13" y="4">${esc(b.short)}</text>
      </g>`;
    }).join("");
    applyView();
  }

  // Glisser pour déplacer, pincer ou molette pour zoomer, toucher un marqueur pour l'ouvrir.
  function bindPanZoom(svg) {
    const pts = new Map();
    let start = null, moved = false;
    const toUser = (cx, cy) => {
      const r = svg.getBoundingClientRect();
      // preserveAspectRatio meet : la boîte a déjà les proportions de l'écran
      return [vb.x + (cx - r.left) / r.width * vb.w, vb.y + (cy - r.top) / r.height * vb.h];
    };
    svg.addEventListener("pointerdown", (e) => {
      pts.set(e.pointerId, [e.clientX, e.clientY]);
      moved = false;
      start = { vb: { ...vb }, pts: new Map(pts) };
      animId++; // stoppe une animation en cours
    });
    svg.addEventListener("pointermove", (e) => {
      if (!pts.has(e.pointerId) || !start) return;
      pts.set(e.pointerId, [e.clientX, e.clientY]);
      const r = svg.getBoundingClientRect();
      if (pts.size === 1 && start.pts.size === 1) {
        const [sx, sy] = start.pts.values().next().value;
        const dx = e.clientX - sx, dy = e.clientY - sy;
        if (Math.abs(dx) + Math.abs(dy) > 6) moved = true;
        if (!moved) return;
        if (!svg.hasPointerCapture(e.pointerId)) svg.setPointerCapture(e.pointerId);
        vb = clamp({ ...start.vb, x: start.vb.x - dx / r.width * start.vb.w, y: start.vb.y - dy / r.height * start.vb.h });
        currentPreset = null; applyView();
      } else if (pts.size === 2) {
        moved = true;
        const [a, b] = [...pts.values()];
        const [a0, b0] = [...start.pts.values()];
        if (!a0 || !b0) return;
        const d = Math.hypot(a[0] - b[0], a[1] - b[1]), d0 = Math.hypot(a0[0] - b0[0], a0[1] - b0[1]) || 1;
        const s = d0 / d;
        const cx = (a0[0] + b0[0]) / 2, cy = (a0[1] + b0[1]) / 2;
        const ux = start.vb.x + (cx - r.left) / r.width * start.vb.w, uy = start.vb.y + (cy - r.top) / r.height * start.vb.h;
        const w = start.vb.w * s, h = start.vb.h * s;
        vb = clamp({ x: ux - (cx - r.left) / r.width * w, y: uy - (cy - r.top) / r.height * h, w, h });
        currentPreset = null; applyView();
      }
    });
    const end = (e) => {
      const wasTap = pts.size === 1 && !moved;
      pts.delete(e.pointerId);
      if (pts.size) { start = { vb: { ...vb }, pts: new Map(pts) }; return; }
      start = null;
      if (wasTap && e.type === "pointerup") {
        const mk = e.target.closest && e.target.closest("[data-battle]");
        if (mk) tapMarker(mk.dataset.battle, e.clientX, e.clientY);
      }
    };
    svg.addEventListener("pointerup", end);
    svg.addEventListener("pointercancel", end);
    svg.addEventListener("wheel", (e) => {
      e.preventDefault();
      const [ux, uy] = toUser(e.clientX, e.clientY);
      const s = Math.exp(e.deltaY * 0.0015);
      const w = vb.w * s, h = vb.h * s;
      vb = clamp({ x: ux - (ux - vb.x) * s, y: uy - (uy - vb.y) * s, w, h });
      currentPreset = null; applyView();
    }, { passive: false });
    svg.addEventListener("keydown", (e) => {
      const mk = e.target.closest && e.target.closest("[data-battle]");
      if (mk && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); zoomInto(mk.dataset.battle); }
    });
  }

  // Marqueurs proches (nord de la France, vue Europe ou Monde) : un toucher qui en couvre
  // plusieurs zoome d'abord sur le groupe ; un second toucher ouvre la fiche.
  function tapMarker(id, cx, cy) {
    const svg = $("#bat-map"), r = svg.getBoundingClientRect();
    const px = vb.w / r.width;
    const ux = vb.x + (cx - r.left) * px, uy = vb.y + (cy - r.top) * px;
    const near = [...svg.querySelectorAll(".bat-mk")].map((g) => ({ id: g.dataset.battle, x: +g.dataset.x, y: +g.dataset.y }))
      .map((m) => ({ ...m, d: Math.hypot(m.x - ux, m.y - uy) / px })).filter((m) => m.d <= 18).sort((m, n) => m.d - n.d);
    // Un seul marqueur sous le doigt, ou zoom maximal atteint : on ouvre le plus proche.
    if (near.length < 2 || vb.w <= 61) { zoomInto(near.length ? near[0].id : id); return; }
    id = near[0].id;
    // Zoom sur le groupe : tous ses marqueurs visibles (marge de 70 px), au moins deux fois plus près.
    const a = aspect();
    const xs = near.map((m) => m.x), ys = near.map((m) => m.y);
    const bw = Math.max(...xs) - Math.min(...xs), bh = Math.max(...ys) - Math.min(...ys);
    const w = Math.max(60, Math.min(vb.w / 2.5, Math.max(bw, bh * a) / (1 - 140 / r.width)));
    const h = w / a;
    const mx = (Math.max(...xs) + Math.min(...xs)) / 2, my = (Math.max(...ys) + Math.min(...ys)) / 2;
    currentPreset = null;
    animateTo(clamp({ x: mx - w / 2, y: my - h / 2, w, h }), 420);
  }

  // Clic sur un marqueur : zoom sur le lieu, puis ouverture de la fiche.
  function zoomInto(id) {
    const b = byId(id);
    const [x, y] = project(b.place.lon, b.place.lat);
    const w = 70, h = w / aspect();
    animateTo(clamp({ x: x - w / 2, y: y - h / 2, w, h }), 420, () => openBattle(id, { from: "list" }));
  }

  /* =====================================================================
     Filtres et liste
     ===================================================================== */
  const GROUPS = [
    { key: "epoque", title: "Époque", list: "epoques" },
    { key: "type", title: "Type", list: "types" },
    { key: "result", title: "Résultat", list: "results" },
  ];
  function matches(b) {
    const f = ui.f;
    return (!f.epoque.length || f.epoque.includes(b.epoque))
      && (!f.type.length || f.type.some((t) => b.types.includes(t)))
      && (!f.result.length || f.result.includes(b.result));
  }
  function renderFilters() {
    $("#bat-filter-groups").innerHTML = GROUPS.map((g) => `<fieldset class="bat-fg"><legend>${g.title}</legend>
      ${DATA[g.list].map((x) => {
        const n = DATA.battles.filter((b) => (g.key === "epoque" ? b.epoque === x.id : g.key === "type" ? b.types.includes(x.id) : b.result === x.id)).length;
        const on = ui.f[g.key].includes(x.id);
        return `<button type="button" class="bat-chip ${g.key === "epoque" ? "era-" + x.id : ""}" data-fkey="${g.key}" data-fval="${x.id}" aria-pressed="${on}"${n ? "" : " disabled"}>${esc(x.label)} <small>${n}</small></button>`;
      }).join("")}</fieldset>`).join("") + `<p class="tip-note">${esc(DATA.resultNote)}</p>`;
    const n = ui.f.epoque.length + ui.f.type.length + ui.f.result.length;
    $("#bat-filter-count").textContent = n ? `(${n} actif${n > 1 ? "s" : ""})` : "";
    $("#bat-filter-reset").hidden = !n;
  }

  function renderBrowse() {
    const list = DATA.battles.filter(matches).sort((a, b) => a.year - b.year || (a.month ?? 13) - (b.month ?? 13));
    renderFilters();
    document.querySelectorAll("#bat-views [data-view]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.view === ui.view)));
    $("#bat-mapwrap").hidden = ui.view !== "carte";
    $("#bat-list").hidden = ui.view !== "liste";
    $("#bat-empty").hidden = list.length > 0;
    $("#bat-count").textContent = `${list.length} bataille${list.length > 1 ? "s" : ""} sur ${DATA.battles.length} · lot 1 (pilotes)`;
    if (ui.view === "carte") {
      if (!mapReady) buildMap();
      renderMarkers(list);
      if (!vb) setPreset("europe", false);
    } else {
      $("#bat-list").innerHTML = list.map((b) => `<li><button class="chapter bat-row ${pct(b) === 100 ? "done" : ""}" type="button" data-open="${b.id}">
          <span class="bat-thumb era-${b.epoque}">${thumb(b)}</span>
          <span><span class="chapter-name">${esc(b.name)}</span><br><span class="chapter-period">${esc(b.date)} · ${esc(labelOf("epoques", b.epoque))} · ${esc(labelOf("results", b.result))}</span></span>
          <span class="chapter-pct">${pct(b)} %</span>
          <span class="progress thin"><span class="progress-fill" style="width:${pct(b)}%;display:block"></span></span>
        </button></li>`).join("");
    }
  }

  // Vignette : le terrain et la dernière phase du schéma tactique, sans texte ni animation.
  function thumb(b) {
    const t = b.tactical;
    const last = t.phases[t.phases.length - 1];
    return `<svg viewBox="0 0 100 70" aria-hidden="true">${terrainSvg(t, t.phases.length - 1, false)}${t.units.map((u) => {
      const p = last.pos[u.id]; if (!p) return "";
      return `<rect x="${p[0] - 6}" y="${p[1] - 3.5}" width="12" height="7" rx="1" class="side-${sideColor(b, u.side)} ${p[2] === "out" ? "is-out" : ""}"/>`;
    }).join("")}</svg>`;
  }

  /* =====================================================================
     Fiche d'une bataille
     ===================================================================== */
  let cur = null; // { b, step, from, timer }

  const sideColor = (b, sideId) => (b.sides.find((s) => s.id === sideId) || {}).color || "blue";
  const srcLinks = (keys) => keys.map((k) => {
    const s = DATA.sources[k];
    return s ? `<a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.label)}</a>` : `<span class="tip-empty">source manquante (${esc(k)})</span>`;
  }).join(" ; ");

  function openBattle(id, opts = {}) {
    return load().then(() => {
      const b = byId(id);
      if (!b) return;
      stopAuto();
      cur = { b, step: 0, from: opts.from || "list", back: opts.back || null };
      renderHead(b);
      buildTactical(b);
      renderDots(b);
      $("#bat-disclaimer").textContent = DATA.disclaimer;
      renderDetails(b);
      api.show("battle-screen");
      goStep(0, false);
      // Écoute continue (V4.2) : « ▶️ Écouter tout » lit les étapes une à une, le schéma suit.
      if (window.HistoEcoute) window.HistoEcoute.attach({
        kind: "bataille",
        count: b.steps.length,
        title: (i) => b.steps[i].title,
        current: () => cur.step,
        go: (i, animate) => goStep(i, animate),
        scope: () => $("#bat-step"),
        animRoots: () => [$("#bat-tac"), $("#bat-step")],
        onStart: stopAuto,
      });
      // Comme les fiches Personnages et Lieux : le focus va sur le titre de la fiche (V2.2).
      $("#bat-name").focus({ preventScroll: true });
    });
  }

  function renderHead(b) {
    const era = labelOf("epoques", b.epoque);
    $("#bat-era").className = `bat-era era-${b.epoque}`;
    $("#bat-era").textContent = era;
    const regLink = b.place.region
      ? `<button type="button" class="bat-reglink" data-goregion="${b.place.region}">📍 ${esc(b.place.deptName)} (${esc(b.place.dept)}) · ${esc(b.place.regionName)} → voir dans l'onglet Régions</button>`
      : `<span class="tip-note">${esc(b.place.note || "")}</span>`;
    $("#bat-head").className = `bat-head era-${b.epoque}`;
    $("#bat-head").innerHTML = `
      <h1 id="bat-name" class="bat-in" style="--d:0" tabindex="-1">${esc(b.name)}</h1>
      <p class="bat-date bat-in" style="--d:1">${esc(b.date)}</p>
      <p class="bat-place bat-in" style="--d:2">${esc(b.place.label)}</p>
      <p class="bat-in" style="--d:2">${regLink}</p>
      <div class="bat-sides bat-in" style="--d:3">${b.sides.map((s, i) => `${i ? '<span class="bat-vs">contre</span>' : ""}
        <span class="bat-side side-${s.color}"><i aria-hidden="true"></i><b>${esc(s.name)}</b><small>${esc(s.leaders.join(", "))}</small></span>`).join("")}</div>
      <p class="bat-result bat-in res-${b.result}" style="--d:4">${esc(b.resultLabel)}</p>
      ${b.resultComment ? `<p class="bat-result-note bat-in" style="--d:4">${esc(b.resultComment)}</p>` : ""}
      <p class="tip-note bat-in" style="--d:4">${esc(DATA.resultNote)}</p>
      <div class="bat-people bat-in" id="bat-people" style="--d:4" hidden></div>
      <div class="bat-people bat-in" id="bat-lieux" style="--d:4" hidden></div>`;
    renderPeople(b);
    renderLieux(b);
  }
  // Lien croisé avec les Lieux de mémoire (Alésia, Verdun, plages du Débarquement…).
  function renderLieux(b) {
    if (!window.HistoLieux) return;
    window.HistoLieux.forBattle(b.id).then((list) => {
      const box = $("#bat-lieux");
      if (!box || !list.length || !cur || cur.b.id !== b.id) return;
      box.innerHTML = list.map((l) => {
        const c = l.photo;
        const img = c.src && c.statut !== "svg" ? `<img src="${esc(c.src)}" alt="" width="30" height="30" loading="lazy" decoding="async">` : "";
        return `<button type="button" class="bat-person" data-lieu="${l.id}" aria-label="${esc(`${l.nom}, lieu de mémoire`)}">${img || "🏛️"} ${esc(l.nom)}</button>`;
      }).join("");
      box.hidden = false;
    }).catch(() => {});
  }
  // Lien croisé avec les Personnages : ceux qui ont pris part à la bataille ou l'ont marquée.
  function renderPeople(b) {
    if (!window.HistoPersonnages) return;
    window.HistoPersonnages.forBattle(b.id).then((list) => {
      const box = $("#bat-people");
      if (!box || !list.length || !cur || cur.b.id !== b.id) return;
      box.innerHTML = list.map((p) => {
        const c = p.portrait;
        const img = c.src && c.statut !== "svg" ? `<img src="${esc(c.src)}" alt="" width="30" height="30" loading="lazy" decoding="async">` : "";
        const role = p.batailles.find((x) => x.id === b.id).role;
        return `<button type="button" class="bat-person" data-person="${p.id}" aria-label="${esc(`${p.nom}, personnage : ${role}`)}">${img || "👤"} ${esc(p.nom)}</button>`;
      }).join("");
      box.hidden = false;
    }).catch(() => {});
  }

  /* ---------- Niveau C : schéma tactique ---------- */
  // Chaque élément de terrain peut n'exister que sur une plage de phases (from / to) :
  // lignes de siège, lignes de front successives…
  const inRange = (x, phase) => !((x.from != null && phase < x.from) || (x.to != null && phase > x.to));
  function terrainSvg(t, phase, labels = true) {
    return t.terrain.map((x) => {
      const lab = labels && x.label ? `<text class="tac-label tac-${x.t}-label" x="${x.lx ?? x.x ?? x.cx}" y="${x.ly ?? x.y ?? x.cy}" text-anchor="${x.anchor || "middle"}">${esc(x.label)}</text>` : "";
      let body = "";
      switch (x.t) {
        case "river": body = `<path class="tac-river" d="${x.d}"/>`; break;
        case "hill": body = `<ellipse class="tac-hill" cx="${x.cx}" cy="${x.cy}" rx="${x.rx}" ry="${x.ry}"/>`; break;
        case "wood": body = `<ellipse class="tac-wood" cx="${x.cx}" cy="${x.cy}" rx="${x.rx}" ry="${x.ry}"/>`; break;
        case "water": body = `<ellipse class="tac-water" cx="${x.cx}" cy="${x.cy}" rx="${x.rx}" ry="${x.ry}"/>`; break;
        case "sea": body = `<path class="tac-sea" d="${x.d || "M0 0H100V70H0Z"}"/>`; break;
        case "land": body = `<path class="tac-landp" d="${x.d}"/>`; break;
        case "road": body = `<path class="tac-road" d="${x.d}"/>`; break;
        case "front": body = `<path class="tac-front" d="${x.d}"/>`; break;
        case "line": body = `<ellipse class="tac-line${x.outer ? " outer" : ""}" cx="${x.cx}" cy="${x.cy}" rx="${x.rx}" ry="${x.ry}" pathLength="1"/>`; break;
        case "town": body = `<rect class="tac-town" x="${x.x - 1.2}" y="${x.y - 1.2}" width="2.4" height="2.4"/>`; break;
        case "fort": body = `<path class="tac-fort" d="M${x.x} ${x.y - 1.8}L${x.x + 1.8} ${x.y}L${x.x} ${x.y + 1.8}L${x.x - 1.8} ${x.y}Z"/>`; break;
        case "bridge": body = `<path class="tac-bridge" d="M${x.x - 2.4} ${x.y - 1.4}h4.8M${x.x - 2.4} ${x.y + 1.4}h4.8"/>`; break;
        case "plain": if (!labels) return ""; body = `<text class="tac-label tac-plain" x="${x.x}" y="${x.y}" text-anchor="${x.anchor || "middle"}">${esc(x.label)}</text>`; break;
        default: return "";
      }
      const ranged = x.from != null || x.to != null;
      if (x.t === "plain") return `<g class="tac-t${inRange(x, phase) ? "" : " is-hidden"}"${x.from != null || x.to != null ? ` data-from="${x.from ?? 0}" data-to="${x.to ?? 99}"` : ""}>${body}</g>`;
      return `<g class="tac-t${inRange(x, phase) ? "" : " is-hidden"}"${ranged ? ` data-from="${x.from ?? 0}" data-to="${x.to ?? 99}"` : ""}>${body}${lab}</g>`;
    }).join("");
  }

  function unitShape(u, color) {
    const w = u.small ? 6 : 9, h = u.small ? 3.4 : 4.6;
    const box = `<rect class="tac-unit" x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" rx=".6"/>`;
    let mark = "";
    if (u.kind === "cav") mark = `<path class="tac-mark" d="M${-w / 2} ${h / 2}L${w / 2} ${-h / 2}"/>`;
    else if (u.kind === "inf") mark = `<path class="tac-mark" d="M${-w / 2} ${h / 2}L${w / 2} ${-h / 2}M${-w / 2} ${-h / 2}L${w / 2} ${h / 2}"/>`;
    else if (u.kind === "art") mark = `<circle class="tac-mark" cx="0" cy="0" r="${h / 4}"/>`;
    else if (u.kind === "ship") return `<path class="tac-unit" d="M${-w / 2} ${-h / 3}H${w / 2}L${w / 2 - 2} ${h / 2}H${-w / 2 + 2}Z"/><path class="tac-mark" d="M0 ${-h / 3}V${-h - .6}"/>${unitLabel(u, w, h)}`;
    else if (u.kind === "camp") mark = `<path class="tac-mark" d="M${-w / 2 + 1} ${h / 2 - .8}L0 ${-h / 2 + .8}L${w / 2 - 1} ${h / 2 - .8}"/>`;
    return `${box}${mark}${unitLabel(u, w, h)}`;
  }
  function unitLabel(u, w, h) {
    const L = { t: [0, -h / 2 - 1.3, "middle"], b: [0, h / 2 + 3.4, "middle"], l: [-w / 2 - 1.2, 1, "end"], r: [w / 2 + 1.2, 1, "start"] }[u.lp || "b"];
    return `<text class="tac-ulabel" x="${L[0]}" y="${L[1]}" text-anchor="${L[2]}">${esc(u.label)}</text>`;
  }

  function buildTactical(b) {
    const t = b.tactical;
    const svg = $("#bat-tac");
    svg.classList.toggle("is-static", reduced());
    svg.innerHTML = `<defs><pattern id="tac-hatch" width="3" height="3" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect class="tac-hatch-bg" width="3" height="3"/><line class="tac-hatch-line" x1="0" y1="0" x2="0" y2="3" stroke-width="1.2"/></pattern></defs>
      <rect class="tac-bg" x="0" y="0" width="100" height="70" rx="2"/>
      <g class="tac-terrain">${terrainSvg(t, 0)}</g>
      <g class="tac-arrows" id="tac-arrows"></g>
      <g class="tac-units">${t.units.map((u) => `<g class="tac-u side-${sideColor(b, u.side)} is-hidden" data-unit="${u.id}">${unitShape(u, sideColor(b, u.side))}</g>`).join("")}</g>`;
  }

  // Chemin lissé passant par les points (courbes quadratiques entre les milieux).
  function arrowPath(pts) {
    if (pts.length === 2) return `M${pts[0][0]} ${pts[0][1]}L${pts[1][0]} ${pts[1][1]}`;
    let d = `M${pts[0][0]} ${pts[0][1]}`;
    for (let i = 1; i < pts.length - 1; i++) {
      const [x, y] = pts[i], [nx, ny] = pts[i + 1];
      const mx = i === pts.length - 2 ? nx : (x + nx) / 2, my = i === pts.length - 2 ? ny : (y + ny) / 2;
      d += `Q${x} ${y} ${mx} ${my}`;
    }
    return d;
  }
  function arrowHead(pts) {
    const [x, y] = pts[pts.length - 1], [px, py] = pts[pts.length - 2];
    const a = Math.atan2(y - py, x - px), s = 2.6;
    const p1 = [x - s * Math.cos(a - 0.45), y - s * Math.sin(a - 0.45)];
    const p2 = [x - s * Math.cos(a + 0.45), y - s * Math.sin(a + 0.45)];
    return `M${p1[0].toFixed(2)} ${p1[1].toFixed(2)}L${x} ${y}L${p2[0].toFixed(2)} ${p2[1].toFixed(2)}`;
  }

  function setPhase(i, animate) {
    const b = cur.b, t = b.tactical, ph = t.phases[i];
    const svg = $("#bat-tac");
    svg.classList.toggle("no-anim", !animate || reduced());
    $("#bat-phase").textContent = `Phase ${i + 1}/${t.phases.length} · ${ph.label}`;
    svg.querySelectorAll("[data-from]").forEach((el) => el.classList.toggle("is-hidden", i < Number(el.dataset.from) || i > Number(el.dataset.to)));
    svg.querySelectorAll(".tac-u").forEach((g) => {
      const p = ph.pos[g.dataset.unit];
      if (!p) { g.classList.add("is-hidden"); return; }
      const wasHidden = g.classList.contains("is-hidden");
      if (wasHidden) { g.style.transition = "none"; g.style.transform = `translate(${p[0]}px, ${p[1]}px)`; void g.getBoundingClientRect(); g.style.transition = ""; }
      g.classList.remove("is-hidden");
      g.style.transform = `translate(${p[0]}px, ${p[1]}px)`;
      g.classList.toggle("is-out", p[2] === "out");
    });
    $("#tac-arrows").innerHTML = ph.arrows.map((a, k) => {
      const c = sideColor(b, a.side);
      return `<g class="tac-arrow side-${c} ${a.kind === "retreat" || a.kind === "fire" ? a.kind : ""}" style="--i:${k}">
        <path class="tac-arrow-line" d="${arrowPath(a.pts)}" pathLength="1"/><path class="tac-arrow-head" d="${arrowHead(a.pts)}"/></g>`;
    }).join("");
    svg.setAttribute("aria-label", `Schéma tactique, étape ${i + 1} : ${ph.label}. ${DATA.disclaimer}`);
  }

  /* ---------- Niveau B : récit en étapes ---------- */
  function renderDots(b) {
    $("#bat-dots").innerHTML = b.steps.map((s, i) => `<button type="button" role="tab" class="bat-dot-btn" data-step="${i}" aria-label="Étape ${i + 1} : ${esc(s.title)}"><span></span></button>`).join("");
  }

  function goStep(i, animate = true) {
    const b = cur.b;
    i = Math.max(0, Math.min(b.steps.length - 1, i));
    cur.step = i;
    const s = b.steps[i];
    setPhase(s.phase, animate);
    const kind = DATA.stepKinds[s.kind] || s.kind;
    const el = $("#bat-step");
    el.classList.remove("bat-swap"); void el.offsetWidth; if (animate) el.classList.add("bat-swap");
    el.dataset.audioKey = stepId(b, i);
    el.innerHTML = `<div class="bat-step-head"><p class="tip-eyebrow">Étape ${i + 1}/${b.steps.length} · ${esc(kind)}</p>${audioBtn()}</div>
      <h2 data-speak>${esc(s.title)}</h2>
      <p class="bat-text" data-speak>${esc(s.text)}</p>
      <p class="tip-source">Source : ${srcLinks(s.sources)}</p>`;
    document.querySelectorAll("#bat-dots [data-step]").forEach((d) => {
      const n = Number(d.dataset.step);
      d.setAttribute("aria-selected", String(n === i));
      d.classList.toggle("seen", !!api.state().done[stepId(b, n)]);
    });
    $("#bat-prev").disabled = i === 0;
    $("#bat-next").disabled = i === b.steps.length - 1;
    // Audio : une étape à la fois (la lecture s'arrête à la fin de l'étape, sans enchaîner).
    if (window.HistoAudio) window.HistoAudio.arrive(el);
    // XP : +5 par étape, une seule fois (compteur commun à toute l'app)
    if (api.award(stepId(b, i), XP_STEP)) {
      toast(`+${XP_STEP} XP`);
      document.querySelector(`#bat-dots [data-step="${i}"]`).classList.add("seen");
      updateProgressLine(b);
    }
  }

  function updateProgressLine(b) {
    const p = $("#bat-progress");
    if (p) p.textContent = `${stepsDone(b)}/${b.steps.length} étapes lues · ${pct(b)} %`;
  }

  let toastTimer = null;
  function toast(text) {
    const t = $("#bat-toast");
    t.textContent = text; t.classList.add("show");
    clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove("show"), 900);
  }

  // Changement d'étape par l'utilisateur : arrête la lecture automatique et l'écoute continue.
  function manual() {
    stopAuto();
    if (window.HistoEcoute) window.HistoEcoute.stop();
  }

  // Lecture automatique : optionnelle, s'arrête à la dernière étape ou au premier geste.
  function startAuto() {
    stopAuto();
    if (window.HistoEcoute) window.HistoEcoute.stop();
    $("#bat-auto").setAttribute("aria-pressed", "true");
    $("#bat-auto").textContent = "❚❚ Arrêter la lecture";
    cur.timer = setInterval(() => {
      if (cur.step >= cur.b.steps.length - 1) { stopAuto(); return; }
      goStep(cur.step + 1);
    }, AUTO_DELAY);
  }
  function stopAuto() {
    if (cur && cur.timer) { clearInterval(cur.timer); cur.timer = null; }
    $("#bat-auto").setAttribute("aria-pressed", "false");
    $("#bat-auto").textContent = "▶ Lecture automatique";
  }

  function renderDetails(b) {
    const t = b.tactical;
    $("#bat-details").innerHTML = `
      <p class="map-snap" id="bat-progress"></p>
      <section class="map-tip bat-block">
        <div class="tip-block"><p class="tip-k">Tracé tactique</p><p class="tip-v">${esc(t.basis)}</p><p class="tip-src">Sources : ${srcLinks(t.basisSources)}</p></div>
        <div class="tip-block"><p class="tip-k">En bref</p><p class="tip-v">${esc(b.summary)}</p><p class="tip-src">Sources : ${srcLinks(b.summarySources)}</p></div>
        <div class="tip-block"><p class="tip-k">Date et lieu</p><p class="tip-v"><b>${esc(b.date)}</b>${b.dateNote ? ` · ${esc(b.dateNote)}` : ""}</p>
          <p class="tip-v">${esc(b.place.label)}${b.place.note ? `. ${esc(b.place.note)}` : ""}</p><p class="tip-src">Sources : ${srcLinks(b.placeSources)}</p></div>
        <div class="tip-block"><p class="tip-k">Camps</p>${b.sides.map((s) => `<p class="tip-v"><span class="bat-swatch side-${s.color}"></span><b>${esc(s.name)}</b> : ${esc(s.leaders.join(", "))}</p>`).join("")}
          <p class="tip-src">Sources : ${srcLinks(b.sidesSources)}</p></div>
        <div class="tip-block"><p class="tip-k">Effectifs (incertains)</p><p class="tip-v">${esc(b.strength)}</p><p class="tip-src">Sources : ${srcLinks(b.strengthSources)}</p></div>
        <div class="tip-block"><p class="tip-k">⚠️ Non cartographié ou incertain</p><ul class="tip-list">${b.uncertain.map((u) => `<li>${esc(u)}</li>`).join("")}</ul></div>
        <div class="tip-block"><p class="tip-k">Sources de la fiche</p><ul class="tip-list">${b.sources.map((k) => `<li>${srcLinks([k])} <span class="tip-note">(${esc(DATA.sources[k].kind)})</span></li>`).join("")}</ul>
          ${b.notConsulted && b.notConsulted.length ? `<p class="tip-note">Ouvrages de référence cités par ces articles, non consultés directement : ${b.notConsulted.map(esc).join(" ; ")}.</p>` : ""}</div>
      </section>`;
    updateProgressLine(b);
  }

  function closeBattle() {
    manual();
    if (cur && cur.back) { cur.back(); return; }
    openBrowse();
  }

  /* =====================================================================
     Entrées publiques
     ===================================================================== */
  function openBrowse() {
    api.show("battles-screen");
    requestAnimationFrame(() => {
      renderBrowse();
      // La carte peut avoir été construite quand l'écran était masqué : recadrage
      if (ui.view === "carte" && vb) { vb = fitAspect(currentPreset ? boundsBox(PRESETS[currentPreset]) : vb); applyView(); }
    });
  }

  function init(appApi) { api = appApi; }
  function open(opts = {}) {
    const last = api.state().lastByTab.batailles;
    if (last) { ui.view = last.view === "liste" ? "liste" : "carte"; ui.f = Object.assign({ epoque: [], type: [], result: [] }, last.f || {}); }
    return load().then(() => {
      $("#battles-error").hidden = true;
      if (opts.battle) return openBattle(opts.battle, opts);
      openBrowse();
    }).catch(() => {
      $("#battles-error").hidden = false;
      api.show("battles-screen");
    });
  }

  // Pour l'onglet Régions : batailles situées dans une liste de départements.
  function forDepts(codes) {
    return load().then(() => DATA.battles.filter((b) => b.place.dept && codes.includes(b.place.dept)));
  }

  /* ---------- Événements ---------- */
  document.addEventListener("click", (e) => {
    const o = e.target.closest("[data-open]");
    if (o) { openBattle(o.dataset.open, { from: "list" }); return; }
    const fz = e.target.closest("[data-zoom]");
    if (fz) { setPreset(fz.dataset.zoom); return; }
    const v = e.target.closest("#bat-views [data-view]");
    if (v) { ui.view = v.dataset.view; remember(); renderBrowse(); if (ui.view === "carte") setPreset(currentPreset || "europe", false); return; }
    const c = e.target.closest("[data-fkey]");
    if (c) {
      const arr = ui.f[c.dataset.fkey], val = c.dataset.fval;
      const i = arr.indexOf(val);
      if (i >= 0) arr.splice(i, 1); else arr.push(val);
      remember(); renderBrowse(); return;
    }
    const d = e.target.closest("#bat-dots [data-step]");
    if (d) { manual(); goStep(Number(d.dataset.step)); return; }
    const pe = e.target.closest("[data-person]");
    if (pe) { stopAuto(); const id = cur.b.id, back = cur.back, from = cur.from; api.openPersonnage(pe.dataset.person, () => openBattle(id, { from, back })); return; }
    const li = e.target.closest("[data-lieu]");
    if (li) { stopAuto(); const id = cur.b.id, back = cur.back, from = cur.from; api.openLieu(li.dataset.lieu, () => openBattle(id, { from, back })); return; }
    const r = e.target.closest("[data-goregion]");
    if (r) { stopAuto(); api.openRegion(r.dataset.goregion); }
  });
  $("#bat-filter-reset").addEventListener("click", () => { ui.f = { epoque: [], type: [], result: [] }; remember(); renderBrowse(); });
  $("#bat-prev").addEventListener("click", () => { manual(); goStep(cur.step - 1); });
  $("#bat-next").addEventListener("click", () => { manual(); goStep(cur.step + 1); });
  $("#bat-auto").addEventListener("click", () => (cur && cur.timer ? stopAuto() : startAuto()));
  $("#close-battle").addEventListener("click", closeBattle);

  // Glisser horizontalement sur le schéma ou le texte : étape suivante / précédente.
  (() => {
    let sx = null, sy = null;
    ["#bat-tac", "#bat-step"].forEach((sel) => {
      const el = $(sel);
      el.addEventListener("touchstart", (e) => { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
      el.addEventListener("touchend", (e) => {
        if (sx == null || !cur) return;
        const dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy;
        sx = null;
        if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) { manual(); goStep(cur.step + (dx < 0 ? 1 : -1)); }
      });
    });
  })();
  window.addEventListener("resize", () => {
    if (!$("#battles-screen").hidden && vb && ui.view === "carte") { vb = fitAspect(currentPreset ? boundsBox(PRESETS[currentPreset]) : vb); applyView(); }
  });

  return { init, open, openBattle: (id, opts) => openBattle(id, opts), forDepts };
})();

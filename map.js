/* HistoSwip — onglet Carte
   Deux couches indépendantes :
   1. le TRACÉ : un « snapshot » (data/map.json > snapshots) ne change qu'aux dates clés ;
      il dit à quelle zone appartient chaque département actuel et son statut ;
   2. les INFOBULLES et l'encart du chef de l'État : recalculés à la date exacte choisie
      (règne, siècle ou période) à partir des listes datées (rulers, fiefs, préfets).
   Les contours viennent de data/map-geo.json (topologie : arcs partagés entre départements). */
(() => {
  "use strict";

  const $ = (sel) => document.querySelector(sel);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const SVGNS = "http://www.w3.org/2000/svg";

  let MAP = null, GEO = null, ready = null;
  let deptPath = {}, arcPath = [], arcDepts = [];
  let items = [], view = { mode: "regne", idx: 0, pin: null }, selected = null, save = () => {};

  const ROMAN = ["", "I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII", "XIII", "XIV", "XV", "XVI", "XVII", "XVIII", "XIX", "XX", "XXI"];
  const fmtYear = (y) => (y < 0 ? `${Math.abs(y).toLocaleString("fr-FR")} av. J.-C.` : String(y));
  const span = (a, b) => (b == null ? `depuis ${fmtYear(a)}` : a === b ? fmtYear(a) : `${fmtYear(a)}-${fmtYear(b)}`);

  /* ---------- Chargement et géométrie ---------- */
  function load() {
    if (!ready) {
      ready = Promise.all(["data/map.json", "data/map-geo.json"].map((u) => fetch(u).then((r) => { if (!r.ok) throw new Error(u); return r.json(); })))
        .then(([m, g]) => { MAP = m; GEO = g; buildGeometry(); buildSvg(); });
    }
    return ready;
  }

  function buildGeometry() {
    const arcs = GEO.arcs.map((flat) => {
      const pts = []; let x = 0, y = 0;
      for (let i = 0; i < flat.length; i += 2) { x += flat[i]; y += flat[i + 1]; pts.push([x, y]); }
      return pts;
    });
    arcPath = arcs.map((p) => "M" + p.map(([x, y]) => x + " " + y).join("L"));
    arcDepts = arcs.map(() => []);
    for (const [code, d] of Object.entries(GEO.depts)) {
      deptPath[code] = d.rings.map((ring) => {
        const pts = [];
        for (const a of ring) {
          const i = a < 0 ? ~a : a;
          if (!arcDepts[i].includes(code)) arcDepts[i].push(code);
          const seg = a < 0 ? arcs[i].slice().reverse() : arcs[i];
          pts.push(...(pts.length ? seg.slice(1) : seg));
        }
        return "M" + pts.map(([x, y]) => x + " " + y).join("L") + "Z";
      }).join("");
    }
  }

  function buildSvg() {
    const svg = $("#map-svg");
    svg.setAttribute("viewBox", GEO.viewBox.join(" "));
    svg.innerHTML = `<defs>
      <pattern id="hatch-ink" width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect class="hatch-ink-bg" width="10" height="10"/><line class="hatch-ink-line" x1="0" y1="0" x2="0" y2="10" stroke-width="3"/></pattern>
      <pattern id="hatch-accent" width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect class="hatch-accent-bg" width="10" height="10"/><line class="hatch-accent-line" x1="0" y1="0" x2="0" y2="10" stroke-width="4"/></pattern>
    </defs><g id="map-depts"></g><path id="map-thin" class="map-line thin"/><path id="map-thick" class="map-line thick"/><path id="map-coast" class="map-line coast"/><path id="map-sel" class="map-line sel"/>`;
    const g = $("#map-depts");
    for (const [code, d] of Object.entries(deptPath)) {
      const p = document.createElementNS(SVGNS, "path");
      p.setAttribute("d", d); p.dataset.code = code;
      g.appendChild(p);
    }
    svg.addEventListener("click", (e) => {
      const code = e.target.dataset && e.target.dataset.code;
      if (code) select(code); else closeTip();
    });
  }

  /* ---------- Résolution par date (indépendante du tracé) ---------- */
  const lastFrom = (list, date) => { let r = null; for (const x of list) if (x.from <= date) r = x; return r; };
  const timeline = (tl, date, dflt) => { let r = dflt; if (tl) for (const [from, v] of tl) if (from <= date) r = v; return r; };

  function rulerAt(date) {
    if (view.mode === "regne" && items[view.idx] && view.pin == null) return MAP.rulers[view.idx];
    return lastFrom(MAP.rulers, date);
  }
  const snapshotAt = (date) => lastFrom(MAP.snapshots, date) || MAP.snapshots[0];

  function holderAt(fiefKey, date) {
    const f = MAP.fiefs[fiefKey];
    if (!f) return null;
    let h = null;
    for (const x of f.holders) if (x.from <= date && date <= x.to) h = x;
    return h;
  }
  const isRoyal = (h) => h && h.name === "@roi";

  // Statut dessiné : un fief dont le titulaire à la date est le roi est dessiné comme domaine.
  function effStatus(z, date) {
    if (z.fief && (z.status === "fief" || z.status === "etranger")) {
      if (isRoyal(holderAt(z.fief, date))) return "domaine";
    }
    return z.status;
  }

  function zoneName(z, date) {
    if (z.name) return timeline(z.nameTimeline, date, z.name);
    if (z.fief) { const f = MAP.fiefs[z.fief]; return timeline(f.names, date, f.name); }
    if (z.province) return MAP.provinces[z.province].name;
    const c = z.depts[0];
    return timeline(MAP.deptNames[c], date, GEO.depts[c].nom);
  }

  function sovereignText(z, date) {
    const r = rulerAt(date);
    const king = r ? `${r.name} (${r.title})` : (lastFrom(MAP.beforeRulers, date) || {}).text;
    let sov = z.sov;
    if (!sov && z.fief && MAP.fiefs[z.fief].sov) sov = timeline(MAP.fiefs[z.fief].sov, date, null);
    if (Array.isArray(sov)) sov = timeline(sov, date, null);
    if (effStatus(z, date) === "domaine" && (!sov || sov === "@roi")) return king;
    if (!sov || sov === "@roi") return king;
    return sov;
  }

  function holderText(z, date) {
    if (z.province && date >= 1789) return { text: "Plus de seigneur : privilèges féodaux abolis par les décrets d'août 1789", src: "aout1789" };
    const r = rulerAt(date);
    const king = r ? r.name : "le roi";
    if (z.fief) {
      const h = holderAt(z.fief, date);
      const f = MAP.fiefs[z.fief];
      if (isRoyal(h)) return { text: `${king}, roi : fief réuni à la Couronne (${f.union.year})` };
      if (h) return { text: `${h.name} (${span(h.from, h.to === 9999 ? null : h.to)})` };
      return { text: "Non renseigné : pas de source vérifiée pour cette date", empty: true };
    }
    if (z.status === "domaine") return { text: `${king} (domaine royal ; les apanages ne sont pas détaillés)` };
    return { text: "Non renseigné : pas de source vérifiée", empty: true };
  }

  function srcLink(key) {
    const s = MAP.sources[key];
    return s ? `<a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.label)}</a>` : "";
  }

  function prefectHtml(z, date) {
    const code = z.depts ? z.depts[0] : MAP.provinces[z.province].depts[0];
    if (z.status === "annexe" && date < 1919) return row("Préfet", "Pas de préfet français : territoire annexé par l'Empire allemand");
    if (date < 1800) return row("Préfet", "Pas encore de préfet : la fonction est créée par la loi du 28 pluviôse an VIII (17 février 1800)", "prefet");
    const rk = MAP.deptRegion[code];
    const p = MAP.prefects[rk];
    if (!p) return "";
    const cell = (x) => {
      if (x && x.status === "vide" && x.note) return `<span class="tip-empty">${esc(x.note)}</span>`;
      if (!x || x.status === "vide") return `<span class="tip-empty">Case vide : aucune source fiable trouvée</span>`;
      const badge = x.status === "ok" ? "" : x.status === "deduit" ? ` <span class="tip-badge">déduit de la source</span>` : ` <span class="tip-badge">date de nomination non confirmée</span>`;
      return `${esc(x.name)} — ${esc(x.date)}${badge}<br><span class="tip-src">Source : ${srcLink(x.src)}</span>`;
    };
    return `<div class="tip-block"><p class="tip-k">Préfets · région actuelle : ${esc(MAP.regionNames13[rk])}</p>
      <p class="tip-v"><b>Premier préfet du département chef-lieu (${esc(p.clName)}, 1800)</b><br>${cell(p.first1800)}</p>
      <p class="tip-v"><b>Premier préfet de région (${p.regionYear})</b><br>${cell(p.firstRegion)}</p>
      <p class="tip-v"><b>Préfet de région en poste</b><br>${cell(p.current)}</p>
      <p class="tip-v tip-src">Les préfets de région sont nommés en Conseil des ministres ; la liste à jour est disponible sur <a href="https://www.prefectures-regions.gouv.fr/" target="_blank" rel="noopener">prefectures-regions.gouv.fr</a>.</p></div>`;
  }

  function row(k, v, src, empty) {
    return `<div class="tip-block"><p class="tip-k">${esc(k)}</p><p class="tip-v${empty ? " tip-empty" : ""}">${esc(v)}${src ? `<br><span class="tip-src">Source : ${srcLink(src)}</span>` : ""}</p></div>`;
  }

  /* ---------- Rendu ---------- */
  const LEGEND = {
    domaine: "Domaine royal / royaume", fief: "Grand fief (vassal du roi)", anglais: "Possessions anglaises ou alliées",
    etranger: "Hors du royaume", neutre: "Aucune frontière politique", gaule: "Peuples gaulois indépendants",
    romain: "Province romaine", romain2: "Province romaine", romain3: "Province romaine", romain4: "Province romaine",
    barbare1: "Wisigoths", barbare2: "Burgondes", barbare3: "Francs et autres pouvoirs", dep: "Département",
    region: "Région", annexe: "Annexé par l'Allemagne", occupee: "Zone occupée", partage: "Coupé par la ligne de démarcation",
    libre: "Zone libre", italien: "Occupation italienne",
  };

  function zoneIndex(snap) {
    const of = {};
    snap.zones.forEach((z, i) => { for (const c of z.depts || MAP.provinces[z.province].depts) of[c] = i; });
    return of;
  }

  function groupKey(snap, z, date) {
    const st = effStatus(z, date);
    if (snap.kind === "regions") return z.id;
    if (snap.kind === "depts") return st === "dep" || st === "libre" || st === "occupee" || st === "partage" ? "fr" : st + (z.sov || "");
    if (snap.kind === "zones") return z.id;
    if (st === "domaine") return "domaine";
    const h = z.fief ? holderAt(z.fief, date) : null;
    return st + "|" + (h ? h.name : z.fief || z.id) + "|" + (Array.isArray(z.sov) ? "" : z.sov || "");
  }

  // Ouverture depuis la frise : la carte est montrée à l'année exacte du tracé (view.pin),
  // le curseur reste sur le règne qui la contient ; bouger le curseur annule l'épinglage.
  function cur() {
    const it = items[view.idx];
    if (view.pin == null) return it;
    return Object.assign({}, it, { date: view.pin, big: fmtYear(view.pin), sub: it.name ? `règne : ${it.name}` : `période : ${it.big}` });
  }

  function render() {
    const it = cur();
    const date = it.date;
    const snap = snapshotAt(date);
    const of = zoneIndex(snap);
    // Remplissages
    document.querySelectorAll("#map-depts path").forEach((p) => {
      const z = snap.zones[of[p.dataset.code]];
      const st = effStatus(z, date);
      p.setAttribute("class", "st-" + st + (snap.kind === "regions" ? " rg" + (of[p.dataset.code] % 3) : ""));
    });
    // Frontières : un arc est tracé s'il sépare deux zones ; épais s'il sépare deux pouvoirs.
    let thin = "", thick = "", coast = "";
    arcDepts.forEach((ds, i) => {
      if (ds.length < 2) { coast += arcPath[i]; return; }
      const a = of[ds[0]], b = of[ds[1]];
      if (a === b) return;
      if (groupKey(snap, snap.zones[a], date) !== groupKey(snap, snap.zones[b], date)) thick += arcPath[i];
      else thin += arcPath[i];
    });
    $("#map-thin").setAttribute("d", thin);
    $("#map-thick").setAttribute("d", thick);
    $("#map-coast").setAttribute("d", coast);

    // Encart chef de l'État (suit la date, pas le tracé)
    const r = rulerAt(date);
    if (r) {
      $("#ruler-name").textContent = r.name;
      $("#ruler-title").innerHTML = `${esc(r.title)} · ${esc(span(r.from, r.to))} · ${srcLink(r.src)}`;
    } else {
      const b = lastFrom(MAP.beforeRulers, date);
      $("#ruler-name").textContent = "Aucun chef d'État français";
      $("#ruler-title").innerHTML = `${esc(b.text)} · ${srcLink(b.src)}`;
    }
    $("#map-date").textContent = it.big;
    $("#map-date-sub").textContent = it.sub;
    $("#map-snap").innerHTML = `Tracé en vigueur : <b>${esc(fmtYear(snap.from))}</b> · ${esc(snap.label)} · ${srcLink(snap.src)}`;

    // Légende
    const seen = new Map();
    for (const z of snap.zones) {
      const st = effStatus(z, date);
      const label = snap.kind === "zones" ? zoneName(z, date) : LEGEND[st];
      if (!seen.has(label)) seen.set(label, st);
    }
    $("#map-legend").innerHTML = [...seen].map(([label, st]) => `<span><svg viewBox="0 0 14 14" aria-hidden="true"><rect class="st-${st}${st === "region" ? " rg1" : ""}" width="14" height="14" rx="3"/></svg>${esc(label)}</span>`).join("");

    // Curseur
    $("#map-range").max = items.length - 1;
    $("#map-range").value = view.idx;
    $("#map-range").setAttribute("aria-valuetext", `${it.big} ${it.sub}`);
    $("#map-prev").disabled = view.idx === 0;
    $("#map-next").disabled = view.idx === items.length - 1;
    document.querySelectorAll("#map-modes button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.mode === view.mode)));

    if (selected) select(selected, true); else $("#map-sel").setAttribute("d", "");
  }

  function select(code, keep) {
    const date = cur().date;
    const snap = snapshotAt(date);
    const of = zoneIndex(snap);
    const zi = of[code];
    const z = snap.zones[zi];
    selected = code;
    let sel = "";
    arcDepts.forEach((ds, i) => {
      const inA = of[ds[0]] === zi, inB = ds.length > 1 && of[ds[1]] === zi;
      if (inA !== inB || (ds.length === 1 && inA)) sel += arcPath[i];
    });
    $("#map-sel").setAttribute("d", sel);

    const name = zoneName(z, date);
    let sub = "";
    if (z.province && z.fief) {
      const pn = MAP.provinces[z.province].name;
      if (pn !== name) sub = `Territoire de la future province : ${pn}`;
    } else if (snap.kind === "depts" && !z.name) {
      sub = z.depts.length > 1 ? "Département (tracé regroupant plusieurs départements actuels)" : "Département";
    } else if (snap.kind === "regions") sub = "Région";
    const st = effStatus(z, date);
    let html = `<p class="tip-eyebrow">${esc(cur().big)} · ${esc(LEGEND[st] || "")}</p><h2 id="map-tip-title">${esc(name)}</h2>${sub ? `<p class="tip-sub">${esc(sub)}</p>` : ""}`;
    html += row("Souverain", sovereignText(z, date));
    const modern = snap.kind === "depts" || snap.kind === "regions";
    if (!modern && snap.kind === "provinces") {
      const h = holderText(z, date);
      html += row("Titulaire réel du fief", h.text, h.src, h.empty);
    }
    if (modern) {
      if (z.fief && st !== "dep") { const h = holderText(z, date); html += row("Titulaire", h.text, null, h.empty); }
      else html += prefectHtml(z, date);
    }
    const dates = [];
    if (z.fief && MAP.fiefs[z.fief].union) dates.push(MAP.fiefs[z.fief].union.text);
    if (z.dates) dates.push(...z.dates);
    if (z.note) dates.push(z.note);
    if (dates.length) html += `<div class="tip-block"><p class="tip-k">Dates clés</p><ul class="tip-list">${dates.slice(0, 3).map((t) => `<li>${esc(t)}</li>`).join("")}</ul></div>`;
    const srcKey = z.src || (z.fief && MAP.fiefs[z.fief].src) ||
      (snap.kind === "depts" && st === "dep" ? "histDeps" : snap.kind === "regions" ? "region" : snap.src);
    html += `<p class="tip-source">Source : ${srcLink(srcKey)}${snap.src !== srcKey ? ` · tracé : ${srcLink(snap.src)}` : ""}</p>`;
    html += `<p class="tip-note">Tracé approximatif, à la maille des départements actuels.</p>`;
    $("#map-tip-body").innerHTML = html;
    const tip = $("#map-tip");
    tip.hidden = false;
    if (!keep) tip.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }

  function closeTip() {
    selected = null;
    $("#map-tip").hidden = true;
    $("#map-sel").setAttribute("d", "");
  }

  /* ---------- Modes du curseur ---------- */
  function buildItems(mode) {
    if (mode === "periode") {
      return MAP.periods.map((p) => ({ date: p.date, big: p.name, sub: `${span(p.from, p.to)} · carte en ${fmtYear(p.date)}`, from: p.from, to: p.to }));
    }
    if (mode === "siecle") {
      const out = [];
      for (let c = -8; c <= 21; c++) {
        if (c === 0) continue;
        const from = c < 0 ? c * 100 : (c - 1) * 100 + 1;
        const to = c < 0 ? c * 100 + 99 : c * 100;
        const date = c === 21 ? 2026 : Math.round((from + to) / 2);
        const n = Math.abs(c);
        const big = `${ROMAN[n]}${n === 1 ? "er" : "e"} siècle${c < 0 ? " av. J.-C." : ""}`;
        out.push({ date, big, sub: `carte en ${fmtYear(date)}`, from, to });
      }
      return out;
    }
    return MAP.rulers.map((r) => ({ date: r.from, big: span(r.from, r.to), sub: `règne : ${r.name}`, name: r.name, from: r.from, to: r.to == null ? 2026 : r.to }));
  }

  function setMode(mode, keepDate) {
    const date = keepDate != null ? keepDate : items[view.idx] ? cur().date : 1610;
    view.pin = null;
    view.mode = mode;
    items = buildItems(mode);
    let best = 0;
    items.forEach((it, i) => { if (it.from <= date) best = i; });
    view.idx = best;
    persist();
    render();
  }

  function go(i) {
    view.pin = null;
    view.idx = Math.max(0, Math.min(items.length - 1, i));
    persist();
    render();
  }

  function persist() { save({ mode: view.mode, idx: view.idx }); }

  let bound = false;
  function bind() {
    if (bound) return; bound = true;
    $("#map-range").addEventListener("input", (e) => go(Number(e.target.value)));
    $("#map-prev").addEventListener("click", () => go(view.idx - 1));
    $("#map-next").addEventListener("click", () => go(view.idx + 1));
    $("#map-tip-close").addEventListener("click", closeTip);
    document.querySelectorAll("#map-modes button").forEach((b) => b.addEventListener("click", () => setMode(b.dataset.mode)));
  }

  window.HistoMap = {
    // saved = { mode, idx } issu de localStorage ; onSave(objet) pour l'enregistrer.
    open(saved, onSave) {
      save = onSave || save;
      bind();
      return load().then(() => {
        view.pin = null;
        const mode = saved && ["periode", "siecle", "regne"].includes(saved.mode) ? saved.mode : "regne";
        view.mode = mode;
        items = buildItems(mode);
        const def = items.findIndex((it) => it.name === "Henri IV");
        view.idx = saved && Number.isInteger(saved.idx) && saved.idx < items.length ? saved.idx : Math.max(0, def);
        render();
      }).catch(() => {
        $("#map-error").hidden = false;
      });
    },
    // Depuis la frise : carte à l'année d'un tracé clé (mode Règne, ou Période avant Clovis).
    openAt(year, onSave) {
      save = onSave || save;
      bind();
      return load().then(() => {
        $("#map-error").hidden = true;
        // Avant le premier roi (Clovis), le curseur passe en mode Période.
        view.mode = year >= MAP.rulers[0].from ? "regne" : "periode";
        items = buildItems(view.mode);
        let best = 0;
        items.forEach((it, i) => { if (it.from <= year) best = i; });
        view.idx = best;
        view.pin = year;
        closeTip();
        render();
      }).catch(() => { $("#map-error").hidden = false; });
    },
    // Accès pour les tests et le débogage
    _state: () => ({ view, items, MAP }),
  };
})();

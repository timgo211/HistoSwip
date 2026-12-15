/* HistoSwip — mode « Au hasard » (V4.1) : flux vertical sans fin, tiré au hasard dans
   TOUS les contenus de l'app.

   Aucun contenu n'est dupliqué : le pool est construit à l'ouverture depuis les données
   existantes. 1 élément = 1 carte (Accueil, Régions : récit ou quiz) ou 1 fiche entière
   (Personnages, Lieux, Batailles), affichée en résumé avec « Voir la fiche ».
     - Accueil : data/main.json (déjà chargé par app.js)  → lien « accueil-<carte> »
     - Régions : data/regions.json                        → « regions-<carte> »
     - Personnages : data/personnages.json                → « personnage-<id> »
     - Lieux : data/lieux.json                            → « lieu-<id> »
     - Batailles : data/batailles.json                    → « bataille-<id> »
   « Voir la fiche » passe ce lien à openLien (app.js) ; le retour ramène au flux, sur la
   même carte (état gardé en mémoire).

   Tirage : le pool est mélangé (Fisher-Yates) à chaque lancement, les fiches réparties sur
   tout le tour (spread()). Une fois épuisé, il est
   remélangé et le flux continue : chaque contenu revient une fois par tour, jamais deux fois
   de suite. Seule une fenêtre de cartes est dans le DOM (data/hasard-config.json, « rendu »).

   XP et série : ceux de l'app (api.credit). +1 XP par carte affichée, +5 par bonne réponse,
   une fois par position du flux. La progression des onglets n'est pas modifiée. */
window.HistoHasard = (() => {
  "use strict";

  const LETTERS = ["A", "B", "C", "D"];
  const DEFAULTS = {
    xp: { carte: 1, bonneReponse: 5 },
    rendu: { lot: 10, avance: 4, max: 30 },
    sources: ["accueil", "regions", "personnages", "lieux", "batailles"],
    etalerFiches: true,
  };
  // Libellé, icône (icons.js) et onglet de chaque source.
  const SRC = {
    accueil: { label: "Accueil", icon: "scroll" },
    regions: { label: "Régions", icon: "palace" },
    personnages: { label: "Personnages", icon: "person" },
    lieux: { label: "Lieux", icon: "column" },
    batailles: { label: "Batailles", icon: "sword" },
  };

  const $ = (sel) => document.querySelector(sel);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const fmt = (n) => n.toLocaleString("fr-FR");
  const reduced = () => window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const plural = (n, one, many) => `${fmt(n)} ${n > 1 ? many : one}`;

  let api = null;       // fourni par app.js (show, goHome, chapters, sources, openLien, credit)
  let cfg = DEFAULTS;
  let pool = null;      // éléments unifiés (voir item())
  let loading = null;
  let run = null;       // flux en cours
  let observer = null;
  let rnd = Math.random;

  /* ---------- Données : pool unifié ---------- */
  const getJson = (u) => fetch(u).then((r) => { if (!r.ok) throw new Error(u); return r.json(); });
  function load() {
    if (loading) return loading;
    const conf = fetch("data/hasard-config.json").then((r) => (r.ok ? r.json() : {})).catch(() => ({}));
    loading = Promise.all([conf, getJson("data/regions.json"), getJson("data/personnages.json"), getJson("data/lieux.json"), getJson("data/batailles.json")])
      .then(([c, regions, pers, lieux, bats]) => {
        cfg = merge(DEFAULTS, c);
        pool = buildPool(regions, pers, lieux, bats).filter((x) => cfg.sources.includes(x.source));
        return pool;
      });
    loading.catch(() => { loading = null; });
    return loading;
  }
  function merge(base, over) {
    const out = Array.isArray(base) ? base.slice() : Object.assign({}, base);
    Object.keys(over || {}).forEach((k) => {
      if (k.startsWith("_")) return;
      out[k] = base[k] && typeof base[k] === "object" && !Array.isArray(base[k]) ? merge(base[k], over[k]) : over[k];
    });
    return out;
  }
  const img = (p) => (p && p.src ? { src: p.src, w: p.largeur, h: p.hauteur, alt: p.alt || "" } : null);
  const eraOf = (date) => (window.HistoEpoques && date ? window.HistoEpoques.ofDate(date) : null);

  // Un élément : { uid, source, kind (recit | quiz | fiche), lien, where, epoque, title, date,
  // sub, text, img, icon, q (quiz), src ({ label, url }) }. Les textes sont ceux des données, tels quels.
  function buildPool(regions, pers, lieux, bats) {
    const out = [];
    const card = (source, c, where, epoque, sources) => {
      const base = { uid: `${source}:${c.id}`, source, lien: `${source}-${c.id}`, where, icon: c.icon, src: sources[c.source] || { label: c.source, url: "#" } };
      if (c.type === "quiz") out.push(Object.assign(base, { kind: "quiz", epoque, title: c.question, q: c }));
      else out.push(Object.assign(base, { kind: "recit", epoque: epoque || eraOf(c.date), title: c.title, date: c.date, text: c.text }));
    };
    const mainSources = api.sources();
    api.chapters().forEach((ch) => ch.cards.forEach((c) => card("accueil", c, ch.title, ch.epoque, mainSources)));
    const rs = regions.sources || {};
    regions.regions.forEach((r) => {
      r.cards.forEach((c) => card("regions", c, r.name, null, rs));
      r.depts.forEach((d) => d.cards.forEach((c) => card("regions", c, `${r.name} · ${d.name}`, null, rs)));
    });
    pers.personnages.forEach((p) => out.push({
      uid: `personnages:${p.id}`, source: "personnages", kind: "fiche", lien: `personnage-${p.id}`,
      where: null, epoque: p.epoque, title: p.nom, date: p.dates, sub: p.role, text: p.resume,
      img: img(p.portrait), icon: "person", src: p.sources[p.principale] || Object.values(p.sources)[0],
    }));
    lieux.lieux.forEach((l) => out.push({
      uid: `lieux:${l.id}`, source: "lieux", kind: "fiche", lien: `lieu-${l.id}`,
      where: [l.commune, l.dept && l.dept.nom].filter(Boolean).join(" · "), epoque: l.epoque, title: l.nom, date: l.dates, text: l.resume,
      img: img(l.photo), icon: "column", src: l.sources[(l.etapes[0] && l.etapes[0].sources[0]) || Object.keys(l.sources)[0]],
    }));
    bats.battles.forEach((b) => out.push({
      uid: `batailles:${b.id}`, source: "batailles", kind: "fiche", lien: `bataille-${b.id}`,
      where: b.place && b.place.label, epoque: b.epoque, title: b.name, date: b.date, sub: b.resultLabel, text: b.summary,
      img: null, icon: "sword", src: bats.sources[(b.summarySources || [])[0]] || { label: "", url: "#" },
    }));
    return out;
  }

  /* ---------- Tirage ---------- */
  function shuffle(a) {
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  }
  // Tour k du flux : un mélange complet du pool. Le premier élément d'un tour n'est jamais
  // le dernier du tour précédent (pas de doublon consécutif au remélange).
  function pass(k) {
    while (run.passes.length <= k) {
      const order = cfg.etalerFiches ? spread(shuffle(pool.map((_, i) => i))) : shuffle(pool.map((_, i) => i));
      const prev = run.passes[run.passes.length - 1];
      if (prev && order.length > 1 && order[0] === prev[prev.length - 1]) {
        const j = 1 + Math.floor(rnd() * (order.length - 1));
        [order[0], order[j]] = [order[j], order[0]];
      }
      run.passes.push(order);
    }
    return run.passes[k];
  }
  // Mélange stratifié : les fiches (Personnages, Lieux, Batailles : 82 sur 1 075) gardent un
  // ordre aléatoire mais sont réparties sur tout le tour, une par tranche de ~13 cartes, à une
  // place tirée au hasard dans la tranche. Sans cela, le hasard pur laisse souvent passer 30 ou
  // 40 cartes Régions d'affilée. Chaque élément sort toujours une fois et une seule par tour.
  function spread(idx) {
    const fiches = idx.filter((i) => pool[i].kind === "fiche"), cards = idx.filter((i) => pool[i].kind !== "fiche");
    const n = idx.length, m = fiches.length;
    if (!m || !cards.length) return idx;
    const slots = new Set();
    for (let k = 0; k < m; k++) {
      const a = Math.floor((k * n) / m), b = Math.floor(((k + 1) * n) / m);
      slots.add(a + Math.floor(rnd() * (b - a)));
    }
    let f = 0, c = 0;
    return idx.map((_, i) => (slots.has(i) ? fiches[f++] : cards[c++]));
  }
  const at = (p) => pool[pass(Math.floor(p / pool.length))[p % pool.length]];

  /* ---------- Rendu d'une carte ---------- */
  function badge(it) {
    const s = SRC[it.source];
    const era = it.epoque && window.HistoEpoques ? window.HistoEpoques.label(it.epoque) : "";
    return `<span class="hz-badges"><span class="hz-badge hz-src-${it.source}">${window.icon(s.icon, "hz-ico")}${s.label}</span>${era ? `<span class="hz-era era-${it.epoque}">${esc(era)}</span>` : ""}</span>`;
  }
  const source = (it) => (it.src && it.src.label ? `<div class="card-source">Source : <a href="${esc(it.src.url)}" target="_blank" rel="noopener">${esc(it.src.label)}</a></div>` : "");
  const ficheBtn = (p, label) => `<button type="button" class="link-btn hz-fiche" data-hz="fiche" data-pos="${p}" aria-label="Voir la fiche : ${esc(label)}">Voir la fiche</button>`;

  function renderCard(p) {
    const it = at(p);
    const audio = window.HistoAudio ? window.HistoAudio.button() : "";
    const head = `<div class="card-head">${badge(it)}${audio}</div>${it.where ? `<p class="hz-where">${esc(it.where)}</p>` : ""}`;
    const hint = p === 0 ? `<div class="swipe-hint"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 14 L12 8 L18 14"/></svg>Glissez vers le haut</div>` : "";
    const attrs = `class="card hasard-card hz-${it.kind}" data-pos="${p}" data-uid="${esc(it.uid)}" data-source="${it.source}" data-audio-scope data-audio-key="hasard-${p}"`;
    if (it.kind === "quiz") {
      const q = it.q;
      const chosen = run.answers[p];
      const done = chosen !== undefined;
      return `<article ${attrs}>
        ${head}
        <h2 class="quiz-q" data-speak>${esc(q.question)}</h2>
        <div class="choices" role="group" aria-label="Réponses">
          ${q.choices.map((c, i) => `<button class="choice${done ? (i === q.answer ? " correct" : i === chosen ? " wrong" : " dim") : ""}" type="button" data-hz-choice="${i}"${done ? " disabled" : ""}><span class="letter">${LETTERS[i]}</span><span data-speak data-speak-prefix="Réponse ${LETTERS[i]}.">${esc(c)}</span></button>`).join("")}
        </div>
        <div class="hz-feedback" aria-live="polite">${done ? feedback(p) : ""}</div>
        ${hint}
      </article>`;
    }
    const media = it.img
      ? `<img class="hz-img" src="${esc(it.img.src)}" width="${it.img.w}" height="${it.img.h}" alt="${esc(it.img.alt)}" loading="lazy" decoding="async">`
      : `<div class="hz-illu">${window.icon(it.icon)}</div>`;
    return `<article ${attrs}>
      ${head}
      ${media}
      ${it.date ? `<p class="card-date">${esc(it.date)}</p>` : ""}
      <h2 class="card-title" data-speak>${esc(it.title)}</h2>
      ${it.sub ? `<p class="hz-sub">${esc(it.sub)}</p>` : ""}
      <p class="card-text" data-speak>${esc(it.text)}</p>
      ${source(it)}
      <div class="hz-actions">${ficheBtn(p, it.title)}</div>
      ${hint}
    </article>`;
  }
  function feedback(p) {
    const it = at(p), q = it.q, ok = run.answers[p] === q.answer;
    return `<div class="feedback ${ok ? "is-ok" : "is-ko"}">
        <p class="feedback-verdict">${ok ? `Bonne réponse · +${cfg.xp.bonneReponse} XP` : "Pas tout à fait"}</p>
        ${ok ? "" : `<p class="hz-answer">Réponse : ${LETTERS[q.answer]}. ${esc(q.choices[q.answer])}</p>`}
        <p class="feedback-text">${esc(q.explanation)}</p>
      </div>${source(it)}
      <div class="hz-actions">
        <button type="button" class="btn-primary" data-hz="next">Suivant</button>
        ${ficheBtn(p, q.question)}
      </div>`;
  }

  /* ---------- Fenêtre de cartes dans le DOM ---------- */
  const feed = () => $("#hasard-feed");
  function slide(p) {
    const wrap = document.createElement("div");
    wrap.className = "slide hz-slide";
    wrap.dataset.pos = p;
    wrap.innerHTML = renderCard(p);
    observer.observe(wrap);
    return wrap;
  }
  function append(n) {
    const f = feed(), frag = document.createDocumentFragment();
    for (let i = 0; i < n; i++) frag.appendChild(slide(run.hi++));
    f.appendChild(frag);
  }
  // Ajoute des cartes au-dessus (retour en arrière) en gardant la carte affichée en place.
  function prepend(n) {
    const f = feed(), frag = document.createDocumentFragment();
    const from = Math.max(0, run.lo - n);
    for (let p = from; p < run.lo; p++) frag.appendChild(slide(p));
    const before = f.scrollHeight;
    f.insertBefore(frag, f.firstChild);
    run.lo = from;
    jump(f.scrollTop + (f.scrollHeight - before));
  }
  // Retire les cartes trop loin de la carte affichée (au plus rendu.max dans le DOM).
  function trim(p) {
    const f = feed();
    while (run.hi - run.lo > cfg.rendu.max) {
      if (p - run.lo > run.hi - 1 - p) {
        const el = f.firstElementChild, h = el.offsetHeight;
        observer.unobserve(el); el.remove(); run.lo += 1;
        jump(f.scrollTop - h);
      } else {
        const el = f.lastElementChild;
        observer.unobserve(el); el.remove(); run.hi -= 1;
      }
    }
  }
  // Défilement instantané (sans l'animation douce du flux).
  function jump(top) {
    const f = feed();
    f.style.scrollBehavior = "auto";
    f.scrollTop = top;
    f.style.scrollBehavior = "";
  }
  const slideOf = (p) => feed().querySelector(`.hz-slide[data-pos="${p}"]`);

  /* ---------- Carte affichée ---------- */
  function setupObserver() {
    if (observer) observer.disconnect();
    observer = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting || e.intersectionRatio < 0.6 || !run) return;
        arrive(Number(e.target.dataset.pos));
      });
    }, { root: feed(), threshold: [0.6] });
  }
  function arrive(p) {
    if ($("#hasard-screen").hidden) return;
    const changed = run.pos !== p;
    run.pos = p;
    if (!run.seen.has(p)) {
      run.seen.add(p);
      run.count += 1;
      run.xp += cfg.xp.carte;
      run.bySource[at(p).source] = (run.bySource[at(p).source] || 0) + 1;
      api.credit(cfg.xp.carte, true);
      updateCount();
    }
    const card = slideOf(p) && slideOf(p).firstElementChild;
    if (changed && window.HistoAudio) window.HistoAudio.arrive(card);
    if (run.hi - 1 - p < cfg.rendu.avance) append(cfg.rendu.lot);
    if (p - run.lo < 3 && run.lo > 0) prepend(cfg.rendu.lot);
    trim(p);
  }
  function updateCount() {
    $("#hasard-count").textContent = `${plural(run.count, "carte parcourue", "cartes parcourues")} · +${fmt(run.xp)} XP`;
  }

  /* ---------- Quiz ---------- */
  function answer(btn) {
    const card = btn.closest(".hasard-card");
    const p = Number(card.dataset.pos);
    if (run.answers[p] !== undefined) return;
    const q = at(p).q;
    const chosen = Number(btn.dataset.hzChoice);
    const ok = chosen === q.answer;
    run.answers[p] = chosen;
    run.asked += 1;
    if (window.HistoAudio) window.HistoAudio.stop();
    if (ok) { run.right += 1; run.xp += cfg.xp.bonneReponse; api.credit(cfg.xp.bonneReponse, true); updateCount(); }
    card.querySelectorAll("[data-hz-choice]").forEach((b) => {
      const i = Number(b.dataset.hzChoice);
      b.disabled = true;
      b.classList.add(i === q.answer ? "correct" : i === chosen ? "wrong" : "dim");
    });
    card.querySelector(".hz-feedback").innerHTML = feedback(p);
    const next = card.querySelector("[data-hz=next]");
    next.focus({ preventScroll: true });
    next.scrollIntoView({ block: "nearest" });
    if (navigator.vibrate) navigator.vibrate(ok ? 15 : [20, 60, 20]);
  }
  // Carte suivante (1) ou précédente (-1), à partir de la carte affichée.
  function step(dir) {
    const f = feed();
    const el = run && slideOf(run.pos + dir);
    if (el) f.scrollTo({ top: el.offsetTop, behavior: reduced() ? "auto" : "smooth" });
    else f.scrollBy({ top: dir * f.clientHeight, behavior: reduced() ? "auto" : "smooth" });
  }

  /* ---------- Fiche d'origine et retour ---------- */
  function openFiche(p) {
    const it = at(p);
    if (window.HistoAudio) window.HistoAudio.stop();
    api.openLien(it.lien, () => resume(p));
  }
  // Retour depuis une fiche : même flux, même carte, focus sur « Voir la fiche ».
  function resume(p) {
    api.show("hasard-screen");
    const el = slideOf(p);
    if (el) jump(el.offsetTop);
    const btn = el && el.querySelector("[data-hz=fiche]");
    setTimeout(() => (btn || feed()).focus({ preventScroll: true }), 0);
  }

  /* ---------- Lancement et sortie ---------- */
  function start() {
    const t0 = performance.now();
    run = { passes: [], lo: 0, hi: 0, pos: -1, seen: new Set(), answers: {}, count: 0, xp: 0, asked: 0, right: 0, bySource: {} };
    pass(0);
    const f = feed();
    f.innerHTML = "";
    setupObserver();
    append(cfg.rendu.lot);
    jump(0);
    updateCount();
    run.renderMs = performance.now() - t0;
    f.focus({ preventScroll: true });
  }
  function open() {
    api.show("hasard-screen");
    const f = feed();
    run = null;
    f.innerHTML = `<p class="hz-loading" role="status">Mélange des cartes…</p>`;
    $("#hasard-count").textContent = "";
    const t0 = performance.now();
    return load().then(() => { start(); run.openMs = performance.now() - t0; }).catch(() => {
      f.innerHTML = `<p class="hz-loading" role="status">Impossible de charger les contenus. Lancez l'app via un serveur web (voir README).</p>`;
    });
  }
  function quit() {
    if (window.HistoAudio) window.HistoAudio.stop();
    if (observer) observer.disconnect();
    run = null;
    feed().innerHTML = "";
    api.goHome();
    const btn = $("#open-hasard");
    if (btn) btn.focus();
  }
  // Échap (gestionnaire global d'app.js) : quitte le flux, retour à l'Accueil.
  function escape() { quit(); }

  function init(appApi) {
    api = appApi;
    $("#open-hasard").addEventListener("click", open);
    $("#close-hasard").addEventListener("click", quit);
    const f = feed();
    f.addEventListener("click", (e) => {
      const c = e.target.closest("[data-hz-choice]");
      if (c && !c.disabled) { answer(c); return; }
      const b = e.target.closest("[data-hz]");
      if (!b || !run) return;
      if (b.dataset.hz === "next") step(1);
      else if (b.dataset.hz === "fiche") openFiche(Number(b.dataset.pos));
    });
    // Clavier : flèches, Page suivante/précédente et espace, comme le flux de l'Accueil.
    f.addEventListener("keydown", (e) => {
      if (e.target !== f) return;
      if (["ArrowDown", "PageDown", " "].includes(e.key)) { e.preventDefault(); step(1); }
      if (["ArrowUp", "PageUp"].includes(e.key)) { e.preventDefault(); step(-1); }
    });
  }

  return {
    init, open, escape,
    // Pour les tests (tests/hasard.js) : générateur aléatoire remplaçable et état lisible.
    seed: (fn) => { rnd = typeof fn === "function" ? fn : Math.random; },
    debug: () => ({
      cfg, poolSize: pool ? pool.length : 0,
      bySourcePool: pool ? pool.reduce((o, x) => { o[x.source] = (o[x.source] || 0) + 1; return o; }, {}) : {},
      run: run && { pos: run.pos, lo: run.lo, hi: run.hi, count: run.count, xp: run.xp, asked: run.asked, right: run.right, renderMs: run.renderMs, openMs: run.openMs, bySource: run.bySource, inDom: feed().children.length },
      order: (from, n) => (run ? Array.from({ length: n }, (_, i) => at(from + i).uid) : []),
      item: (p) => (run ? JSON.parse(JSON.stringify(at(p))) : null),
    }),
  };
})();

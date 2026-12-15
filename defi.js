/* HistoSwip — mode Défi (V3.2) : 10 questions chronométrées tirées des quiz existants.

   Aucune question n'est dupliquée : le Défi relit les quiz de data/main.json (Accueil, via
   app.js) et de data/regions.json (Régions). Chaque question garde la référence de sa carte
   d'origine : id « accueil:<carte> » ou « regions:<carte> », et le lien « accueil-<carte> » /
   « regions-<carte> » que « Voir la fiche » passe à openLien (app.js).
   Les batailles n'ont pas de quiz (récits par étapes) : elles ne sont pas tirées.

   Réglages : data/defi-config.json (nombre de questions, répartition, chrono, XP, révision).
   Stockage (localStorage « histoswip:defi ») : questions en révision, dernières parties,
   meilleur score, nombre de parties. L'XP et la série restent ceux de l'app (app.js). */
window.HistoDefi = (() => {
  "use strict";

  const STORE_KEY = "histoswip:defi";
  const LETTERS = ["A", "B", "C", "D"];
  const DEFAULTS = {
    questions: 10,
    tirage: { accueil: 5, regions: 5 },
    chrono: { secondes: 15, alerte: 5, apresLecture: true, lectureMax: 30 },
    xp: { bonneReponse: 5, rapide: 2, rapideSecondes: 5, excellent: 10, excellentScore: 8 },
    revision: { parPartie: 3, sortieApres: 2, max: 100 },
    historique: 5,
  };

  const $ = (sel) => document.querySelector(sel);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const fmt = (n) => n.toLocaleString("fr-FR");
  const reduced = () => window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  let api = null;          // fourni par app.js (show, goHome, chapters, sources, openLien, credit, streak)
  let cfg = DEFAULTS;
  let pool = null;         // toutes les questions : { qid, origin, lien, where, q }
  let byId = {};
  let regionSources = {};
  let loading = null;
  let game = null;         // partie en cours
  let view = "intro";      // intro | question | feedback | end
  let timer = null;        // { deadline, remaining, id, warned }

  /* ---------- Stockage ---------- */
  const blank = () => ({ v: 1, revision: {}, history: [], best: null, played: 0 });
  function loadStore() {
    try { return Object.assign(blank(), JSON.parse(localStorage.getItem(STORE_KEY)) || {}); }
    catch { return blank(); }
  }
  let store = loadStore();
  function saveStore() {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(store)); } catch { /* stockage indisponible */ }
  }

  /* ---------- Données ---------- */
  function load() {
    if (loading) return loading;
    const conf = fetch("data/defi-config.json").then((r) => (r.ok ? r.json() : {})).catch(() => ({}));
    const regs = fetch("data/regions.json").then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); });
    loading = Promise.all([conf, regs]).then(([c, regions]) => {
      cfg = merge(DEFAULTS, c);
      regionSources = regions.sources || {};
      pool = [];
      api.chapters().forEach((ch) => ch.cards.forEach((card) => {
        if (card.type === "quiz") pool.push({ qid: "accueil:" + card.id, origin: "accueil", lien: "accueil-" + card.id, where: ch.title, q: card });
      }));
      regions.regions.forEach((r) => {
        const add = (card, where) => { if (card.type === "quiz") pool.push({ qid: "regions:" + card.id, origin: "regions", lien: "regions-" + card.id, where, q: card }); };
        r.cards.forEach((card) => add(card, r.name));
        r.depts.forEach((d) => d.cards.forEach((card) => add(card, `${r.name} · ${d.name}`)));
      });
      byId = Object.fromEntries(pool.map((x) => [x.qid, x]));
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

  /* ---------- Tirage ---------- */
  function shuffle(a, rnd = Math.random) {
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  }
  // 10 questions : d'abord jusqu'à 3 questions en révision, puis le reste selon la répartition
  // Accueil / Régions (5 / 5 par défaut, révision comprise), sans doublon, dans un ordre mélangé.
  function draw(rnd = Math.random) {
    const n = Math.min(cfg.questions, pool.length);
    const picked = [];
    const taken = new Set();
    const take = (x) => { picked.push(x); taken.add(x.qid); };
    Object.keys(store.revision).forEach((id) => { if (!byId[id]) delete store.revision[id]; });
    shuffle(Object.keys(store.revision), rnd).slice(0, Math.min(cfg.revision.parPartie, n)).forEach((id) => take(byId[id]));
    const total = (cfg.tirage.accueil + cfg.tirage.regions) || 1;
    const quota = { accueil: Math.round((n * cfg.tirage.accueil) / total) };
    quota.regions = n - quota.accueil;
    ["accueil", "regions"].forEach((o) => {
      const need = quota[o] - picked.filter((x) => x.origin === o).length;
      shuffle(pool.filter((x) => x.origin === o && !taken.has(x.qid)), rnd).slice(0, Math.max(0, need)).forEach(take);
    });
    if (picked.length < n) shuffle(pool.filter((x) => !taken.has(x.qid)), rnd).slice(0, n - picked.length).forEach(take);
    return shuffle(picked.slice(0, n), rnd);
  }

  /* ---------- Révision espacée ---------- */
  function remember(qid, ok) {
    const r = store.revision[qid];
    if (ok) {
      if (!r) return;
      r.ok += 1;
      if (r.ok >= cfg.revision.sortieApres) delete store.revision[qid];
      return;
    }
    store.revision[qid] = { miss: (r ? r.miss : 0) + 1, ok: 0, last: Date.now() };
    const ids = Object.keys(store.revision);
    if (ids.length > cfg.revision.max) {
      ids.sort((a, b) => store.revision[a].last - store.revision[b].last)
        .slice(0, ids.length - cfg.revision.max).forEach((id) => delete store.revision[id]);
    }
  }

  /* ---------- Rendu ---------- */
  const body = () => $("#defi-body");
  function setCount(text) {
    const c = $("#defi-count");
    c.hidden = !text;
    c.textContent = text || "";
  }
  function sourceHtml(key, origin) {
    const all = origin === "regions" ? regionSources : api.sources();
    const src = all[key] || { label: key, url: "#" };
    return `<div class="card-source">Source : <a href="${esc(src.url)}" target="_blank" rel="noopener">${esc(src.label)}</a></div>`;
  }
  const duration = (ms) => {
    const s = Math.round(ms / 1000);
    return s < 60 ? `${s} s` : `${Math.floor(s / 60)} min ${String(s % 60).padStart(2, "0")} s`;
  };
  const dateFr = (t) => new Date(t).toLocaleDateString("fr-FR", { day: "numeric", month: "short" });

  function renderEntry() {
    const sub = $("#defi-cta-sub");
    if (!sub) return;
    sub.textContent = store.best == null ? `${DEFAULTS.questions} questions chronométrées` : `${DEFAULTS.questions} questions chronométrées · record ${store.best}/${DEFAULTS.questions}`;
  }

  function renderIntro() {
    view = "intro";
    setCount("");
    const streak = api.streak();
    const hist = store.history.slice(0, cfg.historique);
    body().innerHTML = `<div class="defi-intro">
      <div class="defi-illu" aria-hidden="true">${stopwatch()}</div>
      <h2 class="defi-title">${cfg.questions} questions, chronomètre, prêt ?</h2>
      <p class="defi-rules">${cfg.chrono.secondes} secondes par question. +${cfg.xp.bonneReponse} XP par bonne réponse, +${cfg.xp.rapide} si vous répondez en moins de ${cfg.xp.rapideSecondes} s, +${cfg.xp.excellent} à partir de ${cfg.xp.excellentScore}/${cfg.questions}.</p>
      <div class="stats">
        <div class="stat"><span class="stat-label">Série actuelle</span><span class="stat-value">${fmt(streak)} <small>${streak > 1 ? "jours" : "jour"}</small></span></div>
        <div class="stat"><span class="stat-label">Meilleur score</span><span class="stat-value">${store.best == null ? "–" : `${store.best}<small>/${cfg.questions}</small>`}</span></div>
      </div>
      <button type="button" class="btn-primary" data-defi="start">Lancer le défi</button>
      ${hist.length ? `<section class="defi-hist" aria-labelledby="defi-hist-h">
        <h2 id="defi-hist-h">Dernières parties <small>${fmt(store.played)} au total</small></h2>
        <ol>${hist.map((h) => `<li><span>${dateFr(h.date)}</span><b class="mono">${h.score}/${h.total}</b><span class="mono">${duration(h.time)}</span></li>`).join("")}</ol>
      </section>` : ""}
    </div>`;
  }

  function renderQuestion() {
    view = "question";
    const item = game.items[game.i];
    const q = item.q;
    setCount(`Question ${game.i + 1}/${game.items.length}`);
    const audio = window.HistoAudio ? window.HistoAudio.button() : "";
    body().innerHTML = `<div class="defi-chrono" role="timer" aria-label="Temps restant">
        <div class="defi-timer"><div class="defi-timer-fill" id="defi-timer-fill"></div></div>
        <span class="defi-secs mono" id="defi-secs">${cfg.chrono.secondes} s</span>
      </div>
      <article class="card quiz defi-card" data-qid="${esc(item.qid)}" data-origin="${item.origin}" data-audio-scope data-audio-key="defi-${esc(item.qid)}-${game.i}">
        <div class="card-head"><span class="card-kind quiz">Quiz · ${item.origin === "regions" ? "Régions" : "Accueil"}</span>${audio}</div>
        <p class="defi-where">${esc(item.where)}</p>
        <h2 class="quiz-q" id="defi-q" tabindex="-1" data-speak>${esc(q.question)}</h2>
        <div class="choices" role="group" aria-label="Réponses">
          ${q.choices.map((c, i) => `<button class="choice" type="button" data-defi-choice="${i}"><span class="letter">${LETTERS[i]}</span><span data-speak data-speak-prefix="Réponse ${LETTERS[i]}.">${esc(c)}</span></button>`).join("")}
        </div>
        <div class="defi-feedback" id="defi-feedback" aria-live="polite"></div>
      </article>
      <div class="defi-actions" id="defi-actions" hidden>
        <button type="button" class="btn-primary" data-defi="next">${game.i + 1 < game.items.length ? "Suivant" : "Voir mon score"}</button>
        <button type="button" class="link-btn" data-defi="fiche">Voir la fiche</button>
      </div>`;
    $("#defi-q").focus({ preventScroll: true });
    window.scrollTo(0, 0);
    game.shownAt = performance.now();
    const A = window.HistoAudio;
    const readFirst = cfg.chrono.apresLecture !== false && A && A.settings && A.settings().autoplay
      && !["novoice", "unsupported"].includes(A.status());
    if (!readFirst) {
      if (A) A.arrive($(".defi-card"));
      startTimer(cfg.chrono.secondes * 1000);
      return;
    }
    // « Lecture automatique » activée (V4.3, ex-A14) : le chronomètre attend la fin de la
    // lecture de la question et des réponses (ou son arrêt, ou lectureMax secondes au plus).
    stopTimer();
    timer = null;
    const chrono = $(".defi-chrono");
    chrono.classList.add("is-waiting");
    chrono.setAttribute("aria-label", "Temps restant : le chronomètre démarre après la lecture");
    const g = game, i = game.i;
    let done = false;
    const go = () => {
      if (done || game !== g || game.i !== i || view !== "question") return;
      done = true;
      clearTimeout(cap);
      chrono.classList.remove("is-waiting");
      chrono.setAttribute("aria-label", "Temps restant");
      armTimer();
    };
    const cap = setTimeout(go, (cfg.chrono.lectureMax || 30) * 1000);
    if (!A.play($(".defi-card"), { onEnd: go, onError: go, onAbort: go })) go();
  }
  // Démarre le chronomètre après la lecture ; s'il ne peut pas tourner (confirmation de sortie
  // ouverte, application en arrière-plan), il est préparé en pause et reprend avec resumeTimer.
  function armTimer() {
    const ms = cfg.chrono.secondes * 1000;
    game.shownAt = performance.now();
    if (document.hidden || !$("#defi-confirm").hidden) {
      stopTimer();
      timer = { deadline: 0, remaining: ms, warned: false, id: 0 };
      return;
    }
    startTimer(ms);
  }

  /* ---------- Chronomètre ---------- */
  function startTimer(ms) {
    stopTimer();
    timer = { deadline: performance.now() + ms, remaining: ms, warned: ms <= cfg.chrono.alerte * 1000, id: 0 };
    tick();
    timer.id = setInterval(tick, reduced() ? 1000 : 100);
  }
  function stopTimer() {
    if (timer && timer.id) clearInterval(timer.id);
    if (timer) timer.id = 0;
  }
  function pauseTimer() {
    if (!timer || !timer.id) return;
    timer.remaining = Math.max(0, timer.deadline - performance.now());
    stopTimer();
  }
  function resumeTimer() {
    if (!timer || timer.id || view !== "question") return;
    timer.deadline = performance.now() + timer.remaining;
    tick();
    timer.id = setInterval(tick, reduced() ? 1000 : 100);
  }
  function tick() {
    if (!timer) return;
    const left = Math.max(0, timer.deadline - performance.now());
    timer.remaining = left;
    const total = cfg.chrono.secondes * 1000;
    const secs = Math.ceil(left / 1000);
    const fill = $("#defi-timer-fill"), label = $("#defi-secs");
    // Sans animation : la barre avance par secondes entières, sans transition.
    const shown = reduced() ? secs * 1000 : left;
    if (fill) fill.style.width = `${Math.min(100, (shown / total) * 100)}%`;
    if (label) label.textContent = `${secs} s`;
    const warn = left <= cfg.chrono.alerte * 1000;
    const chrono = $(".defi-chrono");
    if (chrono) chrono.classList.toggle("warn", warn);
    if (warn && !timer.warned) {
      timer.warned = true;
      announce(`Plus que ${cfg.chrono.alerte} secondes`);
    }
    if (left <= 0) { stopTimer(); answer(null); }
  }
  function announce(text) {
    const live = $("#defi-live");
    live.textContent = "";
    setTimeout(() => { live.textContent = text; }, 30);
  }

  /* ---------- Réponse ---------- */
  function answer(chosen) {
    if (view !== "question") return;
    view = "feedback";
    stopTimer();
    if (window.HistoAudio) window.HistoAudio.stop();
    const item = game.items[game.i];
    const q = item.q;
    const timeout = chosen === null;
    const ok = !timeout && chosen === q.answer;
    const ms = timeout ? cfg.chrono.secondes * 1000 : Math.min(cfg.chrono.secondes * 1000, performance.now() - game.shownAt);
    const fast = ok && ms < cfg.xp.rapideSecondes * 1000;
    const xp = ok ? cfg.xp.bonneReponse + (fast ? cfg.xp.rapide : 0) : 0;
    game.time += ms;
    game.answers.push({ item, chosen, ok, fast, timeout, ms });
    if (ok) { game.right += 1; if (fast) game.fast += 1; }
    if (xp) { game.xp += xp; api.credit(xp, true); }
    remember(item.qid, ok);
    saveStore();

    document.querySelectorAll("[data-defi-choice]").forEach((b) => {
      const i = Number(b.dataset.defiChoice);
      b.disabled = true;
      if (i === q.answer) b.classList.add("correct");
      else if (i === chosen) b.classList.add("wrong");
      else b.classList.add("dim");
    });
    const verdict = ok ? `Bonne réponse · +${xp} XP${fast ? " (rapide)" : ""}` : timeout ? "Temps écoulé" : "Pas tout à fait";
    $("#defi-feedback").innerHTML = `<div class="feedback ${ok ? "is-ok" : "is-ko"}">
        <p class="feedback-verdict">${verdict}</p>
        ${ok ? "" : `<p class="defi-answer">Réponse : ${LETTERS[q.answer]}. ${esc(q.choices[q.answer])}</p>`}
        <p class="feedback-text">${esc(q.explanation)}</p>
      </div>${sourceHtml(q.source, item.origin)}`;
    const actions = $("#defi-actions");
    actions.hidden = false;
    actions.querySelector("[data-defi=next]").focus({ preventScroll: true });
    actions.scrollIntoView({ block: "nearest" });
    if (navigator.vibrate) navigator.vibrate(ok ? 15 : [20, 60, 20]);
  }

  function next() {
    game.i += 1;
    if (game.i < game.items.length) renderQuestion();
    else finish();
  }

  /* ---------- Fin de partie ---------- */
  function finish() {
    view = "end";
    stopTimer();
    timer = null;
    setCount("");
    const total = game.items.length;
    const excellent = game.right >= cfg.xp.excellentScore * (total / cfg.questions);
    const bonus = excellent ? cfg.xp.excellent : 0;
    if (bonus) { game.xp += bonus; api.credit(bonus, true); }
    store.played += 1;
    store.best = store.best == null ? game.right : Math.max(store.best, game.right);
    store.history.unshift({ score: game.right, total, time: Math.round(game.time), date: Date.now() });
    store.history = store.history.slice(0, cfg.historique);
    saveStore();
    game.done = true;

    const missed = game.answers.filter((a) => !a.ok);
    const inRevision = Object.keys(store.revision).length;
    body().innerHTML = `<div class="defi-end">
      ${excellent ? `<p class="defi-cheer">Excellent !</p>` : ""}
      <h2 class="defi-score" id="defi-score" tabindex="-1">Score : <b class="mono">${game.right}/${total}</b></h2>
      <div class="stats defi-end-stats">
        <div class="stat"><span class="stat-label">Temps total</span><span class="stat-value">${duration(game.time)}</span></div>
        <div class="stat"><span class="stat-label">XP gagnés</span><span class="stat-value">+${fmt(game.xp)}</span></div>
      </div>
      <dl class="defi-xp">
        <div><dt>Bonnes réponses</dt><dd class="mono">${game.right} × ${cfg.xp.bonneReponse} = +${game.right * cfg.xp.bonneReponse}</dd></div>
        <div><dt>Bonus rapidité (moins de ${cfg.xp.rapideSecondes} s)</dt><dd class="mono">${game.fast} × ${cfg.xp.rapide} = +${game.fast * cfg.xp.rapide}</dd></div>
        <div><dt>Bonus ${cfg.xp.excellentScore}/${cfg.questions} et plus</dt><dd class="mono">+${bonus}</dd></div>
      </dl>
      <p class="defi-streak">Série : ${fmt(api.streak())} ${api.streak() > 1 ? "jours" : "jour"} · ${inRevision ? `${inRevision} question${inRevision > 1 ? "s" : ""} en révision` : "aucune question en révision"}</p>
      ${missed.length ? `<section class="defi-missed" aria-labelledby="defi-missed-h">
        <h2 id="defi-missed-h">Questions manquées</h2>
        <ol>${missed.map((a) => {
          const n = game.answers.indexOf(a) + 1;
          return `<li>
            <p class="defi-mq">${esc(a.item.q.question)}</p>
            <p class="defi-ma">${a.timeout ? "Temps écoulé. " : ""}Réponse : ${esc(a.item.q.choices[a.item.q.answer])}</p>
            <button type="button" class="link-btn" data-defi-fiche="${n - 1}" aria-label="Revoir la fiche (question ${n})">Revoir la fiche</button>
          </li>`;
        }).join("")}</ol>
      </section>` : ""}
      <button type="button" class="btn-primary" data-defi="restart">Recommencer</button>
      <button type="button" class="link-btn" data-defi="home">Retour à l'accueil</button>
    </div>`;
    $("#defi-score").focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }

  /* ---------- Fiche d'origine ---------- */
  // Ouvre la carte d'origine dans son onglet ; le retour (× du flux) ramène au Défi, au même endroit.
  function openFiche(item, refocus) {
    api.openLien(item.lien, () => {
      api.show("defi-screen");
      const el = refocus && document.querySelector(refocus);
      if (el) setTimeout(() => el.focus(), 0);
    });
  }

  /* ---------- Quitter (Échap ou ×) ---------- */
  const inGame = () => game && !game.done && (view === "question" || view === "feedback");
  function askQuit() {
    if (!inGame()) { quit(); return; }
    pauseTimer();
    const dlg = $("#defi-confirm");
    dlg.hidden = false;
    dlg.querySelector("[data-defi=stay]").focus();
  }
  function closeConfirm() {
    $("#defi-confirm").hidden = true;
    resumeTimer();
    const back = view === "question" ? $("#defi-q") : $("#defi-actions [data-defi=next]");
    if (back) back.focus({ preventScroll: true });
  }
  function quit() {
    stopTimer();
    timer = null;
    $("#defi-confirm").hidden = true;
    if (window.HistoAudio) window.HistoAudio.stop();
    game = null;
    view = "intro";
    api.goHome();
    const btn = $("#open-defi");
    if (btn) btn.focus();
  }
  // Appelé par le gestionnaire global d'Échap (app.js) quand l'écran du Défi est affiché.
  function escape() {
    if (!$("#defi-confirm").hidden) closeConfirm();
    else askQuit();
  }

  /* ---------- Démarrage ---------- */
  function start() {
    const t0 = performance.now();
    const items = draw();
    game = { items, i: 0, right: 0, fast: 0, xp: 0, time: 0, answers: [], done: false, shownAt: 0 };
    renderQuestion();
    game.renderMs = performance.now() - t0;
  }
  function open() {
    api.show("defi-screen");
    body().innerHTML = `<p class="defi-loading" role="status">Chargement des questions…</p>`;
    $("#close-defi").focus({ preventScroll: true });
    return load().then(() => { renderIntro(); }).catch(() => {
      body().innerHTML = `<p class="defi-loading" role="status">Impossible de charger les questions. Lancez l'app via un serveur web (voir README).</p>`;
    });
  }

  function init(appApi) {
    api = appApi;
    const scr = $("#defi-screen");
    $("#open-defi").addEventListener("click", open);
    $("#close-defi").addEventListener("click", askQuit);
    scr.addEventListener("click", (e) => {
      const c = e.target.closest("[data-defi-choice]");
      if (c && !c.disabled) { answer(Number(c.dataset.defiChoice)); return; }
      const f = e.target.closest("[data-defi-fiche]");
      if (f) { openFiche(game.answers[Number(f.dataset.defiFiche)].item, `[data-defi-fiche="${f.dataset.defiFiche}"]`); return; }
      const b = e.target.closest("[data-defi]");
      if (!b) return;
      const a = b.dataset.defi;
      if (a === "start" || a === "restart") start();
      else if (a === "next") next();
      else if (a === "fiche") openFiche(game.items[game.i], "#defi-actions [data-defi=fiche]");
      else if (a === "home" || a === "leave") quit();
      else if (a === "stay") closeConfirm();
    });
    // Boîte de confirmation : le focus reste sur ses deux boutons.
    $("#defi-confirm").addEventListener("keydown", (e) => {
      if (e.key !== "Tab") return;
      const btns = [...$("#defi-confirm").querySelectorAll("button")];
      const i = btns.indexOf(document.activeElement);
      e.preventDefault();
      btns[(i + (e.shiftKey ? btns.length - 1 : 1)) % btns.length].focus();
    });
    // Application passée en arrière-plan pendant une question : le chronomètre s'arrête et reprend au retour.
    document.addEventListener("visibilitychange", () => {
      if (view !== "question" || !$("#defi-confirm").hidden) return;
      if (document.hidden) pauseTimer(); else resumeTimer();
    });
    renderEntry();
  }

  function reset() {
    store = blank();
    saveStore();
    renderEntry();
  }

  function stopwatch() {
    return `<svg viewBox="0 0 24 24"><circle cx="12" cy="13.5" r="7.5"/><path d="M12 13.5 L12 9.5 M10 2.5 L14 2.5 M12 2.5 L12 6 M18.2 6.8 L19.6 5.4"/></svg>`;
  }

  return {
    init, open, escape, renderEntry, reset,
    // Pour les tests (tests/defi.js) : état lisible, sans effet de bord.
    debug: () => ({ view, cfg, poolSize: pool ? pool.length : 0, game: game && { i: game.i, right: game.right, xp: game.xp, renderMs: game.renderMs, items: game.items.map((x) => x.qid) }, store: JSON.parse(JSON.stringify(store)) }),
  };
})();

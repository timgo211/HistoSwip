/* HistoSwip — logique de l'application */
(() => {
  "use strict";

  const STORE_KEY = "histoswip:v1";
  const XP_CARD = 5;      // carte terminée (récit lu ou quiz répondu)
  const XP_CORRECT = 10;  // bonus bonne réponse

  const $ = (sel) => document.querySelector(sel);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const fmt = (n) => n.toLocaleString("fr-FR");

  /* ---------- Contenu (chargé depuis data/main.json) ---------- */
  let CHAPTERS = [];
  let SOURCES = {};
  let totalCards = 0;

  /* ---------- État persistant ---------- */
  // current = dernière carte vue dans l'onglet principal ; lastByTab est prévu
  // pour les onglets Carte et Régions (une entrée par onglet).
  const defaults = () => ({ xp: 0, streak: 0, lastDay: null, done: {}, answers: {}, current: null, lastByTab: {} });
  let state = load();

  function load() {
    try {
      return Object.assign(defaults(), JSON.parse(localStorage.getItem(STORE_KEY)) || {});
    } catch {
      return defaults();
    }
  }
  function save() {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(state)); } catch { /* stockage indisponible */ }
  }

  /* ---------- Dates et série ---------- */
  const dayKey = (d = new Date()) =>
    `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  const yesterdayKey = () => { const d = new Date(); d.setDate(d.getDate() - 1); return dayKey(d); };

  function currentStreak() {
    if (state.lastDay === dayKey() || state.lastDay === yesterdayKey()) return state.streak;
    return 0;
  }
  function touchStreak() {
    const today = dayKey();
    if (state.lastDay === today) return;
    state.streak = state.lastDay === yesterdayKey() ? state.streak + 1 : 1;
    state.lastDay = today;
  }

  /* ---------- Progression ---------- */
  const chapterIndex = (id) => CHAPTERS.findIndex((c) => c.id === id);
  const chapterDone = (ch) => ch.cards.filter((c) => state.done[c.id]).length;
  const chapterPct = (ch) => Math.round((chapterDone(ch) / ch.cards.length) * 100);
  const globalPct = () => {
    const done = CHAPTERS.reduce((n, ch) => n + chapterDone(ch), 0);
    return Math.round((done / totalCards) * 100);
  };

  function nextChapter() {
    if (state.current) {
      const ch = CHAPTERS[chapterIndex(state.current.chapter)];
      if (ch && chapterDone(ch) < ch.cards.length) return ch;
    }
    return CHAPTERS.find((c) => chapterDone(c) < c.cards.length) || null;
  }

  /* ---------- Navigation entre écrans ---------- */
  const screens = ["home", "feed-screen", "end-screen", "sources-screen", "settings-screen", "map-screen", "regions-screen", "region-screen", "battles-screen", "battle-screen", "frise-screen", "personnages-screen", "personnage-screen", "lieux-screen", "lieu-screen", "defi-screen", "hasard-screen"];
  // Onglet actif de la barre du bas pour chaque écran (null = barre masquée).
  const TAB_OF = { home: "home", "sources-screen": "home", "settings-screen": "home", "map-screen": "map", "regions-screen": "regions", "region-screen": "regions", "battles-screen": "batailles", "battle-screen": "batailles", "frise-screen": "frise", "personnages-screen": "home", "personnage-screen": "home", "lieux-screen": "home", "lieu-screen": "home" };
  // Fiches ouvertes depuis la frise : elles affichent « ← Frise » tant qu'on y reste.
  const FICHE_SCREENS = ["feed-screen", "end-screen", "battle-screen", "map-screen", "personnage-screen", "lieu-screen"];
  let fromFrise = false;
  // Fiches qu'Échap ferme, et élément qui les a ouvertes (le focus y revient à la fermeture).
  const CLOSE_OF = { "battle-screen": "#close-battle", "personnage-screen": "#close-personnage", "lieu-screen": "#close-lieu" };
  const OPENER_ATTRS = ["open", "battle", "battleOpen", "pe", "li", "person", "lieu", "frOpen", "frGo", "frPick"];
  const openers = {};
  function rememberOpener(id) {
    const el = document.activeElement;
    if (!CLOSE_OF[id] || !el || !el.dataset) return;
    // Seul un élément « ouvrant » (vignette, ligne, marqueur, lien croisé) est retenu : un
    // retour depuis une fiche imbriquée (bouton Retour, Échap) garde l'élément d'origine.
    const a = OPENER_ATTRS.find((k) => el.dataset[k]);
    if (!a) return;
    const attr = "data-" + a.replace(/[A-Z]/g, (m) => "-" + m.toLowerCase());
    openers[id] = { el, sel: `[${attr}="${CSS.escape(el.dataset[a])}"]` };
  }
  const shown = (el) => el && el.isConnected && el.getClientRects().length > 0 && !el.closest("[hidden]");
  function restoreOpener(closed) {
    const o = openers[closed];
    if (!o) return;
    // Après le rendu de l'écran de retour (requestAnimationFrame dans les modules).
    setTimeout(() => {
      const a = document.activeElement;
      // Le module a déjà placé le focus (vignette d'origine) : on le laisse. Le titre d'une
      // fiche rouverte (retour Personnage → Bataille) ne compte pas : on revient au lien croisé.
      if (a && a !== document.body && shown(a) && !/^(bat|pe|li)-name$/.test(a.id)) return;
      const el = shown(o.el) ? o.el : [...document.querySelectorAll(o.sel)].find(shown);
      if (el) el.focus();
    }, 150);
  }
  function show(id) {
    rememberOpener(id);
    // Changer d'écran arrête la lecture audio en cours.
    if (window.HistoAudio) window.HistoAudio.stop();
    if (window.HistoEcoute) window.HistoEcoute.stop(); // écoute continue (V4.2)
    screens.forEach((s) => { $("#" + s).hidden = s !== id; });
    if (!FICHE_SCREENS.includes(id)) fromFrise = false;
    document.body.classList.toggle("from-frise", fromFrise);
    const tab = fromFrise && TAB_OF[id] ? "frise" : TAB_OF[id] || null;
    $("#tabbar").hidden = !tab;
    document.querySelectorAll("#tabbar [data-tab]").forEach((b) => {
      const on = b.dataset.tab === tab;
      b.classList.toggle("active", on);
      if (on) b.setAttribute("aria-current", "page"); else b.removeAttribute("aria-current");
    });
    window.scrollTo(0, 0);
  }

  /* ---------- Accueil ---------- */
  function renderHome() {
    const streak = currentStreak();
    $("#streak").textContent = fmt(streak);
    $("#streak-unit").textContent = streak > 1 ? "jours" : "jour";
    $("#xp-total").textContent = fmt(state.xp);
    window.HistoDefi.renderEntry();

    const next = nextChapter();
    const started = Object.keys(state.done).length > 0;
    const btn = $("#start-btn");
    if (!next) {
      btn.textContent = "Revoir la Préhistoire";
      $("#start-hint").textContent = "Vous avez parcouru toutes les périodes. Bravo !";
    } else {
      btn.textContent = started ? "Continuer" : "Commencer";
      $("#start-hint").textContent = `${started ? "Reprendre" : "Premier chapitre"} : ${next.title}`;
    }

    // Filtre par époque (les 7 époques communes, voir epoques.js) : gardé pendant la session.
    const E = window.HistoEpoques;
    const sel = homeEpoques();
    $("#home-epoques").innerHTML = E.list().map((e) => {
      const n = CHAPTERS.filter((c) => c.epoque === e.id).length;
      return `<button type="button" class="chip era-${e.id}" data-home-epoque="${e.id}" aria-pressed="${sel.includes(e.id)}"${n ? "" : " disabled"}>${esc(e.label)} <small>${n}</small></button>`;
    }).join("");
    $("#chapter-list").innerHTML = CHAPTERS.filter((ch) => !sel.length || sel.includes(ch.epoque)).map((ch) => {
      const pct = chapterPct(ch);
      return `<li><button class="chapter ${pct === 100 ? "done" : ""}" type="button" data-chapter="${ch.id}">
        ${icon(ch.icon)}
        <span><span class="chapter-name">${esc(ch.title)}</span><br><span class="chapter-period">${esc(ch.period)}</span></span>
        <span class="chapter-pct">${pct} %</span>
        <span class="progress thin"><span class="progress-fill" style="width:${pct}%;display:block"></span></span>
      </button></li>`;
    }).join("");
  }

  /* ---------- Session (flux de cartes) ---------- */
  let session = null;
  let observer = null;

  // ch : un chapitre de main.json ou un « deck » de l'onglet Régions
  // ({ id, title, period, icon, cards, origin: "regions", onClose, onEnd }).
  const isRegional = (ch) => ch.origin === "regions";
  // at : index de la carte où commencer (ouverture depuis la frise) ; back : retour du ×.
  function startChapter(ch, { restart = false, at = null, back = null } = {}) {
    let start = 0;
    if (at == null && !restart && !isRegional(ch) && state.current && state.current.chapter === ch.id) start = state.current.index || 0;
    if (at != null) start = at;
    else if (!restart && start === 0) {
      // reprendre à la première carte non terminée
      const firstTodo = ch.cards.findIndex((c) => !state.done[c.id]);
      start = firstTodo === -1 ? 0 : firstTodo;
    }
    if (start >= ch.cards.length) start = 0;

    session = { ch, start, rendered: start, xp: 0, asked: 0, right: 0, seen: new Set(), back };
    if (!isRegional(ch) && at == null) state.current = { chapter: ch.id, index: start };
    save();

    $("#feed").innerHTML = "";
    $("#feed-h").textContent = ch.title; // titre de l'écran (h1 masqué visuellement)
    $("#session-xp").textContent = "0";
    setupObserver();
    appendUntilQuiz();
    updateSessionBar(start);
    show("feed-screen");
    $("#feed").scrollTop = 0;
    $("#feed").focus({ preventScroll: true });
  }

  // Ajoute des cartes jusqu'au prochain quiz non répondu (inclus) : on ne peut pas
  // sauter un quiz, comme sur Duolingo. À la fin du chapitre, ajoute la carte de fin.
  function appendUntilQuiz() {
    const { ch } = session;
    while (session.rendered < ch.cards.length) {
      const card = ch.cards[session.rendered];
      appendSlide(renderCard(card, session.rendered));
      session.rendered += 1;
      if (card.type === "quiz") return;
    }
    appendSlide(renderFinish());
    session.rendered += 1;
  }

  function appendSlide(html) {
    const feed = $("#feed");
    const wrap = document.createElement("div");
    wrap.className = "slide";
    wrap.innerHTML = html;
    feed.appendChild(wrap);
    const card = wrap.firstElementChild;
    if (card.dataset.index !== undefined) observer.observe(wrap);
    if (card.classList.contains("finish")) {
      wrap.querySelector("[data-action=end]").addEventListener("click", endSession);
      observer.observe(wrap);
    }
    card.querySelectorAll(".choice").forEach((b) => b.addEventListener("click", onAnswer));
  }

  function sourceHtml(key) {
    const src = SOURCES[key] || { label: key, url: "#" };
    return `<div class="card-source">Source : <a href="${esc(src.url)}" target="_blank" rel="noopener">${esc(src.label)}</a></div>`;
  }

  function renderCard(card, index) {
    const first = index === session.start;
    // Audio : la carte est une « portée » (data-audio-scope) ; seuls les éléments
    // data-speak sont lus (titre et texte, ou question et choix), jamais la source.
    const audio = window.HistoAudio ? window.HistoAudio.button() : "";
    if (card.type === "recit") {
      return `<article class="card recit" data-index="${index}" data-id="${card.id}" data-audio-scope data-audio-key="${esc(card.id)}">
        <div class="card-head"><span class="card-kind">Récit</span>${audio}</div>
        <div class="card-illu">${icon(card.icon)}</div>
        <p class="card-date">${esc(card.date)}</p>
        <h2 class="card-title" data-speak>${esc(card.title)}</h2>
        <p class="card-text" data-speak>${esc(card.text)}</p>
        ${sourceHtml(card.source)}
        ${first ? `<div class="swipe-hint"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 14 L12 8 L18 14"/></svg>Glissez vers le haut</div>` : ""}
      </article>`;
    }
    const letters = ["A", "B", "C", "D"];
    return `<article class="card quiz" data-index="${index}" data-id="${card.id}" data-audio-scope data-audio-key="${esc(card.id)}">
      <div class="card-head"><span class="card-kind quiz">Quiz</span>${audio}</div>
      <div class="card-illu quiz-illu">${icon(card.icon)}</div>
      <h2 class="quiz-q" data-speak>${esc(card.question)}</h2>
      <div class="choices" role="group" aria-label="Réponses">
        ${card.choices.map((c, i) => `<button class="choice" type="button" data-choice="${i}"><span class="letter">${letters[i]}</span><span data-speak data-speak-prefix="Réponse ${letters[i]}.">${esc(c)}</span></button>`).join("")}
      </div>
      <div class="feedback-slot"></div>
    </article>`;
  }

  function renderFinish() {
    const { ch } = session;
    return `<article class="card finish">
      ${icon(ch.icon)}
      <h2>${isRegional(ch) ? "Série terminée" : "Chapitre terminé"}</h2>
      <p>Vous avez parcouru « ${esc(ch.title)} ». Voyons votre bilan.</p>
      <button class="btn-primary" type="button" data-action="end">Voir mon bilan</button>
    </article>`;
  }

  function onAnswer(e) {
    const btn = e.currentTarget;
    const article = btn.closest(".card");
    const index = Number(article.dataset.index);
    const card = session.ch.cards[index];
    const chosen = Number(btn.dataset.choice);
    const ok = chosen === card.answer;
    if (window.HistoAudio) window.HistoAudio.stop();

    article.querySelectorAll(".choice").forEach((b) => {
      const i = Number(b.dataset.choice);
      b.disabled = true;
      if (i === card.answer) b.classList.add("correct");
      else if (i === chosen) b.classList.add("wrong");
      else b.classList.add("dim");
    });

    article.querySelector(".feedback-slot").innerHTML = `<div class="feedback">
      <p class="feedback-verdict">${ok ? "Bonne réponse" : "Pas tout à fait"}</p>
      <p class="feedback-text">${esc(card.explanation)}</p>
    </div>${sourceHtml(card.source)}`;

    session.asked += 1;
    if (ok) session.right += 1;
    state.answers[card.id] = ok;
    const firstTime = !state.done[card.id];
    complete(card, XP_CARD + (ok ? XP_CORRECT : 0), firstTime);

    appendUntilQuiz();
    if (navigator.vibrate) navigator.vibrate(ok ? 15 : [20, 60, 20]);
  }

  // Marque une carte comme terminée et crédite l'XP (une seule fois par carte).
  function complete(card, xp, firstTime = !state.done[card.id]) {
    if (!firstTime) return;
    state.done[card.id] = true;
    state.xp += xp;
    session.xp += xp;
    touchStreak();
    save();
    $("#session-xp").textContent = fmt(session.xp);
    toast(`+${xp} XP`);
  }

  function setupObserver() {
    if (observer) observer.disconnect();
    observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting || entry.intersectionRatio < 0.6) return;
        const card = entry.target.firstElementChild;
        if (card.classList.contains("finish")) { updateSessionBar(session.ch.cards.length); session.shown = -1; if (window.HistoAudio) window.HistoAudio.stop(); return; }
        const index = Number(card.dataset.index);
        // Nouvelle carte affichée : la lecture de la précédente s'arrête ;
        // lecture automatique de celle-ci si l'option est activée.
        if (session.shown !== index) { session.shown = index; if (window.HistoAudio) window.HistoAudio.arrive(card); }
        if (!isRegional(session.ch)) state.current = { chapter: session.ch.id, index };
        updateSessionBar(index);
        // Un récit est terminé dès qu'il est vu ; ceux déjà dépassés aussi.
        let changed = false;
        for (let i = session.start; i <= index; i++) {
          const c = session.ch.cards[i];
          if (c.type === "recit" && !state.done[c.id]) { complete(c, XP_CARD); changed = true; }
        }
        if (!changed) save();
      });
    }, { root: $("#feed"), threshold: [0.6] });
  }

  function updateSessionBar(index) {
    const pct = Math.round((index / session.ch.cards.length) * 100);
    $("#session-bar").style.width = pct + "%";
    $("#session-bar").parentElement.setAttribute("aria-valuenow", pct);
  }

  let toastTimer = null;
  function toast(text) {
    const t = $("#toast");
    t.textContent = text;
    t.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove("show"), 900);
  }

  /* ---------- Fin de session ---------- */
  function endSession() {
    const { ch } = session;
    if (isRegional(ch)) { endRegional(ch); return; }
    const i = chapterIndex(ch.id);
    const following = CHAPTERS[i + 1] || null;
    state.current = following ? { chapter: following.id, index: 0 } : null;
    save();

    $("#end-icon").innerHTML = icon(ch.icon);
    $("#end-chapter").textContent = `${ch.title} · ${ch.period}`;
    $("#end-xp").textContent = fmt(session.xp);
    $("#end-score").textContent = `${session.right}/${session.asked}`;
    $("#end-streak").textContent = fmt(currentStreak());
    const pct = chapterPct(ch);
    $("#end-period").textContent = ch.title;
    $("#end-pct").textContent = pct + " %";
    $("#end-global").previousElementSibling.textContent = "Histoire de France";
    $("#end-global").textContent = globalPct() + " %";
    $("#home-btn").textContent = "Retour à l'accueil";
    $("#home-btn").onclick = goHome;
    $("#end-bar").style.width = "0";
    $("#end-global-bar").style.width = "0";

    const next = following && chapterDone(following) < following.cards.length ? following : nextChapter();
    const nextBtn = $("#next-btn");
    nextBtn.textContent = next ? `Continuer : ${next.title}` : "Retour à l'accueil";
    nextBtn.onclick = () => (next ? startChapter(next) : goHome());

    show("end-screen");
    requestAnimationFrame(() => requestAnimationFrame(() => {
      $("#end-bar").style.width = pct + "%";
      $("#end-global-bar").style.width = globalPct() + "%";
    }));
  }

  // Bilan d'un deck régional : même écran, progression du deck et de sa région.
  function endRegional(ch) {
    $("#end-icon").innerHTML = icon(ch.icon);
    $("#end-chapter").textContent = `${ch.title} · ${ch.period}`;
    $("#end-xp").textContent = fmt(session.xp);
    $("#end-score").textContent = `${session.right}/${session.asked}`;
    $("#end-streak").textContent = fmt(currentStreak());
    const pct = Math.round((ch.cards.filter((c) => state.done[c.id]).length / ch.cards.length) * 100);
    const scope = ch.scope(); // { label, pct } : progression de la région entière
    $("#end-period").textContent = ch.title;
    $("#end-pct").textContent = pct + " %";
    $("#end-global").previousElementSibling.textContent = scope.label;
    $("#end-global").textContent = scope.pct + " %";
    $("#end-bar").style.width = "0";
    $("#end-global-bar").style.width = "0";
    const next = ch.next();
    const nextBtn = $("#next-btn");
    nextBtn.textContent = next ? `Continuer : ${next.title}` : `Retour : ${scope.back}`;
    nextBtn.onclick = () => (next ? startChapter(next) : ch.onClose());
    $("#home-btn").textContent = next ? `Retour : ${scope.back}` : "Toutes les régions";
    $("#home-btn").onclick = next ? ch.onClose : ch.onList;
    show("end-screen");
    requestAnimationFrame(() => requestAnimationFrame(() => {
      $("#end-bar").style.width = pct + "%";
      $("#end-global-bar").style.width = scope.pct + "%";
    }));
  }

  function goHome() {
    renderHome();
    show("home");
  }

  /* ---------- Sources ---------- */
  function renderSources() {
    $("#sources-list").innerHTML = CHAPTERS.map((ch) => {
      const bySource = new Map();
      ch.cards.forEach((c) => {
        const key = c.source;
        if (!bySource.has(key)) bySource.set(key, { src: SOURCES[key], uses: [] });
        bySource.get(key).uses.push(c.type === "recit" ? c.title : "Quiz : " + c.question);
      });
      return `<h2>${esc(ch.title)}<small>${esc(ch.period)}</small></h2><ul>${[...bySource.values()].map(({ src, uses }) =>
        `<li><a href="${esc(src.url)}" target="_blank" rel="noopener">${esc(src.label)}</a><span class="used">${uses.map(esc).join(" · ")}</span></li>`
      ).join("")}</ul>`;
    }).join("");
  }

  /* ---------- Événements ---------- */
  $("#start-btn").addEventListener("click", () => {
    const next = nextChapter();
    if (next) startChapter(next);
    else startChapter(CHAPTERS[0], { restart: true });
  });
  const HOME_EPOQUES = "histoswip-home-epoques";
  function homeEpoques() {
    try { return JSON.parse(sessionStorage.getItem(HOME_EPOQUES)) || []; } catch (e) { return []; }
  }
  $("#home-epoques").addEventListener("click", (e) => {
    const b = e.target.closest("[data-home-epoque]");
    if (!b) return;
    const id = b.dataset.homeEpoque;
    const sel = homeEpoques();
    const next = sel.includes(id) ? sel.filter((x) => x !== id) : sel.concat(id);
    try { sessionStorage.setItem(HOME_EPOQUES, JSON.stringify(next)); } catch (err) { /* navigation privée */ }
    renderHome();
    const again = document.querySelector(`[data-home-epoque="${id}"]`);
    if (again) again.focus();
  });
  $("#chapter-list").addEventListener("click", (e) => {
    const b = e.target.closest("[data-chapter]");
    if (!b) return;
    const ch = CHAPTERS[chapterIndex(b.dataset.chapter)];
    startChapter(ch, { restart: chapterDone(ch) === ch.cards.length });
  });
  $("#close-feed").addEventListener("click", () => (session && session.back ? session.back() : session && isRegional(session.ch) ? session.ch.onClose() : goHome()));
  $("#home-btn").onclick = goHome;
  $("#open-sources").addEventListener("click", () => { renderSources(); show("sources-screen"); });
  $("#close-sources").addEventListener("click", goHome);
  $("#reset-btn").addEventListener("click", () => {
    if (!confirm("Effacer votre XP, votre série et votre progression ?")) return;
    state = defaults();
    save();
    window.HistoDefi.reset();
    renderHome();
  });

  // Clavier (ordinateur) : flèches / espace pour passer d'une carte à l'autre.
  $("#feed").addEventListener("keydown", (e) => {
    const feed = $("#feed");
    if (["ArrowDown", "PageDown", " "].includes(e.key)) { e.preventDefault(); feed.scrollBy({ top: feed.clientHeight }); }
    if (["ArrowUp", "PageUp"].includes(e.key)) { e.preventDefault(); feed.scrollBy({ top: -feed.clientHeight }); }
  });

  // Échap (V2.2) : ferme ce qui est ouvert, du plus intérieur au plus extérieur. Rien ouvert : rien.
  Object.entries(CLOSE_OF).forEach(([id, sel]) => $(sel).addEventListener("click", () => restoreOpener(id)));
  document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape" || e.defaultPrevented || e.isComposing) return;
    const visible = screens.find((s) => !$("#" + s).hidden);
    const done = () => e.preventDefault();
    // Infobulle de la Carte
    if (visible === "map-screen" && !$("#map-tip").hidden) {
      const inTip = $("#map-tip").contains(document.activeElement);
      $("#map-tip-close").click();
      if (inTip) $("#map-range").focus();
      return done();
    }
    // Filtres ouverts (Batailles)
    const filters = $("#bat-filters");
    if (visible === "battles-screen" && filters.open) {
      filters.open = false;
      filters.querySelector("summary").focus();
      return done();
    }
    // Choix de l'onglet d'un événement de la frise (événements liés à plusieurs fiches)
    if (visible === "frise-screen") {
      const o = document.querySelector('#fr-list [data-fr-open][aria-expanded="true"]');
      if (o) { o.click(); o.focus(); return done(); }
      return;
    }
    // Fiches Batailles, Personnages, Lieux : même effet que le bouton Retour
    if (CLOSE_OF[visible]) { $(CLOSE_OF[visible]).click(); return done(); }
    // Défi (V3.2) : confirmation avant de quitter une partie en cours, ou fermeture de la confirmation
    if (visible === "defi-screen") { window.HistoDefi.escape(); return done(); }
    // Au hasard (V4.1) : retour à l'Accueil
    if (visible === "hasard-screen") { window.HistoHasard.escape(); return done(); }
  });

  // Rangées de filtres (V2.3) : « has-more » tant qu'il reste du contenu caché à droite.
  function watchOverflow(row) {
    const update = () => row.classList.toggle("has-more", row.scrollWidth - row.clientWidth - row.scrollLeft > 4);
    row.addEventListener("scroll", update, { passive: true });
    if (window.ResizeObserver) new ResizeObserver(update).observe(row);
    new MutationObserver(update).observe(row, { childList: true });
    update();
  }
  document.querySelectorAll(".chip-row, .fr-row:not(.fr-row-last)").forEach(watchOverflow);

  // Barre d'onglets
  document.querySelectorAll("#tabbar [data-tab]").forEach((b) => b.addEventListener("click", () => {
    const tab = b.dataset.tab;
    fromFrise = false;
    if (tab === "home") goHome();
    else if (tab === "map") openMap();
    else if (tab === "batailles") window.HistoBatailles.open();
    else if (tab === "frise") openFrise();
    else openRegions();
  }));

  /* ---------- Onglet Régions (logique dans regions.js) ---------- */
  function openRegions(opts) {
    window.HistoRegions.open(regionsApi(), opts);
  }
  function regionsApi() {
    return {
      state: () => state,
      save,
      show,
      startDeck: (deck, o) => startChapter(deck, o),
      addSources: (src) => Object.assign(SOURCES, src),
      // Lien croisé : « ⚔️ Bataille associée » ouvre la fiche, le retour ramène à la région.
      openBattle: (id, back) => window.HistoBatailles.openBattle(id, { from: "regions", back }),
    };
  }

  // Crédite l'XP d'un élément hors flux (étape d'une bataille) : une seule fois par id.
  function award(id, xp) {
    if (state.done[id]) return false;
    state.done[id] = true;
    state.xp += xp;
    touchStreak();
    save();
    return true;
  }

  /* ---------- Onglet Batailles (logique dans batailles.js) ---------- */
  window.HistoBatailles.init({
    state: () => state,
    save,
    show,
    award,
    openRegion: (id) => openRegions({ region: id }),
    openPersonnage: (id, back) => window.HistoPersonnages.openFiche(id, { back }),
    openLieu: (id, back) => window.HistoLieux.openFiche(id, { back }),
  });

  /* ---------- Onglet Frise (logique dans frise.js) ---------- */
  const friseApi = { show, openFiche };
  let friseBack = null;
  function openFrise() { window.HistoFrise.open(friseApi); }
  // Ouvre la fiche source d'un événement de la frise. lien : « accueil-<carte> »,
  // « regions-<carte> », « regions-dept-<code> », « bataille-<id> » ou « carte-<année> ».
  function openFiche(lien, back) {
    friseBack = back;
    openLien(lien, back, true);
  }
  // Ouvre une fiche d'un autre onglet. back : retour (bouton × ou ‹ de la fiche ouverte).
  // viaFrise : affiche « ← Frise » sur la fiche. Liens : voir openFiche, plus
  // « personnage-<id> », « lieu-<id> » et « region-<id> » (écran d'une région, pour l'outre-mer).
  function openLien(lien, back, viaFrise = false) {
    const kind = lien.slice(0, lien.indexOf("-")), key = lien.slice(lien.indexOf("-") + 1);
    fromFrise = viaFrise;
    if (kind === "personnage") {
      window.HistoPersonnages.openFiche(key, { back });
    } else if (kind === "lieu") {
      window.HistoLieux.openFiche(key, { back });
    } else if (kind === "region") {
      openRegions({ region: key });
    } else if (kind === "accueil") {
      const ch = CHAPTERS.find((c) => c.cards.some((x) => x.id === key));
      if (ch) startChapter(ch, { at: ch.cards.findIndex((x) => x.id === key), back });
    } else if (kind === "regions") {
      window.HistoRegions.openCard(regionsApi(), key, back);
    } else if (kind === "bataille") {
      window.HistoBatailles.openBattle(key, { from: viaFrise ? "frise" : "personnages", back });
    } else if (kind === "carte") {
      show("map-screen");
      window.HistoMap.openAt(Number(key), (v) => { state.lastByTab.map = v; save(); });
    }
  }
  document.querySelectorAll("[data-frise-back]").forEach((b) => b.addEventListener("click", () => {
    if (friseBack) friseBack(); else openFrise();
  }));

  /* ---------- Personnages (logique dans personnages.js), depuis la tuile de l'Accueil ---------- */
  window.HistoPersonnages.init({
    show,
    goHome,
    openBattle: (id, back) => window.HistoBatailles.openBattle(id, { from: "personnages", back }),
    openLien: (lien, back) => openLien(lien, back),
    openFrise: (id) => window.HistoFrise.open(friseApi, { focus: id }),
    openLieu: (id, back) => window.HistoLieux.openFiche(id, { back }),
  });
  $("#open-personnages").addEventListener("click", () => window.HistoPersonnages.open());

  /* ---------- Lieux de mémoire (logique dans lieux.js), depuis la tuile de l'Accueil ---------- */
  window.HistoLieux.init({
    show,
    goHome,
    openBattle: (id, back) => window.HistoBatailles.openBattle(id, { from: "personnages", back }),
    openLien: (lien, back) => openLien(lien, back),
    openFrise: (id) => window.HistoFrise.open(friseApi, { focus: id }),
  });
  $("#open-lieux").addEventListener("click", () => window.HistoLieux.open());

  /* ---------- Mode Défi (logique dans defi.js), depuis le bouton de l'Accueil ---------- */
  // L'XP et la série du Défi sont ceux de l'app : credit() ajoute l'XP et, si au moins une
  // bonne réponse, compte la journée dans la série.
  window.HistoDefi.init({
    show,
    goHome,
    chapters: () => CHAPTERS,
    sources: () => SOURCES,
    openLien: (lien, back) => openLien(lien, back),
    credit: (xp, streak) => { state.xp += xp; if (streak) touchStreak(); save(); },
    streak: () => currentStreak(),
  });

  /* ---------- Mode « Au hasard » (logique dans hasard.js), depuis le bouton de l'Accueil ---------- */
  // Même XP et même série que le reste de l'app : credit() ajoute l'XP et compte la journée.
  window.HistoHasard.init({
    show,
    goHome,
    chapters: () => CHAPTERS,
    sources: () => SOURCES,
    openLien: (lien, back) => openLien(lien, back),
    credit: (xp, streak) => { state.xp += xp; if (streak) touchStreak(); save(); },
  });

  /* ---------- Onglet Carte (logique dans map.js) ---------- */
  function openMap() {
    show("map-screen");
    window.HistoMap.open(state.lastByTab.map, (v) => { state.lastByTab.map = v; save(); });
  }
  document.querySelectorAll("[data-action=go-home]").forEach((b) => b.addEventListener("click", goHome));

  /* ---------- Thème (logique dans theme.js) ---------- */
  const THEME_LABEL = { light: "clair", dark: "sombre", auto: "auto" };
  const THEME_NEXT = { light: "dark", dark: "auto", auto: "light" };
  const THEME_ICON = {
    light: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2.5 V5 M12 19 V21.5 M2.5 12 H5 M19 12 H21.5 M5.3 5.3 L7 7 M17 17 L18.7 18.7 M18.7 5.3 L17 7 M7 17 L5.3 18.7"/></svg>',
    dark: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 14.5 A8.5 8.5 0 1 1 9.5 4 A6.8 6.8 0 0 0 20 14.5Z"/></svg>',
    auto: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><path class="fill" d="M12 3.5 A8.5 8.5 0 0 1 12 20.5Z"/></svg>',
  };
  function renderTheme(pref, theme) {
    const t = $("#theme-toggle");
    t.innerHTML = THEME_ICON[pref];
    t.dataset.pref = pref;
    t.setAttribute("aria-label", `Thème : ${THEME_LABEL[pref]}${pref === "auto" ? ` (${THEME_LABEL[theme]})` : ""}. Passer au thème ${THEME_LABEL[THEME_NEXT[pref]]}`);
    t.title = `Thème : ${THEME_LABEL[pref]}`;
    document.querySelectorAll("#theme-seg [data-theme-set]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.themeSet === pref)));
    $("#theme-note").textContent = pref === "auto"
      ? `Auto suit le réglage de votre téléphone (actuellement : ${THEME_LABEL[theme]}).`
      : "Votre choix est enregistré sur cet appareil.";
  }
  window.HistoTheme.onChange(renderTheme);
  renderTheme(window.HistoTheme.get(), window.HistoTheme.resolved());
  $("#theme-toggle").addEventListener("click", () => window.HistoTheme.cycle());
  $("#theme-seg").addEventListener("click", (e) => {
    const b = e.target.closest("[data-theme-set]");
    if (b) window.HistoTheme.set(b.dataset.themeSet);
  });

  /* ---------- Paramètres audio (logique dans audio.js) ---------- */
  const AUDIO_STATUS = {
    loading: "Recherche des voix françaises…",
    ready: "La lecture utilise la synthèse vocale de votre appareil, même hors ligne si la voix y est installée.",
    novoice: "Aucune voix française n'est installée sur cet appareil : les boutons « Écouter » sont désactivés. Sur Android : Paramètres › Accessibilité › Synthèse vocale, puis installez la voix française.",
    unsupported: "Ce navigateur ne propose pas la synthèse vocale : les boutons « Écouter » sont désactivés.",
  };
  function renderAudioSettings() {
    const A = window.HistoAudio;
    const st = A.status();
    $("#audio-autoplay").checked = !!A.settings().autoplay;
    $("#audio-autoplay").disabled = st === "novoice" || st === "unsupported";
    const voices = A.voices();
    $("#voice-row").hidden = voices.length < 2;
    $("#audio-voice").innerHTML = voices.map((v) => `<option value="${esc(v.uri)}">${esc(v.name)} (${esc(v.lang)}${v.local ? "" : ", en ligne"})</option>`).join("");
    if (voices.length) $("#audio-voice").value = A.currentVoice();
    $("#audio-status").textContent = AUDIO_STATUS[st];
  }
  window.HistoAudio.onStatus(() => { if (!$("#settings-screen").hidden) renderAudioSettings(); });
  $("#audio-autoplay").addEventListener("change", (e) => window.HistoAudio.set({ autoplay: e.target.checked }));
  $("#audio-voice").addEventListener("change", (e) => window.HistoAudio.set({ voice: e.target.value }));
  $("#open-settings").addEventListener("click", () => { renderAudioSettings(); show("settings-screen"); });
  $("#close-settings").addEventListener("click", goHome);

  /* ---------- Démarrage ---------- */
  fetch("data/main.json")
    .then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then((data) => {
      CHAPTERS = data.chapters;
      SOURCES = data.sources;
      totalCards = CHAPTERS.reduce((n, c) => n + c.cards.length, 0);
      goHome();
    })
    .catch(() => {
      $("#start-hint").textContent = "Impossible de charger le contenu. Lancez l'app via un serveur web (voir README).";
      $("#start-btn").disabled = true;
    });

  if ("serviceWorker" in navigator && location.protocol !== "file:") {
    window.addEventListener("load", () => navigator.serviceWorker.register("sw.js", { updateViaCache: "none" }).catch(() => {}));
  }
})();

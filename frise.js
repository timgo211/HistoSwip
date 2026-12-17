/* HistoSwip — onglet Frise : la ligne du temps de toute l'app.
   Aucun contenu propre : data/frise.json (généré par tools/build-frise.mjs) ne contient que
   des points de navigation vers des fiches existantes. Ouvrir un événement délègue à app.js
   (api.openFiche), qui sait ouvrir une carte de l'accueil, une carte ou un département de
   l'onglet Régions, une bataille ou un tracé de l'onglet Carte.
   Deux vues : liste verticale groupée par époque (par défaut) et vue compacte horizontale.
   Filtres combinables (époque, onglet source, région) gardés pendant la session seulement
   (sessionStorage) : à la réouverture de l'app, la frise repart complète. */
window.HistoFrise = (() => {
  "use strict";

  const $ = (sel) => document.querySelector(sel);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const SKEY = "histoswip:frise";
  const ZOOMS = [26, 40, 60, 92]; // largeur d'un créneau (px) dans la vue compacte
  const MAP_ICON = '<svg class="ico" viewBox="0 0 64 64" aria-hidden="true" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M8 16 L24 10 L40 16 L56 10 L56 48 L40 54 L24 48 L8 54Z M24 10 L24 48 M40 16 L40 54"/><circle class="a" cx="33" cy="30" r="4"/></svg>';

  let DATA = null, loading = null, api = null;
  let ui = loadUi();
  let selected = null;   // vue compacte : événement affiché sous la frise
  let returnTo = null;   // { id, y } pour revenir au bon endroit après une fiche

  function loadUi() {
    const def = { epoques: [], onglets: [], region: "", q: "", view: "liste", zoom: 1 };
    try { return Object.assign(def, JSON.parse(sessionStorage.getItem(SKEY)) || {}); } catch { return def; }
  }
  function saveUi() { try { sessionStorage.setItem(SKEY, JSON.stringify(ui)); } catch { /* indisponible */ } }

  const load = () => loading || (loading = fetch("data/frise.json")
    .then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then((d) => { DATA = d; return d; }));

  const epoque = (id) => DATA.epoques.find((e) => e.id === id);
  const ongletLabel = (id) => DATA.onglets.find((o) => o.id === id).label;
  let BY_ID = null;
  const evById = (id) => (BY_ID || (BY_ID = new Map(DATA.evenements.map((e) => [e.id, e])))).get(id);
  const iconOf = (ev) => (ev.icone === "carte" ? MAP_ICON : icon(ev.icone));
  const linkLabel = (ev, i) => {
    const tab = ev.onglet_source[i];
    if (tab === "regions" && ev.lien_fiche[i].startsWith("regions-dept-")) return `Régions · ${ev.departement}`;
    if (tab === "regions" && ev.region_nom) return `Régions · ${ev.region_nom}`;
    return ongletLabel(tab);
  };
  // Nom accessible (WCAG 2.5.3, V2.2) : il commence par le texte visible du bouton, dans le
  // même ordre (titre, date ; contexte et onglets sont hors du bouton), puis ajoute ce que
  // l'écran ne montre pas : « Bataille d'Austerlitz, 2 décembre 1805, victoire française. … »
  const extraOf = (ev) => `${epoque(ev.epoque).label}. ${ev.onglet_source.length > 1 ? "Disponible dans " + ev.onglet_source.map(ongletLabel).join(" et ") : "Ouvrir dans " + ongletLabel(ev.onglet_source[0])}.`;
  const ariaOf = (ev) => `${[ev.titre, ev.date_affichage, ev.resultat].filter(Boolean).join(", ")}. ${extraOf(ev)}`;
  // Vue compacte : la date est affichée avant le titre.
  const ariaOfPt = (ev) => `${[ev.date_affichage, ev.titre, ev.resultat].filter(Boolean).join(", ")}. ${extraOf(ev)}`;

  // Recherche (V6-suite) : titre et contexte, sans tenir compte des accents ni de la casse
  // (même règle que la recherche des Lieux). Le texte normalisé est calculé une fois par événement.
  const norm = (s) => String(s).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  const hay = new Map();
  const haystack = (e) => hay.get(e) || (hay.set(e, norm(`${e.titre} ${e.contexte}`)), hay.get(e));
  function filtered() {
    const q = norm(ui.q.trim());
    return DATA.evenements.filter((e) =>
      (!ui.epoques.length || ui.epoques.includes(e.epoque))
      && (!ui.onglets.length || e.onglet_source.some((o) => ui.onglets.includes(o)))
      && (!ui.region || e.region === ui.region)
      && (!q || haystack(e).includes(q)));
  }
  const activeCount = () => ui.epoques.length + ui.onglets.length + (ui.region ? 1 : 0) + (ui.q.trim() ? 1 : 0);

  /* ---------- Filtres ---------- */
  function renderFilters() {
    const count = (pred) => DATA.evenements.filter(pred).length;
    $("#fr-f-epoques").innerHTML = DATA.epoques.map((e) =>
      `<button type="button" class="fr-chip era-${e.id}" data-fr-f="epoques" data-val="${e.id}" aria-pressed="${ui.epoques.includes(e.id)}">${esc(e.label)} <small>${count((x) => x.epoque === e.id)}</small></button>`).join("");
    $("#fr-f-onglets").innerHTML = DATA.onglets.map((o) =>
      `<button type="button" class="fr-chip" data-fr-f="onglets" data-val="${o.id}" aria-pressed="${ui.onglets.includes(o.id)}">${esc(o.label)} <small>${count((x) => x.onglet_source.includes(o.id))}</small></button>`).join("");
    const sel = $("#fr-f-region");
    if (!sel.options.length) {
      const groups = [["metropole", "Métropole"], ["drom", "Outre-mer"]];
      sel.innerHTML = `<option value="">Toutes les régions</option>` + groups.map(([g, label]) => {
        const regs = DATA.regions.filter((r) => r.groupe === g);
        return regs.length ? `<optgroup label="${label}">${regs.map((r) => `<option value="${r.id}">${esc(r.nom)} (${count((x) => x.region === r.id)})</option>`).join("")}</optgroup>` : "";
      }).join("");
    }
    sel.value = ui.region;
    if ($("#fr-q").value !== ui.q) $("#fr-q").value = ui.q;
    const n = activeCount();
    $("#fr-reset").disabled = n === 0;
    $("#fr-reset").textContent = n ? `Réinitialiser (${n})` : "Réinitialiser";
    document.querySelectorAll("#fr-views [data-view]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.view === ui.view)));
  }

  /* ---------- Vue liste (verticale) ---------- */
  // V6 (Frise 2.0) : rendu à la demande. Chaque événement est d'abord une carte « légère »
  // (classe fr-lite) : même bouton, même nom accessible, même titre, date, contexte et badges,
  // donc même hauteur, recherche dans la page (Ctrl+F) et ordre de tabulation intacts. Seuls
  // l'icône SVG, le bouton 🔊 Écouter et le sélecteur d'onglets sont ajoutés quand la carte
  // approche de l'écran (IntersectionObserver), puis retirés quand elle s'en éloigne.
  const NEAR = "1000px 0px";   // marge d'approche (au-dessus et au-dessous de l'écran)
  const FULL_UNDER = 60;       // une liste filtrée plus courte est rendue complète d'emblée
  const FULL_FIRST = 12;       // les premières cartes sont complètes dès le premier affichage
  let io = null;
  function itemHtml(ev, lite) {
    const multi = ev.onglet_source.length > 1;
    const tabs = ev.onglet_source.map((t) => `<span class="fr-tab">${esc(ongletLabel(t))}</span>`).join(" "); // espace : « Régions Accueil » et non « RégionsAccueil » pour les aides techniques
    return `<li class="fr-item era-${ev.epoque}${lite ? " fr-lite" : ""}" id="fr-${ev.id}" data-audio-scope data-audio-key="frise:${ev.id}">
      <span class="fr-dot" aria-hidden="true"></span>
      <div class="fr-card"><div class="fr-main">
        <button type="button" class="fr-open" data-fr-open="${ev.id}" aria-label="${esc(ariaOf(ev))}"${multi ? ` aria-expanded="false"${lite ? "" : ` aria-controls="fr-ch-${ev.id}"`}` : ""}>
          <span class="fr-ico">${lite ? "" : iconOf(ev)}</span>
          <span class="fr-body">
            <span class="fr-title" data-speak>${esc(ev.titre)}</span>
            <span class="fr-date" data-speak data-speak-prefix="${ev.date.precision === "periode" ? "Période :" : ""}">${esc(ev.date_affichage)}</span>
          </span>
        </button>
        <div class="fr-extra">
          <span class="fr-ctx" data-speak>${esc(ev.contexte)}</span>
          <span class="fr-tabs">${tabs}${multi ? '<span class="fr-more" aria-hidden="true">▾</span>' : ""}</span>
        </div>
        <div class="fr-side">${!lite && window.HistoAudio ? window.HistoAudio.button() : ""}</div></div>
        ${multi && !lite ? chooserHtml(ev, `fr-ch-${ev.id}`, true) : ""}
      </div>
    </li>`;
  }
  // Complète une carte légère (sans toucher au bouton : le focus reste en place).
  function hydrate(li) {
    if (!li || !li.classList.contains("fr-lite")) return li;
    const ev = evById(li.id.slice(3));
    li.querySelector(".fr-ico").innerHTML = iconOf(ev);
    li.querySelector(".fr-side").innerHTML = window.HistoAudio ? window.HistoAudio.button() : "";
    if (ev.onglet_source.length > 1) {
      li.querySelector(".fr-card").insertAdjacentHTML("beforeend", chooserHtml(ev, `fr-ch-${ev.id}`, true));
      li.querySelector(".fr-open").setAttribute("aria-controls", `fr-ch-${ev.id}`);
    }
    li.classList.remove("fr-lite");
    return li;
  }
  // Allège une carte éloignée, sauf si elle a le focus, un sélecteur ouvert ou une lecture en cours.
  function dehydrate(li) {
    if (li.classList.contains("fr-lite") || li.contains(document.activeElement)) return;
    const ch = li.querySelector(".fr-choose");
    const ctl = li.querySelector("[data-audio-ctl]");
    if ((ch && !ch.hidden) || (ctl && ctl.dataset.state !== "idle")) return;
    li.querySelector(".fr-ico").innerHTML = "";
    li.querySelector(".fr-side").innerHTML = "";
    if (ch) { ch.remove(); li.querySelector(".fr-open").removeAttribute("aria-controls"); }
    li.classList.add("fr-lite");
  }
  const ensure = (id) => hydrate(document.getElementById("fr-" + id));
  function observe() {
    if (io) io.disconnect();
    io = null;
    const lites = document.querySelectorAll("#fr-list .fr-item");
    if (!document.querySelector("#fr-list .fr-lite") || !("IntersectionObserver" in window)) {
      document.querySelectorAll("#fr-list .fr-lite").forEach(hydrate); // navigateur sans IntersectionObserver : tout complet
      return;
    }
    io = new IntersectionObserver((entries) => entries.forEach((en) => (en.isIntersecting ? hydrate(en.target) : dehydrate(en.target))), { rootMargin: NEAR });
    lites.forEach((li) => io.observe(li));
  }
  function chooserHtml(ev, id, hidden) {
    return `<div class="fr-choose" id="${id}" role="group" aria-label="Ouvrir ${esc(ev.titre)} dans"${hidden ? " hidden" : ""}>
      ${ev.lien_fiche.map((l, i) => `<button type="button" class="fr-go" data-fr-go="${ev.id}" data-i="${i}">Voir dans ${esc(linkLabel(ev, i))}</button>`).join("")}
    </div>`;
  }

  function renderList(list) {
    const groups = DATA.epoques.map((e) => [e, list.filter((x) => x.epoque === e.id)]).filter(([, l]) => l.length);
    const lite = list.length > FULL_UNDER;
    const rank = new Map(list.map((ev, i) => [ev, i]));
    $("#fr-list").innerHTML = groups.map(([e, l]) => `<section class="fr-era era-${e.id}" aria-labelledby="fr-h-${e.id}">
        <h2 class="fr-era-h" id="fr-h-${e.id}" tabindex="-1">${esc(e.label)} <small>${l.length} événement${l.length > 1 ? "s" : ""}</small></h2>
        <ol class="fr-items">${l.map((ev) => itemHtml(ev, lite && rank.get(ev) >= FULL_FIRST)).join("")}</ol>
      </section>`).join("");
    observe();
  }

  /* ---------- Vue compacte (horizontale, zoomable) ---------- */
  // Un créneau par événement, rangés par ordre chronologique ; un écart marque chaque époque.
  // Les étiquettes alternent sur 4 rangées (2 au-dessus, 2 au-dessous de l'axe) : jamais de chevauchement.
  function renderCompact(list) {
    const slot = ZOOMS[ui.zoom];
    const GAP = slot * 1.5, PAD = 24, H = 300, AXIS = 150;
    let x = PAD, prevEra = null;
    const pts = list.map((ev, i) => {
      if (prevEra && ev.epoque !== prevEra) x += GAP;
      prevEra = ev.epoque;
      const p = { ev, x, lane: i % 4 };
      x += slot;
      return p;
    });
    const W = Math.max(x + PAD + slot * 3, 320);
    const bands = [];
    pts.forEach((p) => {
      const b = bands[bands.length - 1];
      if (b && b.era === p.ev.epoque) b.x2 = p.x;
      else bands.push({ era: p.ev.epoque, x1: p.x, x2: p.x });
    });
    const labelW = Math.min(slot * 4 - 10, 200);
    const svg = `<svg class="fr-axis" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" aria-hidden="true">
      ${bands.map((b) => `<rect class="fr-band era-${b.era}" x="${b.x1 - slot / 2}" y="0" width="${b.x2 - b.x1 + slot}" height="${H}"/>
        <text class="fr-band-t" x="${b.x1 - slot / 2 + 6}" y="${H - 8}">${esc(epoque(b.era).label)}</text>`).join("")}
      <line class="fr-axis-l" x1="${PAD / 2}" x2="${W - PAD / 2}" y1="${AXIS}" y2="${AXIS}"/>
    </svg>`;
    const LANES = [{ top: 8, up: true }, { top: AXIS + 22, up: false }, { top: 72, up: true }, { top: AXIS + 82, up: false }];
    const btns = pts.map((p) => {
      const L = LANES[p.lane];
      const stem = L.up ? AXIS - (L.top + 50) : L.top - AXIS;
      return `<button type="button" class="fr-pt era-${p.ev.epoque} ${L.up ? "up" : "down"}${selected === p.ev.id ? " sel" : ""}" data-fr-pick="${p.ev.id}"
        style="left:${p.x}px;top:${L.top}px;--w:${labelW}px;--stem:${stem}px" aria-label="${esc(ariaOfPt(p.ev))}" aria-pressed="${selected === p.ev.id}">
        <span class="fr-pt-l"><b>${esc(p.ev.date_affichage)}</b> ${esc(p.ev.titre)}</span>
      </button><span class="fr-pt-dot era-${p.ev.epoque}" style="left:${p.x}px;top:${AXIS}px" aria-hidden="true"></span>`;
    }).join("");
    $("#fr-track").style.width = W + "px";
    $("#fr-track").innerHTML = svg + btns;
    $("#fr-zoom-out").disabled = ui.zoom === 0;
    $("#fr-zoom-in").disabled = ui.zoom === ZOOMS.length - 1;
    renderDetail();
  }

  function renderDetail() {
    const box = $("#fr-detail");
    const ev = selected && evById(selected);
    if (!ev || !filtered().includes(ev)) { box.hidden = true; box.innerHTML = ""; return; }
    box.hidden = false;
    box.className = `fr-detail era-${ev.epoque}`;
    box.innerHTML = `<div class="fr-card" data-audio-scope data-audio-key="frise:${ev.id}">
        <div class="fr-detail-head"><span class="fr-ico">${iconOf(ev)}</span>
          <div class="fr-body"><span class="fr-title" data-speak>${esc(ev.titre)}</span>
          <span class="fr-date" data-speak>${esc(ev.date_affichage)}</span></div>
          <div class="fr-side">${window.HistoAudio ? window.HistoAudio.button() : ""}</div></div>
        <p class="fr-ctx full" data-speak>${esc(ev.contexte)}</p>
        ${chooserHtml(ev, "fr-detail-ch", false)}
      </div>`;
  }

  /* ---------- Sauter à une époque (V6-suite) ---------- */
  // Un saut, pas un filtre : la liste reste entière, la page (ou la frise horizontale) défile
  // jusqu'au bloc de l'époque. Une époque absente de la liste filtrée est désactivée.
  function renderJump(list) {
    const has = new Set(list.map((e) => e.epoque));
    const compact = ui.view === "compacte";
    $("#fr-jump").innerHTML = DATA.epoques.map((e) =>
      `<button type="button" class="fr-jbtn era-${e.id}" data-fr-jump="${e.id}"${has.has(e.id) ? "" : " disabled"} aria-label="${esc(e.label)} : aller ${compact ? "au début de l'époque dans la frise horizontale" : "au début de l'époque dans la liste"}">${esc(e.label)}</button>`).join("");
  }
  function jump(id) {
    const smooth = matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";
    if (ui.view === "compacte") {
      const pt = document.querySelector(`#fr-track .fr-pt.era-${id}`);
      if (!pt) return;
      const wrap = $("#fr-track-wrap");
      wrap.scrollTo({ left: Math.max(0, pt.offsetLeft - 24), behavior: smooth });
      pt.focus({ preventScroll: true });
      return;
    }
    const h = document.getElementById("fr-h-" + id);
    if (!h) return;
    const sec = h.closest(".fr-era");
    // Saut immédiat : les cartes hors écran ont une hauteur estimée (content-visibility) et
    // prennent leur vraie hauteur en s'affichant ; on recale donc sur le bloc pendant quelques
    // images, jusqu'à ce qu'il ne bouge plus.
    let tries = 0;
    const settle = () => {
      const top = sec.getBoundingClientRect().top;
      if (Math.abs(top) > 1) window.scrollTo(0, top + window.scrollY);
      if (Math.abs(top) > 1 && ++tries < 12) requestAnimationFrame(settle);
    };
    settle();
    h.focus({ preventScroll: true });
  }

  /* ---------- Rendu ---------- */
  function render() {
    renderFilters();
    const list = filtered();
    renderJump(list);
    const compact = ui.view === "compacte";
    $("#fr-list").hidden = compact;
    $("#fr-compact").hidden = !compact;
    $("#fr-empty").hidden = list.length > 0;
    $("#fr-count").textContent = `${list.length} événement${list.length > 1 ? "s" : ""} sur ${DATA.evenements.length}`;
    if (window.HistoAudio) window.HistoAudio.stop();
    if (compact) { if (io) io.disconnect(); io = null; $("#fr-list").innerHTML = ""; renderCompact(list); }
    else { $("#fr-track").innerHTML = ""; renderList(list); }
  }

  /* ---------- Ouverture d'une fiche ---------- */
  function go(ev, i) {
    returnTo = { id: ev.id, y: window.scrollY, x: $("#fr-track-wrap").scrollLeft, i };
    api.openFiche(ev.lien_fiche[i], back);
  }
  function back() {
    open(api, { restore: true });
  }

  /* ---------- Entrée ---------- */
  function open(appApi, opts = {}) {
    api = appApi;
    return load().then(() => {
      $("#frise-error").hidden = true;
      // Depuis une fiche Personnage : vue Liste, filtres levés si l'événement est masqué.
      const focus = opts.focus && evById(opts.focus);
      if (focus) {
        if (!filtered().includes(focus)) { ui.epoques = []; ui.onglets = []; ui.region = ""; saveUi(); }
        ui.view = "liste";
      }
      if (focus || !opts.restore || !$("#fr-list").innerHTML && !$("#fr-track").innerHTML) render();
      api.show("frise-screen");
      if (focus) {
        const li = ensure(focus.id);
        if (li) {
          document.querySelectorAll(".fr-focus").forEach((x) => x.classList.remove("fr-focus"));
          li.classList.add("fr-focus");
          // Comme pour « Aller à » : les cartes au-dessus ont une hauteur estimée (content-visibility),
          // on recentre l'événement pendant quelques images, jusqu'à ce qu'il ne bouge plus (V7-quinquies).
          let tries = 0;
          const settle = () => {
            const r = li.getBoundingClientRect(), d = r.top + r.height / 2 - window.innerHeight / 2;
            if (Math.abs(d) > 1) window.scrollTo(0, window.scrollY + d);
            if (Math.abs(d) > 1 && ++tries < 12) requestAnimationFrame(settle);
          };
          settle();
          const btn = li.querySelector(".fr-open");
          if (btn) btn.focus({ preventScroll: true });
        }
      }
      if (opts.restore && returnTo) {
        const r = returnTo;
        if (ui.view !== "compacte") ensure(r.id);
        window.scrollTo(0, r.y);
        $("#fr-track-wrap").scrollLeft = r.x;
        const target = ui.view === "compacte"
          ? document.querySelector(`#fr-detail [data-fr-go][data-i="${r.i}"]`) || document.querySelector(`[data-fr-pick="${r.id}"]`)
          : document.querySelector(`#fr-ch-${r.id}:not([hidden]) [data-i="${r.i}"]`) || document.querySelector(`#fr-${r.id} .fr-open`);
        if (target) target.focus({ preventScroll: true });
      }
    }).catch(() => {
      loading = null;
      $("#frise-error").hidden = false;
      api.show("frise-screen");
    });
  }

  document.addEventListener("click", (e) => {
    if (!DATA || $("#frise-screen").hidden) return;
    const f = e.target.closest("[data-fr-f]");
    if (f) {
      const arr = ui[f.dataset.frF], v = f.dataset.val, k = arr.indexOf(v);
      if (k >= 0) arr.splice(k, 1); else arr.push(v);
      saveUi(); render(); return;
    }
    const o = e.target.closest("[data-fr-open]");
    if (o) {
      const ev = evById(o.dataset.frOpen);
      if (ev.onglet_source.length === 1) { go(ev, 0); return; }
      ensure(ev.id);
      const ch = document.getElementById("fr-ch-" + ev.id);
      const opened = ch.hidden;
      ch.hidden = !opened;
      o.setAttribute("aria-expanded", String(opened));
      if (opened) ch.querySelector("button").focus();
      return;
    }
    const g = e.target.closest("[data-fr-go]");
    if (g) { go(evById(g.dataset.frGo), Number(g.dataset.i)); return; }
    const p = e.target.closest("[data-fr-pick]");
    if (p) {
      selected = p.dataset.frPick;
      document.querySelectorAll("[data-fr-pick]").forEach((b) => { const on = b === p; b.classList.toggle("sel", on); b.setAttribute("aria-pressed", String(on)); });
      if (window.HistoAudio) window.HistoAudio.stop();
      renderDetail();
      const d = $("#fr-detail");
      if (d.getBoundingClientRect().bottom > window.innerHeight - 70) d.scrollIntoView({ block: "end", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
      return;
    }
    const j = e.target.closest("[data-fr-jump]");
    if (j) { jump(j.dataset.frJump); return; }
    const v = e.target.closest("#fr-views [data-view]");
    if (v) { ui.view = v.dataset.view; saveUi(); render(); return; }
  });
  document.addEventListener("focusin", (e) => {
    const li = e.target.closest && e.target.closest("#fr-list .fr-lite");
    if (!li) return;
    hydrate(li);
    for (const k of ["previousElementSibling", "nextElementSibling"]) { const n = li[k]; if (n) hydrate(n); }
  });
  $("#fr-f-region").addEventListener("change", (e) => { ui.region = e.target.value; saveUi(); render(); });
  $("#fr-q").addEventListener("input", (e) => { ui.q = e.target.value; saveUi(); render(); });
  $("#fr-q").addEventListener("keydown", (e) => { if (e.key === "Escape" && e.target.value) { e.stopPropagation(); e.target.value = ""; ui.q = ""; saveUi(); render(); } });
  $("#fr-reset").addEventListener("click", () => { ui.epoques = []; ui.onglets = []; ui.region = ""; ui.q = ""; saveUi(); render(); $("#fr-count").focus(); });
  function zoom(d) {
    const wrap = $("#fr-track-wrap");
    const center = (wrap.scrollLeft + wrap.clientWidth / 2) / ZOOMS[ui.zoom];
    ui.zoom = Math.max(0, Math.min(ZOOMS.length - 1, ui.zoom + d));
    saveUi(); renderCompact(filtered());
    wrap.scrollLeft = center * ZOOMS[ui.zoom] - wrap.clientWidth / 2;
  }
  $("#fr-zoom-in").addEventListener("click", () => zoom(1));
  $("#fr-zoom-out").addEventListener("click", () => zoom(-1));
  // Pincer pour zoomer dans la vue compacte (deux doigts)
  (() => {
    let d0 = null;
    const wrap = $("#fr-track-wrap");
    const dist = (t) => Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY);
    wrap.addEventListener("touchstart", (e) => { d0 = e.touches.length === 2 ? dist(e.touches) : null; }, { passive: true });
    wrap.addEventListener("touchmove", (e) => {
      if (d0 == null || e.touches.length !== 2) return;
      const r = dist(e.touches) / d0;
      if (r > 1.35 || r < 0.74) { zoom(r > 1 ? 1 : -1); d0 = dist(e.touches); }
    }, { passive: true });
  })();

  return { open, _data: () => DATA, _ui: () => ui, _hydrateAll: () => document.querySelectorAll("#fr-list .fr-lite").forEach(hydrate) };
})();

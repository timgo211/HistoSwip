/* HistoSwip — section Lieux de mémoire (lot 4). Accès : tuile « Lieux de mémoire » de l'Accueil
   (la barre du bas reste à 5 onglets), liens croisés depuis les batailles et les personnages.
   Écran 1 : grille de vignettes, filtres époque, type et région, recherche par nom.
   Écran 2 : fiche (photo, récit en étapes sourcées, audio, points débattus, liens croisés).
   Données : data/lieux.json (généré par tools/build-lieux.mjs). Les 34 lieux complets sont dans la frise (lots V5 et V7-quater), avec un bouton « Voir dans la frise » (V7-quinquies) ; les fiches courtes n'y sont pas.
   Lot V7-suite : fiches courtes (tableau `courtes`) dans la même grille, marquées « Fiche courte » ;
   leur fiche n'a pas de récit en étapes ni d'écoute continue (seulement le nom et les dates à l'oral).
   Couleurs : uniquement les variables de theme.css (clair et sombre). */
window.HistoLieux = (() => {
  "use strict";

  const $ = (sel) => document.querySelector(sel);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const E = () => window.HistoEpoques;
  const UI_KEY = "histoswip-lieux-ui";

  let DATA = null;
  let loading = null;
  let api = null;
  let cur = null; // fiche ouverte : { l, back }
  let listY = 0;
  const ui = loadUi();

  function loadUi() {
    const def = { epoques: [], types: [], region: "", q: "" };
    try { return Object.assign(def, JSON.parse(sessionStorage.getItem(UI_KEY)) || {}); } catch (e) { return def; }
  }
  function saveUi() {
    try { sessionStorage.setItem(UI_KEY, JSON.stringify(ui)); } catch (e) { /* navigation privée */ }
  }

  const load = () => loading || (loading = fetch("data/lieux.json")
    .then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then((d) => { DATA = d; return d; }));

  // Fiches complètes puis fiches courtes (V7-suite) : la grille, les filtres et l'ouverture d'une
  // fiche les prennent toutes ; les liens croisés (batailles, personnages) et le hasard, seulement
  // les fiches complètes (DATA.lieux).
  const all = () => DATA.lieux.concat(DATA.courtes || []);
  const byId = (id) => all().find((l) => l.id === id);
  const typeLabel = (id) => (DATA.types.find((t) => t.id === id) || { label: id }).label;
  const norm = (s) => String(s).normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
  const where = (l) => (l.dept ? `${l.dept.nom} (${l.dept.code})` : l.region.nom);
  const regionsList = () => {
    const m = new Map();
    all().forEach((l) => m.set(l.region.id, l.region.nom));
    return [...m].sort((a, b) => a[1].localeCompare(b[1], "fr"));
  };

  // Photo (locale ou Wikimedia) ou schéma SVG d'un édifice (dernier recours, jamais d'IA).
  function photoHtml(l, { lazy = true } = {}) {
    const c = l.photo;
    if (c.statut === "svg" || !c.src) {
      return `<svg class="li-schema" viewBox="0 0 160 100" role="img" aria-label="${esc(c.alt)}"><rect width="160" height="100"/><path d="M30 82 H130 M40 82 V50 M60 82 V50 M80 82 V50 M100 82 V50 M120 82 V50 M34 50 H126 L80 22 Z"/></svg>`;
    }
    const size = c.largeur && c.hauteur ? ` width="${c.largeur}" height="${c.hauteur}"` : "";
    return `<img src="${esc(c.src)}" alt="${esc(c.alt)}"${size} ${lazy ? 'loading="lazy"' : 'loading="eager"'} decoding="async"${c.statut === "externe" ? ' referrerpolicy="no-referrer"' : ""}>`;
  }

  /* ---------- Écran 1 : la grille ---------- */
  function matches(l) {
    return (!ui.epoques.length || ui.epoques.includes(l.epoque))
      && (!ui.types.length || ui.types.includes(l.type))
      && (!ui.region || l.region.id === ui.region)
      && (!ui.q || norm(`${l.nom} ${l.commune} ${where(l)}`).includes(norm(ui.q)));
  }
  const nFilters = () => ui.epoques.length + ui.types.length + (ui.region ? 1 : 0) + (ui.q ? 1 : 0);
  function renderFilters() {
    const count = (fn) => all().filter(fn).length;
    $("#li-f-epoques").innerHTML = E().list().map((e) => {
      const n = count((l) => l.epoque === e.id);
      return `<button type="button" class="chip era-${e.id}" data-li-f="epoques" data-val="${e.id}" aria-pressed="${ui.epoques.includes(e.id)}"${n ? "" : " disabled"}>${esc(e.label)} <small>${n}</small></button>`;
    }).join("");
    $("#li-f-types").innerHTML = DATA.types.map((t) => {
      const n = count((l) => l.type === t.id);
      return `<button type="button" class="chip" data-li-f="types" data-val="${t.id}" aria-pressed="${ui.types.includes(t.id)}"${n ? "" : " disabled"}>${esc(t.label)} <small>${n}</small></button>`;
    }).join("");
    $("#li-region").innerHTML = `<option value="">Toutes les régions (${all().length})</option>`
      + regionsList().map(([id, nom]) => `<option value="${id}"${ui.region === id ? " selected" : ""}>${esc(nom)} (${count((l) => l.region.id === id)})</option>`).join("");
    $("#li-reset").hidden = !nFilters();
    $("#li-q").value = ui.q;
  }
  function renderGrid() {
    const tous = all();
    const list = tous.filter(matches);
    const nc = (DATA.courtes || []).length;
    $("#li-count").textContent = list.length === tous.length
      ? `${tous.length} lieux de mémoire${nc ? ` (dont ${nc} fiches courtes)` : ""}`
      : `${list.length} résultat${list.length > 1 ? "s" : ""} sur ${tous.length}`;
    $("#li-empty").hidden = list.length > 0;
    $("#li-grid").innerHTML = list.map((l) => `<li>
      <button type="button" class="li-card era-${l.epoque}" data-li="${l.id}" aria-label="${esc(`${l.nom}, ${l.commune.replace(/ \(.*\)$/, "")} · ${l.dept ? l.dept.nom : l.region.nom}, ${E().label(l.epoque)}${l.courte ? ", fiche courte" : ""}, ${where(l)}`)}">
        <span class="li-thumb" aria-hidden="true">${photoHtml(l)}</span>
        <span class="li-name">${esc(l.nom)}</span>
        <span class="li-where">${esc(l.commune.replace(/ \(.*\)$/, ""))} · ${esc(l.dept ? l.dept.nom : l.region.nom)}</span>
        <span class="pe-era">${esc(E().label(l.epoque))}</span>${l.courte ? '\n        <span class="li-short">Fiche courte</span>' : ""}
      </button></li>`).join("");
  }
  function renderBrowse() {
    renderFilters();
    renderGrid();
  }
  function openList(opts = {}) {
    return load().then(() => {
      $("#lieux-error").hidden = true;
      renderBrowse();
      api.show("lieux-screen");
      if (opts.restore) {
        window.scrollTo(0, listY);
        const b = cur && document.querySelector(`[data-li="${cur.l.id}"]`);
        if (b) b.focus({ preventScroll: true });
      }
    }).catch(() => {
      loading = null;
      $("#lieux-error").hidden = false;
      api.show("lieux-screen");
    });
  }

  /* ---------- Écran 2 : la fiche ---------- */
  function srcRefs(l, keys) {
    return keys.map((k) => {
      const i = Object.keys(l.sources).indexOf(k) + 1;
      return `<a href="#li-src-${k}" class="pe-ref" aria-label="[${i}] Source : ${esc(l.sources[k].label)}">[${i}]</a>`;
    }).join(" ");
  }
  const linkBtn = (attr, val, title, sub) => `<button type="button" class="pe-link" ${attr}="${esc(val)}"><b>${esc(title)}</b><small>${esc(sub)}</small></button>`;
  // Lot V7 : construction, période ou inauguration, avec ses sources (numéros de la liste
  // « Sources ») ; si les sources divergent, les deux valeurs sont affichées.
  function builtHtml(l) {
    const c = l.construction;
    if (!c) return "";
    return `<div class="li-built">
          <p class="li-built-main"><span class="li-built-k">${esc(c.libelle)}</span> <span class="li-built-v">${esc(c.valeur)}</span> <span class="li-built-src">${srcRefs(l, c.sources)}</span></p>
          ${c.precision ? `<p class="li-built-note">Précision : ${esc(c.precision)}.</p>` : ""}
          ${c.divergence ? `<p class="li-built-note"><span aria-hidden="true">⚖️ </span>Les sources diffèrent : ${esc(c.divergence)}.</p>` : ""}
        </div>`;
  }
  function renderFiche(l) {
    const c = l.photo;
    const credit = c.statut === "svg"
      ? esc(c.legende)
      : `${esc(c.legende)}. <a href="${esc(c.page)}" target="_blank" rel="noopener">Wikimedia Commons</a>`;
    $("#li-era").className = `bat-era era-${l.epoque}`;
    $("#li-era").textContent = E().label(l.epoque);
    $("#li-head").className = `li-head era-${l.epoque}`;
    $("#li-head").innerHTML = `
      <figure class="li-fig">${photoHtml(l, { lazy: false })}
        <figcaption>${credit}${c.statut === "externe" ? ' <span class="pe-warn">⚠️ À VÉRIFIER : image servie depuis Wikimedia</span>' : ""}</figcaption>
      </figure>
      <div class="li-id">
        <h1 id="li-name" tabindex="-1">${esc(l.nom)}</h1>
        <p class="li-loc">📍 ${esc(l.commune)}, ${esc(where(l))}, ${esc(l.region.nom)}</p>
        ${l.courte ? "" : `<p class="pe-life">${esc(l.dates)}${l.datesSources ? ` <span class="li-built-src">${srcRefs(l, l.datesSources)}</span>` : ""}</p>`}
        ${builtHtml(l)}
        <p class="pe-tags"><span class="pe-tag">${esc(typeLabel(l.type))}</span>${l.courte ? ' <span class="pe-tag li-short-tag">Fiche courte</span>' : ""}</p>
      </div>`;

    if (l.courte) { renderCourte(l); return; }
    const steps = l.etapes.map((s, i) => `<li class="pe-step">
        <span class="pe-num" aria-hidden="true">${i + 1}</span>
        <div><h3 data-speak>${esc(s.titre)}</h3><p data-speak>${esc(s.texte)}</p>
        <p class="pe-srcline">Sources : ${srcRefs(l, s.sources)}</p></div></li>`).join("");
    $("#li-story").innerHTML = `
      <div class="pe-story-head"><h2 class="reg-h3">Récit</h2>${window.HistoAudio ? window.HistoAudio.button() : ""}</div>
      <span class="visually-hidden" data-speak>${esc(`${l.nom}, ${l.commune}. ${l.dates}.`)}</span>
      <ol class="pe-steps">${steps}</ol>`;
    $("#li-story").dataset.audioKey = "lieu:" + l.id;

    const block = (title, body) => `<div class="tip-block"><p class="tip-k">${title}</p>${body}</div>`;
    const links = [];
    const reg = [linkBtn("data-li-lien", l.regionsLien, "Voir dans Régions", l.dept ? `${l.dept.nom} (${l.dept.code}), ${l.region.nom}` : l.region.nom)];
    (l.deptsLies || []).forEach((d) => reg.push(linkBtn("data-li-lien", d.lien, `Voir dans Régions : ${d.nom}`, `${d.nom} (${d.code})`)));
    l.liens.forEach((x) => reg.push(linkBtn("data-li-lien", x.lien, x.label, x.lien.startsWith("accueil-") ? "Onglet Accueil" : "Onglet Régions")));
    links.push(block("📍 Régions", `<div class="pe-links">${reg.join("")}</div>`));
    if (l.batailles.length) links.push(block("⚔️ Batailles", `<div class="pe-links">${l.batailles.map((b) =>
      linkBtn("data-li-battle", b.id, b.nom, `${b.date} · ${b.role}`)).join("")}</div>`));
    if (l.personnages.length) links.push(block("👤 Personnages", `<div class="pe-links">${l.personnages.map((p) =>
      linkBtn("data-li-perso", p.id, p.nom, p.role)).join("")}</div>`));
    // Lot V7-quinquies : comme sur les fiches Personnages, un bouton ouvre la frise sur l'événement du lieu.
    if (l.friseLien) links.push(block("🕰️ Frise", `<div class="pe-links"><button type="button" class="pe-link" data-li-frise="${l.friseLien.id}"><b>Voir dans la frise</b><small>${esc(l.friseLien.affichage)}</small></button></div>`));

    $("#li-details").innerHTML = `<section class="map-tip pe-block" aria-label="Liens et sources">
      ${links.join("")}
      ${l.incertitudes.length ? block("⚠️ Points incertains ou débattus", `<ul class="tip-list">${l.incertitudes.map((u) => `<li>${esc(u)}</li>`).join("")}</ul>`) : ""}
      ${block("Sources", `<ol class="tip-list pe-sources">${Object.entries(l.sources).map(([k, s]) =>
        `<li id="li-src-${k}">${s.url ? `<a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.label)}</a>` : esc(s.label)}</li>`).join("")}</ol>
        <p class="tip-note">Photo : ${c.statut === "svg" ? "schéma dessiné pour l'app." : `${esc(c.fichier)}, ${esc(c.auteur)}, ${esc(c.licence)}.`}</p>`)}
      ${l.bibliographie && l.bibliographie.length ? block("Pour aller plus loin (bibliographie indicative, non consultée)", `<ul class="tip-list pe-biblio">${l.bibliographie.map((b) => `<li>${esc(b)}</li>`).join("")}</ul><p class="tip-note">Ouvrages proposés au lecteur : ils n'ont pas été consultés pour rédiger la fiche et ne sont pas des sources.</p>`) : ""}
    </section>`;
  }

  // Lot V7-suite : fiche courte (pas de récit). « En bref » est lu par le bouton 🔊 (nom et dates) ;
  // puis la carte d'origine, la série du département dans Régions, la notice POP et les sources.
  function renderCourte(l) {
    const c = l.photo, k = l.construction;
    const say = `${l.nom}, à ${l.commune}, ${l.dept ? l.dept.nom : l.region.nom}. ${k.libelle} : ${k.valeur}.`;
    $("#li-story").innerHTML = `
      <div class="pe-story-head"><h2 class="reg-h3">En bref</h2>${window.HistoAudio ? window.HistoAudio.button() : ""}</div>
      <p class="li-brief" data-speak>${esc(say)}</p>
      <p class="tip-note">Fiche courte : ce bâtiment est cité dans ${l.cartes.length > 1 ? "des cartes" : "une carte"} de l'app. Elle donne ses dates de construction et ses sources, sans récit en étapes.</p>`;
    $("#li-story").dataset.audioKey = "lieu:" + l.id;
    const block = (title, body) => `<div class="tip-block"><p class="tip-k">${title}</p>${body}</div>`;
    const cites = l.cartes.map((x) => linkBtn("data-li-lien", x.lien, x.titre, `Carte d'origine · onglet ${x.onglet}`));
    const reg = [linkBtn("data-li-lien", l.regionsLien, "Voir dans Régions", l.dept ? `${l.dept.nom} (${l.dept.code}), ${l.region.nom}` : l.region.nom)];
    $("#li-details").innerHTML = `<section class="map-tip pe-block" aria-label="Liens et sources">
      ${block("🃏 Cité dans", `<div class="pe-links">${cites.join("")}</div>`)}
      ${block("📍 Régions", `<div class="pe-links">${reg.join("")}</div>`)}
      ${l.pop ? block("🏛️ Monument historique", `<p class="li-pop"><a href="${esc(l.pop.url)}" target="_blank" rel="noopener">Notice Mérimée ${esc(l.pop.id)} sur POP, la plateforme ouverte du patrimoine (ministère de la Culture)</a></p>`) : ""}
      ${block("Sources", `<ol class="tip-list pe-sources">${Object.entries(l.sources).map(([key, s]) =>
        `<li id="li-src-${key}"><a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.label)}</a></li>`).join("")}</ol>
        <p class="tip-note">Photo : ${c.statut === "svg" ? "schéma dessiné pour l'app." : `${esc(c.fichier)}, ${esc(c.auteur)}, ${esc(c.licence)}.`}</p>`)}
    </section>`;
  }
  const ecouteCtl = () => document.querySelector('[data-ecoute="lieu"]');

  function openFiche(id, opts = {}) {
    return load().then(() => {
      const l = byId(id);
      if (!l) return openList();
      if (!opts.back && !$("#lieux-screen").hidden) listY = window.scrollY;
      cur = { l, back: opts.back || null };
      renderFiche(l);
      api.show("lieu-screen");
      $("#li-name").focus({ preventScroll: true });
      if (window.HistoAudio) window.HistoAudio.arrive($("#li-story"));
      // Écoute continue (V4.2) : « ▶️ Écouter tout » lit les étapes une à une.
      // Fiche courte (V7-suite) : pas d'écoute continue, le bouton est masqué.
      if (ecouteCtl()) ecouteCtl().hidden = !!l.courte;
      if (window.HistoEcoute) {
        if (l.courte) window.HistoEcoute.detach();
        else window.HistoEcoute.attach(window.HistoEcoute.story("lieu", $("#li-story")));
      }
    });
  }
  function closeFiche() {
    if (window.HistoAudio) window.HistoAudio.stop();
    if (window.HistoEcoute) window.HistoEcoute.stop();
    if (cur && cur.back) { const b = cur.back; cur.back = null; b(); return; }
    openList({ restore: true });
  }
  const reopen = () => { const id = cur && cur.l.id; const back = cur && cur.back; return () => openFiche(id, { back }); };

  /* ---------- Événements ---------- */
  document.addEventListener("click", (e) => {
    if (!DATA) return;
    if (!$("#lieux-screen").hidden) {
      const f = e.target.closest("[data-li-f]");
      if (f) {
        const arr = ui[f.dataset.liF], v = f.dataset.val, k = arr.indexOf(v);
        if (k >= 0) arr.splice(k, 1); else arr.push(v);
        saveUi(); renderBrowse();
        const again = document.querySelector(`[data-li-f="${f.dataset.liF}"][data-val="${v}"]`);
        if (again) again.focus();
        return;
      }
      const c = e.target.closest("[data-li]");
      if (c) { listY = window.scrollY; openFiche(c.dataset.li); }
      return;
    }
    if (!$("#lieu-screen").hidden) {
      const b = e.target.closest("[data-li-battle]");
      if (b) { api.openBattle(b.dataset.liBattle, reopen()); return; }
      const p = e.target.closest("[data-li-perso]");
      if (p) { api.openLien("personnage-" + p.dataset.liPerso, reopen()); return; }
      const l = e.target.closest("[data-li-lien]");
      if (l) { api.openLien(l.dataset.liLien, reopen()); return; }
      const fr = e.target.closest("[data-li-frise]");
      if (fr) { api.openFrise(fr.dataset.liFrise); return; }
      const r = e.target.closest("#li-details .pe-ref, #li-story .pe-ref, #li-head .pe-ref");
      if (r) {
        e.preventDefault();
        const t = document.querySelector(r.getAttribute("href"));
        if (t) { t.scrollIntoView({ block: "center" }); t.classList.add("pe-hl"); setTimeout(() => t.classList.remove("pe-hl"), 1600); }
      }
    }
  });
  $("#li-q").addEventListener("input", (e) => { ui.q = e.target.value.trim(); saveUi(); renderGrid(); $("#li-reset").hidden = !nFilters(); });
  $("#li-region").addEventListener("change", (e) => { ui.region = e.target.value; saveUi(); renderBrowse(); });
  $("#li-reset").addEventListener("click", () => { ui.epoques = []; ui.types = []; ui.region = ""; ui.q = ""; saveUi(); renderBrowse(); $("#li-count").focus(); });
  $("#close-lieux").addEventListener("click", () => api.goHome());
  $("#close-lieu").addEventListener("click", closeFiche);

  /* ---------- Entrées publiques ---------- */
  function init(appApi) { api = appApi; }
  // Pour la fiche d'une bataille ou d'un personnage : lieux qui y sont liés.
  function forBattle(id) { return load().then(() => DATA.lieux.filter((l) => l.batailles.some((b) => b.id === id))); }
  function forPersonnage(id) { return load().then(() => DATA.lieux.filter((l) => l.personnages.some((p) => p.id === id))); }
  function count() { return load().then(() => DATA.lieux.length); }

  return { init, open: openList, openFiche, forBattle, forPersonnage, count, photoHtml, _data: () => DATA, _ui: () => ui };
})();

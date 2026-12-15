/* HistoSwip — section Personnages (lot 3). Accès : tuile « Personnages » de l'Accueil
   (la barre du bas reste à 5 onglets), liens croisés depuis les batailles et la frise.
   Écran 1 : grille de vignettes, filtres époque et type, recherche par nom.
   Écran 2 : fiche (portrait, récit en étapes sourcées, audio, points débattus, liens).
   Données : data/personnages.json (généré par tools/build-personnages.mjs).
   Couleurs : uniquement les variables de theme.css (clair et sombre). */
window.HistoPersonnages = (() => {
  "use strict";

  const $ = (sel) => document.querySelector(sel);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const E = () => window.HistoEpoques;
  const UI_KEY = "histoswip-personnages-ui";

  let DATA = null;
  let loading = null;
  let api = null;
  let cur = null; // fiche ouverte : { p, back }
  let listY = 0;
  const ui = loadUi();

  function loadUi() {
    const def = { epoques: [], types: [], q: "" };
    try { return Object.assign(def, JSON.parse(sessionStorage.getItem(UI_KEY)) || {}); } catch (e) { return def; }
  }
  function saveUi() {
    try { sessionStorage.setItem(UI_KEY, JSON.stringify(ui)); } catch (e) { /* navigation privée */ }
  }

  const load = () => loading || (loading = fetch("data/personnages.json")
    .then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then((d) => { DATA = d; return d; }));

  const byId = (id) => DATA.personnages.find((p) => p.id === id);
  const typeLabel = (id) => (DATA.types.find((t) => t.id === id) || { label: id }).label;
  const norm = (s) => String(s).normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
  const initials = (nom) => nom.replace(/^L'homme de /, "").split(/[\s-]+/).filter((w) => /^[A-ZÀ-Ý]/.test(w)).slice(0, 2).map((w) => w[0]).join("");

  // Portrait : image (locale ou Wikimedia) ou médaillon SVG aux initiales.
  // initiales:false (vignette de la grille) : le bouton porte déjà le nom ; des lettres visibles
  // absentes de son nom accessible feraient échouer la règle axe label-content-name-mismatch.
  function portraitHtml(p, { lazy = true, cls = "", initiales = true } = {}) {
    const c = p.portrait;
    if (c.statut === "svg" || !c.src) {
      const txt = initiales ? `<text x="30" y="36" text-anchor="middle">${esc(initials(p.nom))}</text>` : "";
      return `<svg class="pe-medal ${cls}" viewBox="0 0 60 75" role="img" aria-label="${esc(c.alt)}"><rect width="60" height="75" rx="6"/><circle cx="30" cy="30" r="17"/>${txt}<path d="M8 75 C10 56 50 56 52 75Z"/></svg>`;
    }
    const size = c.largeur && c.hauteur ? ` width="${c.largeur}" height="${c.hauteur}"` : "";
    return `<img class="${cls}" src="${esc(c.src)}" alt="${esc(c.alt)}"${size} ${lazy ? 'loading="lazy"' : 'loading="eager"'} decoding="async"${c.statut === "externe" ? ' referrerpolicy="no-referrer"' : ""}>`;
  }

  /* ---------- Écran 1 : la grille ---------- */
  function matches(p) {
    return (!ui.epoques.length || ui.epoques.includes(p.epoque))
      && (!ui.types.length || ui.types.some((t) => p.types.includes(t)))
      && (!ui.q || norm(`${p.nom} ${p.nomComplet}`).includes(norm(ui.q)));
  }
  function renderFilters() {
    const count = (fn) => DATA.personnages.filter(fn).length;
    $("#pe-f-epoques").innerHTML = E().list().map((e) => {
      const n = count((p) => p.epoque === e.id);
      return `<button type="button" class="chip era-${e.id}" data-pe-f="epoques" data-val="${e.id}" aria-pressed="${ui.epoques.includes(e.id)}"${n ? "" : " disabled"}>${esc(e.label)} <small>${n}</small></button>`;
    }).join("");
    $("#pe-f-types").innerHTML = DATA.types.map((t) => {
      const n = count((p) => p.types.includes(t.id));
      return `<button type="button" class="chip" data-pe-f="types" data-val="${t.id}" aria-pressed="${ui.types.includes(t.id)}"${n ? "" : " disabled"}>${esc(t.label)} <small>${n}</small></button>`;
    }).join("");
    const n = ui.epoques.length + ui.types.length + (ui.q ? 1 : 0);
    $("#pe-reset").hidden = !n;
    $("#pe-q").value = ui.q;
  }
  function renderGrid() {
    const list = DATA.personnages.filter(matches);
    const nb = DATA.personnages.filter((p) => !p.representant).length;
    $("#pe-count").textContent = list.length === DATA.personnages.length
      ? `${nb} personnages et 1 figure de la Préhistoire`
      : `${list.length} résultat${list.length > 1 ? "s" : ""} sur ${DATA.personnages.length}`;
    $("#pe-empty").hidden = list.length > 0;
    $("#pe-grid").innerHTML = list.map((p) => `<li>
      <button type="button" class="pe-card era-${p.epoque}" data-pe="${p.id}" aria-label="${esc(`${p.nom}, ${p.dates}, ${E().label(p.epoque)}, ${p.role}`)}">
        <span class="pe-thumb" aria-hidden="true">${portraitHtml(p, { initiales: false })}</span>
        <span class="pe-name">${esc(p.nom)}</span>
        <span class="pe-dates">${esc(p.dates)}</span>
        <span class="pe-era">${esc(E().label(p.epoque))}</span>
      </button></li>`).join("");
  }
  function renderBrowse() {
    renderFilters();
    renderGrid();
  }
  function openList(opts = {}) {
    return load().then(() => {
      $("#personnages-error").hidden = true;
      renderBrowse();
      api.show("personnages-screen");
      if (opts.restore) {
        window.scrollTo(0, listY);
        const b = cur && document.querySelector(`[data-pe="${cur.p.id}"]`);
        if (b) b.focus({ preventScroll: true });
      }
    }).catch(() => {
      loading = null;
      $("#personnages-error").hidden = false;
      api.show("personnages-screen");
    });
  }

  /* ---------- Écran 2 : la fiche ---------- */
  function srcRefs(p, keys) {
    return keys.map((k) => {
      const i = Object.keys(p.sources).indexOf(k) + 1;
      return `<a href="#pe-src-${k}" class="pe-ref" aria-label="[${i}] Source : ${esc(p.sources[k].label)}">[${i}]</a>`;
    }).join(" ");
  }
  function renderFiche(p) {
    const c = p.portrait;
    const credit = c.statut === "svg"
      ? "Aucune image libre de droits retenue : médaillon."
      : `${esc(c.legende)}. <a href="${esc(c.page)}" target="_blank" rel="noopener">Wikimedia Commons</a>`;
    $("#pe-era").className = `bat-era era-${p.epoque}`;
    $("#pe-era").textContent = E().label(p.epoque);
    $("#pe-head").className = `pe-head era-${p.epoque}`;
    $("#pe-head").innerHTML = `
      <figure class="pe-fig">${portraitHtml(p, { lazy: false })}
        <figcaption>${credit}${c.statut === "externe" ? ' <span class="pe-warn">⚠️ À VÉRIFIER : image servie depuis Wikimedia</span>' : ""}</figcaption>
      </figure>
      <div class="pe-id">
        <h1 id="pe-name" tabindex="-1">${esc(p.nom)}</h1>
        ${p.nomComplet !== p.nom ? `<p class="pe-full">${esc(p.nomComplet)}</p>` : ""}
        <p class="pe-life">${esc(p.dates)}</p>
        <p class="pe-role">${esc(p.role)}</p>
        <p class="pe-tags">${p.types.map((t) => `<span class="pe-tag">${esc(typeLabel(t))}</span>`).join("")}</p>
      </div>
      ${p.representant ? `<p class="pe-note" role="note">ℹ️ ${esc(p.representant)}</p>` : ""}`;

    const steps = p.etapes.map((s, i) => `<li class="pe-step">
        <span class="pe-num" aria-hidden="true">${i + 1}</span>
        <div><h3 data-speak>${esc(s.titre)}</h3><p data-speak>${esc(s.texte)}</p>
        <p class="pe-srcline">Sources : ${srcRefs(p, s.sources)}</p></div></li>`).join("");
    $("#pe-story").innerHTML = `
      <div class="pe-story-head"><h2 class="reg-h3">Récit</h2>${window.HistoAudio ? window.HistoAudio.button() : ""}</div>
      <span class="visually-hidden" data-speak>${esc(`${p.nom}. ${p.role}.`)}</span>
      <ol class="pe-steps">${steps}</ol>`;
    $("#pe-story").dataset.audioKey = "personnage:" + p.id;

    const block = (title, body) => `<div class="tip-block"><p class="tip-k">${title}</p>${body}</div>`;
    const links = [];
    if (p.batailles.length) links.push(block("⚔️ Batailles", `<div class="pe-links">${p.batailles.map((b) =>
      `<button type="button" class="pe-link" data-pe-battle="${b.id}"><b>${esc(b.nom)}</b><small>${esc(b.date)} · ${esc(b.role)}</small></button>`).join("")}</div>`));
    if (p.liens.length) links.push(block("📍 Régions et Accueil", `<div class="pe-links">${p.liens.map((l) =>
      `<button type="button" class="pe-link" data-pe-lien="${l.lien}"><b>${esc(l.label)}</b><small>${l.lien.startsWith("accueil-") ? "Onglet Accueil" : "Onglet Régions"}</small></button>`).join("")}</div>`));
    links.push(`<div class="tip-block" id="pe-lieux" hidden></div>`);
    links.push(block("🕰️ Frise", `<div class="pe-links"><button type="button" class="pe-link" data-pe-frise="${p.id}"><b>Voir dans la frise</b><small>${esc(p.frise.affichage)}</small></button></div>`));

    $("#pe-details").innerHTML = `<section class="map-tip pe-block" aria-label="Liens et sources">
      ${links.join("")}
      ${p.incertitudes.length ? block("⚠️ Points incertains ou débattus", `<ul class="tip-list">${p.incertitudes.map((u) => `<li>${esc(u)}</li>`).join("")}</ul>`) : ""}
      ${block("Sources", `<ol class="tip-list pe-sources">${Object.entries(p.sources).map(([k, s]) =>
        `<li id="pe-src-${k}">${s.url ? `<a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.label)}</a>` : esc(s.label)}</li>`).join("")}</ol>
        <p class="tip-note">Portrait : ${c.statut === "svg" ? "médaillon dessiné pour l'app." : `${esc(c.fichier)}, ${esc(c.auteur)}, ${esc(c.licence)}.`}</p>`)}
      ${p.bibliographie && p.bibliographie.length ? block("Pour aller plus loin (bibliographie indicative, non consultée)", `<ul class="tip-list pe-biblio">${p.bibliographie.map((b) => `<li>${esc(b)}</li>`).join("")}</ul><p class="tip-note">Ouvrages proposés au lecteur : ils n'ont pas été consultés pour rédiger la fiche et ne sont pas des sources.</p>`) : ""}
    </section>`;
    renderLieux(p);
  }
  // Lien croisé avec les Lieux de mémoire (Versailles → Louis XIV, Panthéon → Victor Hugo…).
  function renderLieux(p) {
    if (!window.HistoLieux) return;
    window.HistoLieux.forPersonnage(p.id).then((list) => {
      const box = $("#pe-lieux");
      if (!box || !list.length || !cur || cur.p.id !== p.id) return;
      box.innerHTML = `<p class="tip-k">🏛️ Lieux de mémoire</p><div class="pe-links">${list.map((l) =>
        `<button type="button" class="pe-link" data-pe-lieu="${l.id}"><b>${esc(l.nom)}</b><small>${esc(l.personnages.find((x) => x.id === p.id).role)}</small></button>`).join("")}</div>`;
      box.hidden = false;
    }).catch(() => {});
  }

  function openFiche(id, opts = {}) {
    return load().then(() => {
      const p = byId(id);
      if (!p) return openList();
      if (!opts.back && !$("#personnages-screen").hidden) listY = window.scrollY;
      cur = { p, back: opts.back || null };
      renderFiche(p);
      api.show("personnage-screen");
      $("#pe-name").focus({ preventScroll: true });
      if (window.HistoAudio) window.HistoAudio.arrive($("#pe-story"));
      // Écoute continue (V4.2) : « ▶️ Écouter tout » lit les étapes une à une.
      if (window.HistoEcoute) window.HistoEcoute.attach(window.HistoEcoute.story("personnage", $("#pe-story")));
    });
  }
  function closeFiche() {
    if (window.HistoAudio) window.HistoAudio.stop();
    if (window.HistoEcoute) window.HistoEcoute.stop();
    if (cur && cur.back) { const b = cur.back; cur.back = null; b(); return; }
    openList({ restore: true });
  }
  const reopen = () => { const id = cur && cur.p.id; const back = cur && cur.back; return () => openFiche(id, { back }); };

  /* ---------- Événements ---------- */
  document.addEventListener("click", (e) => {
    if (!DATA) return;
    if (!$("#personnages-screen").hidden) {
      const f = e.target.closest("[data-pe-f]");
      if (f) {
        const arr = ui[f.dataset.peF], v = f.dataset.val, k = arr.indexOf(v);
        if (k >= 0) arr.splice(k, 1); else arr.push(v);
        saveUi(); renderBrowse();
        const again = document.querySelector(`[data-pe-f="${f.dataset.peF}"][data-val="${v}"]`);
        if (again) again.focus();
        return;
      }
      const c = e.target.closest("[data-pe]");
      if (c) { listY = window.scrollY; openFiche(c.dataset.pe); }
      return;
    }
    if (!$("#personnage-screen").hidden) {
      const b = e.target.closest("[data-pe-battle]");
      if (b) { api.openBattle(b.dataset.peBattle, reopen()); return; }
      const l = e.target.closest("[data-pe-lien]");
      if (l) { api.openLien(l.dataset.peLien, reopen()); return; }
      const li = e.target.closest("[data-pe-lieu]");
      if (li) { api.openLieu(li.dataset.peLieu, reopen()); return; }
      const fr = e.target.closest("[data-pe-frise]");
      if (fr) { api.openFrise("pe-" + fr.dataset.peFrise); return; }
      const r = e.target.closest(".pe-ref");
      if (r) {
        e.preventDefault();
        const t = document.querySelector(r.getAttribute("href"));
        if (t) { t.scrollIntoView({ block: "center" }); t.classList.add("pe-hl"); setTimeout(() => t.classList.remove("pe-hl"), 1600); }
      }
    }
  });
  $("#pe-q").addEventListener("input", (e) => { ui.q = e.target.value.trim(); saveUi(); renderGrid(); $("#pe-reset").hidden = !(ui.epoques.length + ui.types.length + (ui.q ? 1 : 0)); });
  $("#pe-reset").addEventListener("click", () => { ui.epoques = []; ui.types = []; ui.q = ""; saveUi(); renderBrowse(); $("#pe-count").focus(); });
  $("#close-personnages").addEventListener("click", () => api.goHome());
  $("#close-personnage").addEventListener("click", closeFiche);

  /* ---------- Entrées publiques ---------- */
  function init(appApi) { api = appApi; }
  // Pour la fiche d'une bataille : personnages qui y sont liés.
  function forBattle(id) {
    return load().then(() => DATA.personnages.filter((p) => p.batailles.some((b) => b.id === id)));
  }
  function count() { return load().then(() => DATA.personnages.length); }

  return { init, open: openList, openFiche, forBattle, count, _data: () => DATA, _ui: () => ui };
})();

/* HistoSwip — onglet Régions : liste des régions, puis départements, puis flux de cartes.
   Le flux, l'XP et la série sont ceux de app.js (un seul compteur pour toute l'app).
   La progression se lit dans state.done (une entrée par carte) ; state.lastByTab.regions
   garde la dernière région ouverte pour y revenir. */
window.HistoRegions = (() => {
  "use strict";

  const $ = (sel) => document.querySelector(sel);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  let data = null;
  let loading = null;
  let api = null;

  const load = () => loading || (loading = fetch("data/regions.json")
    .then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then((d) => { data = d; api.addSources(d.sources); return d; }));

  const done = (cards) => cards.filter((c) => api.state().done[c.id]).length;
  const pctOf = (cards) => (cards.length ? Math.round((done(cards) / cards.length) * 100) : 0);
  const allCards = (r) => r.cards.concat(...r.depts.map((d) => d.cards));
  const regionById = (id) => data.regions.find((r) => r.id === id);
  const countLabel = (n) => `${n} carte${n > 1 ? "s" : ""}`;

  function remember(v) {
    api.state().lastByTab.regions = v;
    api.save();
  }

  /* ---------- Écran 1 : les régions ---------- */
  function renderList() {
    $("#regions-groups").innerHTML = data.groups.map((g) => {
      const regs = data.regions.filter((r) => r.group === g.id);
      return `<section class="reg-group" aria-labelledby="g-${g.id}">
        <h2 id="g-${g.id}">${esc(g.title)}<small>${regs.length}</small></h2>
        <ol class="chapter-list">${regs.map((r) => {
          const cards = allCards(r);
          const pct = pctOf(cards);
          const empty = cards.length === 0;
          const sub = empty ? "À venir" : [r.code && r.code, r.status || (r.chefLieu && `Chef-lieu : ${r.chefLieu}`), r.depts.length && `${r.depts.length} départements`].filter(Boolean).join(" · ");
          return `<li><button class="chapter ${pct === 100 ? "done" : ""}" type="button" data-region="${r.id}" ${empty ? "disabled" : ""}>
            ${icon(r.icon)}
            <span><span class="chapter-name">${esc(r.name)}</span><br><span class="chapter-period">${esc(sub)}</span></span>
            <span class="chapter-pct">${empty ? "" : pct + " %"}</span>
            <span class="progress thin"><span class="progress-fill" style="width:${pct}%;display:block"></span></span>
          </button></li>`;
        }).join("")}</ol>
      </section>`;
    }).join("");
    api.show("regions-screen");
  }

  /* ---------- Écran 2 : une région et ses départements ---------- */
  function renderRegion(id) {
    const r = regionById(id);
    if (!r) { renderList(); return; }
    remember({ region: id });
    $("#region-h").textContent = r.name;
    const sub = [r.chefLieu && `Chef-lieu : ${r.chefLieu}`, r.status, r.depts.length && `${r.depts.length} départements`, `${pctOf(allCards(r))} % parcouru`].filter(Boolean);
    $("#region-sub").textContent = sub.join(" · ");
    const ov = $("#region-overview");
    ov.disabled = r.cards.length === 0;
    const started = pctOf(r.cards) > 0 && pctOf(r.cards) < 100;
    ov.textContent = r.group === "drom" ? (started ? "Reprendre" : "Commencer") : started ? "Reprendre la vue d'ensemble" : "Vue d'ensemble régionale";
    ov.onclick = () => startDeck(overviewDeck(r));
    $("#region-overview-hint").textContent = r.cards.length ? `${countLabel(r.cards.length)} · ${pctOf(r.cards)} %` : "À venir";
    renderBattles(r);
    renderEpoques(r);
    $("#dept-h3").hidden = $("#dept-list").hidden = r.depts.length === 0;
    $("#dept-list").innerHTML = r.depts.map((d) => {
      const empty = d.cards.length === 0;
      const pct = pctOf(d.cards);
      return `<li><button class="chapter ${pct === 100 ? "done" : ""}" type="button" data-dept="${d.code}" ${empty ? "disabled" : ""}>
        <span class="dept-code">${esc(d.code)}</span>
        <span><span class="chapter-name">${esc(d.name)}</span><br><span class="chapter-period">${empty ? "À venir" : countLabel(d.cards.length)}</span></span>
        <span class="chapter-pct">${empty ? "" : pct + " %"}</span>
        <span class="progress thin"><span class="progress-fill" style="width:${pct}%;display:block"></span></span>
      </button></li>`;
    }).join("");
    api.show("region-screen");
  }

  // Lien croisé avec l'onglet Batailles : batailles situées dans un département de la région.
  function renderBattles(r) {
    const box = $("#region-battles");
    box.hidden = true;
    box.innerHTML = "";
    if (!window.HistoBatailles || !r.depts.length) return;
    const codes = r.depts.map((d) => d.code);
    window.HistoBatailles.forDepts(codes).then((list) => {
      if (!list.length || $("#region-h").textContent !== r.name) return;
      box.innerHTML = list.map((b) => {
        const d = r.depts.find((x) => x.code === b.place.dept);
        return `<button type="button" class="reg-battle" data-battle-open="${b.id}">⚔️ Bataille associée : <b>${esc(b.short)}</b> <small>${esc(b.date)}${d ? ` · ${esc(d.name)} (${esc(d.code)})` : ""}</small></button>`;
      }).join("");
      box.hidden = false;
    }).catch(() => {});
  }

  // Filtre par époque : cartes datées de la région et de ses départements (les quiz, sans
  // date, n'y entrent pas). L'époque se lit dans le champ date (voir epoques.js).
  let regEpoques = [];
  let regEpoquesFor = null;
  function datedCards(r) {
    const E = window.HistoEpoques;
    return allCards(r).map((c) => ({ c, e: c.date ? E.ofDate(c.date) : null, y: c.date ? E.yearOf(c.date) : null })).filter((x) => x.e);
  }
  function renderEpoques(r) {
    if (regEpoquesFor !== r.id) { regEpoques = []; regEpoquesFor = r.id; }
    const E = window.HistoEpoques;
    const dated = datedCards(r);
    $("#reg-epoques").innerHTML = E.list().map((e) => {
      const n = dated.filter((x) => x.e === e.id).length;
      return `<button type="button" class="chip era-${e.id}" data-reg-epoque="${e.id}" aria-pressed="${regEpoques.includes(e.id)}"${n ? "" : " disabled"}>${esc(e.label)} <small>${n}</small></button>`;
    }).join("");
    const sel = dated.filter((x) => regEpoques.includes(x.e));
    const go = $("#reg-epoque-go");
    go.hidden = !sel.length;
    go.textContent = `Lancer ${countLabel(sel.length)} · ${regEpoques.map(E.label).join(", ")}`;
    $("#reg-epoque-hint").textContent = regEpoques.length ? "" : `Choisissez une ou plusieurs époques. ${countLabel(dated.length)} datée${dated.length > 1 ? "s" : ""} sur ${allCards(r).length} (les quiz ne sont pas datés).`;
    go.onclick = () => {
      const cards = sel.slice().sort((a, b) => (a.y ?? 0) - (b.y ?? 0)).map((x) => x.c);
      startDeck(Object.assign(baseDeck(r), {
        id: "epo:" + r.id + ":" + regEpoques.join("+"), title: `${r.name} · ${regEpoques.map(E.label).join(", ")}`,
        period: "Cartes datées, dans l'ordre chronologique", icon: r.icon, cards, next: () => null,
      }));
    };
  }
  $("#reg-epoques").addEventListener("click", (e) => {
    const b = e.target.closest("[data-reg-epoque]");
    if (!b) return;
    const id = b.dataset.regEpoque;
    regEpoques = regEpoques.includes(id) ? regEpoques.filter((x) => x !== id) : regEpoques.concat(id);
    const r = regionById(regEpoquesFor);
    if (r) renderEpoques(r);
    const again = document.querySelector(`[data-reg-epoque="${id}"]`);
    if (again) again.focus();
  });

  /* ---------- Écran 3 : flux (décks transmis à app.js) ---------- */
  function baseDeck(r) {
    return {
      origin: "regions",
      onClose: () => renderRegion(r.id),
      onList: () => { remember(null); renderList(); },
      scope: () => ({ label: r.name, pct: pctOf(allCards(r)), back: r.name }),
    };
  }
  function overviewDeck(r) {
    return Object.assign(baseDeck(r), {
      id: "reg:" + r.id, title: r.group === "drom" ? `${r.name} (${r.code})` : `${r.name} · vue d'ensemble`, period: r.chefLieu ? `Chef-lieu : ${r.chefLieu}` : "Outre-mer",
      icon: r.icon, cards: r.cards,
      next: () => { const d = r.depts.find((x) => x.cards.length && pctOf(x.cards) < 100); return d ? deptDeck(r, d) : null; },
    });
  }
  function deptDeck(r, d) {
    return Object.assign(baseDeck(r), {
      id: "dep:" + d.code, title: `${d.name} (${d.code})`, period: r.name, icon: r.icon, cards: d.cards,
      next: () => {
        const i = r.depts.indexOf(d);
        const after = r.depts.slice(i + 1).concat(r.depts.slice(0, i));
        const n = after.find((x) => x.cards.length && pctOf(x.cards) < 100);
        if (n) return deptDeck(r, n);
        return r.cards.length && pctOf(r.cards) < 100 ? overviewDeck(r) : null;
      },
    });
  }
  function startDeck(deck) {
    api.startDeck(deck, { restart: pctOf(deck.cards) === 100 });
  }

  /* ---------- Entrée ---------- */
  function open(appApi, opts = {}) {
    api = appApi;
    load().then(() => {
      $("#regions-error").hidden = true;
      const last = api.state().lastByTab.regions;
      if (opts.region && regionById(opts.region)) renderRegion(opts.region);
      else if (last && last.region && regionById(last.region)) renderRegion(last.region);
      else renderList();
    }).catch(() => {
      loading = null;
      $("#regions-error").hidden = false;
      api.show("regions-screen");
    });
  }

  // Depuis la frise : ouvre la série qui contient une carte (« d55-1 », « ara-1 ») à cette
  // carte, ou la série d'un département (« dept-55 ») à son début. back : retour à la frise.
  function openCard(appApi, key, back) {
    api = appApi;
    return load().then(() => {
      let deck = null, at = 0;
      if (key.startsWith("dept-")) {
        const code = key.slice(5);
        data.regions.forEach((r) => r.depts.forEach((d) => { if (d.code === code) deck = deptDeck(r, d); }));
      } else {
        data.regions.forEach((r) => {
          const i = r.cards.findIndex((c) => c.id === key);
          if (i >= 0) { deck = overviewDeck(r); at = i; }
          r.depts.forEach((d) => { const j = d.cards.findIndex((c) => c.id === key); if (j >= 0) { deck = deptDeck(r, d); at = j; } });
        });
      }
      if (!deck) return;
      deck.onClose = back;
      api.startDeck(deck, { at, back });
    });
  }

  document.addEventListener("click", (e) => {
    const bat = e.target.closest("[data-battle-open]");
    if (bat) {
      const id = api.state().lastByTab.regions && api.state().lastByTab.regions.region;
      api.openBattle(bat.dataset.battleOpen, () => renderRegion(id));
      return;
    }
    const b = e.target.closest("[data-region]");
    if (b && !b.disabled) { renderRegion(b.dataset.region); return; }
    const d = e.target.closest("[data-dept]");
    if (d && !d.disabled) {
      const r = regionById(api.state().lastByTab.regions.region);
      startDeck(deptDeck(r, r.depts.find((x) => x.code === d.dataset.dept)));
    }
  });
  $("#close-region").addEventListener("click", () => { remember(null); renderList(); });

  return { open, openCard };
})();

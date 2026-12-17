// Tests d'accessibilité du lot V2.2 (WCAG niveau A).
// Usage : python3 -m http.server 8000, puis node tests/a11y.js
// Prérequis : axe-core installé (npm i -g axe-core, ou AXE_PATH=/chemin/axe.min.js).
// Couvre : axe-core sur 35 écrans (5 par section) + 8 fiches du lot V5 + 10 du lot V5-suite + 5 états du Défi (V3.2) + 2 du mode Au hasard (V4.1) + 4 fiches en écoute continue (V4.2) + 4 fiches Lieux du lot V7 en clair et en sombre ; nom accessible
// qui commence par le texte visible ; un seul <main> et un seul <h1> par écran, titres
// sans saut de niveau ; Échap (fiches, infobulle, filtres) avec retour du focus ; carte
// des batailles sans contrôle imbriqué ; mineurs n° 2 à 6 de l'audit.
const { chromium, devices } = require('playwright');
const fs = require('fs');
const path = require('path');

const URL = process.env.HISTOSWIP_URL || 'http://localhost:8000/';
const root = path.join(__dirname, '..');
let AXE;
try { AXE = fs.readFileSync(process.env.AXE_PATH || require.resolve('axe-core/axe.min.js'), 'utf8'); }
catch { console.log('ÉCHEC axe-core introuvable : npm i -g axe-core (et NODE_PATH=$(npm root -g)), ou AXE_PATH=…'); process.exit(1); }
const ONLY = process.env.A11Y_ONLY; // ex. A11Y_ONLY=axe pour ne lancer que la partie axe
let fails = 0;
const ok = (cond, msg) => { console.log(`${cond ? 'OK  ' : 'ÉCHEC'} ${msg}`); if (!cond) fails++; };
const W = (p, ms) => p.waitForTimeout(ms);
const click = (p, sel) => p.click(sel, { timeout: 3000 });
const tab = async (p, t) => { await click(p, `#tabbar [data-tab=${t}]`); await W(p, 350); };
const home = async (p) => { await tab(p, 'home'); };

// 35 écrans : les mêmes que l'audit (AUDIT.md, section A).
const ALL_SCREENS = [
  ['Accueil', async () => {}],
  ['Accueil · flux', async (p) => { await click(p, '#start-btn'); await W(p, 600); }],
  ['Accueil · sources', async (p) => { await click(p, '#open-sources'); await W(p, 400); }],
  ['Accueil · paramètres', async (p) => { await click(p, '#open-settings'); await W(p, 300); }],
  ['Accueil · filtre Préhistoire', async (p) => { await click(p, '[data-home-epoque=prehistoire]'); await W(p, 200); }],
  ['Carte', async (p) => { await tab(p, 'map'); await W(p, 400); }],
  ['Carte · infobulle Gironde', async (p) => { await tab(p, 'map'); await W(p, 400); await p.dispatchEvent('#map-depts [data-code="33"]', 'click'); await W(p, 300); }],
  ['Carte · mode Période', async (p) => { await tab(p, 'map'); await click(p, '#map-modes [data-mode=periode]'); await W(p, 300); }],
  ['Carte · mode Siècle', async (p) => { await tab(p, 'map'); await click(p, '#map-modes [data-mode=siecle]'); await W(p, 300); }],
  ['Carte · infobulle Règne', async (p) => { await tab(p, 'map'); await W(p, 400); await p.dispatchEvent('#map-depts [data-code="75"]', 'click'); await W(p, 300); }],
  ['Régions', async (p) => { await tab(p, 'regions'); }],
  ['Régions · Occitanie', async (p) => { await tab(p, 'regions'); await click(p, '[data-region=occ]'); await W(p, 400); }],
  ['Régions · Ariège (flux)', async (p) => { await tab(p, 'regions'); await click(p, '[data-region=occ]'); await W(p, 400); await click(p, '[data-dept="09"]'); await W(p, 600); }],
  ['Régions · Bretagne', async (p) => { await tab(p, 'regions'); await click(p, '[data-region=bre]'); await W(p, 400); }],
  ['Régions · Mayotte', async (p) => { await tab(p, 'regions'); await click(p, '[data-region=yt]'); await W(p, 400); }],
  ['Batailles · carte', async (p) => { await tab(p, 'batailles'); await W(p, 400); }],
  ['Batailles · liste', async (p) => { await tab(p, 'batailles'); await click(p, '#bat-views [data-view=liste]'); await W(p, 300); }],
  ['Batailles · Alésia étape 1', async (p) => { await tab(p, 'batailles'); await click(p, '#bat-views [data-view=liste]'); await W(p, 300); await click(p, '#bat-list [data-open=alesia]'); await W(p, 800); }],
  ['Batailles · Alésia étape 3', async (p) => { await tab(p, 'batailles'); await click(p, '#bat-views [data-view=liste]'); await W(p, 300); await click(p, '#bat-list [data-open=alesia]'); await W(p, 800); await click(p, '#bat-dots [data-step="2"]'); await W(p, 500); }],
  ['Batailles · filtres ouverts', async (p) => { await tab(p, 'batailles'); await click(p, '#bat-filters summary'); await W(p, 300); }],
  ['Frise · liste', async (p) => { await tab(p, 'frise'); await W(p, 400); }],
  ['Frise · vue compacte', async (p) => { await tab(p, 'frise'); await click(p, '#fr-views [data-view=compacte]'); await W(p, 400); }],
  ['Frise · filtre XXe', async (p) => { await tab(p, 'frise'); await click(p, '[data-fr-f=epoques][data-val=xxe]'); await W(p, 300); }],
  ['Frise · recherche', async (p) => { await tab(p, 'frise'); await p.fill('#fr-q', 'revolution'); await W(p, 300); }],
  ['Frise · aller au XIXe', async (p) => { await tab(p, 'frise'); await click(p, '[data-fr-jump=xixe]'); await W(p, 400); }],
  ['Frise → Austerlitz', async (p) => { await tab(p, 'frise'); await W(p, 400); await p.evaluate(() => document.querySelector('[data-fr-open="bataille-austerlitz"], [data-fr-open*="austerlitz"]').click()); await W(p, 800); }],
  // Lot V7-quater : filtre Lieux, et fiche Lieu ouverte depuis la frise (bouton « ← Frise »).
  ['V7-quater · Frise · filtre Lieux', async (p) => { await tab(p, 'frise'); await click(p, '[data-fr-f=onglets][data-val=lieux]'); await W(p, 300); }],
  ['V7-quater · Frise → Versailles', async (p) => { await tab(p, 'frise'); await W(p, 400); await p.evaluate(() => { window.HistoFrise._hydrateAll(); document.querySelector('[data-fr-open="li-versailles"]').click(); }); await W(p, 800); }],
  // Lot V7-quinquies : fiche Lieu → « Voir dans la frise ».
  ['V7-quinquies · Versailles → frise', async (p) => { await click(p, '#open-lieux'); await W(p, 500); await click(p, '[data-li=versailles]'); await W(p, 600); await click(p, '[data-li-frise="li-versailles"]'); await W(p, 900); }],
  ['Frise → Code civil', async (p) => { await tab(p, 'frise'); await W(p, 400); await p.evaluate(() => document.querySelector('[data-fr-open*="code-civil"]').click()); await W(p, 800); }],
  ['Personnages · grille', async (p) => { await click(p, '#open-personnages'); await W(p, 500); }],
  ['Personnages · Napoléon', async (p) => { await click(p, '#open-personnages'); await W(p, 500); await click(p, '[data-pe=napoleon]'); await W(p, 600); }],
  ['Personnages · Jeanne d\'Arc', async (p) => { await click(p, '#open-personnages'); await W(p, 500); await click(p, '[data-pe=jeanne-darc]'); await W(p, 600); }],
  ['Personnages · Cro-Magnon', async (p) => { await click(p, '#open-personnages'); await W(p, 500); await click(p, '[data-pe=cro-magnon]'); await W(p, 600); }],
  ['Personnages · Marie Curie', async (p) => { await click(p, '#open-personnages'); await W(p, 500); await click(p, '[data-pe=marie-curie]'); await W(p, 600); }],
  ['Lieux · grille', async (p) => { await click(p, '#open-lieux'); await W(p, 500); }],
  ['Lieux · Lascaux', async (p) => { await click(p, '#open-lieux'); await W(p, 500); await click(p, '[data-li=lascaux]'); await W(p, 600); }],
  ['Lieux · Versailles', async (p) => { await click(p, '#open-lieux'); await W(p, 500); await click(p, '[data-li=versailles]'); await W(p, 600); }],
  ['Lieux · Verdun', async (p) => { await click(p, '#open-lieux'); await W(p, 500); await click(p, '[data-li=verdun]'); await W(p, 600); }],
  ['Lieux · Alésia', async (p) => { await click(p, '#open-lieux'); await W(p, 500); await click(p, '[data-li=alesia]'); await W(p, 600); }],
  // Lot V5 : les 8 nouvelles fiches (étape 3 pour les batailles : schéma animé en cours).
  ['V5 · Bataille Crécy étape 3', async (p) => { await tab(p, 'batailles'); await click(p, '#bat-views [data-view=liste]'); await W(p, 300); await click(p, '#bat-list [data-open=crecy]'); await W(p, 800); await click(p, '#bat-dots [data-step="2"]'); await W(p, 500); }],
  ['V5 · Bataille Anthon étape 3', async (p) => { await tab(p, 'batailles'); await click(p, '#bat-views [data-view=liste]'); await W(p, 300); await click(p, '#bat-list [data-open=anthon]'); await W(p, 800); await click(p, '#bat-dots [data-step="2"]'); await W(p, 500); }],
  ['V5 · Bataille Agnadel étape 3', async (p) => { await tab(p, 'batailles'); await click(p, '#bat-views [data-view=liste]'); await W(p, 300); await click(p, '#bat-list [data-open=agnadel]'); await W(p, 800); await click(p, '#bat-dots [data-step="2"]'); await W(p, 500); }],
  ['V5 · Bataille Héliopolis étape 3', async (p) => { await tab(p, 'batailles'); await click(p, '#bat-views [data-view=liste]'); await W(p, 300); await click(p, '#bat-list [data-open=heliopolis]'); await W(p, 800); await click(p, '#bat-dots [data-step="2"]'); await W(p, 500); }],
  ['V5 · Personnage Renée Bordereau', async (p) => { await click(p, '#open-personnages'); await W(p, 500); await click(p, '[data-pe=renee-bordereau]'); await W(p, 600); }],
  ['V5 · Personnage Sophie de Sapinaud', async (p) => { await click(p, '#open-personnages'); await W(p, 500); await click(p, '[data-pe=sophie-de-sapinaud]'); await W(p, 600); }],
  ['V5 · Personnage Charles Janet', async (p) => { await click(p, '#open-personnages'); await W(p, 500); await click(p, '[data-pe=charles-janet]'); await W(p, 600); }],
  ['V5 · Lieu Montluc', async (p) => { await click(p, '#open-lieux'); await W(p, 500); await click(p, '[data-li=montluc]'); await W(p, 600); }],
  // Lot V5-suite : les 10 nouvelles fiches.
  ['V5-suite · Bataille Chesapeake étape 3', async (p) => { await tab(p, 'batailles'); await click(p, '#bat-views [data-view=liste]'); await W(p, 300); await click(p, '#bat-list [data-open=chesapeake]'); await W(p, 800); await click(p, '#bat-dots [data-step="2"]'); await W(p, 500); }],
  ['V5-suite · Bataille Ivry étape 3', async (p) => { await tab(p, 'batailles'); await click(p, '#bat-views [data-view=liste]'); await W(p, 300); await click(p, '#bat-list [data-open=ivry]'); await W(p, 800); await click(p, '#bat-dots [data-step="2"]'); await W(p, 500); }],
  ['V5-suite · Bataille Sedan étape 3', async (p) => { await tab(p, 'batailles'); await click(p, '#bat-views [data-view=liste]'); await W(p, 300); await click(p, '#bat-list [data-open=sedan]'); await W(p, 800); await click(p, '#bat-dots [data-step="2"]'); await W(p, 500); }],
  ['V5-suite · Bataille Isly étape 3', async (p) => { await tab(p, 'batailles'); await click(p, '#bat-views [data-view=liste]'); await W(p, 300); await click(p, '#bat-list [data-open=isly]'); await W(p, 800); await click(p, '#bat-dots [data-step="2"]'); await W(p, 500); }],
  ['V5-suite · Personnage Angélique du Coudray', async (p) => { await click(p, '#open-personnages'); await W(p, 500); await click(p, '[data-pe=angelique-du-coudray]'); await W(p, 600); }],
  ['V5-suite · Personnage Sophie Germain', async (p) => { await click(p, '#open-personnages'); await W(p, 500); await click(p, '[data-pe=sophie-germain]'); await W(p, 600); }],
  ['V5-suite · Personnage Jeanne Villepreux-Power', async (p) => { await click(p, '#open-personnages'); await W(p, 500); await click(p, '[data-pe=jeanne-villepreux-power]'); await W(p, 600); }],
  ['V5-suite · Personnage Marthe Gautier', async (p) => { await click(p, '#open-personnages'); await W(p, 500); await click(p, '[data-pe=marthe-gautier]'); await W(p, 600); }],
  ['V5-suite · Lieu Fort Delgrès', async (p) => { await click(p, '#open-lieux'); await W(p, 500); await click(p, '[data-li=fort-delgres]'); await W(p, 600); }],
  ['V5-suite · Lieu Habitation Clément', async (p) => { await click(p, '#open-lieux'); await W(p, 500); await click(p, '[data-li=habitation-clement]'); await W(p, 600); }],
  // Mode Défi (V3.2) : introduction, question, retour, confirmation de sortie, score
  ['Défi · introduction', async (p) => { await click(p, '#open-defi'); await p.waitForSelector('[data-defi=start]'); }],
  ['Défi · question', async (p) => { await click(p, '#open-defi'); await click(p, '[data-defi=start]'); await W(p, 300); }],
  ['Défi · retour', async (p) => { await click(p, '#open-defi'); await click(p, '[data-defi=start]'); await W(p, 200); await click(p, '[data-defi-choice="0"]'); await W(p, 300); }],
  ['Défi · quitter ?', async (p) => { await click(p, '#open-defi'); await click(p, '[data-defi=start]'); await W(p, 200); await p.keyboard.press('Escape'); await W(p, 200); }],
  ['Défi · score', async (p) => { await click(p, '#open-defi'); await click(p, '[data-defi=start]'); for (let i = 0; i < 10; i++) { await click(p, `[data-defi-choice="${i % 4}"]`); await click(p, '[data-defi=next]'); } await p.waitForSelector('#defi-score'); }],
  // Mode « Au hasard » (V4.1) : carte du flux, quiz répondu (graine fixe pour un ordre reproductible)
  ['Au hasard · carte', async (p) => { await click(p, '#open-hasard'); await p.waitForSelector('.hasard-card'); await W(p, 300); }],
  ['Au hasard · quiz répondu', async (p) => {
    await p.evaluate(() => window.HistoHasard.seed(((a) => () => { a = (a * 16807) % 2147483647; return (a - 1) / 2147483646; })(42)));
    await click(p, '#open-hasard'); await p.waitForSelector('.hasard-card'); await W(p, 300);
    await p.evaluate(() => { const f = document.querySelector('#hasard-feed'); const q = f.querySelector('.hz-quiz').parentElement; f.style.scrollBehavior = 'auto'; f.scrollTop = q.offsetTop; });
    await W(p, 400); await click(p, '.hz-quiz [data-hz-choice="0"]'); await W(p, 300);
  }],
  // Écoute continue (V4.2) : fiches en lecture (synthèse vocale simulée, voir FAKE_TTS) ; audit après le fondu d'entrée.
  ['Écoute · Austerlitz en lecture', async (p) => { await p.evaluate(() => HistoBatailles.openBattle('austerlitz')); await W(p, 900); await click(p, '[data-ecoute=bataille] .ecoute-btn'); await W(p, 1800); }, { tts: true }],
  ['Écoute · Austerlitz en pause', async (p) => { await p.evaluate(() => HistoBatailles.openBattle('austerlitz')); await W(p, 900); await click(p, '[data-ecoute=bataille] .ecoute-btn'); await W(p, 1800); await click(p, '[data-ecoute=bataille] .ecoute-btn'); await W(p, 200); }, { tts: true }],
  ['Écoute · Napoléon en lecture', async (p) => { await click(p, '#open-personnages'); await W(p, 500); await click(p, '[data-pe=napoleon]'); await W(p, 600); await click(p, '[data-ecoute=personnage] .ecoute-btn'); await W(p, 900); }, { tts: true }],
  ['Écoute · Versailles en lecture', async (p) => { await click(p, '#open-lieux'); await W(p, 500); await click(p, '[data-li=versailles]'); await W(p, 600); await click(p, '[data-ecoute=lieu] .ecoute-btn'); await W(p, 900); }, { tts: true }],
  // Lot V7 : en-tête Construction / Période / Inauguration (avec et sans divergence).
  ...['chambord', 'tour-eiffel', 'chartres', 'mucem'].map((id) => [`V7 · Lieu ${id}`, async (p) => { await click(p, '#open-lieux'); await W(p, 500); await click(p, `[data-li=${id}]`); await W(p, 600); }]),
  // Lot V7-suite : 2 fiches à deux valeurs de dates, 4 fiches courtes.
  ...['pantheon', 'bonifacio', 'notre-dame-paris', 'palais-papes', 'viaduc-garabit', 'memorial-abolition-nantes'].map((id) => [`V7-suite · Lieu ${id}`, async (p) => { await click(p, '#open-lieux'); await W(p, 500); await click(p, `[data-li=${id}]`); await W(p, 600); }]),
  // Lot V7-ter : 4 fiches courtes (dont le mémorial de Cayenne, sans photo).
  ...['monastere-brou', 'cite-gastronomie-dijon', 'abbaye-saint-maur', 'memorial-cayenne'].map((id) => [`V7-ter · Lieu ${id}`, async (p) => { await click(p, '#open-lieux'); await W(p, 500); await click(p, `[data-li=${id}]`); await W(p, 600); }]),
];
// Synthèse vocale simulée (le Chromium des tests n'a aucune voix) : pour les écrans « en lecture ».
const FAKE_TTS = () => {
  const voices = [{ name: 'Amélie', lang: 'fr-FR', voiceURI: 'Amélie', localService: true, default: false }];
  Object.defineProperty(window, 'speechSynthesis', { value: { speaking: false, paused: false, getVoices: () => voices, speak() {}, cancel() {}, pause() {}, resume() {}, addEventListener() {} }, configurable: true });
  window.SpeechSynthesisUtterance = class { constructor(t) { this.text = t; } };
};

// A11Y_SCREENS=Défi : ne passe que les écrans dont le nom contient ce texte (mise au point).
const SCREENS = process.env.A11Y_SCREENS ? ALL_SCREENS.filter(([n]) => n.includes(process.env.A11Y_SCREENS)) : ALL_SCREENS;

// Texte visible d'un élément (ce qu'un utilisateur de commande vocale lit à l'écran) :
// textes non masqués, sans les éléments aria-hidden ni visuellement cachés.
const VISIBLE_TEXT = () => {
  window.__visibleText = (el) => {
    const out = [];
    const walk = (n) => {
      if (n.nodeType === 3) { out.push(n.nodeValue); return; }
      if (n.nodeType !== 1) return;
      if (n.getAttribute('aria-hidden') === 'true' || n.classList.contains('visually-hidden')) return;
      const cs = getComputedStyle(n);
      if (cs.display === 'none' || cs.visibility === 'hidden') return;
      n.childNodes.forEach(walk);
    };
    walk(el);
    return out.join(' ');
  };
  // Même normalisation qu'axe-core : casse, ponctuation et symboles ignorés.
  window.__norm = (s) => (s || '').toLowerCase().normalize('NFC').replace(/[\p{P}\p{S}\p{Extended_Pictographic}]/gu, ' ').replace(/\s+/g, ' ').trim();
};

(async () => {
  const b = await chromium.launch();
  const errs = [];
  const newPage = async (theme, opts = {}) => {
    const ctx = await b.newContext({ ...devices['Pixel 7'], deviceScaleFactor: 1,
      // La CSP de l'app (V2.3) bloque l'injection d'axe-core en script inline : on la contourne pour l'audit seulement.
      bypassCSP: true });
    await ctx.addInitScript((t) => { try { localStorage.setItem('theme', t); } catch {} }, theme);
    await ctx.addInitScript(VISIBLE_TEXT);
    if (opts.tts) await ctx.addInitScript(FAKE_TTS);
    const p = await ctx.newPage(); p.setDefaultTimeout(5000);
    p.on('pageerror', (e) => errs.push(e.message));
    return [ctx, p];
  };

  /* ===== 1. axe-core : 35 écrans × 2 thèmes ===== */
  if (!ONLY || ONLY === 'axe') {
    const tally = {};
    let serious = [];
    for (const theme of ['light', 'dark']) {
      for (const [name, open, opts] of SCREENS) {
        const [ctx, p] = await newPage(theme, opts); // contexte neuf : aucun état gardé d'un écran à l'autre
        await p.goto(URL); await W(p, 700);
        try { await open(p); } catch (e) { ok(false, `${name} (${theme}) : écran non ouvert (${e.message.split('\n')[0]})`); await ctx.close(); continue; }
        await p.addScriptTag({ content: AXE });
        // label-content-name-mismatch est une règle « expérimentale » d'axe : activée ici, comme pendant l'audit.
        const res = await p.evaluate(() => window.axe.run(document, { resultTypes: ['violations'], rules: { 'label-content-name-mismatch': { enabled: true } } }));
        for (const v of res.violations) {
          // Plus d'exemption : le logo « Swip » est contrasté depuis la V4.3 (--color-logo, 4,89:1).
          const nodes = v.nodes;
          if (!nodes.length) continue;
          tally[v.id] = tally[v.id] || { impact: v.impact, screens: new Set(), nodes: 0, ex: nodes[0].target.join(' ') };
          tally[v.id].screens.add(`${name} (${theme})`); tally[v.id].nodes += nodes.length;
          if (['serious', 'critical'].includes(v.impact)) serious.push(`${name} (${theme}) : ${v.id} × ${nodes.length} (${nodes[0].target.join(' ')})`);
        }
        await ctx.close();
      }
    }
    for (const [id, t] of Object.entries(tally)) console.log(`     axe ${id} [${t.impact}] : ${t.screens.size} écran(s), ${t.nodes} nœud(s), ex. ${t.ex}`);
    ok(serious.length === 0, `axe-core : 0 violation sérieuse ou critique sur ${SCREENS.length} écrans × 2 thèmes ${serious.slice(0, 5).join(' | ')}`);
    for (const id of ['label-content-name-mismatch', 'landmark-one-main', 'page-has-heading-one', 'nested-interactive', 'region', 'heading-order']) {
      ok(!tally[id], `axe ${id} : 0 écran ${tally[id] ? `(${[...tally[id].screens].slice(0, 3).join(', ')})` : ''}`);
    }
  }

  /* ===== 2. Nom accessible = texte visible au début ; main unique ; un h1 par écran ===== */
  if (!ONLY || ONLY === 'structure') {
    let checked = 0;
    const bad = [], mains = [], h1s = [], order = [];
    for (const [name, open, opts] of SCREENS) {
      const [ctx, p] = await newPage('light', opts);
      await p.goto(URL); await W(p, 700);
      try { await open(p); } catch (e) { ok(false, `${name} : écran non ouvert`); await ctx.close(); continue; }
      const r = await p.evaluate(() => {
        const vis = (el) => el.getClientRects().length > 0 && !el.closest('[hidden]');
        const out = { n: 0, bad: [] };
        for (const el of document.querySelectorAll('button[aria-label], a[aria-label], [role=button][aria-label], [role=tab][aria-label], summary[aria-label]')) {
          if (!vis(el)) continue;
          const v = window.__norm(window.__visibleText(el));
          if (!v) continue; // bouton icône : pas de texte visible
          out.n++;
          if (!window.__norm(el.getAttribute('aria-label')).startsWith(v)) out.bad.push(`« ${el.getAttribute('aria-label').slice(0, 60)} » / visible « ${v.slice(0, 40)} »`);
        }
        out.mains = document.querySelectorAll('main, [role=main]').length;
        out.h1 = [...document.querySelectorAll('h1, [role=heading][aria-level="1"]')].filter((h) => !h.closest('[hidden]')).length;
        // Titres visibles : pas de saut de niveau (h1 → h3).
        const hs = [...document.querySelectorAll('h1, h2, h3, h4, h5, h6')].filter((h) => !h.closest('[hidden]')).map((h) => +h.tagName[1]);
        out.jump = hs.some((l, i) => i && l > hs[i - 1] + 1) ? hs.join(' ') : '';
        out.first = hs[0];
        return out;
      });
      checked += r.n;
      r.bad.forEach((x) => bad.push(`${name} : ${x}`));
      if (r.mains !== 1) mains.push(`${name} (${r.mains})`);
      if (r.h1 !== 1 || r.first !== 1) h1s.push(`${name} (${r.h1} h1, premier titre h${r.first})`);
      if (r.jump) order.push(`${name} : ${r.jump}`);
      await ctx.close();
    }
    ok(checked > 600 && bad.length === 0, `nom accessible qui commence par le texte visible : ${checked - bad.length}/${checked} boutons et liens sur ${SCREENS.length} écrans ${bad.slice(0, 4).join(' | ')}`);
    ok(mains.length === 0, `un seul <main> sur chaque écran ${mains.join(', ')}`);
    ok(h1s.length === 0, `un seul h1 par écran, et c'est le premier titre ${h1s.slice(0, 5).join(', ')}`);
    ok(order.length === 0, `titres sans saut de niveau ${order.slice(0, 4).join(' | ')}`);
  }

  /* ===== 3. Échap ===== */
  if (!ONLY || ONLY === 'echap') {
    const [ctx, p] = await newPage('light');
    const active = () => p.evaluate(() => { const e = document.activeElement; return e ? (e.dataset.pe || e.dataset.li || e.dataset.open || e.dataset.battle || e.dataset.frOpen || e.dataset.person || e.id || e.tagName) : null; });
    const visible = () => p.evaluate(() => [...document.querySelectorAll('.screen')].find((s) => !s.hidden).id);
    const esc = async () => { await p.keyboard.press('Escape'); await W(p, 500); };
    await p.goto(URL); await W(p, 800);

    // Rien d'ouvert : Échap ne fait rien.
    await esc();
    ok(await visible() === 'home', 'Accueil : Échap sans effet quand rien n\'est ouvert');

    // Fiches ouvertes au clavier, fermées par Échap, focus rendu à l'élément d'origine.
    const FICHES = [
      ['Personnages', '#open-personnages', '[data-pe=napoleon]', 'personnage-screen', 'personnages-screen', 'napoleon'],
      ['Lieux', '#open-lieux', '[data-li=versailles]', 'lieu-screen', 'lieux-screen', 'versailles'],
      ['Batailles (liste)', null, '#bat-list [data-open=austerlitz]', 'battle-screen', 'battles-screen', 'austerlitz'],
    ];
    for (const [label, entry, card, fiche, list, id] of FICHES) {
      await tab(p, 'home');
      if (entry) { await p.focus(entry); await p.keyboard.press('Enter'); await W(p, 600); }
      else { await tab(p, 'batailles'); await click(p, '#bat-views [data-view=liste]'); await W(p, 300); }
      await p.focus(card); await p.keyboard.press('Enter'); await W(p, 900);
      ok(await visible() === fiche, `${label} : la fiche s'ouvre au clavier`);
      ok(['pe-name', 'li-name', 'bat-name'].includes(await active()), `${label} : focus sur le titre de la fiche (${await active()})`);
      await esc();
      ok(await visible() === list, `${label} : Échap ferme la fiche (${await visible()})`);
      ok(await active() === id, `${label} : le focus revient sur l'élément d'origine (${await active()})`);
      await esc();
      ok(await visible() === list, `${label} : Échap sans effet sur la liste`);
    }
    // Batailles : marqueur de la carte (clavier) → fiche → Échap → marqueur.
    await tab(p, 'batailles'); await click(p, '#bat-views [data-view=carte]'); await W(p, 500);
    await p.focus('#bat-markers [data-battle=valmy]'); await p.keyboard.press('Enter'); await W(p, 1800);
    ok(await visible() === 'battle-screen', 'Batailles (carte) : Entrée sur un marqueur ouvre la fiche');
    await esc();
    ok(await visible() === 'battles-screen' && await active() === 'valmy', `Batailles (carte) : Échap ferme, focus sur le marqueur (${await active()})`);

    // Fiche ouverte depuis une autre fiche : Échap remonte d'un niveau à la fois.
    await click(p, '#bat-views [data-view=liste]'); await W(p, 300);
    await p.focus('#bat-list [data-open=austerlitz]'); await p.keyboard.press('Enter'); await W(p, 900);
    await W(p, 800);
    const person = await p.$('#bat-people [data-person]');
    if (person) {
      const pid = await person.getAttribute('data-person');
      await person.focus(); await p.keyboard.press('Enter'); await W(p, 900);
      ok(await visible() === 'personnage-screen', 'Bataille → Personnage : fiche ouverte');
      await esc();
      ok(await visible() === 'battle-screen' && await active() === pid, `Bataille → Personnage : Échap revient à la bataille, focus sur ${pid} (${await active()})`);
      await esc();
      ok(await visible() === 'battles-screen' && await active() === 'austerlitz', `puis Échap revient à la liste, focus sur Austerlitz (${await active()})`);
    } else ok(false, 'Austerlitz : aucun personnage lié trouvé');

    // Filtres ouverts (Batailles)
    await click(p, '#bat-filters summary'); await W(p, 200);
    await p.focus('#bat-filter-reset');
    await esc();
    ok(!(await p.$eval('#bat-filters', (d) => d.open)) && await active() === 'SUMMARY', `Batailles : Échap ferme les filtres, focus sur « Filtres » (${await active()})`);
    ok(await visible() === 'battles-screen', 'Batailles : la liste reste affichée');

    // Infobulle de la Carte
    await tab(p, 'map'); await W(p, 500);
    await p.dispatchEvent('#map-depts [data-code="33"]', 'click'); await W(p, 300);
    await p.focus('#map-tip-close');
    ok(await p.isVisible('#map-tip'), 'Carte : infobulle ouverte');
    await esc();
    ok(!(await p.isVisible('#map-tip')) && await active() === 'map-range', `Carte : Échap ferme l'infobulle, focus sur le curseur (${await active()})`);
    await esc();
    ok(await visible() === 'map-screen', 'Carte : Échap sans effet ensuite');

    // Frise : choix d'onglet d'un événement lié à plusieurs fiches
    await tab(p, 'frise'); await W(p, 500);
    const multi = await p.$eval('#fr-list [data-fr-open][aria-expanded]', (b) => b.dataset.frOpen);
    await p.focus(`[data-fr-open="${multi}"]`); await p.keyboard.press('Enter'); await W(p, 300);
    ok(await p.$eval(`#fr-ch-${multi}`, (c) => !c.hidden), `Frise : choix ouvert (${multi})`);
    await esc();
    ok(await p.$eval(`#fr-ch-${multi}`, (c) => c.hidden) && await active() === multi, `Frise : Échap ferme le choix, focus sur l'événement (${await active()})`);
    await ctx.close();
  }

  /* ===== 4. Carte des batailles, mineurs n° 3 à 6 ===== */
  if (!ONLY || ONLY === 'divers') {
    const [ctx, p] = await newPage('light');
    await p.goto(URL); await W(p, 700);
    await tab(p, 'batailles'); await W(p, 500);
    const m = await p.evaluate(() => {
      const svg = document.querySelector('#bat-map');
      const mk = [...svg.querySelectorAll('[data-battle]')];
      return { role: svg.getAttribute('role'), tab: svg.getAttribute('tabindex'), focusable: svg.tabIndex >= 0, n: mk.length, mkFocus: mk.every((g) => g.getAttribute('tabindex') === '0' && g.getAttribute('role') === 'button') };
    });
    ok(m.role === 'group' && m.tab === null && !m.focusable, `#bat-map : role="group", non focalisable (role ${m.role}, tabindex ${m.tab})`);
    ok(m.n === JSON.parse(require('fs').readFileSync(require('path').join(__dirname, '../data/batailles.json'), 'utf8')).battles.length && m.mkFocus, `les ${m.n} marqueurs restent focalisables (role="button", tabindex="0")`);
    await click(p, '#bat-views [data-view=liste]'); await W(p, 300);
    await click(p, '#bat-list [data-open=austerlitz]'); await W(p, 1500);
    const imgs = await p.$$eval('#bat-people img, #bat-lieux img', (l) => l.map((i) => [i.getAttribute('width'), i.getAttribute('height')]));
    ok(imgs.length > 0 && imgs.every(([w, h]) => w && h), `fiche de bataille : images avec width/height (${imgs.length})`);
    await tab(p, 'home'); await click(p, '#start-btn'); await W(p, 600);
    const reg = await p.evaluate(() => { const r = document.querySelector('.feed-top').closest('main, [role=region], header, nav, aside, footer, section[aria-labelledby]'); return r ? (r.getAttribute('role') || r.tagName) : null; });
    ok(!!reg, `flux : barre de progression et XP dans un repère (${reg})`);
    ok((await p.textContent('#feed-h')).length > 0, `flux : h1 = nom du chapitre (« ${await p.textContent('#feed-h')} »)`);
    await ctx.close();
    const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
    const sw = fs.readFileSync(path.join(root, 'sw.js'), 'utf8');
    ok(sw.includes('"icons/icon-maskable-512.png"'), 'service worker : icon-maskable-512.png en cache');
    ok(/histoswip-v(\d+)/.test(sw) && +sw.match(/histoswip-v(\d+)/)[1] >= 22, `service worker : cache ≥ v22 (${sw.match(/histoswip-v\d+/)[0]})`);
    ok(html.includes('name="apple-mobile-web-app-capable" content="yes"') && html.includes('name="apple-mobile-web-app-status-bar-style"'), 'iOS : apple-mobile-web-app-capable et status-bar-style');
    const icon = path.join(root, 'icons/apple-touch-icon-180.png');
    const png = fs.existsSync(icon) ? fs.readFileSync(icon) : null;
    ok(png && png.readUInt32BE(16) === 180 && png.readUInt32BE(20) === 180 && html.includes('href="icons/apple-touch-icon-180.png"') && sw.includes('"icons/apple-touch-icon-180.png"'), 'iOS : icône 180 × 180, déclarée et en cache');
  }

  await b.close();
  ok(!errs.length, `aucune erreur JS ${errs.slice(0, 3).join(' | ')}`);
  console.log(fails ? `\n${fails} échec(s).` : '\nTous les tests passent.');
  process.exit(fails ? 1 : 0);
})();

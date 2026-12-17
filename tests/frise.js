// Tests de l'onglet Frise (lot 2). Usage : python3 -m http.server 8000, puis node tests/frise.js
// Vérifie :
//  - données : 100 à 300 événements (plafond du lot V6) (personnages compris), de -50 000 à 2026, triés ; champs obligatoires ; titre ≤ 60 ;
//    chaque lien_fiche pointe vers une fiche existante (carte de l'accueil, carte ou département
//    des Régions, bataille, tracé de la Carte) ; titre, contexte et source repris de la fiche ;
//    data/frise.json à jour avec tools/build-frise.mjs ;
//  - affichage : 5 onglets, tous les événements du plus ancien au plus récent, groupés par époque,
//    aria-label, rôles, navigation au clavier (Tab + Entrée) ;
//  - ouverture de la bonne fiche pour chaque type, choix d'onglet pour les événements multi-onglets,
//    bouton « ← Frise » et retour au même événement ;
//  - filtres époque / onglet / région combinés, réinitialisation, gardés pendant la session seulement ;
//  - vue compacte : points, zoom, détail, ouverture ;
//  - audio (synthèse simulée) : titre + date + contexte, jamais la source ;
//  - mode sombre, prefers-reduced-motion, barre à 5 onglets à 320 px, hors ligne ;
//  - fluidité du défilement avec le processeur bridé ×6 (mesure indicative en headless) ;
//  - V6 : rendu à la demande (cartes légères complétées à l'approche de l'écran), avec 196 puis
//    300 événements (frise factice servie par page.route, jamais écrite sur disque) ;
//  - V6-suite : recherche par mot-clé (sans accents, titre et contexte, < 100 ms) et saut à une époque.
const { chromium, devices } = require('playwright');
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const URL = process.env.HISTOSWIP_URL || 'http://localhost:8000/';
let fails = 0;
const ok = (cond, msg) => { console.log(`${cond ? 'OK  ' : 'ÉCHEC'} ${msg}`); if (!cond) fails++; };
const root = path.join(__dirname, '..');
const read = (f) => JSON.parse(fs.readFileSync(path.join(root, f), 'utf8'));

/* ===== 1. Données ===== */
const F = read('data/frise.json'), M = read('data/main.json'), R = read('data/regions.json'), B = read('data/batailles.json'), C = read('data/map.json'), PE = read('data/personnages.json'), LI = read('data/lieux.json');
const EV = F.evenements;
ok(EV.length >= 100 && EV.length <= 300, `${EV.length} événements (100 à 300)`);
const BF = fs.readFileSync(path.join(root, 'tools/build-frise.mjs'), 'utf8');
ok(/const PLANCHER = 100, PLAFOND = 300;/.test(BF) && /out\.length < PLANCHER \|\| out\.length > PLAFOND/.test(BF), 'tools/build-frise.mjs refuse un total hors de 100-300 (lot V6)');
ok(EV.every((e) => e.date.annee >= -50000 && e.date.annee <= 2026), 'toutes les dates entre -50 000 et 2026');
const key = (e) => e.date.annee * 10000 + (e.date.mois || 0) * 100 + (e.date.jour || 0);
ok(EV.every((e, i) => i === 0 || e.date.annee >= EV[i - 1].date.annee), 'événements triés du plus ancien au plus récent');
ok(new Set(EV.map((e) => e.id)).size === EV.length, 'identifiants uniques');
const FIELDS = ['id', 'date', 'date_affichage', 'titre', 'epoque', 'onglet_source', 'lien_fiche', 'contexte', 'source'];
ok(EV.every((e) => FIELDS.every((f) => e[f] != null && e[f] !== '')), `champs obligatoires présents (${FIELDS.join(', ')})`);
ok(EV.every((e) => e.titre.length <= 60), 'titres de 60 caractères au plus');
ok(EV.every((e) => e.onglet_source.length === e.lien_fiche.length && e.onglet_source.length >= 1), 'un lien_fiche par onglet source');
ok(EV.every((e) => F.epoques.some((x) => x.id === e.epoque)), 'chaque époque est connue');
ok(EV.every((e) => e.source.url && e.source.url.startsWith('https://') && e.source.label), 'chaque événement cite la source de sa fiche (URL https)');
const cards = new Map();
M.chapters.forEach((ch) => ch.cards.forEach((c) => cards.set(c.id, { c, tab: 'accueil', src: M.sources[c.source] })));
R.regions.forEach((r) => { r.cards.forEach((c) => cards.set(c.id, { c, tab: 'regions', src: R.sources[c.source], r })); r.depts.forEach((d) => d.cards.forEach((c) => cards.set(c.id, { c, tab: 'regions', src: R.sources[c.source], r }))); });
const bad = [];
EV.forEach((e) => e.lien_fiche.forEach((l, i) => {
  const kind = l.slice(0, l.indexOf('-')), k = l.slice(l.indexOf('-') + 1), tab = e.onglet_source[i];
  let found = false;
  if (kind === 'accueil' || (kind === 'regions' && !k.startsWith('dept-'))) found = cards.has(k) && cards.get(k).tab === tab;
  else if (kind === 'regions') found = tab === 'regions' && R.regions.some((r) => r.depts.some((d) => d.code === k.slice(5) && d.cards.length));
  else if (kind === 'bataille') found = tab === 'batailles' && B.battles.some((b) => b.id === k);
  else if (kind === 'carte') found = tab === 'carte' && C.snapshots.some((s) => String(s.from) === k);
  else if (kind === 'personnage') found = tab === 'personnages' && PE.personnages.some((x) => x.id === k);
  else if (kind === 'lieu') found = tab === 'lieux' && LI.lieux.some((x) => x.id === k) && !(LI.courtes || []).some((x) => x.id === k); // lots V5 et V7-quater : les 34 fiches complètes, jamais une fiche courte
  if (!found) bad.push(`${e.id} → ${l}`);
}));
ok(bad.length === 0, `chaque lien_fiche pointe vers une fiche existante${bad.length ? ' : ' + bad.join(', ') : ''}`);
// Rien d'inventé : le contexte est une phrase de la fiche, la source est celle de la fiche.
const ctxBad = EV.filter((e) => {
  const l = e.lien_fiche[0], kind = l.slice(0, l.indexOf('-')), k = l.slice(l.indexOf('-') + 1);
  if (kind === 'accueil' || kind === 'regions') { const x = cards.get(k); return !x.c.text.replace(/\s+/g, ' ').startsWith(e.contexte.split(' ').slice(0, 6).join(' ')) || x.src.url !== e.source.url; }
  if (kind === 'bataille') { const b = B.battles.find((y) => y.id === k); return !b.summary.startsWith(e.contexte.split(' ').slice(0, 6).join(' ')); }
  if (kind === 'personnage') { const x = PE.personnages.find((y) => y.id === k); return x.resume !== e.contexte || x.sources[x.principale || 'wp'].url !== e.source.url; }
  if (kind === 'lieu') { const x = LI.lieux.find((y) => y.id === k); return x.resume !== e.contexte || x.sources[x.principale || 'wp'].url !== e.source.url; }
  const s = C.snapshots.find((y) => String(y.from) === k); return !e.contexte.includes(s.label) || C.sources[s.src].url !== e.source.url;
}).map((e) => e.id);
ok(ctxBad.length === 0, `contexte et source repris de la fiche liée${ctxBad.length ? ' : ' + ctxBad.join(', ') : ''}`);
const before = fs.readFileSync(path.join(root, 'data/frise.json'), 'utf8');
execFileSync('node', [path.join(root, 'tools/build-frise.mjs')], { stdio: 'pipe' });
ok(fs.readFileSync(path.join(root, 'data/frise.json'), 'utf8') === before, 'data/frise.json est à jour (régénéré à l\'identique par tools/build-frise.mjs)');
const multi = EV.filter((e) => e.onglet_source.length > 1);
ok(multi.some((e) => e.id === 'verdun' && e.onglet_source.join() === 'batailles,accueil,regions'), 'Verdun : Batailles + Accueil + Régions (Meuse)');
const sw = fs.readFileSync(path.join(root, 'sw.js'), 'utf8');
ok(['frise.js', 'frise.css', 'data/frise.json'].every((f) => sw.includes(`"${f}"`)) && !sw.includes('histoswip-v15"'), 'service worker : fichiers de la frise en cache, version du cache changée');

const FAKE_TTS = () => {
  window.__tts = { spoken: [] };
  class U { constructor(t) { this.text = t; } }
  const v = [{ name: 'Amélie', lang: 'fr-FR', voiceURI: 'Amélie', localService: true }];
  const synth = { speaking: false, paused: false, pending: false, getVoices: () => v, speak(u) { window.__tts.spoken.push(u.text); window.__tts.cur = u; }, cancel() { const u = window.__tts.cur; window.__tts.cur = null; if (u && u.onerror) u.onerror({ error: 'interrupted' }); }, pause() {}, resume() {}, addEventListener() {} };
  window.__tts.finish = () => { const u = window.__tts.cur; window.__tts.cur = null; if (u && u.onend) u.onend({}); };
  Object.defineProperty(window, 'speechSynthesis', { value: synth, configurable: true });
  window.SpeechSynthesisUtterance = U;
};
const visible = (p) => p.evaluate(() => [...document.querySelectorAll('.screen')].find((s) => !s.hidden).id);
async function newPage(b, opts = {}) {
  const ctx = await b.newContext({ ...devices['Pixel 7'], deviceScaleFactor: 1, ...opts });
  await ctx.addInitScript(FAKE_TTS);
  const p = await ctx.newPage(); p.errs = [];
  p.on('pageerror', (e) => p.errs.push(e.message)); p.on('console', (m) => { if (m.type() === 'error') p.errs.push(m.text()); });
  await p.goto(URL); await p.waitForTimeout(900);
  return { ctx, p };
}
const openFrise = async (p) => { await p.click('#tabbar [data-tab=frise]'); await p.waitForTimeout(600); };
// Ouvre le sélecteur d'un événement multi-onglets s'il est fermé, puis choisit l'onglet i.
const choose = async (p, id, i) => { if (await p.isHidden(`#fr-ch-${id}`)) await p.click(`[data-fr-open=${id}]`); await p.click(`#fr-ch-${id} [data-i="${i}"]`); };
const back = async (p, scr) => { await p.click(`#${scr} [data-frise-back]`); await p.waitForTimeout(500); };

(async () => {
  const b = await chromium.launch();

  /* ===== 2. Affichage, ouverture des fiches, retour ===== */
  {
    const { ctx, p } = await newPage(b);
    const tabs = await p.$$eval('#tabbar [data-tab]', (l) => l.map((x) => x.textContent.trim()));
    ok(tabs.join('/') === 'Accueil/Carte/Régions/Batailles/Frise', `barre du bas : ${tabs.join(' / ')}`);
    await openFrise(p);
    ok(await visible(p) === 'frise-screen' && await p.getAttribute('#tabbar [data-tab=frise]', 'aria-current') === 'page', 'onglet Frise ouvert et marqué actif');
    const ids = await p.$$eval('.fr-item', (l) => l.map((x) => x.id.slice(3)));
    ok(ids.length === EV.length && ids.join() === EV.map((e) => e.id).join(), `${ids.length} événements affichés, dans l'ordre chronologique`);
    const heads = await p.$$eval('.fr-era-h', (l) => l.map((x) => x.firstChild.textContent.trim()));
    ok(heads.length === 7 && heads[0] === 'Préhistoire' && heads[6] === 'XXe-XXIe', `regroupés par époque : ${heads.join(', ')}`);
    ok(await p.$eval('.fr-era-h', (h) => getComputedStyle(h).position) === 'sticky', 'en-têtes d\'époque collants');
    const aria = await p.getAttribute('[data-fr-open=austerlitz]', 'aria-label');
    ok(/^Bataille d'Austerlitz, 2 décembre 1805, victoire française\./.test(aria), `aria-label : « ${aria} »`);
    ok(await p.$eval('#fr-list ol', (o) => o.tagName) === 'OL' && await p.getAttribute('#fr-views', 'role') === 'group' && await p.getAttribute('#fr-count', 'role') === 'status', 'listes ordonnées, groupes et statut ARIA');

    // Carte de l'accueil
    await p.click('[data-fr-open=code-civil]'); await p.waitForTimeout(700);
    ok(await visible(p) === 'feed-screen' && /Code civil/.test(await p.textContent('#feed .slide:first-child .card-title')), 'Code civil → carte « Le Code civil » de l\'accueil');
    ok(await p.isVisible('#feed-screen [data-frise-back]') && !(await p.isVisible('#close-feed')), 'fiche : bouton « ← Frise » en haut');
    await back(p, 'feed-screen');
    ok(await visible(p) === 'frise-screen' && await p.evaluate(() => document.activeElement.dataset.frOpen) === 'code-civil', '← Frise : retour à la frise, sur le même événement');
    // Carte de l'onglet Régions (carte d'un département)
    await p.click('[data-fr-open=chemin-de-fer]'); await p.waitForTimeout(700);
    ok(/premier chemin de fer/i.test(await p.textContent('#feed .slide:first-child .card-title')), 'Premier chemin de fer → carte de la Loire (Régions)');
    await back(p, 'feed-screen');
    // Bataille
    await p.click('[data-fr-open=austerlitz]'); await p.waitForTimeout(1200);
    ok(await visible(p) === 'battle-screen' && /Austerlitz/.test(await p.textContent('#bat-head')), 'Austerlitz → fiche de la bataille');
    ok(await p.isVisible('#battle-screen [data-frise-back]') && await p.getAttribute('#tabbar [data-tab=frise]', 'aria-current') === 'page', 'fiche bataille : « ← Frise », onglet Frise toujours actif');
    await back(p, 'battle-screen');
    // Tracé de l'onglet Carte
    await p.click('[data-fr-open=departements-1790]'); await p.waitForTimeout(1200);
    ok(await visible(p) === 'map-screen' && (await p.textContent('#map-date')).trim() === '1790' && /Création des 83 départements/.test(await p.textContent('#map-snap')), 'Création des 83 départements → Carte en 1790, tracé correspondant');
    ok(/Louis XVI/.test(await p.textContent('#ruler-name')), 'Carte : chef de l\'État à la date du tracé (Louis XVI)');
    await back(p, 'map-screen');
    await p.click('[data-fr-open=narbonnaise]'); await p.waitForTimeout(800);
    ok(/121 av/.test(await p.textContent('#map-date')) && /Aucun chef/.test(await p.textContent('#ruler-name')), 'tracé avant Clovis : 121 av. J.-C., pas de roi affiché');
    await back(p, 'map-screen');

    // Multi-onglets : Verdun
    await p.click('[data-fr-open=verdun]'); await p.waitForTimeout(200);
    ok(await visible(p) === 'frise-screen' && await p.getAttribute('[data-fr-open=verdun]', 'aria-expanded') === 'true', 'Verdun : le clic ouvre le sélecteur au lieu d\'une fiche');
    const choices = await p.$$eval('#fr-ch-verdun button', (l) => l.map((x) => x.textContent));
    ok(choices.join(' | ') === 'Voir dans Batailles | Voir dans Accueil | Voir dans Régions · Meuse (55)', `choix : ${choices.join(' | ')}`);
    ok(await p.evaluate(() => document.activeElement.textContent) === 'Voir dans Batailles', 'focus sur le premier choix');
    await p.click('#fr-ch-verdun [data-i="2"]'); await p.waitForTimeout(700); await back(p, 'feed-screen');
    ok(await p.isVisible('#fr-ch-verdun') && await p.evaluate(() => document.activeElement.dataset.i) === '2', 'au retour, le sélecteur reste ouvert, focus sur le choix utilisé');
    await p.click('#fr-ch-verdun [data-i="2"]'); await p.waitForTimeout(700);
    const meuse = R.regions.find((r) => r.id === 'ges').depts.find((d) => d.code === '55').cards[0];
    const first = await p.$eval('#feed .slide:first-child', (s) => s.textContent);
    ok(first.includes(meuse.title || meuse.question), 'Verdun → Régions : série de la Meuse (55), à sa première carte');
    await back(p, 'feed-screen');
    await choose(p, 'verdun', 0); await p.waitForTimeout(1200);
    ok(/Verdun/.test(await p.textContent('#bat-head')), 'Verdun → Batailles : fiche de Verdun');
    await back(p, 'battle-screen');
    await choose(p, 'verdun', 1); await p.waitForTimeout(700);
    ok(/Verdun/.test(await p.textContent('#feed .slide:first-child .card-title')), 'Verdun → Accueil : carte « Verdun » de la Grande Guerre');
    await back(p, 'feed-screen');

    // Toutes les fiches s'ouvrent (un clic par lien). QUICK=1 saute ces deux boucles (≈ 3 min).
    const misses = [];
    for (const e of process.env.QUICK ? [] : EV) {
      for (let i = 0; i < e.lien_fiche.length; i++) {
        const r = await p.evaluate(([id, i]) => new Promise((res) => {
          const ev = window.HistoFrise._data().evenements.find((x) => x.id === id);
          const btn = ev.onglet_source.length > 1 ? null : document.querySelector(`[data-fr-open="${id}"]`);
          if (btn) btn.click(); else { const ch = document.getElementById(`fr-ch-${id}`); if (!ch || ch.hidden) document.querySelector(`[data-fr-open="${id}"]`).click(); document.querySelector(`#fr-ch-${id} [data-i="${i}"]`).click(); }
          setTimeout(() => res([...document.querySelectorAll('.screen')].find((s) => !s.hidden).id), 450);
        }), [e.id, i]);
        const want = { accueil: 'feed-screen', regions: 'feed-screen', batailles: 'battle-screen', carte: 'map-screen', personnages: 'personnage-screen', lieux: 'lieu-screen' }[e.onglet_source[i]];
        if (r !== want) misses.push(`${e.id}[${i}] → ${r}`);
        await p.evaluate(() => { const v = [...document.querySelectorAll('.screen')].find((s) => !s.hidden); v.querySelector('[data-frise-back]').click(); });
        await p.waitForTimeout(150);
      }
    }
    ok(misses.length === 0, `les ${EV.reduce((n, e) => n + e.lien_fiche.length, 0)} liens ouvrent l'écran attendu${misses.length ? ' : ' + misses.slice(0, 5).join(', ') : ''}`);
    // La bonne carte est en tête du flux pour les cartes (accueil et régions)
    const wrong = [];
    for (const e of (process.env.QUICK ? [] : EV).filter((x) => x.onglet_source.length === 1 && /^(accueil|regions)-(?!dept)/.test(x.lien_fiche[0]))) {
      await p.click(`[data-fr-open="${e.id}"]`); await p.waitForTimeout(350);
      const t = await p.textContent('#feed .slide:first-child .card-title');
      const card = cards.get(e.lien_fiche[0].replace(/^(accueil|regions)-/, ''));
      if (t.trim() !== card.c.title) wrong.push(`${e.id} (${t.trim()})`);
      await back(p, 'feed-screen');
    }
    ok(wrong.length === 0, `chaque carte ouverte est bien la carte liée${wrong.length ? ' : ' + wrong.join(', ') : ''}`);
    // Quitter par la barre d'onglets : plus de « ← Frise »
    await p.click('[data-fr-open=austerlitz]'); await p.waitForTimeout(900);
    await p.click('#tabbar [data-tab=batailles]'); await p.waitForTimeout(800);
    ok(!(await p.evaluate(() => document.body.classList.contains('from-frise'))) && await p.getAttribute('#tabbar [data-tab=batailles]', 'aria-current') === 'page', 'changer d\'onglet efface le retour vers la frise');
    await p.click('#bat-views [data-view=liste]'); await p.waitForTimeout(200);
    await p.click('#bat-list [data-open=austerlitz]'); await p.waitForTimeout(900);
    ok(!(await p.isVisible('#battle-screen [data-frise-back]')) && await p.isVisible('#close-battle'), 'fiche ouverte hors frise : pas de bouton « ← Frise »');
    ok(p.errs.length === 0, `aucune erreur JS ${p.errs.join(' ')}`);
    await ctx.close();
  }

  /* ===== 3. Filtres ===== */
  {
    const { ctx, p } = await newPage(b);
    await openFrise(p);
    const n = () => p.$$eval('.fr-item', (l) => l.length);
    const expect = (f) => EV.filter(f).length;
    await p.click('[data-fr-f=epoques][data-val=xxe]'); await p.waitForTimeout(150);
    ok(await n() === expect((e) => e.epoque === 'xxe'), `époque XXe-XXIe : ${await n()} événements`);
    await p.click('[data-fr-f=epoques][data-val=xixe]'); await p.waitForTimeout(150);
    ok(await n() === expect((e) => ['xxe', 'xixe'].includes(e.epoque)), 'deux époques : elles s\'additionnent');
    await p.click('[data-fr-f=onglets][data-val=batailles]'); await p.waitForTimeout(150);
    ok(await n() === expect((e) => ['xxe', 'xixe'].includes(e.epoque) && e.onglet_source.includes('batailles')), `+ onglet Batailles : ${await n()} (les groupes se combinent)`);
    await p.selectOption('#fr-f-region', 'ges'); await p.waitForTimeout(150);
    ok(await n() === expect((e) => ['xxe', 'xixe'].includes(e.epoque) && e.onglet_source.includes('batailles') && e.region === 'ges'), `+ région Grand Est : ${await n()} (Sedan, Verdun)`);
    ok((await p.$$eval('.fr-item', (l) => l.map((x) => x.id))).join() === 'fr-sedan,fr-verdun', 'résultat : Sedan et Verdun');
    ok(/Réinitialiser \(4\)/.test(await p.textContent('#fr-reset')), 'bouton Réinitialiser avec le nombre de filtres actifs');
    await p.selectOption('#fr-f-region', 'cor'); await p.waitForTimeout(150);
    ok(await n() === 0 && await p.isVisible('#fr-empty'), 'aucun résultat : message « Aucun événement… »');
    await p.reload(); await p.waitForTimeout(800); await openFrise(p);
    ok(await n() === 0 && await p.inputValue('#fr-f-region') === 'cor', 'filtres gardés pendant la session (rechargement)');
    await p.click('#fr-reset'); await p.waitForTimeout(150);
    ok(await n() === EV.length && await p.isDisabled('#fr-reset'), 'Réinitialiser : tout réapparaît');
    await p.selectOption('#fr-f-region', 'gp'); await p.waitForTimeout(100);
    ok(await n() === expect((e) => e.region === 'gp'), `région Guadeloupe (outre-mer) : ${await n()}`);
    const page2 = await ctx.browser().newContext({ ...devices['Pixel 7'], deviceScaleFactor: 1 });
    const q = await page2.newPage(); await q.goto(URL); await q.waitForTimeout(700); await q.click('#tabbar [data-tab=frise]'); await q.waitForTimeout(600);
    ok(await q.$$eval('.fr-item', (l) => l.length) === EV.length, 'réouverture de l\'app : frise complète (filtres remis à zéro)');
    await page2.close();
    await ctx.close();
  }

  /* ===== 4. Vue compacte ===== */
  {
    const { ctx, p } = await newPage(b);
    await openFrise(p);
    await p.click('#fr-views [data-view=compacte]'); await p.waitForTimeout(300);
    ok(await p.isVisible('#fr-compact') && !(await p.isVisible('#fr-list')), 'vue compacte affichée');
    ok(await p.$$eval('.fr-pt', (l) => l.length) === EV.length, `${EV.length} points sur la frise horizontale`);
    const xs = await p.$$eval('.fr-pt', (l) => l.map((x) => parseFloat(x.style.left)));
    ok(xs.every((x, i) => i === 0 || x > xs[i - 1]), 'points rangés de gauche à droite dans l\'ordre chronologique');
    // Pas de chevauchement entre étiquettes d'une même rangée
    const overlap = await p.$$eval('.fr-pt', (l) => { const rows = {}; let n = 0; l.forEach((x) => { const r = x.getBoundingClientRect(); const k = Math.round(r.top); (rows[k] = rows[k] || []).forEach((o) => { if (r.left < o.right - 1 && o.left < r.right - 1) n++; }); rows[k].push(r); }); return n; });
    ok(overlap === 0, `aucune étiquette ne se chevauche (${overlap})`);
    const w0 = await p.$eval('#fr-track', (t) => t.scrollWidth);
    await p.click('#fr-zoom-in'); await p.waitForTimeout(150);
    const w1 = await p.$eval('#fr-track', (t) => t.scrollWidth);
    ok(w1 > w0, `zoom + : frise élargie (${w0} → ${w1} px)`);
    await p.click('#fr-zoom-out'); await p.click('#fr-zoom-out'); await p.waitForTimeout(150);
    ok(await p.$eval('#fr-track', (t) => t.scrollWidth) < w0, 'zoom − : frise resserrée');
    await p.click('[data-fr-f=epoques][data-val=moyen-age]'); await p.waitForTimeout(150);
    ok(await p.$$eval('.fr-pt', (l) => l.length) === EV.filter((e) => e.epoque === 'moyen-age').length, 'filtres appliqués à la vue compacte');
    await p.click('#fr-reset'); await p.waitForTimeout(150);
    await p.focus('[data-fr-pick=valmy]'); await p.keyboard.press('Enter'); await p.waitForTimeout(200);
    ok(await p.isVisible('#fr-detail') && /Valmy/.test(await p.textContent('#fr-detail')) && await p.getAttribute('[data-fr-pick=valmy]', 'aria-pressed') === 'true', 'clavier : Entrée sur un point affiche son détail');
    const go = await p.$$eval('#fr-detail [data-fr-go]', (l) => l.map((x) => x.textContent));
    ok(go.join(' | ') === 'Voir dans Batailles | Voir dans Régions · Marne (51)', `détail : ${go.join(' | ')}`);
    await p.click('#fr-detail [data-fr-go][data-i="0"]'); await p.waitForTimeout(1000);
    ok(/Valmy/.test(await p.textContent('#bat-head')), 'vue compacte → fiche de Valmy');
    await back(p, 'battle-screen');
    ok(await visible(p) === 'frise-screen' && await p.isVisible('#fr-compact'), 'retour dans la vue compacte');
    ok(p.errs.length === 0, `aucune erreur JS ${p.errs.join(' ')}`);
    await ctx.close();
  }

  /* ===== 5. Clavier, audio, sombre, mouvement réduit, petit écran ===== */
  {
    const { ctx, p } = await newPage(b, { colorScheme: 'dark', reducedMotion: 'reduce' });
    await openFrise(p);
    await p.focus('#fr-f-region');
    let reached = false;
    for (let i = 0; i < 8 && !reached; i++) { await p.keyboard.press('Tab'); reached = await p.evaluate(() => document.activeElement.dataset.frOpen === 'chauvet'); }
    ok(reached, 'Tab : du filtre au premier événement');
    await p.keyboard.press('Enter'); await p.waitForTimeout(200);
    ok(await p.evaluate(() => document.activeElement.textContent) === 'Voir dans Régions · Auvergne-Rhône-Alpes', 'Entrée sur un événement multi-onglets : sélecteur ouvert, focus sur le premier choix');
    await p.keyboard.press('Enter'); await p.waitForTimeout(700);
    ok(await visible(p) === 'feed-screen', 'Entrée : ouvre la fiche');
    await back(p, 'feed-screen');
    // Audio (V6 : le bouton apparaît quand la carte approche de l'écran)
    await p.locator('#fr-austerlitz').scrollIntoViewIfNeeded(); await p.waitForTimeout(150);
    await p.click('#fr-austerlitz .audio-btn'); await p.waitForTimeout(100);
    ok(await p.$eval('#fr-austerlitz [data-audio-ctl]', (c) => c.dataset.state) === 'playing', 'pendant la lecture : bouton en pause (⏸)');
    for (let i = 0; i < 6; i++) await p.evaluate(() => window.__tts.finish());
    ok(await p.$eval('#fr-austerlitz [data-audio-ctl]', (c) => c.dataset.state) !== 'playing', 'fin de lecture : retour à l\'état initial');
    const said = await p.evaluate(() => window.__tts.spoken.join(' '));
    const ev = EV.find((e) => e.id === 'austerlitz');
    ok(said.startsWith(ev.titre) && said.includes(ev.date_affichage) && said.includes(ev.contexte.slice(0, 40)), `🔊 Écouter : titre, date, contexte (« ${said.slice(0, 70)}… »)`);
    ok(!said.includes(ev.source.label) && !said.includes('BATAILLES'), 'source et badges jamais lus');
    ok(await p.getAttribute('#fr-austerlitz .audio-btn', 'aria-label') !== null, 'bouton audio avec aria-label');
    await p.locator('#fr-code-civil').scrollIntoViewIfNeeded(); await p.waitForTimeout(150);
    await p.click('#fr-code-civil .audio-btn'); await p.waitForTimeout(100);
    await p.click('[data-fr-open=code-civil]'); await p.waitForTimeout(600);
    ok(await p.evaluate(() => !window.__tts.cur), 'ouvrir une fiche arrête la lecture');
    await back(p, 'feed-screen');
    const full = await p.$$eval('.fr-item:not(.fr-lite)', (l) => l.every((x) => x.querySelectorAll('.audio-btn').length === 1));
    await p.evaluate(() => window.HistoFrise._hydrateAll());
    const all = await p.$$eval('.fr-item .audio-btn', (l) => l.length);
    ok(full && all === EV.length, `un bouton audio par événement (${all}, une fois les cartes complétées)`);
    // Sombre
    ok(await p.evaluate(() => getComputedStyle(document.querySelector('.fr-card')).backgroundColor) === 'rgb(36, 33, 28)', 'mode sombre : cartes de la frise sur la surface sombre');
    const eraBg = await p.$$eval('.fr-era-h', (l) => [...new Set(l.map((h) => getComputedStyle(h).backgroundColor))].length);
    ok(eraBg === 7, `mode sombre : 7 teintes d'époque distinctes (${eraBg})`);
    // Mouvement réduit
    ok(await p.evaluate(() => [...document.querySelectorAll('#frise-screen *')].every((e) => { const cs = getComputedStyle(e); return cs.animationName === 'none' && (cs.transitionDuration === '0s' || cs.transitionDuration.split(',').every((d) => parseFloat(d) === 0)); })), 'prefers-reduced-motion : aucune animation ni transition dans la frise');
    // 5 onglets à 320 px
    await p.setViewportSize({ width: 320, height: 640 }); await p.waitForTimeout(200);
    const tb = await p.$$eval('#tabbar [data-tab]', (l) => l.map((x) => { const r = x.getBoundingClientRect(); const s = x.querySelector('span'); return { w: r.width, h: r.height, fit: s.scrollWidth <= r.width, right: r.right }; }));
    ok(tb.every((x) => x.w >= 56 && x.h >= 44 && x.fit) && tb[4].right <= 320, `320 px : 5 onglets d'au moins ${Math.floor(Math.min(...tb.map((x) => x.w)))} × ${Math.floor(Math.min(...tb.map((x) => x.h)))} px, libellés entiers`);
    ok(await p.evaluate(() => document.documentElement.scrollWidth) <= 320, '320 px : pas de défilement horizontal de la page');
    ok(p.errs.length === 0, `aucune erreur JS ${p.errs.join(' ')}`);
    await ctx.close();
  }

  /* ===== 6. Hors ligne ===== */
  {
    const { ctx, p } = await newPage(b);
    await p.evaluate(() => navigator.serviceWorker.ready); await p.waitForTimeout(1500);
    await p.reload(); await p.waitForTimeout(800);
    await ctx.setOffline(true);
    await p.reload(); await p.waitForTimeout(1000);
    await openFrise(p);
    ok(await p.$$eval('.fr-item', (l) => l.length) === EV.length, 'mode avion : la frise s\'affiche en entier');
    await p.click('[data-fr-open=austerlitz]'); await p.waitForTimeout(1200);
    ok(/Austerlitz/.test(await p.textContent('#bat-head')), 'mode avion : une fiche s\'ouvre depuis la frise');
    await back(p, 'battle-screen');
    await p.click('[data-fr-open=departements-1790]'); await p.waitForTimeout(1200);
    ok(/1790/.test(await p.textContent('#map-date')), 'mode avion : la Carte s\'ouvre depuis la frise');
    await ctx.setOffline(false);
    await ctx.close();
  }

  /* ===== 7. Fluidité du défilement (CPU bridé ×6) ===== */
  {
    const { ctx, p } = await newPage(b);
    await openFrise(p);
    const cdp = await ctx.newCDPSession(p);
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: 6 });
    const r = await p.evaluate(() => new Promise((res) => {
      const frames = []; let last = performance.now(); const end = last + 4000;
      const max = document.documentElement.scrollHeight - innerHeight;
      const step = () => {
        const now = performance.now(); frames.push(now - last); last = now;
        window.scrollBy(0, 14);
        if (now < end && scrollY < max) requestAnimationFrame(step); else res(frames.slice(2));
      };
      requestAnimationFrame(step);
    }));
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 });
    const sorted = [...r].sort((a, b) => a - b);
    const med = sorted[Math.floor(sorted.length / 2)], p95 = sorted[Math.floor(sorted.length * 0.95)];
    const fps = 1000 / (r.reduce((a, c) => a + c, 0) / r.length);
    console.log(`INFO défilement CPU ×6 : ${r.length} images, ${fps.toFixed(0)} i/s en moyenne, médiane ${med.toFixed(1)} ms, 95e centile ${p95.toFixed(1)} ms`);
    ok(med <= 20, `défilement CPU ×6 : image médiane ${med.toFixed(1)} ms (≤ 20 ms, mesure headless indicative)`);
    const cv = await p.$eval('.fr-item', (e) => getComputedStyle(e).contentVisibility);
    ok(cv === 'auto', 'événements hors écran non rendus (content-visibility: auto)');
    await ctx.close();
  }

  /* ===== 8. V6 : rendu à la demande (196 événements, puis 300 factices) ===== */
  {
    const { ctx, p } = await newPage(b);
    await openFrise(p);
    const st = () => p.evaluate(() => {
      const items = [...document.querySelectorAll('#fr-list .fr-item')];
      const lite = items.filter((x) => x.classList.contains('fr-lite'));
      const inView = items.filter((x) => { const r = x.getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight; });
      return { n: items.length, lite: lite.length, firstFull: !items[0].classList.contains('fr-lite'), viewFull: inView.every((x) => !x.classList.contains('fr-lite')), last: items[items.length - 1].classList.contains('fr-lite'), first: items[0].classList.contains('fr-lite') };
    });
    let s = await st();
    ok(s.n === EV.length && s.lite > 0 && s.firstFull && s.viewFull, `V6 : ${s.n} cartes dans la page, dont ${s.lite} légères ; celles à l'écran sont complètes`);
    const lite = await p.evaluate(() => { const li = document.querySelector('#fr-list .fr-lite'); const ev = window.HistoFrise._data().evenements.find((e) => 'fr-' + e.id === li.id);
      const b = li.querySelector('.fr-open');
      return { text: li.textContent.includes(ev.titre) && li.textContent.includes(ev.date_affichage) && li.textContent.includes(ev.contexte), label: b.getAttribute('aria-label').startsWith(ev.titre), ctrl: !b.hasAttribute('aria-controls'), audio: !li.querySelector('.audio-btn'), cv: getComputedStyle(li).contentVisibility };
    });
    ok(lite.text && lite.label, 'carte légère : titre, date et contexte présents (recherche dans la page), même nom accessible');
    ok(lite.ctrl && lite.audio && lite.cv === 'auto', 'carte légère : ni bouton audio ni aria-controls vers un sélecteur absent ; content-visibility: auto');
    ok(await p.evaluate(() => [...document.querySelectorAll('#fr-list [aria-controls]')].every((b) => document.getElementById(b.getAttribute('aria-controls')))), 'chaque aria-controls de la liste désigne un sélecteur présent');
    // Même hauteur, légère ou complète
    const id = await p.evaluate(() => document.querySelectorAll('#fr-list .fr-item')[60].id);
    await p.locator('#' + id).scrollIntoViewIfNeeded(); await p.waitForTimeout(250);
    const hFull = await p.$eval('#' + id, (li) => ({ h: li.getBoundingClientRect().height, lite: li.classList.contains('fr-lite') }));
    await p.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight)); await p.waitForTimeout(400);
    const hLite = await p.$eval('#' + id, (li) => { li.style.contentVisibility = 'visible'; const r = { h: li.getBoundingClientRect().height, lite: li.classList.contains('fr-lite') }; li.style.contentVisibility = ''; return r; });
    ok(!hFull.lite && hLite.lite && Math.abs(hFull.h - hLite.h) < 0.5, `même hauteur complète (${hFull.h.toFixed(1)} px) et légère (${hLite.h.toFixed(1)} px) : pas de saut au défilement`);
    s = await st();
    ok(!s.last && s.first && s.viewFull, 'en bas de la frise : les dernières cartes sont complètes, les premières sont redevenues légères');
    // Focus clavier sur une carte légère : elle est complétée avec ses voisines
    await p.evaluate(() => window.scrollTo(0, 0)); await p.waitForTimeout(300);
    const far = await p.evaluate(() => { const l = [...document.querySelectorAll('#fr-list .fr-lite')]; return l[Math.floor(l.length / 2)].id; });
    await p.focus(`#${far} .fr-open`); await p.waitForTimeout(100);
    ok(await p.$eval('#' + far, (li) => !li.classList.contains('fr-lite') && !!li.querySelector('.audio-btn') && !li.nextElementSibling?.classList.contains('fr-lite')), 'focus sur une carte légère : complétée aussitôt (bouton 🔊 dans l\'ordre de tabulation), voisine comprise');
    await p.keyboard.press('Tab');
    ok(await p.evaluate((far) => document.activeElement.closest('.fr-item')?.id === far && document.activeElement.classList.contains('audio-btn'), far), 'Tab suivant : le bouton 🔊 de la même carte');
    // Retour « ← Frise » sur un événement lointain : même position, même focus
    const farEv = EV.filter((e) => e.onglet_source.length === 1 && e.onglet_source[0] === 'batailles').slice(-1)[0];
    await p.locator('#fr-' + farEv.id).scrollIntoViewIfNeeded(); await p.waitForTimeout(250);
    // Position relevée au moment même du clic : les cartes hors écran ont une hauteur estimée
    // (content-visibility) et le clic de Playwright peut d'abord faire défiler la page (V7-quater).
    await p.evaluate(() => document.addEventListener('click', () => { window.__yClick = scrollY; }, { capture: true, once: true }));
    await p.click(`[data-fr-open="${farEv.id}"]`); await p.waitForTimeout(1000);
    const y0 = await p.evaluate(() => window.__yClick);
    await back(p, 'battle-screen');
    ok(Math.abs(await p.evaluate(() => scrollY) - y0) < 2 && await p.evaluate((id) => document.activeElement === document.querySelector(`#fr-${id} .fr-open`), farEv.id), `← Frise depuis ${farEv.id} : même position (${y0} px) et focus sur l'événement`);
    // Liste filtrée courte : complète d'emblée
    await p.click('[data-fr-f=epoques][data-val=revolution-empire]'); await p.waitForTimeout(200);
    const fl = await p.evaluate(() => ({ n: document.querySelectorAll('#fr-list .fr-item').length, lite: document.querySelectorAll('#fr-list .fr-lite').length }));
    ok(fl.n > 0 && fl.n <= 60 && fl.lite === 0, `liste filtrée de ${fl.n} événements : toutes les cartes complètes d'emblée`);
    await p.click('#fr-reset');
    ok(p.errs.length === 0, `V6 : aucune erreur JS ${p.errs.join(' ')}`);
    await ctx.close();
  }
  {
    // 300 événements : copies factices des événements réels, servies à la place de data/frise.json.
    const big = JSON.parse(JSON.stringify(F)); const extra = [];
    for (let i = 0; extra.length < 300 - EV.length; i++) { const e = JSON.parse(JSON.stringify(EV[(i * 7) % EV.length])); e.id += '-fx' + i; extra.push(e); }
    const pos = new Map(EV.map((e, i) => [e.id, i]));
    big.evenements = [...EV, ...extra].sort((a, c) => pos.get(a.id.replace(/-fx\d+$/, '')) - pos.get(c.id.replace(/-fx\d+$/, '')));
    const { ctx, p } = await newPage(b, { serviceWorkers: 'block' });
    await ctx.route('**/data/frise.json', (r) => r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(big) }));
    await p.reload(); await p.waitForTimeout(900);
    await openFrise(p);
    const n = await p.$$eval('#fr-list .fr-item', (l) => l.length);
    const full0 = await p.$$eval('#fr-list .fr-item:not(.fr-lite)', (l) => l.length);
    ok(n === 300 && full0 < 40, `300 événements : 300 cartes dans la page, ${full0} complètes au premier affichage`);
    const cdp = await ctx.newCDPSession(p);
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: 6 });
    const r = await p.evaluate(() => new Promise((res) => {
      const frames = []; let last = performance.now(); const end = last + 4000;
      const max = document.documentElement.scrollHeight - innerHeight;
      const step = () => { const now = performance.now(); frames.push(now - last); last = now; window.scrollBy(0, 14); if (now < end && scrollY < max) requestAnimationFrame(step); else res(frames.slice(2)); };
      requestAnimationFrame(step);
    }));
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 });
    const sorted = [...r].sort((a, c) => a - c);
    const med = sorted[Math.floor(sorted.length / 2)], p95 = sorted[Math.floor(sorted.length * 0.95)];
    console.log(`INFO 300 événements, défilement CPU ×6 : ${r.length} images, médiane ${med.toFixed(1)} ms (${(1000 / med).toFixed(0)} i/s), 95e centile ${p95.toFixed(1)} ms (${(1000 / p95).toFixed(0)} i/s)`);
    ok(med <= 20, `300 événements : image médiane ${med.toFixed(1)} ms au défilement (≤ 20 ms, mesure headless indicative)`);
    const fullN = await p.$$eval('#fr-list .fr-item:not(.fr-lite)', (l) => l.length);
    ok(fullN < 60, `300 événements : après défilement, ${fullN} cartes complètes seulement (les autres sont redevenues légères)`);
    await p.click('#fr-views [data-view=compacte]'); await p.waitForTimeout(300);
    while (await p.isEnabled('#fr-zoom-out')) { await p.click('#fr-zoom-out'); await p.waitForTimeout(150); }
    for (let z = 0; z < 4; z++) {
      if (z) { await p.click('#fr-zoom-in'); await p.waitForTimeout(200); }
      const ov = await p.evaluate(() => { const ls = [...document.querySelectorAll('.fr-pt-l')].map((e) => e.getBoundingClientRect()); let o = 0;
        for (let i = 0; i < ls.length; i++) for (let j = i + 1; j < Math.min(ls.length, i + 12); j++) { const a = ls[i], c = ls[j]; if (a.left < c.right - 0.5 && c.left < a.right - 0.5 && a.top < c.bottom - 0.5 && c.top < a.bottom - 0.5) o++; } return [ls.length, o]; });
      ok(ov[0] === 300 && ov[1] === 0, `vue compacte à 300 points, zoom ${z + 1}/4 : aucune étiquette ne se chevauche`);
    }
    ok(p.errs.length === 0, `300 événements : aucune erreur JS ${p.errs.join(' ')}`);
    await ctx.close();
  }

  /* ===== 9. V6-suite : recherche par mot-clé et saut à une époque ===== */
  {
    const norm = (x) => String(x).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
    const want = (q) => EV.filter((e) => norm(`${e.titre} ${e.contexte}`).includes(norm(q)));
    const { ctx, p } = await newPage(b);
    await openFrise(p);
    const n = () => p.$$eval('#fr-list .fr-item', (l) => l.length);
    ok(await p.$eval('label[for=fr-q]', (l) => l.textContent.trim().length > 10) && await p.getAttribute('#fr-q', 'type') === 'search', 'recherche : champ de type search avec une étiquette');
    await p.fill('#fr-q', 'Révolution'); await p.waitForTimeout(150);
    const r1 = await p.$$eval('#fr-list .fr-item', (l) => l.map((x) => x.id.slice(3)).join());
    await p.fill('#fr-q', 'revolution'); await p.waitForTimeout(150);
    const r2 = await p.$$eval('#fr-list .fr-item', (l) => l.map((x) => x.id.slice(3)).join());
    ok(r1 === r2 && r1 === want('revolution').map((e) => e.id).join() && r1.length > 0, `recherche sans accents ni casse : « Révolution » = « revolution » (${want('revolution').length} événements)`);
    ok(await p.textContent('#fr-count') === `${want('revolution').length} événement${want('revolution').length > 1 ? 's' : ''} sur ${EV.length}` && await p.textContent('#fr-reset') === 'Réinitialiser (1)', 'recherche : compteur à jour, comptée dans « Réinitialiser (1) »');
    const ctxOnly = EV.find((e) => !norm(e.titre).includes('canut') && norm(e.contexte).includes('tisseur'));
    await p.fill('#fr-q', 'tisseurs'); await p.waitForTimeout(150);
    ok((await n()) === want('tisseurs').length && (!ctxOnly || await p.$(`#fr-${ctxOnly.id}`)), `recherche aussi dans le contexte (« tisseurs » : ${await n()})`);
    await p.fill('#fr-q', 'bataille'); await p.click('[data-fr-f=epoques][data-val=xxe]'); await p.waitForTimeout(150);
    ok((await n()) === want('bataille').filter((e) => e.epoque === 'xxe').length && await p.textContent('#fr-reset') === 'Réinitialiser (2)', `recherche combinée à une époque (« bataille » + XXe : ${await n()})`);
    await p.fill('#fr-q', 'zzzqqq'); await p.waitForTimeout(150);
    ok((await n()) === 0 && await p.isVisible('#fr-empty'), 'recherche sans résultat : message « Aucun événement ne correspond »');
    await p.focus('#fr-q'); await p.keyboard.press('Escape'); await p.waitForTimeout(150);
    ok(await p.inputValue('#fr-q') === '' && await visible(p) === 'frise-screen', 'Échap dans le champ : vide la recherche, reste sur la frise');
    await p.fill('#fr-q', 'louis'); await p.waitForTimeout(150);
    await p.reload(); await p.waitForTimeout(900); await openFrise(p);
    ok(await p.inputValue('#fr-q') === 'louis' && (await n()) === want('louis').filter((e) => e.epoque === 'xxe').length, 'recherche gardée pendant la session (retour sur la frise)');
    await p.click('#fr-reset'); await p.waitForTimeout(150);
    ok(await p.inputValue('#fr-q') === '' && (await n()) === EV.length, 'Réinitialiser vide aussi la recherche');
    // Temps de filtrage : de la frappe à l'image affichée
    const timeIt = () => p.evaluate(() => new Promise((res) => { const i = document.querySelector('#fr-q'); const t = performance.now(); i.value = 'roi'; i.dispatchEvent(new Event('input', { bubbles: true })); requestAnimationFrame(() => requestAnimationFrame(() => { const d = performance.now() - t; i.value = ''; i.dispatchEvent(new Event('input', { bubbles: true })); res(d); })); }));
    const t1 = []; for (let k = 0; k < 5; k++) { t1.push(await timeIt()); await p.waitForTimeout(200); }
    const cdp = await ctx.newCDPSession(p); await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
    const t4 = []; for (let k = 0; k < 5; k++) { t4.push(await timeIt()); await p.waitForTimeout(300); }
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 });
    const med = (a) => [...a].sort((x, y) => x - y)[2];
    console.log(`INFO recherche (« roi ») : ${med(t1).toFixed(0)} ms, ${med(t4).toFixed(0)} ms avec le CPU bridé ×4 (médiane de 5, de la frappe à l'image affichée)`);
    ok(med(t1) < 100, `recherche instantanée : ${med(t1).toFixed(0)} ms de la frappe à l'image affichée (< 100 ms)`);
    // Saut à une époque : vue Liste
    const jb = await p.$$eval('[data-fr-jump]', (l) => l.map((x) => [x.textContent, x.getAttribute('aria-label'), x.disabled]));
    ok(jb.length === 7 && jb.every(([t, l, d]) => l.startsWith(t) && !d) && await p.getAttribute('.fr-jump', 'aria-label') === 'Aller à une époque', '7 boutons « Aller à » dans un repère de navigation, nom accessible qui commence par le texte visible');
    await p.click('[data-fr-jump=xixe]'); await p.waitForTimeout(400);
    const pos = await p.evaluate(() => ({ top: document.querySelector('#fr-h-xixe').closest('.fr-era').getBoundingClientRect().top, focus: document.activeElement.id }));
    ok(Math.abs(pos.top) <= 2 && pos.focus === 'fr-h-xixe' && (await n()) === EV.length, `Aller à XIXe : la liste défile jusqu'au bloc (${pos.top.toFixed(0)} px du haut), focus sur son titre, rien n'est filtré`);
    await p.focus('[data-fr-jump=prehistoire]'); await p.keyboard.press('Enter'); await p.waitForTimeout(400);
    ok(await p.evaluate(() => Math.abs(document.querySelector('#fr-h-prehistoire').closest('.fr-era').getBoundingClientRect().top) <= 2 && document.activeElement.id === 'fr-h-prehistoire'), 'au clavier (Entrée) : saut vers la Préhistoire');
    await p.click('[data-fr-jump=xxe]'); await p.waitForTimeout(400);
    ok(await p.evaluate(() => { const r = document.querySelector('#fr-h-xxe').getBoundingClientRect(); return r.top >= -2 && r.top < innerHeight / 2 && document.activeElement.id === 'fr-h-xxe'; }), 'Aller à XXe-XXIe (dernière époque) : son titre est en haut de l\'écran');
    await p.evaluate(() => scrollTo(0, 0));
    await p.fill('#fr-q', 'revolution'); await p.waitForTimeout(150);
    const eras = new Set(want('revolution').map((e) => e.epoque));
    ok(await p.$$eval('[data-fr-jump]', (l, eras) => l.every((x) => x.disabled === !eras.includes(x.dataset.frJump)), [...eras]), `après une recherche, seules les époques présentes restent actives (${[...eras].join(', ')})`);
    await p.click('#fr-reset'); await p.waitForTimeout(150);
    // Vue compacte
    await p.click('#fr-views [data-view=compacte]'); await p.waitForTimeout(300);
    await p.click('[data-fr-jump=xixe]'); await p.waitForTimeout(900);
    const cp = await p.evaluate(() => { const pt = document.activeElement; const w = document.querySelector('#fr-track-wrap').getBoundingClientRect(); const r = pt.getBoundingClientRect();
      const first = document.querySelector('#fr-track .fr-pt.era-xixe'); return { first: pt === first, inView: r.left >= w.left - 1 && r.left < w.right, aria: document.querySelector('[data-fr-jump=xixe]').getAttribute('aria-label') }; });
    ok(cp.first && cp.inView && /frise horizontale/.test(cp.aria), 'vue compacte : Aller à XIXe fait défiler la frise horizontale jusqu\'au premier événement du XIXe, qui reçoit le focus');
    ok(p.errs.length === 0, `V6-suite : aucune erreur JS ${p.errs.join(' ')}`);
    await ctx.close();
  }
  {
    // Recherche à 300 événements (copies factices, servies par page.route)
    const big = JSON.parse(JSON.stringify(F)); const extra = [];
    for (let i = 0; extra.length < 300 - EV.length; i++) { const e = JSON.parse(JSON.stringify(EV[(i * 7) % EV.length])); e.id += '-fx' + i; extra.push(e); }
    const pos = new Map(EV.map((e, i) => [e.id, i]));
    big.evenements = [...EV, ...extra].sort((a, c) => pos.get(a.id.replace(/-fx\d+$/, '')) - pos.get(c.id.replace(/-fx\d+$/, '')));
    const { ctx, p } = await newPage(b, { serviceWorkers: 'block' });
    await ctx.route('**/data/frise.json', (r) => r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(big) }));
    await p.reload(); await p.waitForTimeout(900); await openFrise(p);
    const timeIt = (q) => p.evaluate((q) => new Promise((res) => { const i = document.querySelector('#fr-q'); const t = performance.now(); i.value = q; i.dispatchEvent(new Event('input', { bubbles: true })); requestAnimationFrame(() => requestAnimationFrame(() => res(performance.now() - t))); }), q);
    const ts = []; for (const q of ['r', 'ro', 'roi', 'ro', 'r', '']) { ts.push(await timeIt(q)); await p.waitForTimeout(150); }
    const worst = Math.max(...ts);
    console.log(`INFO recherche à 300 événements : ${ts.map((x) => x.toFixed(0)).join(' / ')} ms (frappe de « roi » puis effacement)`);
    ok(worst < 100, `recherche à 300 événements : ${worst.toFixed(0)} ms au pire, de la frappe à l'image (< 100 ms)`);
    ok(p.errs.length === 0, `V6-suite à 300 : aucune erreur JS ${p.errs.join(' ')}`);
    await ctx.close();
  }

  await b.close();
  console.log(fails ? `\n${fails} test(s) en échec.` : '\nTous les tests passent.');
  process.exit(fails ? 1 : 0);
})();

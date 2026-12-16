// Tests de la section Lieux de mémoire (lot 4).
// Usage : python3 -m http.server 8000, puis node tests/lieux.js
const { chromium, devices } = require('playwright');
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const URL = process.env.HISTOSWIP_URL || 'http://localhost:8000/';
const root = path.join(__dirname, '..');
let fails = 0;
const ok = (cond, msg) => { console.log(`${cond ? 'OK  ' : 'ÉCHEC'} ${msg}`); if (!cond) fails++; };
const readJson = (f) => JSON.parse(fs.readFileSync(path.join(root, f), 'utf8'));

/* ===== 1. Données ===== */
const D = readJson('data/lieux.json');
const L = D.lieux;
const LABELS = ['Préhistoire', 'Antiquité', 'Moyen Âge', 'Ancien Régime', 'Révolution-Empire', 'XIXe', 'XXe-XXIe'];
const EP = ['prehistoire', 'antiquite', 'moyen-age', 'ancien-regime', 'revolution-empire', 'xixe', 'xxe'];
// Volumes attendus : lot 4 (31 lieux) + lot V5 (Montluc) + lot V5-suite (2). Frise : 178 + 8 (lot V5) + 10 (lot V5-suite).
const NB_LIEUX = 34, NB_FRISE = 196, NB_PERS = 38, NB_BAT = 28;
ok(L.length === NB_LIEUX, `${NB_LIEUX} lieux (30 + citadelle de Bonifacio + lots V5) : ${L.length}`);
ok(EP.every((e) => L.some((l) => l.epoque === e)), 'les 7 époques sont couvertes');
// Tuiles « Explorer » de l'Accueil : nombres écrits par les générateurs depuis les données.
const indexHtml = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const nPersData = readJson('data/personnages.json').personnages.length;
ok(indexHtml.includes(`<small id="explore-lieux-sub">${L.length} lieux,`), `Accueil : la tuile Lieux de mémoire affiche ${L.length} lieux`);
ok(indexHtml.includes(`<small id="explore-pe-sub">${nPersData} fiches,`), `Accueil : la tuile Personnages affiche ${nPersData} fiches`);
ok(D.types.length === 9 && D.types.every((t) => L.some((l) => l.type === t.id)), 'les 9 types sont utilisés');
const R = readJson('data/regions.json');
const metro = R.regions.filter((r) => r.depts.length).map((r) => r.id);
ok(metro.every((r) => L.some((l) => l.region.id === r)), `les ${metro.length} régions métropolitaines ont au moins un lieu`);
ok(L.some((l) => !l.dept && l.region.id === 'gp'), 'un lieu en outre-mer (Guadeloupe)');
ok(!L.some((l) => l.id === 'maison-carree') && L.some((l) => l.id === 'chateau-ducs-bretagne') && L.some((l) => l.id === 'bonifacio'), 'Maison carrée remplacée par le château des ducs de Bretagne ; Bonifacio ajoutée');
ok(L.every((l) => l.etapes.length >= 4 && l.etapes.length <= 6), 'chaque fiche a 4 à 6 étapes');
ok(L.every((l) => l.etapes.every((s) => s.sources.length && s.sources.every((k) => l.sources[k]))), 'chaque étape cite au moins une source existante');
ok(L.every((l) => l.sources.wp && /^https:\/\/fr\.wikipedia\.org\/wiki\//.test(l.sources.wp.url)), 'chaque fiche cite son article de Wikipédia (fr)');
ok(L.every((l) => l.incertitudes.length > 0), 'chaque fiche signale au moins un point incertain ou débattu');
// Lot V7 : construction (bâtiment), période (site) ou inauguration (contemporain), 2 sources au moins.
const LIB = { batiment: 'Construction', site: 'Période', contemporain: 'Inauguration' };
ok(L.every((l) => l.construction && LIB[l.construction.categorie] === l.construction.libelle && l.construction.valeur), 'V7 : chaque fiche a une ligne Construction, Période ou Inauguration');
ok(L.every((l) => new Set(l.construction.sources).size >= 2 && l.construction.sources.every((k) => l.sources[k] && l.sources[k].url)), 'V7 : chaque date s\'appuie sur 2 sources distinctes, listées dans les sources de la fiche');
const nCat = (c) => L.filter((l) => l.construction.categorie === c).length;
ok(nCat('batiment') === 25 && nCat('site') === 4 && nCat('contemporain') === 5, `V7 : 25 bâtiments, 4 sites, 5 lieux contemporains (${nCat('batiment')}/${nCat('site')}/${nCat('contemporain')})`);
ok(L.every((l) => l.etapes.every((e) => e.sources.every((k) => !/^c\d+$/.test(k)))), 'V7 : les sources ajoutées ne changent pas les sources des étapes');
ok(L.every((l) => /^(regions-dept-|region-)/.test(l.regionsLien)), 'chaque lieu a son lien « Voir dans Régions »');
ok(L.every((l) => l.photo.statut === 'svg' || (l.photo.page && l.photo.licence && l.photo.auteur)), 'chaque photo a un auteur, une licence et sa page Commons');
ok(L.every((l) => l.photo.statut === 'svg' || /^(public domain|pd|cc0|cc[ -]by)/i.test(l.photo.licence)), 'licences libres uniquement (domaine public, CC0, CC BY, CC BY-SA)');
ok(L.every((l) => l.photo.alt && l.photo.alt.length > 15), 'texte alternatif descriptif pour chaque photo');
const local = L.filter((l) => l.photo.statut === 'local');
ok(local.every((l) => fs.statSync(path.join(root, l.photo.src)).size <= 40 * 1024), `photos locales ≤ 40 Ko (${local.length})`);
ok(local.every((l) => l.photo.largeur <= 400), 'photos locales ≤ 400 px de large');
ok(local.every((l) => /^assets\/images\/lieux\/lieu-[a-z0-9-]+\.webp$/.test(l.photo.src)), 'nommage normalisé lieu-<id>.webp');
const by = (id) => L.find((l) => l.id === id);
ok(by('alesia').regionsLien === 'regions-dept-21' && by('alesia').batailles.some((b) => b.id === 'alesia'), 'Alésia → Régions/Côte-d\'Or + Batailles/Alésia');
ok(by('versailles').regionsLien === 'regions-dept-78' && by('versailles').personnages.some((p) => p.id === 'louis-xiv'), 'Versailles → Régions/Yvelines + Personnages/Louis XIV');
ok(by('verdun').regionsLien === 'regions-dept-55' && by('verdun').batailles.some((b) => b.id === 'verdun'), 'Verdun → Régions/Meuse + Batailles/Verdun');
const before = fs.readFileSync(path.join(root, 'data/lieux.json'), 'utf8');
execFileSync('node', [path.join(root, 'tools/build-lieux.mjs')], { stdio: 'pipe' });
ok(fs.readFileSync(path.join(root, 'data/lieux.json'), 'utf8') === before, 'data/lieux.json est à jour (régénéré à l\'identique)');
const sources = fs.readFileSync(path.join(root, 'SOURCES.md'), 'utf8');
ok(/Lascaux II \(fac-similé\)/.test(by('lascaux').photo.legende), 'légende de Lascaux : « Lascaux II (fac-similé) »');
ok(['lascaux', 'alesia', 'memorial-shoah', 'debarquement', 'centre-pompidou', 'mucem'].every((id) => new RegExp(`- \\*\\*${by(id).nom.replace(/[()]/g, '\\$&')}\\*\\* : `).test(sources.split('#### Photos alternatives')[1] || '')), 'SOURCES.md : raison du choix de chaque photo alternative');
ok(sources.includes('### Crédits photographiques / Lieux') && L.every((l) => l.photo.statut === 'svg' || sources.includes(l.photo.page)), 'SOURCES.md : crédit de chaque photo (auteur, licence, URL)');
// Frise : option (a), aucun lieu ; volumes inchangés
const F = readJson('data/frise.json');
ok(F.evenements.length === NB_FRISE, `frise : ${NB_FRISE} événements (${F.evenements.length})`);
ok(F.evenements.filter((e) => e.lien_fiche.some((x) => /^lieu-/.test(x))).every((e) => L.find((l) => 'lieu-' + l.id === e.lien_fiche[0] && l.lot && l.frise)) && L.filter((l) => l.lot && l.frise).every((l) => F.evenements.some((e) => e.id === 'li-' + l.id)), 'frise : seuls les lieux des lots V5 y figurent (option a pour les 31 du lot 4)');
const P = readJson('data/personnages.json');
ok(P.personnages.length === NB_PERS, `${NB_PERS} personnages`);
const B = readJson('data/batailles.json');
ok(B.battles.length === NB_BAT, `${NB_BAT} batailles`);
const M = readJson('data/main.json');
const nCards = M.chapters.reduce((n, c) => n + c.cards.length, 0) + R.regions.reduce((n, r) => n + r.cards.length + r.depts.reduce((m, d) => m + d.cards.length, 0), 0);
ok(nCards === 993, `cartes de l'Accueil et des Régions inchangées : 993 (128 + 865) (${nCards})`);
const untouched = ['data/main.json', 'data/regions.json', 'data/batailles.json', 'data/frise.json', 'data/personnages.json', 'data/map.json'];
ok(execFileSync('git', ['status', '--porcelain', '--', ...untouched], { cwd: root }).toString().trim() === '', 'données des autres onglets non modifiées (git)');
const sw = fs.readFileSync(path.join(root, 'sw.js'), 'utf8');
ok(['lieux.js', 'lieux.css', 'data/lieux.json'].every((f) => sw.includes(`"${f}"`)) && local.every((l) => sw.includes(`"${l.photo.src}"`)) && !sw.includes('histoswip-v17"'), 'service worker : fichiers et photos en cache, version du cache changée');

/* ===== 2. Navigateur ===== */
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
const count = (p) => p.$$eval('#li-grid .li-card', (x) => x.length);
const scrollAll = (p) => p.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 400) { window.scrollTo(0, y); await new Promise((r) => setTimeout(r, 60)); } });

(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ ...devices['Pixel 7'], deviceScaleFactor: 1 });
  await ctx.addInitScript(FAKE_TTS);
  const p = await ctx.newPage(); const errs = [];
  p.on('pageerror', (e) => errs.push(e.message)); p.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto(URL); await p.waitForTimeout(900);

  // Navigation : 2 taps depuis n'importe quel onglet
  ok((await p.$$eval('#tabbar [data-tab]', (x) => x.length)) === 5, 'barre du bas : 5 onglets');
  await p.click('#tabbar [data-tab=batailles]'); await p.waitForTimeout(500);
  await p.click('#tabbar [data-tab=home]'); await p.waitForTimeout(300);
  await p.click('#open-lieux'); await p.waitForTimeout(800);
  ok((await visible(p)) === 'lieux-screen', 'Accueil → tuile Lieux de mémoire : 2 taps depuis un autre onglet');
  ok((await count(p)) === NB_LIEUX, `grille : ${NB_LIEUX} vignettes`);
  const labels = await p.$$eval('#li-grid .li-card', (x) => x.map((n) => n.getAttribute('aria-label')));
  // V2.2 : le nom accessible commence par le texte visible (nom, commune · département, époque).
  ok(labels.includes('Château de Chambord, Chambord · Loir-et-Cher, Ancien Régime, Loir-et-Cher (41)'), 'aria-label « Château de Chambord, Chambord · Loir-et-Cher, Ancien Régime, Loir-et-Cher (41) »');
  ok(labels.every((l) => l.split(', ').length >= 3), 'aria-label de chaque vignette (nom, lieu, époque)');
  ok(await p.$$eval('#li-grid img', (x) => x.every((n) => n.loading === 'lazy' && n.alt.length > 15)), 'vignettes : chargement différé et texte alternatif');
  await scrollAll(p); await p.waitForTimeout(1200);
  const broken = await p.$$eval('#li-grid img', (x) => x.filter((n) => !(n.complete && n.naturalWidth > 0)).map((n) => n.src));
  ok(broken.length === 0, `toutes les photos s'affichent${broken.length ? ' : ' + broken.join(', ') : ''}`);
  ok(await p.$$eval('#li-grid .li-thumb', (x) => x.every((n) => n.querySelector('img, svg'))), 'chaque vignette a une photo ou un schéma SVG');

  // Filtres : époque, type, région, recherche
  const n = (fn) => L.filter(fn).length;
  const tryF = async (k, v, exp, msg) => { await p.click(`[data-li-f=${k}][data-val=${v}]`); await p.waitForTimeout(150); ok((await count(p)) === exp, `${msg} : ${await count(p)}`); await p.click(`[data-li-f=${k}][data-val=${v}]`); await p.waitForTimeout(150); };
  const epLabels = await p.$$eval('#li-f-epoques .chip', (x) => x.map((e) => e.firstChild.textContent.trim()));
  ok(epLabels.join('|') === LABELS.join('|'), 'filtre époque : 7 libellés uniformes');
  for (const e of EP) await tryF('epoques', e, n((l) => l.epoque === e), `époque ${e}`);
  await tryF('types', 'chateau', n((l) => l.type === 'chateau'), 'type Château');
  await tryF('types', 'memoire', n((l) => l.type === 'memoire'), 'type Lieu de mémoire');
  await p.selectOption('#li-region', 'idf'); await p.waitForTimeout(150);
  ok((await count(p)) === n((l) => l.region.id === 'idf'), `région Île-de-France : ${await count(p)}`);
  await p.click('[data-li-f=epoques][data-val=xixe]'); await p.waitForTimeout(150);
  ok((await count(p)) === n((l) => l.region.id === 'idf' && l.epoque === 'xixe'), `région + époque combinées : ${await count(p)}`);
  await p.click('#li-reset'); await p.waitForTimeout(150);
  ok((await count(p)) === NB_LIEUX && (await p.inputValue('#li-region')) === '', `effacer les filtres : ${NB_LIEUX}`);
  await p.fill('#li-q', 'nimes'); await p.waitForTimeout(150);
  ok((await count(p)) === 1, 'recherche « nimes » (sans accent) : les Arènes');
  await p.fill('#li-q', ''); await p.waitForTimeout(150);

  // Fiche Alésia : récit, audio, Régions/Côte-d'Or, Batailles/Alésia
  const al = by('alesia');
  await p.click('[data-li=alesia]'); await p.waitForTimeout(700);
  ok((await visible(p)) === 'lieu-screen', 'la fiche s\'ouvre (2e tap)');
  ok((await p.$$eval('#li-story .pe-step', (x) => x.length)) === al.etapes.length, `récit : ${al.etapes.length} étapes`);
  ok(await p.$$eval('#li-story .pe-step', (x) => x.every((s) => s.querySelector('.pe-ref'))), 'chaque étape affiche ses sources');
  ok(await p.isVisible('.li-fig figcaption'), 'légende et crédit sous la photo');
  ok(/Période/.test(await p.textContent('.li-built-k')) && (await p.textContent('.li-built-v')) === al.construction.valeur, 'V7 : en-tête « Période » et sa valeur (Alésia)');
  ok((await p.$$eval('.li-built .pe-ref', (x) => x.length)) === al.construction.sources.length, 'V7 : la ligne Période affiche ses sources');
  ok(await p.$eval('.li-built .pe-ref', (a) => !!document.querySelector(a.getAttribute('href'))), 'V7 : le renvoi de source mène à la liste des sources');
  ok(/Côte-d'Or \(21\)/.test(await p.textContent('.li-loc')), 'localisation : Côte-d\'Or (21)');
  await p.click('#li-story .audio-btn'); await p.waitForTimeout(300);
  for (let i = 0; i < 40; i++) await p.evaluate(() => window.__tts.finish());
  const spoken = await p.evaluate(() => window.__tts.spoken.join(' '));
  ok(/Site d'Alésia/.test(spoken) && spoken.includes(al.etapes[al.etapes.length - 1].texte.slice(0, 40)) && !/Reddé/.test(spoken), 'audio : toutes les étapes lues, pas les sources');
  await p.click('[data-li-lien="regions-dept-21"]'); await p.waitForTimeout(900);
  ok((await visible(p)) === 'feed-screen', 'Alésia → Régions : série de la Côte-d\'Or');
  await p.click('#close-feed'); await p.waitForTimeout(600);
  ok((await visible(p)) === 'lieu-screen' && (await p.textContent('#li-name')) === al.nom, 'retour vers la fiche Alésia');
  await p.click('[data-li-battle=alesia]'); await p.waitForTimeout(1200);
  ok((await visible(p)) === 'battle-screen' && /Alésia/.test(await p.textContent('#bat-name')), 'Alésia → fiche de la bataille d\'Alésia');
  ok(await p.isVisible('[data-lieu=alesia]'), 'bataille d\'Alésia → lien retour vers le lieu');
  await p.click('#close-battle'); await p.waitForTimeout(600);
  ok((await visible(p)) === 'lieu-screen', 'retour de la bataille vers la fiche');

  // Versailles → Yvelines + Louis XIV
  await p.click('#close-lieu'); await p.waitForTimeout(400);
  await p.click('[data-li=versailles]'); await p.waitForTimeout(600);
  ok(await p.isVisible('[data-li-lien="regions-dept-78"]'), 'Versailles → bouton « Voir dans Régions » (Yvelines)');
  ok(/Construction/.test(await p.textContent('.li-built-k')) && /Les sources diffèrent/.test(await p.textContent('.li-built')), 'V7 : Versailles affiche « Construction » et la divergence des sources');
  await p.click('[data-li-perso=louis-xiv]'); await p.waitForTimeout(700);
  ok((await visible(p)) === 'personnage-screen' && /Louis XIV/.test(await p.textContent('#pe-name')), 'Versailles → fiche Louis XIV');
  ok(await p.isVisible('[data-pe-lieu=versailles]'), 'Louis XIV → lien retour vers Versailles');
  await p.click('#close-personnage'); await p.waitForTimeout(500);
  ok((await visible(p)) === 'lieu-screen' && /Versailles/.test(await p.textContent('#li-name')), 'retour vers Versailles');

  // Verdun → Meuse + bataille de Verdun ; pas de lien Frise (option a)
  await p.click('#close-lieu'); await p.waitForTimeout(400);
  await p.click('[data-li=verdun]'); await p.waitForTimeout(600);
  ok(await p.isVisible('[data-li-lien="regions-dept-55"]') && await p.isVisible('[data-li-battle=verdun]'), 'Verdun → Régions/Meuse + Batailles/Verdun');
  ok(/Inauguration/.test(await p.textContent('.li-built-k')) && /17 septembre 1967/.test(await p.textContent('.li-built-v')), 'V7 : Verdun affiche « Inauguration » (17 septembre 1967)');
  ok(!(await p.$('#lieu-screen [data-pe-frise], #lieu-screen [data-li-frise]')), 'fiche lieu : aucun lien vers la frise (option a)');
  await p.click('[data-li-battle=verdun]'); await p.waitForTimeout(1200);
  ok(/Verdun/.test(await p.textContent('#bat-name')), 'Verdun → fiche de la bataille de Verdun');
  await p.click('#close-battle'); await p.waitForTimeout(500);

  // Outre-mer : Mémorial ACTe → écran Guadeloupe
  await p.click('#close-lieu'); await p.waitForTimeout(400);
  await p.click('[data-li=memorial-acte]'); await p.waitForTimeout(600);
  await p.click('[data-li-lien="region-gp"]'); await p.waitForTimeout(700);
  ok((await visible(p)) === 'region-screen', 'Mémorial ACTe → Régions/Guadeloupe');

  // Frise : NB_FRISE événements à l'écran
  await p.click('#tabbar [data-tab=frise]'); await p.waitForTimeout(900);
  ok(new RegExp(String(NB_FRISE)).test(await p.textContent('#fr-count')), `frise : ${NB_FRISE} événements (${(await p.textContent('#fr-count')).trim()})`);
  ok(errs.length === 0, `aucune erreur JS ${errs.join(' ')}`);

  // Mode avion : photos, fiches et audio hors ligne
  await p.goto(URL); await p.evaluate(() => navigator.serviceWorker.ready); await p.waitForTimeout(3000);
  await ctx.setOffline(true); await p.reload(); await p.waitForTimeout(1000);
  await p.click('#open-lieux'); await p.waitForTimeout(800);
  await scrollAll(p); await p.waitForTimeout(1000);
  const off = await p.$$eval('#li-grid img', (x) => x.filter((n) => !(n.complete && n.naturalWidth > 0)).length);
  ok((await count(p)) === NB_LIEUX && off === 0, `hors ligne : ${NB_LIEUX} vignettes, photos affichées (${off} manquante(s))`);
  await p.click('[data-li=mont-saint-michel]'); await p.waitForTimeout(600);
  await p.evaluate(() => { window.__tts.spoken = []; });
  await p.click('#li-story .audio-btn'); await p.waitForTimeout(200);
  ok((await p.evaluate(() => window.__tts.spoken.length)) > 0, 'hors ligne : fiche et lecture audio');
  await ctx.setOffline(false);

  await b.close();
  console.log(fails ? `\n${fails} échec(s).` : '\nTous les tests passent.');
  process.exit(fails ? 1 : 0);
})();

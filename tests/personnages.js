// Tests de la section Personnages (lot 3) et de la propagation des 7 époques.
// Usage : python3 -m http.server 8000, puis node tests/personnages.js
const { chromium, devices } = require('playwright');
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const URL = process.env.HISTOSWIP_URL || 'http://localhost:8000/';
const root = path.join(__dirname, '..');
let fails = 0;
const ok = (cond, msg) => { console.log(`${cond ? 'OK  ' : 'ÉCHEC'} ${msg}`); if (!cond) fails++; };

/* ===== 1. Données ===== */
const D = JSON.parse(fs.readFileSync(path.join(root, 'data/personnages.json'), 'utf8'));
const P = D.personnages;
const LABELS = ['Préhistoire', 'Antiquité', 'Moyen Âge', 'Ancien Régime', 'Révolution-Empire', 'XIXe', 'XXe-XXIe'];
const NB = 38; // lot 3 (30 + 1 figure de la Préhistoire) + lot V5 (3) + lot V5-suite (4)
ok(P.length === NB && P.filter((p) => p.representant).length === 1, `${NB - 1} personnages + 1 figure de la Préhistoire (${P.length})`);
const EP = ['prehistoire', 'antiquite', 'moyen-age', 'ancien-regime', 'revolution-empire', 'xixe', 'xxe'];
ok(EP.every((e) => P.some((p) => p.epoque === e)), 'les 7 époques sont couvertes');
ok(P.every((p) => p.etapes.length >= 4 && p.etapes.length <= 6), 'chaque fiche a 4 à 6 étapes');
ok(P.every((p) => p.etapes.every((s) => s.sources.length && s.sources.every((k) => p.sources[k]))), 'chaque étape cite au moins une source existante');
ok(P.every((p) => (p.sources.wp && /^https:\/\/fr\.wikipedia\.org\/wiki\//.test(p.sources.wp.url)) || (!p.sources.wp && p.principale && p.sources[p.principale] && /^https:\/\//.test(p.sources[p.principale].url))), 'chaque fiche cite son article de Wikipédia (fr) ou, depuis la V3.1b, une source académique');
ok(P.every((p) => p.sources[p.principale]), 'chaque fiche a une source principale existante');
ok(P.filter((p) => !p.sources.wp).every((p) => p.etapes.every((s) => !s.sources.includes('wp'))), 'une fiche remplacée (V3.1b) ne cite plus Wikipédia');
ok(P.every((p) => p.portrait.statut === 'svg' || (p.portrait.page && p.portrait.licence && p.portrait.auteur)), 'chaque portrait a un auteur, une licence et sa page Commons');
ok(P.every((p) => p.portrait.statut === 'svg' || /^(public domain|pd|cc0|cc[ -]by)/i.test(p.portrait.licence)), 'licences libres uniquement (domaine public, CC0, CC BY, CC BY-SA)');
const local = P.filter((p) => p.portrait.statut === 'local');
ok(local.every((p) => fs.statSync(path.join(root, p.portrait.src)).size <= 30 * 1024), `portraits locaux ≤ 30 Ko (${local.length})`);
ok(local.every((p) => /^assets\/images\/personnages\/personnage-[a-z0-9-]+\.webp$/.test(p.portrait.src)), 'nommage normalisé personnage-<id>.webp');
const napo = P.find((p) => p.id === 'napoleon');
ok(['austerlitz', 'iena', 'waterloo'].every((b) => napo.batailles.some((x) => x.id === b)), 'Napoléon → Austerlitz, Iéna, Waterloo');
const jeanne = P.find((p) => p.id === 'jeanne-darc');
ok(jeanne.liens.some((l) => l.lien === 'regions-ges-3' && /Domrémy/.test(l.label) && /Grand Est/.test(l.label)), 'Jeanne d\'Arc → Grand Est / Domrémy');
const before = fs.readFileSync(path.join(root, 'data/personnages.json'), 'utf8');
execFileSync('node', [path.join(root, 'tools/build-personnages.mjs')], { stdio: 'pipe' });
ok(fs.readFileSync(path.join(root, 'data/personnages.json'), 'utf8') === before, 'data/personnages.json est à jour (régénéré à l\'identique)');
const sources = fs.readFileSync(path.join(root, 'SOURCES.md'), 'utf8');
ok(sources.includes('### Crédits photographiques / Personnages') && P.every((p) => p.portrait.statut === 'svg' || sources.includes(p.portrait.page)), 'SOURCES.md : crédit de chaque portrait (auteur, licence, URL)');
const F = JSON.parse(fs.readFileSync(path.join(root, 'data/frise.json'), 'utf8'));
ok(F.evenements.length <= 300 && P.every((p) => F.evenements.some((e) => e.id === 'pe-' + p.id && e.lien_fiche[0] === 'personnage-' + p.id)), `frise : les ${NB} personnages y figurent (${F.evenements.length} événements, plafond 300)`);
ok(F.epoques.map((e) => e.label).join('|') === LABELS.join('|'), 'frise : 7 libellés uniformes');
const BJ = JSON.parse(fs.readFileSync(path.join(root, 'data/batailles.json'), 'utf8'));
ok(BJ.epoques.map((e) => e.label).join('|') === LABELS.join('|'), 'batailles : 7 libellés uniformes');
const M = JSON.parse(fs.readFileSync(path.join(root, 'data/map.json'), 'utf8'));
ok(M.periods.map((e) => e.name).join('|') === LABELS.join('|'), 'carte : mode Période sur les 7 époques');
const sw = fs.readFileSync(path.join(root, 'sw.js'), 'utf8');
ok(['personnages.js', 'personnages.css', 'data/personnages.json', 'epoques.js'].every((f) => sw.includes(`"${f}"`)) && local.every((p) => sw.includes(`"${p.portrait.src}"`)) && !sw.includes('histoswip-v16"'), 'service worker : fichiers et portraits en cache, version du cache changée');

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
const count = (p) => p.$$eval('#pe-grid .pe-card', (x) => x.length);

(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ ...devices['Pixel 7'], deviceScaleFactor: 1 });
  await ctx.addInitScript(FAKE_TTS);
  const p = await ctx.newPage(); const errs = [];
  p.on('pageerror', (e) => errs.push(e.message)); p.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto(URL); await p.waitForTimeout(900);

  // Navigation : 5 onglets, Personnages en 1 tap depuis l'Accueil
  ok((await p.$$eval('#tabbar [data-tab]', (x) => x.length)) === 5, 'barre du bas : 5 onglets');
  ok(await p.isVisible('#open-personnages'), 'Accueil : tuile Personnages visible');
  ok(await p.isVisible('#open-lieux') && !(await p.isDisabled('#open-lieux')), 'Accueil : tuile Lieux de mémoire active (lot 4)');
  await p.click('#tabbar [data-tab=frise]'); await p.waitForTimeout(500);
  await p.click('#tabbar [data-tab=home]'); await p.waitForTimeout(300);
  await p.click('#open-personnages'); await p.waitForTimeout(800);
  ok((await visible(p)) === 'personnages-screen', 'depuis n\'importe quel onglet : 2 taps (Accueil, puis Personnages)');
  ok(await p.evaluate(() => document.querySelector('#tabbar [data-tab=home]').classList.contains('active')), 'onglet Accueil actif sur l\'écran Personnages');
  ok((await count(p)) === NB, `grille : ${NB} vignettes`);
  const labels = await p.$$eval('#pe-grid .pe-card', (x) => x.map((n) => n.getAttribute('aria-label')));
  // V2.2 : le nom accessible commence par le texte visible (nom, dates, époque), puis le rôle.
  ok(labels.includes('Napoléon Bonaparte, 1769 – 1821, Révolution-Empire, Premier consul (1799-1804), puis empereur des Français (1804-1814 et 1815)') && labels.every((l) => l.split(', ').length >= 4), 'aria-label de chaque vignette (« nom, dates, époque, rôle »)');
  const alts = await p.$$eval('#pe-grid img', (x) => x.map((n) => n.alt));
  ok(alts.every((a) => a && a.length > 10), 'texte alternatif sur chaque photo');
  ok(await p.$$eval('#pe-grid img', (x) => x.every((n) => n.loading === 'lazy')), 'vignettes en chargement différé (lazy)');
  await p.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 400) { window.scrollTo(0, y); await new Promise((r) => setTimeout(r, 60)); } });
  await p.waitForTimeout(800);
  const broken = await p.$$eval('#pe-grid img', (x) => x.filter((n) => !(n.complete && n.naturalWidth > 0)).map((n) => n.src));
  ok(broken.length === 0, `toutes les photos s'affichent${broken.length ? ' : ' + broken.join(', ') : ''}`);
  ok(await p.$$eval('#pe-grid .pe-thumb', (x) => x.every((n) => n.querySelector('img, svg'))), 'chaque vignette a une photo ou un médaillon SVG');

  // Filtres
  const tryF = async (k, v, n, msg) => { await p.click(`[data-pe-f=${k}][data-val=${v}]`); await p.waitForTimeout(150); ok((await count(p)) === n, `${msg} : ${await count(p)}`); await p.click(`[data-pe-f=${k}][data-val=${v}]`); await p.waitForTimeout(150); };
  const epLabels = await p.$$eval('#pe-f-epoques .chip', (x) => x.map((n) => n.firstChild.textContent.trim()));
  ok(epLabels.join('|') === LABELS.join('|'), 'filtre époque : 7 libellés uniformes');
  await tryF('epoques', 'prehistoire', 1, 'Préhistoire');
  await tryF('epoques', 'antiquite', 1, 'Antiquité (Vercingétorix)');
  await tryF('epoques', 'revolution-empire', P.filter((x) => x.epoque === 'revolution-empire').length, 'Révolution-Empire');
  await tryF('types', 'explorateur', 1, 'type Explorateur (Jacques Cartier)');
  await tryF('types', 'scientifique', 7, 'type Scientifique (Pasteur, Marie Curie, Charles Janet, Angélique du Coudray, Sophie Germain, Jeanne Villepreux-Power, Marthe Gautier)');
  await tryF('types', 'resistant', P.filter((x) => x.types.includes('resistant')).length, 'type Résistant');
  await p.click('[data-pe-f=epoques][data-val=xxe]'); await p.click('[data-pe-f=types][data-val=resistant]'); await p.waitForTimeout(150);
  ok((await count(p)) === P.filter((x) => x.epoque === 'xxe' && x.types.includes('resistant')).length, `époque + type combinés : ${await count(p)}`);
  await p.click('#pe-reset'); await p.waitForTimeout(150);
  await p.fill('#pe-q', 'napoleon'); await p.waitForTimeout(150);
  ok((await count(p)) === 2, 'recherche « napoleon » (sans accent) : Napoléon et Napoléon III');
  await p.fill('#pe-q', ''); await p.waitForTimeout(150);
  ok((await count(p)) === NB, `recherche effacée : ${NB}`);

  // Fiche Napoléon : récit sourcé, audio, liens croisés
  await p.click('[data-pe=napoleon]'); await p.waitForTimeout(700);
  ok((await visible(p)) === 'personnage-screen', 'la fiche s\'ouvre');
  ok((await p.$$eval('.pe-step', (x) => x.length)) === napo.etapes.length, `récit : ${napo.etapes.length} étapes`);
  ok(await p.$$eval('.pe-step', (x) => x.every((s) => s.querySelector('.pe-ref'))), 'chaque étape affiche ses sources');
  ok(await p.isVisible('.pe-fig figcaption'), 'légende et crédit sous le portrait');
  ok((await p.$$eval('#pe-details .tip-list li', (x) => x.length)) >= 2, 'points incertains et sources listés');
  await p.click('#pe-story .audio-btn'); await p.waitForTimeout(300);
  let spoken = await p.evaluate(() => window.__tts.spoken.join(' '));
  ok(/Napoléon Bonaparte/.test(spoken), 'bouton 🔊 : lecture du récit lancée');
  for (let i = 0; i < 40; i++) await p.evaluate(() => window.__tts.finish());
  spoken = await p.evaluate(() => window.__tts.spoken.join(' '));
  ok(/Waterloo et Sainte-Hélène/.test(spoken) && !/Jean Tulard/.test(spoken), 'audio : toutes les étapes lues, pas les sources');
  const bl = await p.$$eval('[data-pe-battle]', (x) => x.map((n) => n.dataset.peBattle));
  ok(['austerlitz', 'iena', 'waterloo'].every((x) => bl.includes(x)), 'liens Batailles : Austerlitz, Iéna, Waterloo');
  await p.click('[data-pe-battle=austerlitz]'); await p.waitForTimeout(1200);
  ok((await visible(p)) === 'battle-screen' && /Austerlitz/.test(await p.textContent('#bat-name')), 'Napoléon → fiche d\'Austerlitz');
  ok(await p.isVisible('[data-person=napoleon]'), 'Austerlitz → lien retour vers Napoléon');
  await p.click('#close-battle'); await p.waitForTimeout(600);
  ok((await visible(p)) === 'personnage-screen' && (await p.textContent('#pe-name')) === 'Napoléon Bonaparte', 'retour de la bataille vers la fiche');
  await p.click('[data-pe-frise=napoleon]'); await p.waitForTimeout(900);
  ok((await visible(p)) === 'frise-screen' && await p.evaluate(() => document.querySelector('#fr-pe-napoleon').classList.contains('fr-focus')), 'Napoléon → frise, événement mis en évidence');
  await p.click('#fr-pe-napoleon .fr-open'); await p.waitForTimeout(700);
  ok((await visible(p)) === 'personnage-screen' && await p.isVisible('#personnage-screen .frise-back'), 'frise → fiche personnage, avec « ← Frise »');
  await p.click('#personnage-screen .frise-back'); await p.waitForTimeout(600);
  ok((await visible(p)) === 'frise-screen', '« ← Frise » ramène à la frise');
  const chip = await p.$eval('[data-fr-f=onglets][data-val=personnages]', (n) => n.textContent);
  ok(new RegExp('Personnages\\s*' + NB).test(chip), `frise : filtre onglet Personnages (${chip.trim()})`);

  // Jeanne d'Arc → Grand Est / Domrémy
  await p.click('#tabbar [data-tab=home]'); await p.click('#open-personnages'); await p.waitForTimeout(500);
  await p.click('[data-pe=jeanne-darc]'); await p.waitForTimeout(600);
  await p.click('[data-pe-lien="regions-ges-3"]'); await p.waitForTimeout(900);
  const slideTitle = await p.evaluate(() => { const s = [...document.querySelectorAll('#feed .slide')].find((x) => { const r = x.getBoundingClientRect(); return r.top >= -5 && r.top < innerHeight / 2; }); return s ? s.textContent : ''; });
  ok((await visible(p)) === 'feed-screen' && /Domrémy/.test(slideTitle), 'Jeanne d\'Arc → carte « Jeanne d\'Arc naît à Domrémy » (Grand Est)');
  await p.click('#close-feed'); await p.waitForTimeout(500);
  ok((await visible(p)) === 'personnage-screen' && /Jeanne/.test(await p.textContent('#pe-name')), 'retour de la carte vers la fiche');

  // Figure de la Préhistoire : note explicite
  await p.click('#close-personnage'); await p.waitForTimeout(400);
  await p.click('[data-pe=cro-magnon]'); await p.waitForTimeout(500);
  ok(/pas un individu nommé/.test(await p.textContent('.pe-note')), 'Cro-Magnon : note « pas un individu nommé »');

  // Propagation des époques : Accueil, Régions, Batailles, Carte
  await p.click('#tabbar [data-tab=home]'); await p.waitForTimeout(300);
  const home = await p.$$eval('#home-epoques .chip', (x) => x.map((n) => n.firstChild.textContent.trim()));
  ok(home.join('|') === LABELS.join('|'), 'Accueil : filtre par époque, 7 libellés');
  await p.click('[data-home-epoque=prehistoire]'); await p.waitForTimeout(150);
  ok((await p.$$eval('#chapter-list .chapter', (x) => x.length)) === 1, 'Accueil : filtre Préhistoire → 1 chapitre');
  await p.click('[data-home-epoque=prehistoire]');
  await p.click('#tabbar [data-tab=regions]'); await p.waitForTimeout(500);
  if (await p.isVisible('#close-region')) { await p.click('#close-region'); await p.waitForTimeout(200); }
  await p.click('[data-region=naq]'); await p.waitForTimeout(400);
  const reg = await p.$$eval('#reg-epoques .chip', (x) => x.map((n) => n.firstChild.textContent.trim()));
  ok(reg.join('|') === LABELS.join('|'), 'Régions : filtre par époque, 7 libellés');
  await p.click('[data-reg-epoque=prehistoire]'); await p.waitForTimeout(150);
  ok(await p.isVisible('#reg-epoque-go'), 'Régions : bouton « Lancer » pour l\'époque choisie');
  await p.click('#tabbar [data-tab=batailles]'); await p.waitForTimeout(900);
  const bat = await p.$$eval('[data-fkey=epoque]', (x) => x.map((n) => n.firstChild.textContent.trim()));
  ok(bat.join('|') === LABELS.join('|'), 'Batailles : filtre époque, 7 libellés (Préhistoire incluse)');
  await p.click('#tabbar [data-tab=map]'); await p.waitForTimeout(900);
  await p.click('#map-modes [data-mode=periode]'); await p.waitForTimeout(300);
  const steps = [];
  await p.evaluate(() => { const r = document.querySelector('#map-range'); r.value = r.min; r.dispatchEvent(new Event('input', { bubbles: true })); });
  for (let i = 0; i < 7; i++) { steps.push((await p.textContent('#map-date')).trim()); if (i < 6) { await p.click('#map-next'); await p.waitForTimeout(150); } }
  ok(LABELS.every((l) => steps.some((s) => s.includes(l))), `Carte : mode Période sur les 7 époques (${steps.join(', ')})`);
  ok(errs.length === 0, `aucune erreur JS ${errs.join(' ')}`);

  // Mode avion : photos et fiches hors ligne
  await p.goto(URL); await p.evaluate(() => navigator.serviceWorker.ready); await p.waitForTimeout(2500);
  await ctx.setOffline(true); await p.reload(); await p.waitForTimeout(1000);
  await p.click('#open-personnages'); await p.waitForTimeout(800);
  await p.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 400) { window.scrollTo(0, y); await new Promise((r) => setTimeout(r, 60)); } });
  await p.waitForTimeout(800);
  const off = await p.$$eval('#pe-grid img', (x) => x.filter((n) => !(n.complete && n.naturalWidth > 0)).length);
  ok((await count(p)) === NB && off === 0, `hors ligne : ${NB} vignettes, photos affichées (${off} manquante(s))`);
  await p.click('[data-pe=marie-curie]'); await p.waitForTimeout(600);
  await p.click('#pe-story .audio-btn'); await p.waitForTimeout(200);
  ok((await p.evaluate(() => window.__tts.spoken.length)) > 0, 'hors ligne : fiche et lecture audio');
  await ctx.setOffline(false);

  await b.close();
  console.log(fails ? `\n${fails} échec(s).` : '\nTous les tests passent.');
  process.exit(fails ? 1 : 0);
})();

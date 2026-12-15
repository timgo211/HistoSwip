// Tests du mode « Au hasard » (V4.1).
// Usage : python3 -m http.server 8000, puis node tests/hasard.js
// (axe-core facultatif mais recommandé : npm i -g axe-core et NODE_PATH=$(npm root -g)).
// Couvre : point d'entrée unique, pool construit au runtime (5 sources, ~1 075 éléments, textes
// identiques aux données), mélange (permutation, pas d'ordre par onglet ni chronologique,
// remélange sans doublon consécutif), rendu < 100 ms et fenêtre limitée dans le DOM, navigation
// (clavier, swipe, retour arrière), XP (+1 par carte, +5 par bonne réponse, une fois) et série,
// quiz dans le flux, « Voir la fiche » et retour au même endroit (5 sources), sortie (× et Échap),
// audio, mode sombre, prefers-reduced-motion, accessibilité (clavier, aria, axe-core).
const { chromium, devices } = require('playwright');
const fs = require('fs');
const path = require('path');

const URL = process.env.HISTOSWIP_URL || 'http://localhost:8000/';
const root = path.join(__dirname, '..');
const read = (f) => fs.readFileSync(path.join(root, f), 'utf8');
const readJson = (f) => JSON.parse(read(f));
let fails = 0;
const ok = (cond, msg) => { console.log(`${cond ? 'OK  ' : 'ÉCHEC'} ${msg}`); if (!cond) fails++; };
let AXE = null;
try { AXE = fs.readFileSync(process.env.AXE_PATH || require.resolve('axe-core/axe.min.js'), 'utf8'); } catch { /* facultatif */ }

/* ---------- Données attendues (lues dans les fichiers, comme le fait hasard.js) ---------- */
const CFG = readJson('data/hasard-config.json');
const MAIN = readJson('data/main.json');
const REG = readJson('data/regions.json');
const PERS = readJson('data/personnages.json').personnages;
const LIEUX = readJson('data/lieux.json').lieux;
const BATS = readJson('data/batailles.json').battles;
const EXPECT = {
  accueil: MAIN.chapters.reduce((n, c) => n + c.cards.length, 0),
  regions: REG.regions.reduce((n, r) => n + r.cards.length + r.depts.reduce((m, d) => m + d.cards.length, 0), 0),
  personnages: PERS.length, lieux: LIEUX.length, batailles: BATS.length,
};
const TOTAL = Object.values(EXPECT).reduce((a, b) => a + b, 0);
const CARD = {};
MAIN.chapters.forEach((c, ci) => c.cards.forEach((k) => { CARD['accueil:' + k.id] = { ...k, ci }; }));
REG.regions.forEach((r) => r.cards.concat(...r.depts.map((d) => d.cards)).forEach((k) => { CARD['regions:' + k.id] = k; }));

ok(CFG.xp.carte === 1 && CFG.xp.bonneReponse === 5, 'hasard-config.json : +1 XP par carte, +5 par bonne réponse');
ok(CFG.rendu.lot === 10 && CFG.rendu.max <= 40, `hasard-config.json : lots de ${CFG.rendu.lot}, ${CFG.rendu.max} cartes au plus dans le DOM`);
ok(['accueil', 'regions', 'personnages', 'lieux', 'batailles'].every((s) => CFG.sources.includes(s)), 'hasard-config.json : les 5 sources');
ok(!/"(text|question|resume|summary)"/.test(read('data/hasard-config.json')), 'hasard-config.json ne contient aucun contenu (pas de doublon)');
const sw = read('sw.js');
ok(['hasard.js', 'hasard.css', 'data/hasard-config.json'].every((f) => sw.includes(`"${f}"`)) && Number((sw.match(/"histoswip-v(\d+)"/) || [])[1]) >= 30, 'service worker : fichiers du mode en cache, cache v30 ou plus (v31 depuis V4.2)');
ok(!/https?:\/\//.test(read('hasard.js')), 'hasard.js : aucune ressource externe (100 % hors ligne)');
const html = read('index.html');
ok((html.match(/id="open-hasard"/g) || []).length === 1, 'un seul bouton « Au hasard » dans index.html');
ok(html.indexOf('id="open-defi"') < html.indexOf('id="open-hasard"') && html.indexOf('id="open-hasard"') < html.indexOf('class="explore"'), 'bouton placé sous le Défi et au-dessus d\'« Explorer »');
ok((html.match(/<button[^>]*data-tab=/g) || []).length === 5, 'toujours 5 onglets (pas de 6e onglet)');
ok(!/#[0-9a-f]{3,8}\b|rgba?\(/i.test(read('hasard.css')) && !/#[0-9a-f]{6}\b|rgba?\(/i.test(read('hasard.js')), 'aucune couleur codée en dur (variables de theme.css)');

// Synthèse vocale simulée (même principe que tests/theme-audio.js)
const FAKE_TTS = () => {
  window.__tts = { spoken: [] };
  class U { constructor(t) { this.text = t; } }
  const synth = {
    speaking: false, paused: false, pending: false,
    getVoices: () => [{ name: 'Amélie', lang: 'fr-FR', voiceURI: 'Amélie', localService: true }],
    speak(u) { window.__tts.spoken.push(u.text); setTimeout(() => u.onend && u.onend({}), 5); },
    cancel() { this.speaking = false; }, pause() {}, resume() {}, addEventListener() {},
  };
  Object.defineProperty(window, 'speechSynthesis', { value: synth, configurable: true });
  window.SpeechSynthesisUtterance = U;
};
// Générateur pseudo-aléatoire reproductible (mulberry32), injecté par HistoHasard.seed().
const SEEDED = () => {
  window.__mulberry = (a) => () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
};

const W = (p, ms) => p.waitForTimeout(ms);
const visible = (p) => p.evaluate(() => [...document.querySelectorAll('.screen')].find((s) => !s.hidden).id);
const dbg = (p) => p.evaluate(() => window.HistoHasard.debug());
const appState = (p) => p.evaluate(() => JSON.parse(localStorage.getItem('histoswip:v1') || '{}'));
async function newPage(b, opts = {}) {
  const ctx = await b.newContext({ ...devices['Pixel 7'], deviceScaleFactor: 1, reducedMotion: 'reduce', ...opts });
  await ctx.addInitScript(FAKE_TTS);
  await ctx.addInitScript(SEEDED);
  const p = await ctx.newPage(); p.errs = [];
  p.on('pageerror', (e) => p.errs.push(e.message)); p.on('console', (m) => { if (m.type() === 'error') p.errs.push(m.text()); });
  await p.goto(URL); await W(p, 800);
  return { ctx, p };
}
async function openHasard(p, seed) {
  if (seed != null) await p.evaluate((s) => window.HistoHasard.seed(window.__mulberry(s)), seed);
  await p.click('#open-hasard');
  await p.waitForSelector('.hasard-card');
  await W(p, 250);
}
// Cherche une graine dont les 8 premières cartes contiennent un élément qui vérifie test(uid, kind).
async function openWith(p, src) {
  for (let s = 1; s < 400; s++) {
    await openHasard(p, s);
    const found = await p.evaluate((src) => {
      const d = window.HistoHasard.debug();
      for (let i = 1; i < 8; i++) { const it = d.item(i); if (new Function('it', `return ${src}`)(it)) return i; }
      return -1;
    }, src);
    if (found > 0) return found;
    await p.click('#close-hasard');
  }
  throw new Error('aucune graine trouvée pour ' + src);
}
const pos = async (p) => (await dbg(p)).run.pos;
async function goTo(p, target) {
  for (let guard = 0; guard < 200 && (await pos(p)) !== target; guard++) {
    await p.focus('#hasard-feed');
    await p.keyboard.press((await pos(p)) < target ? 'ArrowDown' : 'ArrowUp');
    await W(p, 120);
  }
  return pos(p);
}
const cardAt = (p, i) => `.hz-slide[data-pos="${i}"] .hasard-card`;

(async () => {
  const b = await chromium.launch();

  /* ===== 1. Accueil, ouverture, pool ===== */
  {
    const { ctx, p } = await newPage(b);
    const cta = await p.$eval('#open-hasard', (e) => ({ text: e.innerText.replace(/\s+/g, ' ').trim(), bg: getComputedStyle(e).backgroundColor, defi: getComputedStyle(document.querySelector('#open-defi')).backgroundColor, h: e.getBoundingClientRect().height }));
    ok(cta.text.startsWith('Au hasard') && cta.h >= 44, `bouton « ${cta.text} » (cible ≥ 44 px)`);
    ok(cta.bg !== cta.defi, `couleur distincte du Défi (${cta.bg} ≠ ${cta.defi})`);
    const t0 = Date.now();
    await openHasard(p);
    const d = await dbg(p);
    ok(await visible(p) === 'hasard-screen' && await p.isHidden('#tabbar'), 'écran « Au hasard » ouvert, barre d\'onglets masquée (pas de 6e onglet)');
    ok(d.poolSize === TOTAL && TOTAL >= 1075, `pool : ${d.poolSize} éléments (attendu ${TOTAL})`);
    ok(Object.entries(EXPECT).every(([k, n]) => d.bySourcePool[k] === n), `5 sources : ${JSON.stringify(d.bySourcePool)}`);
    ok(d.run.renderMs < 100, `mélange + 10 premières cartes : ${d.run.renderMs.toFixed(1)} ms (< 100 ms)`);
    console.log(`     ouverture complète (chargement des 4 fichiers compris) : ${d.run.openMs.toFixed(0)} ms, ${Date.now() - t0} ms côté test`);
    ok(d.run.inDom === CFG.rendu.lot, `${d.run.inDom} cartes dans le DOM au lancement (pas 1 075)`);
    ok(await p.evaluate(() => document.activeElement.id) === 'hasard-feed', 'focus sur le flux à l\'ouverture (flèches utilisables)');

    // Contenu identique aux données (aucune réécriture) et métadonnées
    const all = await p.evaluate((n) => window.HistoHasard.debug().order(0, n).map((u, i) => window.HistoHasard.debug().item(i)), TOTAL);
    const uids = new Set(all.map((x) => x.uid));
    ok(uids.size === TOTAL, `un tour complet = chaque élément exactement une fois (${uids.size}/${TOTAL})`);
    const bad = all.filter((it) => {
      if (it.source === 'accueil' || it.source === 'regions') {
        const c = CARD[it.uid];
        return !c || (c.type === 'quiz' ? it.q.question !== c.question : it.text !== c.text || it.title !== c.title);
      }
      const id = it.uid.split(':')[1];
      if (it.source === 'personnages') { const x = PERS.find((y) => y.id === id); return it.text !== x.resume || it.title !== x.nom || !it.img || it.img.src !== x.portrait.src; }
      if (it.source === 'lieux') { const x = LIEUX.find((y) => y.id === id); return it.text !== x.resume || it.title !== x.nom || !it.img; }
      const x = BATS.find((y) => y.id === id); return it.text !== x.summary || it.title !== x.name;
    });
    ok(bad.length === 0, `textes identiques aux fichiers de données (${bad.slice(0, 3).map((x) => x.uid).join(', ')})`);
    ok(all.every((it) => it.lien && it.src && it.src.url && /^https?:/.test(it.src.url)), 'chaque élément a un lien de fiche et une source');
    const PREF = { personnages: 'personnage-', lieux: 'lieu-', batailles: 'bataille-', accueil: 'accueil-', regions: 'regions-' };
    ok(all.every((it) => it.lien === PREF[it.source] + it.uid.split(':')[1]), 'liens « Voir la fiche » : accueil-, regions-, personnage-, lieu-, bataille-');

    // Ordre purement aléatoire : ni groupé par onglet, ni chronologique
    const seq = all.map((x) => x.source);
    const p2 = Object.values(EXPECT).reduce((s, n) => s + (n / TOTAL) ** 2, 0);
    const changes = seq.slice(1).filter((s, i) => s !== seq[i]).length;
    const expected = (TOTAL - 1) * (1 - p2);
    ok(Math.abs(changes - expected) < 0.2 * expected, `pas de regroupement par onglet : ${changes} changements de source (attendu ≈ ${expected.toFixed(0)} au hasard)`);
    const acc = all.map((x, i) => [i, x.uid]).filter(([, u]) => u.startsWith('accueil:')).map(([i, u]) => [i, CARD[u].ci]);
    const rank = (arr) => { const s = arr.map((v, i) => [v, i]).sort((a, b) => a[0] - b[0]); const r = []; s.forEach(([, i], k) => { r[i] = k; }); return r; };
    const rx = rank(acc.map((a) => a[0])), ry = rank(acc.map((a) => a[1]));
    const n = acc.length, rho = 1 - (6 * rx.reduce((s, v, i) => s + (v - ry[i]) ** 2, 0)) / (n * (n * n - 1));
    ok(Math.abs(rho) < 0.25, `pas d'ordre chronologique : corrélation de rang position/période ${rho.toFixed(3)} (Accueil, ${n} cartes)`);
    const fichePos = all.map((x, i) => (x.kind === 'fiche' ? i : -1)).filter((i) => i >= 0);
    const seg = TOTAL / fichePos.length;
    const gap = Math.max(fichePos[0], ...fichePos.slice(1).map((v, i) => v - fichePos[i]));
    ok(gap < 2 * seg, `fiches réparties sur tout le tour : écart maximal ${gap} cartes (< ${Math.ceil(2 * seg)})`);
    let win3 = 0;
    for (let i = 0; i + 20 <= TOTAL; i++) if (new Set(seq.slice(i, i + 20)).size >= 3) win3++;
    console.log(`     fenêtres de 20 cartes avec au moins 3 onglets : ${(100 * win3 / (TOTAL - 19)).toFixed(0)} %`);
    ok(win3 / (TOTAL - 19) > 0.8, 'au moins 3 onglets dans la grande majorité des séries de 20 cartes');
    const firstAll = all.slice(0, 50).map((x) => x.uid).join();
    // Deux lancements : deux ordres différents ; remélange au tour suivant, sans doublon consécutif
    await p.click('#close-hasard'); await openHasard(p);
    const again = await p.evaluate(() => window.HistoHasard.debug().order(0, 50).join());
    ok(again !== firstAll, 'nouveau mélange à chaque lancement');
    const pass2 = await p.evaluate((n) => window.HistoHasard.debug().order(n - 1, n + 1), TOTAL);
    ok(new Set(pass2.slice(1)).size === TOTAL && pass2[0] !== pass2[1], `pool épuisé : remélangé (tour 2 = ${new Set(pass2.slice(1)).size} éléments), pas de doublon à la jonction`);
    ok(p.errs.length === 0, `aucune erreur JS ${p.errs.join(' ')}`);
    await ctx.close();
  }

  /* ===== 2. Navigation, XP, série, fenêtre du DOM ===== */
  {
    const { ctx, p } = await newPage(b);
    const xp0 = (await appState(p)).xp || 0;
    await openHasard(p, 7);
    let st = await appState(p);
    ok(st.xp === xp0 + 1 && st.streak === 1, `1re carte affichée : +1 XP et série à 1 jour (XP ${st.xp})`);
    ok(/^1 carte parcourue · \+1 XP$/.test(await p.innerText('#hasard-count')), `compteur discret : « ${await p.innerText('#hasard-count')} »`);
    await goTo(p, 5);
    st = await appState(p);
    ok((await pos(p)) === 5 && st.xp === xp0 + 6, `flèche bas × 5 : carte 6, +6 XP (XP ${st.xp - xp0})`);
    await goTo(p, 2);
    ok((await appState(p)).xp === xp0 + 6, 'retour arrière : pas de nouvel XP pour une carte déjà vue');
    ok(/^6 cartes parcourues/.test(await p.innerText('#hasard-count')), 'compteur inchangé en revenant en arrière');
    // Swipe (glisser vers le haut) : la carte suivante s'aligne (scroll-snap)
    const box = await p.locator('#hasard-feed').boundingBox();
    await p.evaluate(() => { const f = document.querySelector('#hasard-feed'); f.scrollBy({ top: f.clientHeight * 0.7, behavior: 'auto' }); });
    await W(p, 600);
    ok((await pos(p)) === 3, `glisser vers le haut : carte suivante (position ${await pos(p)})`);
    ok(box.height > 500, 'une carte occupe toute la hauteur du flux');
    // Longue session : la fenêtre du DOM reste bornée, la navigation arrière fonctionne
    await goTo(p, 45);
    let d = await dbg(p);
    ok(d.run.inDom <= CFG.rendu.max && d.run.lo > 0 && d.run.hi > 45, `45 cartes : ${d.run.inDom} cartes dans le DOM (≤ ${CFG.rendu.max}), fenêtre ${d.run.lo}-${d.run.hi}`);
    const uid10 = await p.evaluate(() => window.HistoHasard.debug().order(10, 1)[0]);
    await goTo(p, 10);
    d = await dbg(p);
    ok(d.run.pos === 10 && d.run.lo <= 10 && await p.getAttribute(cardAt(p, 10), 'data-uid') === uid10, `retour jusqu'à la carte 11 : recréée à l'identique (${uid10})`);
    const top = await p.evaluate(() => { const f = document.querySelector('#hasard-feed'); const s = f.querySelector('.hz-slide[data-pos="10"]'); return Math.abs(s.offsetTop - f.scrollTop); });
    ok(top < 2, 'carte alignée après ajout de cartes au-dessus (pas de saut)');
    st = await appState(p);
    ok(st.xp === xp0 + 46 && d.run.count === 46, `46 cartes parcourues = +46 XP (XP ${st.xp - xp0})`);
    // Persistance : l'XP et la série survivent au rechargement
    await p.reload(); await W(p, 800);
    st = await appState(p);
    ok(st.xp === xp0 + 46 && st.streak === 1 && (await p.innerText('#xp-total')).replace(/\s/g, '') === String(st.xp), 'XP et série enregistrés (localStorage) et affichés sur l\'Accueil');
    ok(!Object.keys(st.done || {}).length, 'progression des onglets inchangée (aucune carte marquée terminée)');
    ok(p.errs.length === 0, `aucune erreur JS ${p.errs.join(' ')}`);
    await ctx.close();
  }

  /* ===== 3. Quiz dans le flux ===== */
  {
    const { ctx, p } = await newPage(b);
    const i = await openWith(p, "it.kind === 'quiz'");
    await goTo(p, i);
    const uid = await p.getAttribute(cardAt(p, i), 'data-uid');
    const q = CARD[uid];
    ok(await p.locator(`${cardAt(p, i)} .choice`).count() === 4 && (await p.innerText(`${cardAt(p, i)} .quiz-q`)) === q.question, `quiz affiché : question et 4 choix (${uid})`);
    ok(await p.locator(`${cardAt(p, i)} .hz-badge`).count() === 1, 'badge de source sur le quiz');
    const xp0 = (await appState(p)).xp;
    await p.click(`${cardAt(p, i)} [data-hz-choice="${q.answer}"]`);
    await W(p, 150);
    ok(await p.locator(`${cardAt(p, i)} .choice.correct`).count() === 1 && await p.locator(`${cardAt(p, i)} .choice:disabled`).count() === 4, 'bonne réponse : choix marqué, choix désactivés');
    ok(/Bonne réponse · \+5 XP/.test(await p.innerText(`${cardAt(p, i)} .feedback-verdict`)) && (await appState(p)).xp === xp0 + 5, 'bonne réponse : +5 XP');
    ok((await p.innerText(`${cardAt(p, i)} .feedback-text`)) === q.explanation && await p.locator(`${cardAt(p, i)} .card-source a[href^="http"]`).count() === 1, 'explication et source de la carte');
    ok(await p.evaluate(() => document.activeElement.dataset.hz) === 'next', 'focus sur « Suivant » après la réponse');
    await p.click(`${cardAt(p, i)} [data-hz-choice="${(q.answer + 1) % 4}"]`, { force: true }).catch(() => {});
    ok((await appState(p)).xp === xp0 + 5, 'une seule réponse par quiz (pas de double XP)');
    await p.click(`${cardAt(p, i)} [data-hz=next]`);
    await W(p, 300);
    ok((await pos(p)) === i + 1, '« Suivant » passe à la carte suivante');
    await goTo(p, i);
    ok(await p.locator(`${cardAt(p, i)} .choice.correct`).count() === 1, 'quiz déjà répondu : réponse gardée en revenant');
    // Mauvaise réponse (autre graine)
    await p.click('#close-hasard');
    const j = await openWith(p, "it.kind === 'quiz'");
    await goTo(p, j);
    const q2 = CARD[await p.getAttribute(cardAt(p, j), 'data-uid')];
    const xp1 = (await appState(p)).xp;
    await p.click(`${cardAt(p, j)} [data-hz-choice="${(q2.answer + 1) % 4}"]`);
    await W(p, 150);
    ok(/Pas tout à fait/.test(await p.innerText(`${cardAt(p, j)} .feedback-verdict`)) && (await p.innerText(`${cardAt(p, j)} .hz-answer`)).includes(q2.choices[q2.answer]) && (await appState(p)).xp === xp1, 'mauvaise réponse : bonne réponse affichée, pas de bonus');
    // Un quiz passé sans répondre ne bloque pas le flux
    await p.click('#close-hasard');
    const k = await openWith(p, "it.kind === 'quiz'");
    await goTo(p, k + 1);
    ok((await pos(p)) === k + 1, 'un quiz peut être passé sans répondre (flux libre, pas de blocage)');
    ok(p.errs.length === 0, `aucune erreur JS ${p.errs.join(' ')}`);
    await ctx.close();
  }

  /* ===== 4. « Voir la fiche » et retour, pour les 5 sources ===== */
  {
    const { ctx, p } = await newPage(b);
    const cases = [
      ['personnages', 'personnage-screen', '#close-personnage', "it.source === 'personnages'"],
      ['lieux', 'lieu-screen', '#close-lieu', "it.source === 'lieux'"],
      ['batailles', 'battle-screen', '#close-battle', "it.source === 'batailles'"],
      ['accueil', 'feed-screen', '#close-feed', "it.source === 'accueil' && it.kind === 'recit'"],
      ['regions', 'feed-screen', '#close-feed', "it.source === 'regions' && it.kind === 'recit'"],
    ];
    for (const [src, screen, close, test] of cases) {
      const i = await openWith(p, test);
      await goTo(p, i);
      const it = await p.evaluate((i) => window.HistoHasard.debug().item(i), i);
      const count = (await dbg(p)).run.count;
      if (it.img) ok(await p.locator(`${cardAt(p, i)} img.hz-img[alt]`).count() === 1, `${src} : photo affichée en petit, avec texte alternatif`);
      const btn = `${cardAt(p, i)} [data-hz=fiche]`;
      ok((await p.getAttribute(btn, 'aria-label')).startsWith('Voir la fiche'), `${src} : « Voir la fiche » (nom accessible qui commence par le texte visible)`);
      await p.click(btn); await W(p, 1000);
      const v = await visible(p);
      let opened = v === screen;
      if (src === 'personnages') opened = opened && (await p.innerText('#pe-name')).includes(it.title);
      if (src === 'lieux') opened = opened && (await p.innerText('#li-name')).includes(it.title);
      if (src === 'accueil' || src === 'regions') opened = opened && (await p.getAttribute('#feed .card[data-index]:first-of-type, #feed .slide:first-child .card', 'data-id')) !== null && await p.locator(`#feed .card[data-id="${it.uid.split(':')[1]}"]`).count() === 1;
      ok(opened, `${src} : « Voir la fiche » ouvre ${screen} (${it.uid})`);
      await p.click(close); await W(p, 500);
      const d = await dbg(p);
      ok(await visible(p) === 'hasard-screen' && d.run.pos === i && d.run.count === count, `${src} : retour au flux, même carte (${d.run.pos}), compteur gardé`);
      ok(await p.evaluate(() => document.activeElement.dataset.hz) === 'fiche', `${src} : focus rendu à « Voir la fiche »`);
      await p.click('#close-hasard');
    }
    // Retour par Échap depuis une fiche Personnage
    const i = await openWith(p, "it.source === 'personnages'");
    await goTo(p, i);
    await p.click(`${cardAt(p, i)} [data-hz=fiche]`); await W(p, 900);
    await p.keyboard.press('Escape'); await W(p, 500);
    ok(await visible(p) === 'hasard-screen' && (await pos(p)) === i, 'Échap sur la fiche : retour au flux, même carte');
    ok(p.errs.length === 0, `aucune erreur JS ${p.errs.join(' ')}`);
    await ctx.close();
  }

  /* ===== 5. Sortie, clavier, aria ===== */
  {
    const { ctx, p } = await newPage(b);
    await openHasard(p, 3);
    ok(await p.getAttribute('#close-hasard', 'aria-label') === 'Quitter Au hasard', 'bouton × : aria-label « Quitter Au hasard »');
    const tr = await p.$eval('#close-hasard', (e) => { const r = e.getBoundingClientRect(); return { right: innerWidth - r.right, top: r.top, w: r.width }; });
    ok(tr.right < 30 && tr.top < 40 && tr.w >= 40, 'bouton × en haut à droite, cible de 40 px comme les autres × de l\'app');
    ok(await p.getAttribute('#hasard-feed', 'role') === 'region' && !!(await p.getAttribute('#hasard-feed', 'aria-label')), 'flux : région nommée, focusable au clavier');
    ok(await p.locator('#hasard-screen h1').count() === 1 && (await p.innerText('#hasard-h')) === 'Au hasard', 'un seul h1 « Au hasard »');
    ok(await p.locator(`${cardAt(p, 0)} .audio-btn`).count() === 1, 'bouton « Écouter » sur la carte');
    // Tab : les boutons de la carte sont atteignables
    await p.focus('#hasard-feed');
    const tabbed = [];
    for (let k = 0; k < 6; k++) { await p.keyboard.press('Tab'); tabbed.push(await p.evaluate(() => (document.activeElement.dataset.hz || document.activeElement.dataset.hzChoice || document.activeElement.className || '').toString())); }
    ok(tabbed.some((t) => /audio-btn/.test(t)) && tabbed.some((t) => t === 'fiche' || /^\d$/.test(t)), `Tab atteint « Écouter » et les actions de la carte (${tabbed.join(', ')})`);
    await p.keyboard.press('Escape'); await W(p, 300);
    ok(await visible(p) === 'home' && await p.evaluate(() => document.activeElement.id) === 'open-hasard', 'Échap : retour à l\'Accueil, focus sur « Au hasard »');
    await openHasard(p, 4);
    await p.click('#close-hasard'); await W(p, 300);
    ok(await visible(p) === 'home' && await p.isVisible('#tabbar'), '× : retour à l\'Accueil, barre d\'onglets rétablie');
    ok((await dbg(p)).run === null && await p.locator('#hasard-feed > *').count() === 0, 'sortie propre : flux vidé');
    ok(p.errs.length === 0, `aucune erreur JS ${p.errs.join(' ')}`);
    await ctx.close();
  }

  /* ===== 6. Audio ===== */
  {
    const { ctx, p } = await newPage(b);
    const i = await openWith(p, "it.kind === 'fiche'");
    await goTo(p, i);
    const it = await p.evaluate((i) => window.HistoHasard.debug().item(i), i);
    await p.evaluate(() => { window.__tts.spoken = []; });
    await p.click(`${cardAt(p, i)} .audio-btn`); await W(p, 300);
    let spoken = await p.evaluate(() => window.__tts.spoken.join(' '));
    ok(spoken.includes(it.title) && spoken.includes(it.text.slice(0, 40)) && !spoken.includes('Source'), `🔊 lit le titre et le texte affichés, pas la source (${it.uid})`);
    await p.click('#close-hasard');
    const j = await openWith(p, "it.kind === 'quiz'");
    await goTo(p, j);
    const q = CARD[await p.getAttribute(cardAt(p, j), 'data-uid')];
    await p.evaluate(() => { window.__tts.spoken = []; });
    await p.click(`${cardAt(p, j)} .audio-btn`); await W(p, 300);
    spoken = await p.evaluate(() => window.__tts.spoken.join(' '));
    ok(spoken.includes(q.question) && q.choices.every((c) => spoken.includes(c)) && !spoken.includes(q.explanation), '🔊 sur un quiz : question et choix, jamais la réponse');
    await p.click('#close-hasard'); await W(p, 200);
    ok(p.errs.length === 0, `aucune erreur JS ${p.errs.join(' ')}`);
    await ctx.close();
  }

  /* ===== 7. Mode sombre, animations, axe-core ===== */
  for (const scheme of ['light', 'dark']) {
    const { ctx, p } = await newPage(b, { colorScheme: scheme, bypassCSP: true, reducedMotion: 'no-preference' });
    const colors = await p.evaluate(() => { const s = getComputedStyle(document.documentElement); return { soft: s.getPropertyValue('--color-hasard-soft').trim(), bg: getComputedStyle(document.querySelector('#open-hasard')).backgroundColor }; });
    ok(scheme === 'dark' ? colors.soft === '#233a31' && colors.bg === 'rgb(35, 58, 49)' : colors.soft === '#DCEBE3' && colors.bg === 'rgb(220, 235, 227)', `${scheme} : bouton « Au hasard » aux couleurs du thème (${colors.bg})`);
    await openHasard(p, 11);
    const card = await p.$eval('.hasard-card', (e) => getComputedStyle(e).backgroundColor);
    ok(scheme === 'dark' ? card === 'rgb(36, 33, 28)' : card === 'rgb(255, 253, 248)', `${scheme} : carte sur la surface du thème (${card})`);
    // Sans prefers-reduced-motion : défilement doux (la position arrive après l'animation)
    if (scheme === 'light') {
      await p.focus('#hasard-feed'); await p.keyboard.press('ArrowDown');
      const mid = await p.evaluate(() => document.querySelector('#hasard-feed').scrollTop);
      await W(p, 900);
      const end = await p.evaluate(() => document.querySelector('#hasard-feed').scrollTop);
      ok(end > mid && (await pos(p)) === 1, 'défilement doux par défaut (flèche bas)');
    }
    if (AXE) {
      const run = async (label) => {
        await p.addScriptTag({ content: AXE });
        const res = await p.evaluate(() => window.axe.run(document, { resultTypes: ['violations'], rules: { 'label-content-name-mismatch': { enabled: true } } }));
        // Le logo « Swip » (ambre sur crème) est exempté, comme dans tests/a11y.js (voir AUDIT.md).
        const v = res.violations.map((x) => [x, x.id === 'color-contrast' ? x.nodes.filter((n) => !/^<span>Swip<\/span>$/.test(n.html)) : x.nodes])
          .filter(([, n]) => n.length).map(([x, n]) => `${x.id}×${n.length} (${n[0].target.join(' ')})`);
        ok(v.length === 0, `${scheme} : axe-core 0 violation, ${label} ${v.join(' | ')}`);
      };
      await run('récit ou fiche');
      await p.click('#close-hasard');
      const j = await openWith(p, "it.kind === 'quiz'");
      await goTo(p, j);
      await p.click(`${cardAt(p, j)} [data-hz-choice="0"]`); await W(p, 300);
      await run('quiz répondu');
      await p.click('#close-hasard');
      await W(p, 300);
      await run('Accueil avec le bouton');
    } else console.log('     (axe-core absent : audit sauté ici, voir tests/a11y.js)');
    ok(p.errs.length === 0, `${scheme} : aucune erreur JS ${p.errs.join(' ')}`);
    await ctx.close();
  }
  {
    const { ctx, p } = await newPage(b);
    await openHasard(p, 5);
    await p.focus('#hasard-feed'); await p.keyboard.press('ArrowDown'); await W(p, 60);
    ok((await pos(p)) === 1, 'prefers-reduced-motion : passage instantané à la carte suivante');
    const anim = await p.$eval('.swipe-hint svg', (e) => getComputedStyle(e).animationName).catch(() => 'none');
    ok(anim === 'none', 'prefers-reduced-motion : indice « Glissez » sans animation');
    await ctx.close();
  }

  await b.close();
  console.log(fails ? `\n${fails} échec(s)` : '\nTous les tests « Au hasard » passent.');
  process.exit(fails ? 1 : 0);
})();

// Tests du mode Défi (V3.2).
// Usage : python3 -m http.server 8000, puis node tests/defi.js
// Couvre : point d'entrée unique, tirage de 10 questions (répartition, sans doublon, < 100 ms),
// score et XP, retours juste / faux / temps écoulé, chronomètre (alerte aria-live à 5 s),
// révision espacée, persistance localStorage, clavier et Échap avec confirmation,
// « Voir la fiche » et retour, mode sombre, prefers-reduced-motion, audio.
const { chromium, devices } = require('playwright');
const fs = require('fs');
const path = require('path');

const URL = process.env.HISTOSWIP_URL || 'http://localhost:8000/';
const root = path.join(__dirname, '..');
const readJson = (f) => JSON.parse(fs.readFileSync(path.join(root, f), 'utf8'));
let fails = 0;
const ok = (cond, msg) => { console.log(`${cond ? 'OK  ' : 'ÉCHEC'} ${msg}`); if (!cond) fails++; };

/* ---------- Données : les questions du Défi sont les quiz existants ---------- */
const CFG = readJson('data/defi-config.json');
const MAIN = readJson('data/main.json');
const REG = readJson('data/regions.json');
const Q = {};
MAIN.chapters.forEach((c) => c.cards.forEach((k) => { if (k.type === 'quiz') Q['accueil:' + k.id] = k; }));
REG.regions.forEach((r) => r.cards.concat(...r.depts.map((d) => d.cards)).forEach((k) => { if (k.type === 'quiz') Q['regions:' + k.id] = k; }));
const nAcc = Object.keys(Q).filter((k) => k.startsWith('accueil:')).length;
const nReg = Object.keys(Q).length - nAcc;
ok(CFG.questions === 10 && CFG.chrono.secondes === 15 && CFG.chrono.alerte === 5, 'defi-config.json : 10 questions, 15 s, alerte à 5 s');
ok(CFG.xp.bonneReponse === 5 && CFG.xp.rapide === 2 && CFG.xp.rapideSecondes === 5 && CFG.xp.excellent === 10 && CFG.xp.excellentScore === 8, 'defi-config.json : XP +5, +2 sous 5 s, +10 à 8/10');
ok(CFG.revision.parPartie === 3 && CFG.revision.sortieApres === 2 && CFG.revision.max === 100, 'defi-config.json : 3 révisions par partie, sortie après 2 réussites, 100 au plus');
ok(!JSON.stringify(CFG).includes('"question"'), 'defi-config.json ne contient aucune question (pas de doublon des quiz)');
const sw = fs.readFileSync(path.join(root, 'sw.js'), 'utf8');
ok(['defi.js', 'defi.css', 'data/defi-config.json'].every((f) => sw.includes(`"${f}"`)) && Number((sw.match(/"histoswip-v(\d+)"/) || [])[1]) >= 29, 'service worker : fichiers du Défi en cache, cache v29 ou plus (v31 depuis V4.2)');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
ok(!/https?:\/\//.test(fs.readFileSync(path.join(root, 'defi.js'), 'utf8')), 'defi.js : aucune ressource externe');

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

const W = (p, ms) => p.waitForTimeout(ms);
const visible = (p) => p.evaluate(() => [...document.querySelectorAll('.screen')].find((s) => !s.hidden).id);
const dbg = (p) => p.evaluate(() => window.HistoDefi.debug());
const appState = (p) => p.evaluate(() => JSON.parse(localStorage.getItem('histoswip:v1') || '{}'));
const curQid = (p) => p.getAttribute('.defi-card', 'data-qid');
async function newPage(b, opts = {}, init) {
  const ctx = await b.newContext({ ...devices['Pixel 7'], deviceScaleFactor: 1, ...opts });
  await ctx.addInitScript(FAKE_TTS);
  if (init) await ctx.addInitScript(init.fn, init.arg);
  const p = await ctx.newPage(); p.errs = [];
  p.on('pageerror', (e) => p.errs.push(e.message)); p.on('console', (m) => { if (m.type() === 'error') p.errs.push(m.text()); });
  await p.goto(URL); await W(p, 800);
  return { ctx, p };
}
async function openDefi(p) { await p.click('#open-defi'); await p.waitForSelector('[data-defi=start]'); }
async function startDefi(p) { await openDefi(p); await p.click('[data-defi=start]'); await p.waitForSelector('.defi-card'); }
// Répond à la question affichée : juste (true) ou faux (false).
async function reply(p, right) {
  const q = Q[await curQid(p)];
  const i = right ? q.answer : (q.answer + 1) % q.choices.length;
  await p.click(`[data-defi-choice="${i}"]`);
  await p.waitForSelector('#defi-actions:not([hidden])');
}
async function nextQ(p) { await p.click('[data-defi=next]'); await W(p, 30); }
async function playAll(p, plan) {
  for (let i = 0; i < 10; i++) { await reply(p, plan(i, await curQid(p))); await nextQ(p); }
  await p.waitForSelector('#defi-score');
}

(async () => {
  const b = await chromium.launch();

  /* ---------- 1. Point d'entrée, tirage, performance ---------- */
  {
    const { ctx, p } = await newPage(b);
    ok(await p.locator('#open-defi').count() === 1 && await p.locator('[data-defi=start], #defi-screen [data-tab]').count() === 0, 'un seul point d\'entrée : le bouton « Défi » de l\'Accueil');
    ok(await p.locator('#tabbar [data-tab]').count() === 5, 'barre d\'onglets inchangée : 5 onglets, pas de 6e');
    const box = await p.locator('#open-defi').boundingBox();
    const explore = await p.locator('#explore-h').boundingBox();
    ok(box.y + box.height <= 915 && box.y < explore.y, 'bouton Défi visible sans défiler (Pixel 7), au-dessus d\'« Explorer »');
    ok((await p.getAttribute('#open-defi', 'aria-label')) === null && (await p.innerText('#open-defi')).startsWith('Défi'), 'nom accessible du bouton = texte visible');
    await openDefi(p);
    ok(await visible(p) === 'defi-screen' && await p.isHidden('#tabbar'), 'écran du Défi ouvert, barre d\'onglets masquée');
    ok((await p.innerText('.defi-title')).includes('10 questions, chronomètre, prêt ?'), 'introduction : « 10 questions, chronomètre, prêt ? »');
    ok((await p.innerText('.defi-intro')).includes('Série actuelle') && (await p.innerText('.defi-intro')).includes('Meilleur score'), 'introduction : série et meilleur score');
    const d0 = await dbg(p);
    ok(d0.poolSize === nAcc + nReg && nAcc === 84 && nReg === 447, `réserve : ${nAcc} quiz Accueil + ${nReg} quiz Régions, sans copie`);
    let worst = 0, mixOk = true, dupOk = true, existOk = true;
    for (let k = 0; k < 20; k++) {
      await p.click('[data-defi=start]');
      await p.waitForSelector('.defi-card');
      const g = (await dbg(p)).game;
      worst = Math.max(worst, g.renderMs);
      if (g.items.filter((x) => x.startsWith('accueil:')).length !== 5) mixOk = false;
      if (new Set(g.items).size !== 10) dupOk = false;
      if (!g.items.every((x) => Q[x])) existOk = false;
      await p.evaluate(() => window.HistoDefi.open());
      await p.waitForSelector('[data-defi=start]');
    }
    ok(mixOk, 'tirage équilibré : 5 Accueil + 5 Régions (20 tirages)');
    ok(dupOk, 'tirage : 10 questions distinctes (20 tirages)');
    ok(existOk, 'chaque question renvoie à une carte existante (onglet et id)');
    ok(worst < 100, `tirage et rendu en moins de 100 ms (pire : ${worst.toFixed(1)} ms)`);
    ok(p.errs.length === 0, 'aucune erreur JavaScript' + (p.errs.length ? ' : ' + p.errs.join(' | ') : ''));
    await ctx.close();
  }

  /* ---------- 2. Partie complète : retours, score, XP, série, révision, historique ---------- */
  {
    const { ctx, p } = await newPage(b);
    const xp0 = (await appState(p)).xp || 0;
    await startDefi(p);
    ok((await p.innerText('#defi-count')) === 'Question 1/10' && await p.locator('.defi-card .choice').count() === 4, 'progression « Question 1/10 » et 4 choix');
    ok(await p.evaluate(() => document.activeElement.id) === 'defi-q', 'focus sur la question à l\'affichage');
    // Juste
    const q1 = Q[await curQid(p)];
    await reply(p, true);
    ok(await p.locator('.choice.correct').count() === 1 && await p.locator('.choice:disabled').count() === 4, 'bonne réponse : choix en vert (ambre), choix désactivés');
    ok(/^Bonne réponse · \+7 XP/.test(await p.innerText('.feedback-verdict')), 'bonne réponse rapide : « +7 XP » (5 + 2)');
    ok((await p.innerText('.feedback-text')) === q1.explanation && await p.locator('#defi-feedback .card-source a[href^="http"]').count() === 1, 'bonne réponse : explication et source de la carte');
    ok(await p.getAttribute('#defi-feedback', 'aria-live') === 'polite', 'retour annoncé (aria-live polite)');
    ok(await p.evaluate(() => document.activeElement.dataset.defi) === 'next', 'focus sur « Suivant » après la réponse');
    const st1 = await appState(p);
    ok(st1.xp === xp0 + 7 && st1.streak === 1, 'XP global (+7) et série (1 jour) mis à jour dès la bonne réponse');
    await nextQ(p);
    // Faux
    const missed = await curQid(p);
    const q2 = Q[missed];
    await reply(p, false);
    ok(await p.locator('.choice.wrong').count() === 1 && await p.locator(`.choice.correct[data-defi-choice="${q2.answer}"]`).count() === 1, 'mauvaise réponse : choix en rouge, bonne réponse mise en évidence');
    ok((await p.innerText('.feedback-verdict')) === 'Pas tout à fait' && (await p.innerText('.defi-answer')).includes(q2.choices[q2.answer]), 'mauvaise réponse : verdict, bonne réponse, explication');
    ok(await p.locator('#defi-feedback .card-source').count() === 1, 'mauvaise réponse : source affichée');
    // Voir la fiche, puis retour au Défi
    await p.click('#defi-actions [data-defi=fiche]');
    await W(p, 700);
    ok(await visible(p) === 'feed-screen' && await p.locator(`#feed .card[data-id="${missed.split(':')[1]}"]`).count() === 1, '« Voir la fiche » ouvre la carte d\'origine dans son onglet');
    await p.click('#close-feed'); await W(p, 300);
    ok(await visible(p) === 'defi-screen' && (await p.innerText('#defi-count')) === 'Question 2/10' && await p.isVisible('#defi-actions'), 'retour au Défi, au même endroit');
    await nextQ(p);
    // 8 autres : toutes justes → 9/10
    for (let i = 2; i < 10; i++) { await reply(p, true); await nextQ(p); }
    await p.waitForSelector('#defi-score');
    ok((await p.innerText('#defi-score')).includes('9/10'), 'score final 9/10');
    ok((await p.innerText('.defi-cheer')) === 'Excellent !', 'célébration discrète « Excellent ! » à 8/10 et plus');
    const xpTxt = await p.innerText('.defi-xp');
    ok(xpTxt.includes('9 × 5 = +45') && xpTxt.includes('+10'), 'détail des XP : bonnes réponses, rapidité, bonus +10');
    const st2 = await appState(p);
    const d2 = await dbg(p);
    ok(st2.xp === xp0 + d2.game.xp && d2.game.xp >= 45 + 10, `XP global = XP du Défi (+${d2.game.xp})`);
    ok(await p.locator('.defi-missed li').count() === 1 && (await p.innerText('.defi-missed')).includes(q2.choices[q2.answer]), 'questions manquées listées avec la bonne réponse');
    ok(await p.getAttribute('.defi-missed [data-defi-fiche]', 'aria-label') === 'Revoir la fiche (question 2)', '« Revoir la fiche » : nom accessible qui commence par le texte visible');
    ok((await p.innerText('.defi-streak')).includes('1 question en révision'), 'fin de partie : « 1 question en révision »');
    ok(Object.keys(d2.store.revision).join() === missed && d2.store.played === 1 && d2.store.best === 9 && d2.store.history.length === 1, 'localStorage : révision, meilleur score, historique');
    await p.click('.defi-missed [data-defi-fiche]'); await W(p, 700);
    ok(await visible(p) === 'feed-screen', '« Revoir la fiche » ouvre la carte');
    await p.click('#close-feed'); await W(p, 300);
    ok(await visible(p) === 'defi-screen' && await p.isVisible('#defi-score'), 'retour à l\'écran de score');
    // Persistance après rechargement
    await p.reload(); await W(p, 800);
    ok((await p.innerText('#defi-cta-sub')).includes('record 9/10'), 'Accueil : record affiché sous « Défi » après rechargement');
    await openDefi(p);
    ok((await p.innerText('.defi-intro')).includes('9/10') && await p.locator('.defi-hist li').count() === 1, 'introduction : meilleur score et dernière partie relus du localStorage');
    // La question manquée revient, puis sort après 2 réussites consécutives
    await p.click('[data-defi=start]'); await p.waitForSelector('.defi-card');
    let items = (await dbg(p)).game.items;
    ok(items.includes(missed), 'la question manquée revient dans la partie suivante');
    await playAll(p, () => true);
    let rev = (await dbg(p)).store.revision;
    ok(rev[missed] && rev[missed].ok === 1, 'révision : 1 réussite comptée, la question reste');
    await p.click('[data-defi=restart]'); await p.waitForSelector('.defi-card');
    ok((await dbg(p)).game.items.includes(missed), 'révision : elle revient encore');
    await playAll(p, () => true);
    rev = (await dbg(p)).store.revision;
    ok(!rev[missed] && Object.keys(rev).length === 0, 'révision : sortie après 2 réussites consécutives');
    ok((await dbg(p)).store.history.length === 3 && (await dbg(p)).store.played === 4 - 1, 'historique : 3 parties gardées');
    ok(p.errs.length === 0, 'aucune erreur JavaScript' + (p.errs.length ? ' : ' + p.errs.join(' | ') : ''));
    await ctx.close();
  }

  /* ---------- 3. Révision : 3 par partie, 100 au plus, compteur remis à zéro ---------- */
  {
    const ids = Object.keys(Q);
    const seed = { v: 1, revision: {}, history: [], best: null, played: 0 };
    ids.slice(0, 100).forEach((id, i) => { seed.revision[id] = { miss: 1, ok: i === 0 ? 1 : 0, last: 1000 + i }; });
    const { ctx, p } = await newPage(b, {}, { fn: (s) => { if (!sessionStorage.getItem('seeded')) { localStorage.setItem('histoswip:defi', s); sessionStorage.setItem('seeded', '1'); } }, arg: JSON.stringify(seed) });
    await startDefi(p);
    const items = (await dbg(p)).game.items;
    ok(items.filter((x) => seed.revision[x]).length >= 3, '3 questions de révision tirées en priorité');
    const g = (await dbg(p)).game;
    let missedNew = null, missedOld = null;
    await playAll(p, (i, qid) => {
      if (!seed.revision[qid] && !missedNew) { missedNew = qid; return false; }
      if (seed.revision[qid] && !missedOld) { missedOld = qid; return false; }
      return true;
    });
    const rev = (await dbg(p)).store.revision;
    ok(Object.keys(rev).length <= 100 && rev[missedNew], `100 questions au plus (${Object.keys(rev).length}), la nouvelle manquée est gardée`);
    ok(rev[missedOld] && rev[missedOld].ok === 0 && rev[missedOld].miss === 2, 'nouvel échec : réussites remises à 0, échecs comptés');
    ok(g.items.length === 10, 'toujours 10 questions avec la révision');
    await ctx.close();
  }

  /* ---------- 4. Chronomètre : alerte à 5 s, temps écoulé ---------- */
  {
    const { ctx, p } = await newPage(b);
    await p.clock.install();
    await p.reload(); await W(p, 0); await p.clock.runFor(1500);
    await openDefi(p);
    await p.click('[data-defi=start]'); await p.waitForSelector('.defi-card');
    const q = Q[await curQid(p)];
    ok((await p.innerText('#defi-secs')) === '15 s' && await p.getAttribute('.defi-chrono', 'role') === 'timer', 'chronomètre 15 s (role="timer")');
    await p.clock.runFor(9000);
    const w1 = await p.evaluate(() => parseFloat(document.querySelector('#defi-timer-fill').style.width));
    ok(w1 > 35 && w1 < 45 && !(await p.locator('.defi-chrono.warn').count()), `la barre se vide (${w1.toFixed(0)} % à 6 s restantes)`);
    await p.clock.runFor(1200);
    ok(await p.locator('.defi-chrono.warn').count() === 1, 'les 5 dernières secondes : barre rouge');
    await p.clock.runFor(100);
    ok((await p.innerText('#defi-live')) === 'Plus que 5 secondes' && await p.getAttribute('#defi-live', 'aria-live') === 'assertive', 'aria-live : « Plus que 5 secondes »');
    await p.clock.runFor(5000);
    ok((await p.innerText('.feedback-verdict')) === 'Temps écoulé' && await p.locator(`.choice.correct[data-defi-choice="${q.answer}"]`).count() === 1, 'temps écoulé : compté manqué, bonne réponse affichée');
    ok(await p.locator('#defi-feedback .card-source').count() === 1 && (await p.innerText('.feedback-text')) === q.explanation, 'temps écoulé : explication et source');
    const d = await dbg(p);
    ok(d.game.right === 0 && d.store.revision[await curQid(p)], 'temps écoulé : 0 point, question mise en révision');
    // Pause pendant la confirmation de sortie
    await nextQ(p);
    await p.clock.runFor(3000);
    await p.keyboard.press('Escape');
    ok(await p.isVisible('#defi-confirm') && await p.evaluate(() => document.activeElement.dataset.defi) === 'stay', 'Échap : confirmation, focus sur « Continuer le défi »');
    await p.clock.runFor(20000);
    ok((await p.innerText('#defi-secs')) === '12 s', 'chronomètre en pause pendant la confirmation');
    await p.keyboard.press('Tab');
    ok(await p.evaluate(() => document.activeElement.dataset.defi) === 'leave', 'Tab reste dans la confirmation');
    await p.keyboard.press('Escape');
    ok(await p.isHidden('#defi-confirm') && await visible(p) === 'defi-screen', 'Échap ferme la confirmation, la partie continue');
    await p.clock.runFor(1000);
    ok((await p.innerText('#defi-secs')) === '11 s', 'le chronomètre reprend');
    await p.keyboard.press('Escape');
    await p.click('#defi-confirm [data-defi=leave]'); await p.clock.runFor(200);
    ok(await visible(p) === 'home' && await p.evaluate(() => document.activeElement.id) === 'open-defi', 'Quitter : retour à l\'Accueil, focus sur le bouton Défi');
    ok((await dbg(p)).store.played === 0, 'partie abandonnée : pas comptée dans l\'historique');
    await ctx.close();
  }

  /* ---------- 5. Clavier seul ---------- */
  {
    const { ctx, p } = await newPage(b);
    await p.focus('#open-defi'); await p.keyboard.press('Enter');
    await p.waitForSelector('[data-defi=start]');
    await p.focus('[data-defi=start]'); await p.keyboard.press('Enter');
    await p.waitForSelector('.defi-card');
    const q = Q[await curQid(p)];
    // Depuis la question : Tab → bouton audio → choix A, B…
    const order = [];
    for (let i = 0; i < 6; i++) { await p.keyboard.press('Tab'); order.push(await p.evaluate(() => document.activeElement.dataset.defiChoice ?? document.activeElement.className)); }
    ok(['0', '1', '2', '3'].every((c) => order.includes(c)), 'Tab parcourt les 4 choix');
    await p.focus(`[data-defi-choice="${q.answer}"]`); await p.keyboard.press('Enter');
    await p.waitForSelector('#defi-actions:not([hidden])');
    ok((await p.innerText('.feedback-verdict')).startsWith('Bonne réponse'), 'Entrée valide le choix');
    await p.keyboard.press('Enter'); await W(p, 50);
    ok((await p.innerText('#defi-count')) === 'Question 2/10', 'Entrée sur « Suivant » passe à la question 2');
    await ctx.close();
  }

  /* ---------- 6. Mode sombre, mouvement réduit, audio ---------- */
  {
    const { ctx, p } = await newPage(b, { colorScheme: 'dark', reducedMotion: 'reduce' });
    await startDefi(p);
    const c = await p.evaluate(() => ({ theme: document.documentElement.dataset.theme, card: getComputedStyle(document.querySelector('.defi-card')).backgroundColor, body: getComputedStyle(document.body).backgroundColor }));
    ok(c.theme === 'dark' && c.card === 'rgb(36, 33, 28)' && c.body === 'rgb(26, 24, 21)', 'mode sombre hérité (fond et carte du thème sombre)');
    const t = await p.evaluate(() => getComputedStyle(document.querySelector('#defi-timer-fill')).transitionDuration);
    await W(p, 1300);
    const w = await p.evaluate(() => parseFloat(document.querySelector('#defi-timer-fill').style.width));
    ok(/^0s/.test(t) && Math.abs((w / 100) * 15 - Math.round((w / 100) * 15)) < 0.01, `prefers-reduced-motion : barre statique, par secondes entières (${w.toFixed(1)} %)`);
    const q = Q[await curQid(p)];
    await p.click('.defi-card [data-audio=toggle]'); await W(p, 600);
    const spoken = (await p.evaluate(() => window.__tts.spoken)).join(' ');
    ok(spoken.includes(q.question) && q.choices.every((x) => spoken.includes(x)) && spoken.includes('Réponse A.'), 'audio : la question et les 4 choix sont lus');
    ok(!spoken.includes(q.explanation), 'audio : ni l\'explication ni la réponse');
    await ctx.close();
  }

  /* ---------- 6 bis. Lecture automatique : le chronomètre attend la fin de la lecture (V4.3, ex-A14) ---------- */
  {
    const init = { fn: () => {
      localStorage.setItem('histoswip:audio', JSON.stringify({ autoplay: true }));
      // Voix lente : chaque phrase ne finit que sur window.__tts.release().
      const s = window.speechSynthesis; window.__tts.queue = [];
      s.speak = (u) => { window.__tts.spoken.push(u.text); window.__tts.queue.push(u); };
      s.cancel = () => { const q = window.__tts.queue; window.__tts.queue = []; q.forEach((u) => u.onerror && u.onerror({ error: 'interrupted' })); };
      window.__tts.release = () => { let n = 0; while (window.__tts.queue.length && n++ < 20) { const u = window.__tts.queue.shift(); u.onend && u.onend({}); } };
    } };
    const { ctx, p } = await newPage(b, {}, init);
    await startDefi(p); await W(p, 2000);
    let st = await p.evaluate(() => ({ secs: document.querySelector('#defi-secs').textContent, waiting: document.querySelector('.defi-chrono').classList.contains('is-waiting'), label: document.querySelector('.defi-chrono').getAttribute('aria-label'), spoken: window.__tts.spoken.length }));
    ok(st.waiting && st.secs === '15 s' && st.spoken >= 1 && /après la lecture/.test(st.label), `lecture automatique : pendant la lecture, le chronomètre attend (15 s après 2 s, « ${st.label} »)`);
    // Fin de la lecture (question puis 4 réponses, phrase par phrase)
    for (let k = 0; k < 8; k++) { await p.evaluate(() => window.__tts.release()); await W(p, 20); }
    await W(p, 1200);
    st = await p.evaluate(() => ({ secs: parseInt(document.querySelector('#defi-secs').textContent, 10), waiting: document.querySelector('.defi-chrono').classList.contains('is-waiting') }));
    ok(!st.waiting && st.secs <= 14 && st.secs >= 13, `lecture terminée : le chronomètre démarre (${st.secs} s après 1,2 s)`);
    await reply(p, true); await nextQ(p); await W(p, 300);
    // Question suivante : arrêter la lecture (🔊) démarre aussi le chronomètre
    ok(await p.evaluate(() => document.querySelector('.defi-chrono').classList.contains('is-waiting')), 'question 2 : le chronomètre attend de nouveau la lecture');
    await p.evaluate(() => window.HistoAudio.stop()); await W(p, 1200);
    st = await p.evaluate(() => ({ secs: parseInt(document.querySelector('#defi-secs').textContent, 10), waiting: document.querySelector('.defi-chrono').classList.contains('is-waiting') }));
    ok(!st.waiting && st.secs <= 14, `lecture arrêtée : le chronomètre démarre (${st.secs} s)`);
    // Répondre pendant la lecture reste possible
    await reply(p, false); await nextQ(p); await W(p, 200);
    await reply(p, true);
    ok((await dbg(p)).game.right === 2, 'réponse donnée pendant la lecture : comptée normalement');
    ok(p.errs.length === 0, `lecture automatique : aucune erreur JS ${p.errs.join(' | ')}`);
    await ctx.close();
  }

  /* ---------- 7. Accueil : contenu inchangé ---------- */
  {
    const { ctx, p } = await newPage(b);
    ok(await p.locator('#chapter-list .chapter').count() === MAIN.chapters.length && await p.locator('.explore-tile').count() === 2, 'Accueil : chapitres et tuiles « Explorer » inchangés');
    ok(html.split('id="open-defi"').length === 2, 'index.html : un seul bouton Défi');
    await ctx.close();
  }

  await b.close();
  console.log(fails ? `\n${fails} échec(s)` : '\nTous les tests du Défi passent.');
  process.exit(fails ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });

// Tests de l'écoute continue des fiches (V4.2) : bouton « ▶️ Écouter tout » des Batailles,
// Personnages et Lieux. Usage : python3 -m http.server 8000, puis node tests/audio-continu.js
// (axe-core facultatif : npm i -g axe-core et NODE_PATH=$(npm root -g)).
// Couvre : bouton présent et actif sur toutes les fiches (82 en V4.2, 90 au lot V5), nombre d'étapes ;
// lancement (étape 1 lue, annonce « Étape 1 sur N : … », bouton ⏸ Pause) ; enchaînement des
// étapes jusqu'à la fin ; synchronisation voix / animation (durée = max des deux, dans les deux
// sens) ; pause / reprise (voix reprise au dernier mot, animations figées puis relancées) ;
// arrêt au changement manuel d'étape (points, flèches, toucher d'une étape) et reprise depuis
// cette étape ; arrêt par Échap (fiche gardée) ; arrêt à la fermeture de la fiche et au
// changement d'écran ; fin propre (retour à « Écouter tout », fiche affichée, relance depuis
// l'étape 1) ; bouton 🔊 par étape inchangé ; synthèse indisponible (aucune voix, API absente,
// erreur du moteur) ; prefers-reduced-motion ; clavier ; mode sombre ; axe-core en lecture.
// La synthèse vocale est simulée (le Chromium des tests n'a aucune voix) : __tts.finish()
// termine l'énoncé en cours, __tts.word(i) signale un mot, __tts.fail() une erreur.
const { chromium, devices } = require('playwright');
const fs = require('fs');
const path = require('path');

const URL = process.env.HISTOSWIP_URL || 'http://localhost:8000/';
const root = path.join(__dirname, '..');
const read = (f) => fs.readFileSync(path.join(root, f), 'utf8');
let fails = 0;
const ok = (cond, msg) => { console.log(`${cond ? 'OK  ' : 'ÉCHEC'} ${msg}`); if (!cond) fails++; };
let AXE = null;
try { AXE = fs.readFileSync(process.env.AXE_PATH || require.resolve('axe-core/axe.min.js'), 'utf8'); } catch { /* facultatif */ }

const BATS = JSON.parse(read('data/batailles.json')).battles;
const PERS = JSON.parse(read('data/personnages.json')).personnages;
const LIEUX = JSON.parse(read('data/lieux.json')).lieux;

/* ---------- 1. Fichiers ---------- */
const sw = read('sw.js');
const html = read('index.html');
ok(['audio-continu.js', 'audio-continu.css'].every((f) => sw.includes(`"${f}"`)) && Number((sw.match(/"histoswip-v(\d+)"/) || [])[1]) >= 31, 'service worker : audio-continu.js et .css en cache, cache ≥ v31');
ok(['bataille', 'personnage', 'lieu'].every((k) => html.includes(`data-ecoute="${k}"`)), 'index.html : bouton « Écouter tout » dans les 3 fiches (HTML statique, pas de décalage)');
ok(/<script src="audio\.js" defer><\/script>\s*<script src="audio-continu\.js" defer>/.test(html), 'audio-continu.js chargé juste après audio.js');
ok(!/speechSynthesis/.test(read('audio-continu.js').replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '')), 'audio-continu.js n\'appelle pas speechSynthesis : la voix passe par audio.js');
const NB_FICHES = 100; // 20 + 31 + 31 (V4.2) + 8 (lot V5) + 10 (lot V5-suite)
ok(BATS.length + PERS.length + LIEUX.length === NB_FICHES, `${NB_FICHES} fiches à étapes (${BATS.length} batailles, ${PERS.length} personnages, ${LIEUX.length} lieux)`);

/* ---------- Synthèse simulée ---------- */
const FAKE_TTS = (cfg) => {
  if (cfg.none) { delete window.speechSynthesis; delete window.SpeechSynthesisUtterance; window.speechSynthesis = undefined; return; }
  window.__tts = { spoken: [], cancels: 0, current: null };
  class U { constructor(t) { this.text = t; this.lang = ''; this.voice = null; this.rate = 1; } }
  const voices = cfg.voices.map(([name, lang]) => ({ name, lang, voiceURI: name, localService: true, default: false }));
  const synth = {
    speaking: false, paused: false, pending: false,
    getVoices: () => voices,
    speak(u) { window.__tts.spoken.push({ text: u.text, rate: u.rate, lang: u.lang }); window.__tts.current = u; this.speaking = true; },
    cancel() { const u = window.__tts.current; window.__tts.cancels++; window.__tts.current = null; this.speaking = false; if (u && u.onerror) u.onerror({ error: 'interrupted' }); },
    pause() {}, resume() {}, addEventListener() {},
  };
  window.__tts.finish = () => { const u = window.__tts.current; window.__tts.current = null; synth.speaking = false; if (u && u.onend) u.onend({}); };
  // Termine tous les énoncés de l'étape (titre + texte : plusieurs phrases).
  window.__tts.finishAll = () => { let n = 0; while (window.__tts.current && n++ < 50) window.__tts.finish(); };
  window.__tts.word = (i) => { const u = window.__tts.current; if (u && u.onboundary) u.onboundary({ name: 'word', charIndex: i }); };
  window.__tts.fail = () => { const u = window.__tts.current; window.__tts.current = null; if (u && u.onerror) u.onerror({ error: 'synthesis-failed' }); };
  Object.defineProperty(window, 'speechSynthesis', { value: synth, configurable: true });
  window.SpeechSynthesisUtterance = U;
};
const VOICES = { voices: [['Amélie', 'fr-FR'], ['Samantha', 'en-US']] };

async function newPage(b, opts = {}, tts = VOICES) {
  const ctx = await b.newContext({ ...devices['Pixel 7'], deviceScaleFactor: 1, reducedMotion: 'no-preference', ...opts });
  await ctx.addInitScript(FAKE_TTS, tts);
  const p = await ctx.newPage();
  p.errs = [];
  p.on('pageerror', (e) => p.errs.push(e.message));
  await p.goto(URL); await p.waitForTimeout(700);
  return { ctx, p };
}
const W = (p, ms) => p.waitForTimeout(ms);
const S = (p) => p.evaluate(() => ({
  state: HistoEcoute.state(), step: HistoEcoute.step(), audio: HistoAudio.state(),
  live: (document.querySelector(`[data-ecoute="${HistoEcoute.kind()}"] .ecoute-live`) || {}).textContent,
  label: (document.querySelector(`[data-ecoute="${HistoEcoute.kind()}"] .ecoute-btn`) || { getAttribute: () => '' }).getAttribute('aria-label'),
  txt: (document.querySelector(`[data-ecoute="${HistoEcoute.kind()}"] .ecoute-txt`) || {}).textContent,
  screen: [...document.querySelectorAll('.screen')].find((s) => !s.hidden).id,
  spoken: window.__tts ? window.__tts.spoken.length : 0,
  last: window.__tts && window.__tts.spoken.length ? window.__tts.spoken[window.__tts.spoken.length - 1].text : '',
}));
// Animations finies en cours dans le schéma tactique et la carte d'étape.
const RUNNING = (p, sel = '#bat-tac, #bat-step') => p.evaluate((s) => [...document.querySelectorAll(s)].flatMap((el) => el.getAnimations({ subtree: true }))
  .filter((a) => isFinite(a.effect.getComputedTiming().endTime) && a.playState !== 'finished').map((a) => a.playState), sel);
const finishAll = (p) => p.evaluate(() => window.__tts.finishAll());
const waitAnims = async (p, sel) => { for (let i = 0; i < 40; i++) { if (!(await RUNNING(p, sel)).length) return true; await W(p, 100); } return false; };
const btn = (k) => `[data-ecoute="${k}"] .ecoute-btn`;

(async () => {
  const b = await chromium.launch();

  /* ---------- 2. Les 82 fiches ---------- */
  {
    const { ctx, p } = await newPage(b);
    const bad = [];
    for (const bt of BATS) {
      await p.evaluate((id) => HistoBatailles.openBattle(id), bt.id); await W(p, 60);
      const r = await p.evaluate(() => ({ k: HistoEcoute.kind(), n: HistoEcoute.count(), vis: !!document.querySelector('[data-ecoute="bataille"] .ecoute-btn').getClientRects().length, dis: document.querySelector('[data-ecoute="bataille"] .ecoute-btn').disabled }));
      if (r.k !== 'bataille' || r.n !== bt.steps.length || !r.vis || r.dis) bad.push(`${bt.id} ${JSON.stringify(r)}`);
    }
    for (const pe of PERS) {
      await p.evaluate((id) => HistoPersonnages.openFiche(id), pe.id); await W(p, 40);
      const r = await p.evaluate(() => ({ k: HistoEcoute.kind(), n: HistoEcoute.count(), vis: !!document.querySelector('[data-ecoute="personnage"] .ecoute-btn').getClientRects().length }));
      if (r.k !== 'personnage' || r.n !== pe.etapes.length || !r.vis) bad.push(`${pe.id} ${JSON.stringify(r)}`);
    }
    await p.evaluate(() => document.querySelector('#open-lieux').click()); await W(p, 400);
    for (const li of LIEUX) {
      await p.evaluate((id) => document.querySelector(`[data-li="${id}"]`).click(), li.id); await W(p, 40);
      const r = await p.evaluate(() => ({ k: HistoEcoute.kind(), n: HistoEcoute.count(), vis: !!document.querySelector('[data-ecoute="lieu"] .ecoute-btn').getClientRects().length }));
      if (r.k !== 'lieu' || r.n !== li.etapes.length || !r.vis) bad.push(`${li.id} ${JSON.stringify(r)}`);
      await p.evaluate(() => document.querySelector('#close-lieu').click()); await W(p, 40);
    }
    ok(bad.length === 0, `bouton « Écouter tout » visible et actif sur les ${NB_FICHES} fiches, nombre d'étapes exact ${bad.slice(0, 3).join(' | ')}`);
    const steps = [...PERS, ...LIEUX].map((x) => x.etapes.length);
    ok(Math.min(...steps) >= 4 && Math.max(...steps) <= 6 && BATS.every((x) => x.steps.length === 5), `étapes : batailles 5, personnages et lieux ${Math.min(...steps)} à ${Math.max(...steps)}`);
    ok(p.errs.length === 0, `aucune erreur JS sur les ${NB_FICHES} fiches ${p.errs.slice(0, 2).join(' | ')}`);
    await ctx.close();
  }

  /* ---------- 3. Bataille : lancement, synchronisation, pause, fin ---------- */
  {
    const { ctx, p } = await newPage(b);
    const bt = BATS.find((x) => x.id === 'austerlitz');
    await p.evaluate(() => HistoBatailles.openBattle('austerlitz')); await W(p, 1500);
    let s = await S(p);
    ok(s.state === 'idle' && s.txt === 'Écouter tout' && s.label === 'Écouter tout le récit de la bataille', 'fiche ouverte : « ▶️ Écouter tout », aria-label « Écouter tout le récit de la bataille »');
    const before = s.spoken;
    await p.click(btn('bataille')); await W(p, 60);
    s = await S(p);
    ok(s.state === 'playing' && s.step === 0 && s.spoken === before + 1, 'lancement : étape 1 lue');
    ok(s.last.startsWith(bt.steps[0].title), `voix : titre puis texte de l'étape 1 (« ${s.last.slice(0, 40)} »)`);
    ok(s.live === `Étape 1 sur 5 : ${bt.steps[0].title}`, `annonce aria-live : « ${s.live} »`);
    ok(s.txt === 'Pause' && s.label === 'Pause de l\'écoute continue', 'pendant la lecture : bouton « ⏸ Pause »');
    ok(await p.evaluate(() => document.querySelector('#bat-step [data-audio-ctl]').dataset.state === 'idle'), 'le bouton 🔊 de l\'étape reste au repos pendant l\'écoute continue');
    ok((await RUNNING(p)).length > 0, 'l\'animation de l\'étape 1 joue (animations Web en cours)');

    // Voix finie avant l'animation : on attend l'animation.
    await finishAll(p); await W(p, 200);
    s = await S(p);
    ok(s.state === 'playing' && s.step === 0 && s.audio === 'idle' && (await RUNNING(p)).length > 0, 'voix finie, animation en cours : on reste sur l\'étape 1 (silence)');
    await waitAnims(p); await W(p, 450);
    s = await S(p);
    ok(s.step === 1 && s.state === 'playing' && s.last.startsWith(bt.steps[1].title), 'fin de l\'animation + 300 ms : l\'étape 2 démarre (voix et schéma)');
    ok(await p.evaluate(() => document.querySelector('#bat-dots [data-step="1"]').getAttribute('aria-selected') === 'true'), 'les points d\'étape suivent la lecture');

    // Animation finie avant la voix : le schéma reste sur son état final, on attend la voix.
    await waitAnims(p); await W(p, 800);
    s = await S(p);
    ok(s.step === 1 && s.audio === 'playing' && (await RUNNING(p)).length === 0, 'animation finie, voix en cours : on reste sur l\'étape 2 (schéma figé)');

    // Pause pendant la voix : reprise au dernier mot signalé.
    await finishAll(p); await waitAnims(p); await W(p, 420);
    s = await S(p);
    ok(s.step === 2, 'étape 3 atteinte');
    await p.evaluate(() => window.__tts.finish()); // titre lu, texte en cours
    await p.evaluate(() => window.__tts.word(12));
    const textNow = await p.evaluate(() => window.__tts.current.text);
    await p.click(btn('bataille')); await W(p, 50);
    s = await S(p);
    const run = await RUNNING(p);
    ok(s.state === 'paused' && s.audio === 'paused' && s.txt === 'Reprendre' && s.label === 'Reprendre l\'écoute continue', 'Pause : voix en pause, bouton « ▶️ Reprendre »');
    ok(run.length > 0 && run.every((x) => x === 'paused'), `Pause : animations de l'étape en pause (${run.length})`);
    const t1 = await p.evaluate(() => document.querySelector('#bat-tac').getAnimations({ subtree: true }).map((a) => a.currentTime).join());
    await W(p, 500);
    const t2 = await p.evaluate(() => document.querySelector('#bat-tac').getAnimations({ subtree: true }).map((a) => a.currentTime).join());
    ok(t1 === t2, 'en pause, l\'animation ne bouge plus');
    s = await S(p);
    ok(s.step === 2 && s.state === 'paused', 'en pause, aucune étape ne s\'enchaîne');
    await p.click(btn('bataille')); await W(p, 50);
    s = await S(p);
    ok(s.state === 'playing' && s.audio === 'playing' && s.last === textNow.slice(12), `Reprendre : la voix reprend au mot près (« ${s.last.slice(0, 30)}… »)`);
    ok((await RUNNING(p)).every((x) => x === 'running'), 'Reprendre : les animations repartent');

    // Pause pendant la respiration entre deux étapes.
    await finishAll(p); await waitAnims(p); await W(p, 100);
    await p.click(btn('bataille')); await W(p, 600);
    s = await S(p);
    ok(s.state === 'paused' && s.step === 2, 'pause pendant la respiration : pas d\'enchaînement');
    await p.click(btn('bataille')); await W(p, 450);
    s = await S(p);
    ok(s.state === 'playing' && s.step === 3, 'reprise : l\'étape 4 démarre');

    // Jusqu'à la fin.
    for (let i = 0; i < 2; i++) { await finishAll(p); await waitAnims(p); await W(p, 420); }
    s = await S(p);
    ok(s.state === 'idle' && s.txt === 'Écouter tout' && s.label === 'Écouter tout le récit de la bataille', 'fin : retour à « ▶️ Écouter tout »');
    ok(s.screen === 'battle-screen' && await p.evaluate(() => document.querySelector('#bat-dots [data-step="4"]').getAttribute('aria-selected') === 'true'), 'fin : la fiche reste affichée, sur la dernière étape');
    ok(s.live === 'Fin de l\'écoute.', 'fin annoncée (aria-live)');
    const n = s.spoken; await W(p, 800);
    ok((await S(p)).spoken === n, 'fin : plus aucune voix');
    await p.click(btn('bataille')); await W(p, 60);
    s = await S(p);
    ok(s.state === 'playing' && s.step === 0, 'relance après la fin : repart de l\'étape 1');
    ok(await p.evaluate(() => document.querySelectorAll('#bat-dots .seen').length === 5), 'XP / progression : les 5 étapes lues sont marquées');
    ok(p.errs.length === 0, `aucune erreur JS ${p.errs.join(' | ')}`);
    await ctx.close();
  }

  /* ---------- 4. Bataille : arrêts ---------- */
  {
    const { ctx, p } = await newPage(b);
    await p.evaluate(() => HistoBatailles.openBattle('alesia')); await W(p, 1000);
    // Changement manuel : point d'étape
    await p.click(btn('bataille')); await W(p, 100);
    await p.click('#bat-dots [data-step="3"]'); await W(p, 100);
    let s = await S(p);
    ok(s.state === 'idle' && s.audio === 'idle' && s.txt === 'Écouter tout', 'clic sur l\'étape 4 pendant la lecture : écoute arrêtée');
    ok(await p.evaluate(() => document.querySelector('#bat-dots [data-step="3"]').getAttribute('aria-selected') === 'true'), 'l\'étape choisie devient l\'étape courante');
    const n0 = (await S(p)).spoken;
    await W(p, 2500);
    s = await S(p);
    ok(s.state === 'idle' && s.spoken === n0 && await p.evaluate(() => document.querySelector('#bat-dots [data-step="3"]').getAttribute('aria-selected') === 'true'), 'aucun enchaînement après l\'arrêt (2,5 s plus tard, toujours l\'étape 4, aucune voix)');
    await p.click(btn('bataille')); await W(p, 60);
    s = await S(p);
    ok(s.state === 'playing' && s.step === 3 && s.live.startsWith('Étape 4 sur 5'), 'relance : repart de l\'étape choisie (4)');
    // Flèche ›
    await p.click('#bat-next'); await W(p, 60);
    ok((await S(p)).state === 'idle', 'flèche « Étape suivante » : écoute arrêtée');
    // Échap : arrête la lecture, la fiche reste ouverte
    await p.click(btn('bataille')); await W(p, 60);
    await p.keyboard.press('Escape'); await W(p, 100);
    s = await S(p);
    ok(s.state === 'idle' && s.audio === 'idle' && s.screen === 'battle-screen', 'Échap : écoute arrêtée, fiche toujours ouverte');
    await p.keyboard.press('Escape'); await W(p, 300);
    ok((await S(p)).screen !== 'battle-screen', 'second Échap : la fiche se ferme (comportement V2.2 inchangé)');
    // Fermeture de la fiche (bouton Retour) pendant la respiration ou l'animation
    await p.evaluate(() => HistoBatailles.openBattle('alesia')); await W(p, 800);
    await p.click(btn('bataille')); await W(p, 60);
    await finishAll(p); // voix finie, animation en cours
    await p.click('#close-battle'); await W(p, 100);
    const n = (await S(p)).spoken;
    await W(p, 2600);
    s = await S(p);
    ok(s.state === 'idle' && s.audio === 'idle' && s.spoken === n && s.screen !== 'battle-screen', 'Retour pendant la lecture : arrêt propre, aucune étape ne repart en arrière-plan');
    // Lien vers un personnage (changement d'écran)
    await p.evaluate(() => HistoBatailles.openBattle('alesia')); await W(p, 900);
    await p.click(btn('bataille')); await W(p, 60);
    await p.evaluate(() => document.querySelector('#bat-people [data-person]').click()); await W(p, 400);
    s = await S(p);
    ok(s.state === 'idle' && s.audio === 'idle' && s.screen === 'personnage-screen', 'lien vers un personnage pendant la lecture : arrêt');
    // Onglet de la barre du bas
    await p.evaluate(() => HistoBatailles.openBattle('alesia')); await W(p, 900);
    await p.click(btn('bataille')); await W(p, 60);
    await p.click('#tabbar [data-tab=map]'); await W(p, 300);
    ok((await S(p)).audio === 'idle' && await p.evaluate(() => HistoEcoute.state()) === 'idle', 'changement d\'onglet pendant la lecture : arrêt');
    // « Lecture automatique » (8 s) et écoute continue ne se superposent pas
    await p.evaluate(() => HistoBatailles.openBattle('alesia')); await W(p, 900);
    await p.click('#bat-auto'); await W(p, 50);
    await p.click(btn('bataille')); await W(p, 50);
    ok(await p.evaluate(() => document.querySelector('#bat-auto').getAttribute('aria-pressed')) === 'false', 'Écouter tout coupe la « Lecture automatique »');
    await p.click('#bat-auto'); await W(p, 50);
    ok((await S(p)).state === 'idle', '« Lecture automatique » coupe l\'écoute continue');
    await p.click('#bat-auto'); await W(p, 50);
    // Bouton 🔊 de l'étape pendant l'écoute continue : l'écoute s'arrête, l'étape est lue seule
    await p.evaluate(() => HistoBatailles.openBattle('alesia')); await W(p, 900);
    await p.click(btn('bataille')); await W(p, 60);
    await finishAll(p); await waitAnims(p); await W(p, 420);
    await p.click('#bat-step [data-audio=toggle]'); await W(p, 60);
    s = await S(p);
    ok(s.state === 'idle' && s.audio === 'playing' && await p.evaluate(() => document.querySelector('#bat-step [data-audio-ctl]').dataset.state) === 'playing', '🔊 pendant l\'écoute continue : écoute arrêtée, l\'étape courante est lue seule');
    await finishAll(p); await W(p, 1500);
    s = await S(p);
    ok(s.step === 1 && s.audio === 'idle' && await p.evaluate(() => document.querySelector('#bat-step [data-audio-ctl]').dataset.state) === 'idle' && await p.evaluate(() => document.querySelector('#bat-dots [data-step="1"]').getAttribute('aria-selected')) === 'true', '🔊 : lit l\'étape puis s\'arrête, sans enchaîner (inchangé)');
    // 🔊 seul, au repos (régression)
    await p.click('#bat-next'); await W(p, 200);
    await p.click('#bat-step [data-audio=toggle]'); await W(p, 50);
    const last = (await S(p)).last;
    ok(last.startsWith(BATS.find((x) => x.id === 'alesia').steps[2].title), '🔊 au repos : lit l\'étape courante (régression)');
    await p.click('#bat-step [data-audio=toggle]'); await W(p, 50);
    ok(await p.evaluate(() => HistoAudio.state()) === 'paused', '🔊 : pause toujours disponible');
    await p.click('#bat-step [data-audio=stop]'); await W(p, 50);
    ok(await p.evaluate(() => HistoAudio.state()) === 'idle' && (await S(p)).state === 'idle', '■ : arrêt (inchangé)');
    ok(p.errs.length === 0, `aucune erreur JS ${p.errs.join(' | ')}`);
    await ctx.close();
  }

  /* ---------- 5. Personnage et lieu ---------- */
  for (const [kind, id, open, data] of [
    ['personnage', 'napoleon', (p, i) => p.evaluate((x) => HistoPersonnages.openFiche(x), i), PERS],
    ['lieu', 'versailles', async (p, i) => { await p.evaluate(() => document.querySelector('#open-lieux').click()); await W(p, 400); await p.evaluate((x) => document.querySelector(`[data-li="${x}"]`).click(), i); }, LIEUX],
  ]) {
    const { ctx, p } = await newPage(b);
    const fiche = data.find((x) => x.id === id);
    const N = fiche.etapes.length;
    const story = kind === 'personnage' ? '#pe-story' : '#li-story';
    await open(p, id); await W(p, 700);
    let s = await S(p);
    ok(s.txt === 'Écouter tout' && s.label === `Écouter tout le récit du ${kind}`, `${kind} : bouton « Écouter tout » (aria-label « ${s.label} »)`);
    await p.click(btn(kind)); await W(p, 60);
    s = await S(p);
    const intro = kind === 'personnage' ? `${fiche.nom}. ${fiche.role}.` : `${fiche.nom}, ${fiche.commune}. ${fiche.dates}.`;
    ok(s.state === 'playing' && s.step === 0 && s.last === intro.replace(/\s+/g, ' ').trim(), `${kind} : lancement sur l'étape 1, phrase d'introduction lue d'abord (« ${s.last.slice(0, 40)} »)`);
    await p.evaluate(() => window.__tts.finish()); await W(p, 30);
    s = await S(p);
    ok(s.step === 0 && s.last.startsWith(fiche.etapes[0].titre), `${kind} : puis le titre de l'étape 1 (« ${s.last.slice(0, 30)} »)`);
    ok(s.live === `Étape 1 sur ${N} : ${fiche.etapes[0].titre}`, `${kind} : annonce « ${s.live} »`);
    const mark = await p.evaluate((st) => [...document.querySelectorAll(`${st} .pe-step`)].map((li) => (li.classList.contains('is-reading') ? 1 : 0) + (li.getAttribute('aria-current') === 'step' ? 1 : 0)).join(''), story);
    ok(mark === '2' + '0'.repeat(N - 1), `${kind} : l'étape lue est mise en valeur (aria-current="step")`);
    ok(await p.evaluate((st) => document.querySelector(`${st} [data-audio-ctl]`).dataset.state, story) === 'idle', `${kind} : le bouton 🔊 du récit reste au repos`);
    await finishAll(p); await W(p, 100);
    ok((await S(p)).step === 0 && (await RUNNING(p, story)).length > 0, `${kind} : voix finie, fondu de mise en valeur en cours : on attend`);
    await waitAnims(p, story); await W(p, 420);
    s = await S(p);
    ok(s.step === 1 && s.last.startsWith(fiche.etapes[1].titre), `${kind} : étape 2 enchaînée`);
    const vis = await p.evaluate((st) => { const r = document.querySelectorAll(`${st} .pe-step`)[1].getBoundingClientRect(); return r.top < innerHeight && r.bottom > 0; }, story);
    ok(vis, `${kind} : l'étape lue est amenée à l'écran`);
    const sticky = await p.evaluate((k) => { const r = document.querySelector(`[data-ecoute="${k}"] .ecoute-btn`).getBoundingClientRect(); return r.top >= 0 && r.bottom <= innerHeight; }, kind);
    ok(sticky, `${kind} : le bouton Pause reste à l'écran pendant la lecture (barre du haut collante)`);
    // Pause / reprise
    await p.click(btn(kind)); await W(p, 50);
    ok((await S(p)).state === 'paused' && (await S(p)).audio === 'paused', `${kind} : pause`);
    await p.click(btn(kind)); await W(p, 50);
    ok((await S(p)).state === 'playing' && (await S(p)).audio === 'playing', `${kind} : reprise`);
    // Toucher une autre étape : arrêt, étape courante
    await p.evaluate((st) => document.querySelectorAll(`${st} .pe-step`)[3].querySelector('p').click(), story); await W(p, 60);
    s = await S(p);
    ok(s.state === 'idle' && s.audio === 'idle', `${kind} : toucher l'étape 4 pendant la lecture arrête l'écoute`);
    await p.click(btn(kind)); await W(p, 60);
    s = await S(p);
    ok(s.state === 'playing' && s.step === 3 && s.live.startsWith(`Étape 4 sur ${N}`), `${kind} : relance depuis l'étape touchée (4)`);
    // Jusqu'à la fin
    for (let i = 3; i < N; i++) { await finishAll(p); await waitAnims(p, story); await W(p, 420); }
    s = await S(p);
    ok(s.state === 'idle' && s.txt === 'Écouter tout' && s.live === 'Fin de l\'écoute.', `${kind} : fin propre, retour à « Écouter tout »`);
    ok(await p.evaluate((st) => !document.querySelector(`${st} .is-reading`), story), `${kind} : plus d'étape mise en valeur après la fin`);
    // Clavier : Tab jusqu'au bouton, Entrée, Échap
    await p.focus(`#close-${kind}`); await p.keyboard.press('Tab');
    ok(await p.evaluate(() => document.activeElement.classList.contains('ecoute-btn')), `${kind} : Tab depuis Retour atteint « Écouter tout »`);
    await p.keyboard.press('Enter'); await W(p, 60);
    ok((await S(p)).state === 'playing' && (await S(p)).step === 0, `${kind} : Entrée lance l'écoute depuis l'étape 1`);
    await p.keyboard.press('Escape'); await W(p, 100);
    s = await S(p);
    ok(s.state === 'idle' && s.audio === 'idle' && s.screen === `${kind}-screen`, `${kind} : Échap arrête l'écoute, la fiche reste ouverte`);
    // Clavier : les étapes sont atteignables (tabindex=0) ; Entrée ou Espace choisit l'étape de départ
    ok(await p.evaluate((st) => [...document.querySelectorAll(`${st} .pe-step`)].every((li) => li.tabIndex === 0), story), `${kind} : les ${N} étapes sont atteignables au clavier (tabindex=0)`);
    await p.focus(`${story} .pe-step:nth-child(3)`); await p.keyboard.press('Enter'); await W(p, 60);
    s = await S(p);
    ok(s.state === 'idle' && s.live === `Départ de l'écoute : étape 3 sur ${N}.` && await p.evaluate((st) => document.querySelectorAll(`${st} .pe-step`)[2].getAttribute('aria-current') === 'step', story), `${kind} : Entrée sur l'étape 3 la choisit (« ${s.live} »)`);
    await p.click(btn(kind)); await W(p, 60);
    s = await S(p);
    ok(s.state === 'playing' && s.step === 2 && s.last.startsWith(fiche.etapes[2].titre), `${kind} : « Écouter tout » repart de l'étape choisie au clavier, sans l'introduction`);
    await p.focus(`${story} .pe-step:nth-child(5)`); await p.keyboard.press(' '); await W(p, 60);
    s = await S(p);
    ok(s.state === 'idle' && s.audio === 'idle' && await p.evaluate((st) => document.querySelectorAll(`${st} .pe-step`)[4].getAttribute('aria-current') === 'step', story), `${kind} : Espace sur l'étape 5 pendant la lecture : arrêt et étape choisie`);
    ok(await p.evaluate((st) => { const li = document.querySelectorAll(`${st} .pe-step`)[4]; li.focus(); return getComputedStyle(li).outlineStyle !== 'none'; }, story), `${kind} : contour de focus visible sur l'étape`);
    // Fermeture
    await p.focus(`#close-${kind}`); await p.keyboard.press('Tab');
    await p.keyboard.press('Enter'); await W(p, 60);
    await p.click(`#close-${kind}`); await W(p, 300);
    s = await S(p);
    ok(s.state === 'idle' && s.audio === 'idle' && s.screen !== `${kind}-screen`, `${kind} : Retour pendant la lecture : arrêt propre`);
    ok(p.errs.length === 0, `${kind} : aucune erreur JS ${p.errs.join(' | ')}`);
    await ctx.close();
  }

  /* ---------- 6. Synthèse indisponible ---------- */
  for (const [what, tts] of [['aucune voix française', { voices: [['Samantha', 'en-US']] }], ['API absente', { none: true }]]) {
    const { ctx, p } = await newPage(b, {}, tts);
    await W(p, 3200); // délai d'attente des voix d'audio.js
    await p.evaluate(() => HistoBatailles.openBattle('valmy')); await W(p, 600);
    const r = await p.evaluate(() => { const bt = document.querySelector('[data-ecoute="bataille"] .ecoute-btn'); return { dis: bt.disabled, label: bt.getAttribute('aria-label'), ico: bt.querySelector('.ecoute-ico').textContent }; });
    ok(r.dis && r.label.startsWith('Écouter tout (indisponible') && r.ico === '🔇', `${what} : bouton désactivé, aria-label « ${r.label} »`);
    await p.evaluate(() => HistoEcoute.start()); await W(p, 100);
    ok(await p.evaluate(() => HistoEcoute.state()) === 'idle', `${what} : aucune lecture ne démarre`);
    ok(p.errs.length === 0, `${what} : aucune erreur JS ${p.errs.join(' | ')}`);
    await ctx.close();
  }
  {
    const { ctx, p } = await newPage(b);
    await p.evaluate(() => HistoBatailles.openBattle('valmy')); await W(p, 800);
    await p.click(btn('bataille')); await W(p, 60);
    await p.evaluate(() => window.__tts.fail()); await W(p, 100);
    const s = await S(p);
    const msg = await p.evaluate(() => { const m = document.querySelector('[data-ecoute="bataille"] .ecoute-msg'); return m.hidden ? '' : m.textContent; });
    ok(s.state === 'idle' && s.audio === 'idle' && msg === 'Lecture interrompue : voix indisponible.', `erreur du moteur pendant la lecture : arrêt et message discret (« ${msg} »)`);
    await W(p, 2500);
    ok((await S(p)).state === 'idle' && (await S(p)).step === 0, 'après l\'erreur : aucune étape ne s\'enchaîne');
    ok(p.errs.length === 0, `erreur du moteur : aucune erreur JS ${p.errs.join(' | ')}`);
    await ctx.close();
  }

  /* ---------- 7. prefers-reduced-motion ---------- */
  {
    const { ctx, p } = await newPage(b, { reducedMotion: 'reduce' });
    await p.evaluate(() => HistoBatailles.openBattle('austerlitz')); await W(p, 600);
    await p.click(btn('bataille')); await W(p, 60);
    ok((await RUNNING(p)).length === 0, 'reduced-motion : aucune animation pendant la lecture');
    await finishAll(p); await W(p, 420);
    let s = await S(p);
    ok(s.step === 1 && s.state === 'playing' && s.audio === 'playing', 'reduced-motion : la voix enchaîne les étapes (300 ms après la fin de la voix)');
    for (let i = 1; i < 5; i++) { await finishAll(p); await W(p, 380); }
    s = await S(p);
    ok(s.state === 'idle' && s.live === 'Fin de l\'écoute.', 'reduced-motion : les 5 étapes lues, fin propre');
    await p.evaluate(() => HistoPersonnages.openFiche('marie-curie')); await W(p, 500);
    await p.click(btn('personnage')); await W(p, 60);
    ok((await RUNNING(p, '#pe-story')).length === 0, 'reduced-motion (personnage) : pas de fondu');
    await finishAll(p); await W(p, 420);
    ok((await S(p)).step === 1, 'reduced-motion (personnage) : enchaînement');
    ok(p.errs.length === 0, `reduced-motion : aucune erreur JS ${p.errs.join(' | ')}`);
    await ctx.close();
  }

  /* ---------- 8. Mode sombre, contraste et axe-core pendant la lecture ---------- */
  for (const scheme of ['light', 'dark']) {
    const { ctx, p } = await newPage(b, { colorScheme: scheme, bypassCSP: true });
    const opens = [
      ['bataille', () => p.evaluate(() => HistoBatailles.openBattle('austerlitz'))],
      ['personnage', () => p.evaluate(() => HistoPersonnages.openFiche('jeanne-darc'))],
    ];
    for (const [kind, open] of opens) {
      await open(); await W(p, 900);
      const idle = await p.evaluate((k) => { const bt = document.querySelector(`[data-ecoute="${k}"] .ecoute-btn`); const cs = getComputedStyle(bt); return [cs.backgroundColor, cs.color]; }, kind);
      await p.click(btn(kind)); await W(p, 100);
      const play = await p.evaluate((k) => { const bt = document.querySelector(`[data-ecoute="${k}"] .ecoute-btn`); const cs = getComputedStyle(bt); return [cs.backgroundColor, cs.color]; }, kind);
      const vars = await p.evaluate(() => { const cs = getComputedStyle(document.documentElement); const c = document.createElement('i'); document.body.append(c); const v = (n) => { c.style.color = cs.getPropertyValue(n); const r = getComputedStyle(c).color; return r; }; const out = [v('--color-surface'), v('--color-text'), v('--color-accent'), v('--color-on-accent')]; c.remove(); return out; });
      ok(idle[0] === vars[0] && idle[1] === vars[1] && play[0] === vars[2] && play[1] === vars[3], `${scheme} · ${kind} : couleurs du bouton tirées de theme.css (repos et lecture)`);
      if (AXE) {
        // Audit une fois le fondu d'entrée de l'étape fini (axe lit sinon des couleurs à mi-opacité).
        await waitAnims(p, '#bat-tac, #bat-step, #pe-story');
        ok((await S(p)).state === 'playing', `${scheme} · ${kind} : toujours en lecture pendant l'audit`);
        await p.addScriptTag({ content: AXE });
        const res = await p.evaluate(() => window.axe.run(document, { resultTypes: ['violations'], rules: { 'label-content-name-mismatch': { enabled: true } } }));
        const v = res.violations.map((x) => ({ id: x.id, n: x.nodes.filter((nd) => !/^<span>Swip<\/span>$/.test(nd.html)).length })).filter((x) => x.n);
        ok(v.length === 0, `${scheme} · ${kind} en lecture : axe-core 0 violation ${v.map((x) => x.id).join(', ')}`);
      }
      await p.keyboard.press('Escape'); await W(p, 100);
    }
    ok(p.errs.length === 0, `${scheme} : aucune erreur JS ${p.errs.join(' | ')}`);
    await ctx.close();
  }
  if (!AXE) console.log('     (axe-core non installé : partie axe sautée)');

  await b.close();
  console.log(fails ? `\n${fails} échec(s)` : '\nTous les tests de l\'écoute continue passent.');
  process.exit(fails ? 1 : 0);
})();

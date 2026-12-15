// Parcours critiques sur les trois moteurs de Playwright : Chromium, WebKit et Firefox (V4.3).
// Usage : python3 -m http.server 8000, puis node tests/cross-browser.js
//   BROWSERS=webkit,firefox node tests/cross-browser.js   (moteurs à essayer, défaut : les trois)
//   STRICT=1 : un moteur absent compte comme un échec (pour une machine où tout est installé).
// Installer les moteurs manquants (une fois, réseau ouvert) : npx playwright install webkit firefox
// (sous Linux, ajouter --with-deps pour les bibliothèques système de WebKit).
//
// Les 5 parcours :
//   1. Accueil → carte (Commencer) → retour à l'Accueil
//   2. Frise → événement (Austerlitz) → fiche de la bataille → ← Frise
//   3. Bataille (Valmy) → « Écouter tout » → étape 2 enchaînée → arrêt
//   4. Personnages → fiche (Napoléon) → Retour, focus rendu à la vignette
//   5. Défi → partie complète de 10 questions → écran de fin
//
// ⚠️ WebKit de Playwright n'est PAS Safari iOS : même moteur de rendu, mais ni l'interface
// de Safari, ni le lancement depuis l'écran d'accueil (PWA), ni la synthèse vocale d'iOS,
// ni les gestes tactiles réels. Le protocole manuel est dans le README, « Tests sur appareil réel ».
// La synthèse vocale est simulée sur les trois moteurs (les navigateurs sans interface n'ont pas de voix).
const pw = require('playwright');
const fs = require('fs');
const path = require('path');

const URL = process.env.HISTOSWIP_URL || 'http://localhost:8000/';
const root = path.join(__dirname, '..');
const WANT = (process.env.BROWSERS || 'chromium,webkit,firefox').split(',').map((s) => s.trim()).filter(Boolean);
const STRICT = process.env.STRICT === '1';
let fails = 0;
const ok = (cond, msg) => { console.log(`${cond ? 'OK  ' : 'ÉCHEC'} ${msg}`); if (!cond) fails++; };
const W = (p, ms) => p.waitForTimeout(ms);
const visible = (p) => p.evaluate(() => [...document.querySelectorAll('.screen')].find((s) => !s.hidden).id);

const MAIN = JSON.parse(fs.readFileSync(path.join(root, 'data/main.json'), 'utf8'));
const REG = JSON.parse(fs.readFileSync(path.join(root, 'data/regions.json'), 'utf8'));
// Toutes les questions jouables par le Défi, par identifiant de carte (même calcul que tests/defi.js : data-qid).
const QUIZ = [];
(function walk(o) { if (Array.isArray(o)) o.forEach(walk); else if (o && typeof o === 'object') { if (Array.isArray(o.choices) && typeof o.answer === 'number') QUIZ.push(o); Object.values(o).forEach(walk); } })([MAIN, REG]);

// Synthèse vocale simulée : une voix française, chaque phrase finit après 5 ms.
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

// Profil d'appareil par moteur : téléphone Android (Chromium), iPhone (WebKit), fenêtre étroite (Firefox,
// qui ne prend pas en charge l'émulation mobile de Playwright).
const PROFILE = {
  chromium: () => ({ ...pw.devices['Pixel 7'], deviceScaleFactor: 1 }),
  webkit: () => ({ ...pw.devices['iPhone 13'], deviceScaleFactor: 1 }),
  firefox: () => ({ viewport: { width: 412, height: 915 } }),
};

async function journeys(name, b) {
  const tag = (m) => `[${name}] ${m}`;
  const errs = [];
  const page = async () => {
    const ctx = await b.newContext(PROFILE[name]());
    await ctx.addInitScript(FAKE_TTS);
    const p = await ctx.newPage(); p.setDefaultTimeout(10000);
    p.on('pageerror', (e) => errs.push(e.message));
    await p.goto(URL); await W(p, 900);
    return [ctx, p];
  };

  /* 1. Accueil → carte → retour */
  {
    const [ctx, p] = await page();
    ok(await visible(p) === 'home' || await p.isVisible('#start-btn'), tag('Accueil affiché'));
    await p.click('#start-btn'); await W(p, 800);
    const title = (await p.textContent('#feed .slide:first-child .card-title').catch(() => '')) || '';
    ok(await visible(p) === 'feed-screen' && title.trim().length > 0, tag(`Commencer → première carte (« ${title.trim().slice(0, 40)} »)`));
    await p.click('#close-feed'); await W(p, 500);
    ok(await p.isVisible('#start-btn'), tag('Retour → Accueil'));
    await ctx.close();
  }

  /* 2. Frise → événement → fiche → retour */
  {
    const [ctx, p] = await page();
    await p.click('#tabbar [data-tab=frise]'); await W(p, 800);
    ok(await visible(p) === 'frise-screen' && await p.locator('.fr-item').count() > 100, tag(`Frise : ${await p.locator('.fr-item').count()} événements`));
    await p.click('[data-fr-open=austerlitz]'); await W(p, 1300);
    ok(await visible(p) === 'battle-screen' && /Austerlitz/.test(await p.textContent('#bat-head')), tag('Austerlitz → fiche de la bataille'));
    await p.click('#battle-screen [data-frise-back]'); await W(p, 600);
    ok(await visible(p) === 'frise-screen' && await p.evaluate(() => document.activeElement && document.activeElement.dataset.frOpen) === 'austerlitz', tag('← Frise : retour sur le même événement'));
    await ctx.close();
  }

  /* 3. Bataille → écouter tout */
  {
    const [ctx, p] = await page();
    await p.evaluate(() => window.HistoBatailles.openBattle('valmy')); await W(p, 900);
    ok(await visible(p) === 'battle-screen', tag('fiche Valmy ouverte'));
    await p.click('[data-ecoute="bataille"] .ecoute-btn'); await W(p, 200);
    ok(await p.evaluate(() => window.HistoEcoute.state()) === 'playing', tag('« Écouter tout » : lecture lancée'));
    // Étape 1 lue (voix simulée) puis fin de l'animation : l'étape 2 s'enchaîne.
    await p.waitForFunction(() => window.HistoEcoute.step() >= 1, null, { timeout: 15000 }).catch(() => {});
    ok(await p.evaluate(() => window.HistoEcoute.step()) >= 1, tag(`étape 2 enchaînée (étape courante : ${await p.evaluate(() => window.HistoEcoute.step() + 1)})`));
    await p.keyboard.press('Escape'); await W(p, 200);
    ok(await p.evaluate(() => window.HistoEcoute.state()) === 'idle' && await visible(p) === 'battle-screen', tag('Échap : arrêt, la fiche reste ouverte'));
    await ctx.close();
  }

  /* 4. Personnages → fiche → retour */
  {
    const [ctx, p] = await page();
    await p.click('#open-personnages'); await W(p, 700);
    await p.click('[data-pe=napoleon]'); await W(p, 900);
    ok(await visible(p) === 'personnage-screen' && /Napoléon/.test(await p.textContent('#pe-name')), tag('fiche Napoléon ouverte'));
    await p.click('#close-personnage'); await W(p, 600);
    ok(await visible(p) === 'personnages-screen' && await p.evaluate(() => document.activeElement && document.activeElement.dataset.pe) === 'napoleon', tag('Retour : liste, focus sur la vignette Napoléon'));
    await ctx.close();
  }

  /* 5. Défi → partie complète */
  {
    const [ctx, p] = await page();
    await p.click('#open-defi'); await p.waitForSelector('[data-defi=start]');
    await p.click('[data-defi=start]'); await p.waitForSelector('.defi-card');
    let right = 0;
    for (let i = 0; i < 10; i++) {
      const q = await p.evaluate(() => ({ q: document.querySelector('#defi-q').textContent, c: [...document.querySelectorAll('[data-defi-choice]')].map((b) => b.textContent.replace(/^[A-D]/, '').trim()) }));
      const src = QUIZ.find((x) => x.question === q.q && x.choices.join('|') === q.c.join('|'));
      const pick = src ? src.answer : 0;
      if (src) right++;
      await p.click(`[data-defi-choice="${pick}"]`);
      await p.waitForSelector('#defi-actions:not([hidden])');
      await p.click('[data-defi=next]'); await W(p, 60);
    }
    await p.waitForSelector('#defi-score');
    const score = (await p.textContent('#defi-score')).trim();
    ok(right === 10 && /10\/10/.test(score), tag(`partie complète : 10 questions, écran de fin (« ${score} »)`));
    await ctx.close();
  }

  ok(!errs.length, tag(`aucune erreur JS ${errs.slice(0, 3).join(' | ')}`));
}

(async () => {
  const ran = [], skipped = [];
  for (const name of WANT) {
    let b;
    try { b = await pw[name].launch(); }
    catch (e) {
      skipped.push(name);
      console.log(`IGNORÉ [${name}] moteur non installé sur cette machine (${e.message.split('\n')[0].slice(0, 90)}…). Installer : npx playwright install ${name}`);
      if (STRICT) fails++;
      continue;
    }
    ran.push(`${name} ${b.version()}`);
    try { await journeys(name, b); } finally { await b.close(); }
  }
  console.log(`\nMoteurs testés : ${ran.join(', ') || 'aucun'}${skipped.length ? ` ; ignorés : ${skipped.join(', ')}` : ''}.`);
  ok(ran.length > 0, 'au moins un moteur testé');
  console.log(fails ? `\n${fails} échec(s).` : '\nTous les parcours passent sur les moteurs disponibles.');
  process.exit(fails ? 1 : 0);
})();

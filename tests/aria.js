// Arbre d'accessibilité : rôles, noms et états vus par un lecteur d'écran (V4.3).
// Usage : python3 -m http.server 8000, puis node tests/aria.js
// Complète tests/a11y.js (axe-core, règles WCAG) : ici on lit l'arbre d'accessibilité que le
// navigateur expose (Playwright getByRole et ariaSnapshot), écran par écran, et on vérifie ce
// qu'un utilisateur de VoiceOver ou TalkBack entend : repères (main, navigation), un seul titre
// de niveau 1, boutons nommés, onglet actif annoncé, régions « live », dialogue modal, étapes
// des récits atteignables au clavier. Ne remplace pas un test avec un vrai lecteur d'écran
// (protocole manuel : README, « Tests sur appareil réel »).
const { chromium, devices } = require('playwright');

const URL = process.env.HISTOSWIP_URL || 'http://localhost:8000/';
let fails = 0;
const ok = (cond, msg) => { console.log(`${cond ? 'OK  ' : 'ÉCHEC'} ${msg}`); if (!cond) fails++; };
const W = (p, ms) => p.waitForTimeout(ms);

const FAKE_TTS = () => {
  class U { constructor(t) { this.text = t; } }
  const synth = { speaking: false, paused: false, pending: false, getVoices: () => [{ name: 'Amélie', lang: 'fr-FR', voiceURI: 'Amélie', localService: true }],
    speak(u) { setTimeout(() => u.onend && u.onend({}), 5); }, cancel() {}, pause() {}, resume() {}, addEventListener() {} };
  Object.defineProperty(window, 'speechSynthesis', { value: synth, configurable: true });
  window.SpeechSynthesisUtterance = U;
};

// Écrans : [nom, ouverture, h1 attendu (regex)]
const SCREENS = [
  ['Accueil', async () => {}, /HistoSwip/],
  ['Cartes (Commencer)', async (p) => { await p.click('#start-btn'); }, /\S/],
  ['Carte', async (p) => { await p.click('#tabbar [data-tab=map]'); }, /Carte/],
  ['Régions', async (p) => { await p.click('#tabbar [data-tab=regions]'); await W(p, 300); if (await p.isVisible('#close-region')) await p.click('#close-region'); }, /régionale/],
  ['Batailles', async (p) => { await p.click('#tabbar [data-tab=batailles]'); }, /batailles/],
  ['Fiche bataille', async (p) => { await p.evaluate(() => HistoBatailles.openBattle('valmy')); }, /Valmy/],
  ['Frise', async (p) => { await p.click('#tabbar [data-tab=frise]'); }, /Frise/],
  ['Personnages', async (p) => { await p.click('#open-personnages'); }, /Personnages/],
  ['Fiche personnage', async (p) => { await p.click('#open-personnages'); await W(p, 400); await p.click('[data-pe=napoleon]'); }, /Napoléon/],
  ['Lieux', async (p) => { await p.click('#open-lieux'); }, /Lieux/],
  ['Fiche lieu', async (p) => { await p.click('#open-lieux'); await W(p, 400); await p.click('[data-li=versailles]'); }, /Versailles/],
  ['Défi', async (p) => { await p.click('#open-defi'); await p.waitForSelector('[data-defi=start]'); }, /Défi/],
  ['Au hasard', async (p) => { await p.click('#open-hasard'); }, /hasard/i],
  ['Paramètres', async (p) => { await p.click('#open-settings'); }, /Paramètres/],
];

(async () => {
  const b = await chromium.launch();
  const page = async () => {
    const ctx = await b.newContext({ ...devices['Pixel 7'], deviceScaleFactor: 1 });
    await ctx.addInitScript(FAKE_TTS);
    const p = await ctx.newPage(); p.setDefaultTimeout(8000); p.errs = [];
    p.on('pageerror', (e) => p.errs.push(e.message));
    await p.goto(URL); await W(p, 800);
    return [ctx, p];
  };

  /* ---------- 1. Chaque écran : repères, titre, boutons nommés ---------- */
  const unnamedAll = [];
  for (const [name, open, h1] of SCREENS) {
    const [ctx, p] = await page();
    try { await open(p); } catch (e) { ok(false, `${name} : écran non ouvert (${e.message.split('\n')[0]})`); await ctx.close(); continue; }
    await W(p, 700);
    const mains = await p.getByRole('main').count();
    const h1s = await p.getByRole('heading', { level: 1 }).all();
    const h1txt = h1s.length === 1 ? (await h1s[0].innerText()).trim() : h1s.length;
    ok(mains === 1 && h1s.length === 1 && h1.test(String(h1txt)), `${name} : un repère main, un seul titre de niveau 1 (« ${String(h1txt).slice(0, 40)} »)`);
    // Tous les boutons et liens exposés ont un nom accessible non vide.
    const unnamed = await p.evaluate(() => {
      const vis = (e) => e.getClientRects().length > 0 && !e.closest('[hidden], [aria-hidden="true"]');
      return [...document.querySelectorAll('button, a[href], [role=button], [role=tab], [role=switch], input, select')].filter(vis)
        .filter((e) => !(e.getAttribute('aria-label') || e.getAttribute('aria-labelledby') || e.textContent.trim() || e.title || (e.labels && e.labels.length) || e.getAttribute('alt')))
        .map((e) => e.outerHTML.slice(0, 80));
    });
    unnamedAll.push(...unnamed.map((u) => `${name} : ${u}`));
    // Instantané de l'arbre : lisible, sans élément générique sans nom au premier niveau.
    const snap = await p.locator('#app-main').ariaSnapshot();
    ok(snap.split('\n').length > 3 && /heading .*\[level=1\]/.test(snap), `${name} : arbre d'accessibilité exposé (${snap.split('\n').length} lignes)`);
    ok(p.errs.length === 0, `${name} : aucune erreur JS ${p.errs.join(' | ')}`);
    await ctx.close();
  }
  ok(unnamedAll.length === 0, `boutons, liens et champs visibles : tous nommés ${unnamedAll.slice(0, 3).join(' | ')}`);

  /* ---------- 2. Navigation et états ---------- */
  {
    const [ctx, p] = await page();
    await p.click('#tabbar [data-tab=frise]'); await W(p, 600);
    const nav = p.getByRole('navigation', { name: 'Navigation principale' });
    ok(await nav.count() === 1 && await nav.getByRole('button').count() === 5, 'barre du bas : repère navigation « Navigation principale », 5 boutons');
    ok(await nav.getByRole('button', { name: /Frise/ }).getAttribute('aria-current') === 'page', 'onglet actif annoncé (aria-current="page")');
    ok(await p.getByRole('status').filter({ hasText: /événement/ }).count() >= 1, 'Frise : compteur d\'événements en région « status »');
    await p.click('#tabbar [data-tab=batailles]'); await W(p, 400);
    ok(await p.getByRole('group', { name: /Carte du monde des batailles/ }).count() === 1, 'Batailles : carte exposée comme groupe nommé (marqueurs atteignables)');
    await p.evaluate(() => HistoBatailles.openBattle('valmy')); await W(p, 700);
    const tabs = p.getByRole('tablist', { name: 'Étapes du récit' }).getByRole('tab');
    ok(await tabs.count() === 5 && await p.getByRole('tab', { selected: true }).count() === 1, 'fiche bataille : 5 étapes en onglets, une sélectionnée');
    ok(await p.getByRole('button', { name: 'Écouter tout le récit de la bataille' }).count() === 1, 'fiche bataille : bouton « Écouter tout » nommé');
    await ctx.close();
  }

  /* ---------- 3. Récits Personnages et Lieux : étapes ---------- */
  for (const [kind, open, story] of [
    ['personnage', async (p) => { await p.click('#open-personnages'); await W(p, 400); await p.click('[data-pe=napoleon]'); }, '#pe-story'],
    ['lieu', async (p) => { await p.click('#open-lieux'); await W(p, 400); await p.click('[data-li=versailles]'); }, '#li-story'],
  ]) {
    const [ctx, p] = await page();
    await open(p); await W(p, 800);
    const list = p.locator(story).getByRole('list');
    const items = list.getByRole('listitem');
    const n = await items.count();
    ok(await list.count() === 1 && n >= 4, `${kind} : récit exposé comme liste de ${n} étapes`);
    ok(await p.locator(`${story} .pe-step[tabindex="0"]`).count() === n, `${kind} : les ${n} étapes sont dans l'ordre de tabulation`);
    await p.locator(`${story} .pe-step`).nth(1).focus(); await p.keyboard.press('Enter'); await W(p, 60);
    ok(await items.nth(1).getAttribute('aria-current') === 'step', `${kind} : étape choisie au clavier annoncée (aria-current="step")`);
    ok(await p.locator(`[data-ecoute="${kind}"]`).getByRole('status').count() === 1, `${kind} : annonces de l'écoute continue en région « status »`);
    await ctx.close();
  }

  /* ---------- 4. Dialogue modal du Défi ---------- */
  {
    const [ctx, p] = await page();
    await p.click('#open-defi'); await p.waitForSelector('[data-defi=start]');
    await p.click('[data-defi=start]'); await p.waitForSelector('.defi-card');
    ok(await p.getByRole('timer').count() === 1, 'Défi : chronomètre exposé (role="timer")');
    ok(await p.getByRole('group', { name: 'Réponses' }).getByRole('button').count() === 4, 'Défi : 4 réponses dans un groupe nommé « Réponses »');
    await p.click('#close-defi'); await W(p, 200);
    const dlg = p.getByRole('alertdialog');
    ok(await dlg.count() === 1 && await dlg.getAttribute('aria-modal') === 'true' && (await dlg.getAttribute('aria-labelledby')) && await dlg.getByRole('button').count() >= 2, 'Défi : confirmation de sortie = dialogue d\'alerte modal, titré, 2 boutons');
    ok(await p.evaluate(() => !!document.activeElement.closest('[role=alertdialog]')), 'Défi : le focus est dans le dialogue');
    await ctx.close();
  }

  await b.close();
  console.log(fails ? `\n${fails} échec(s).` : '\nTous les tests de l\'arbre d\'accessibilité passent.');
  process.exit(fails ? 1 : 0);
})();

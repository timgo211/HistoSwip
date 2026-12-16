// Tests du lot « mode sombre + mode audio ». Usage : python3 -m http.server 8000, puis node tests/theme-audio.js
// Vérifie :
//  - thème : aucune couleur codée en dur hors de theme.css/theme.js ; auto au premier lancement
//    (prefers-color-scheme) ; bouton clair → sombre → auto ; choix enregistré dans localStorage
//    « theme » et conservé au rechargement ; auto suit un changement du système ; fondu 0,3 s,
//    absent avec prefers-reduced-motion ; tous les écrans passent en sombre ; contraste WCAG AA
//    de tout le texte visible des écrans, en clair et en sombre (≥ 4,5:1, ou 3:1 pour le grand texte),
//    et des couleurs de camps sur le fond des schémas tactiques (≥ 3:1) ;
//  - audio (synthèse vocale simulée, voir FAKE_TTS) : bouton avec aria-label sur les cartes Récit,
//    Quiz et Batailles ; contenu lu (titre + texte ; question + choix sans la réponse ; étape courante
//    de bataille ; jamais la source) ; ⏸ pendant la lecture, pause / reprise / arrêt, retour à l'état
//    initial à la fin ; arrêt quand on change de carte, d'écran ou de bouton ; pas d'enchaînement
//    entre étapes ; lecture automatique (option) ; choix de la voix ; voix française absente ou
//    API absente : bouton désactivé, message, aucune erreur ; hors ligne.
const { chromium, devices } = require('playwright');
const fs = require('fs');
const path = require('path');
const URL = process.env.HISTOSWIP_URL || 'http://localhost:8000/';
let fails = 0;
const ok = (cond, msg) => { console.log(`${cond ? 'OK  ' : 'ÉCHEC'} ${msg}`); if (!cond) fails++; };
const root = path.join(__dirname, '..');

// 1. Aucune couleur en dur dans les composants
const COLOR = /#[0-9a-fA-F]{3,8}\b(?![-\w])|rgba?\(|hsla?\(/g;
for (const f of ['styles.css', 'batailles.css', 'frise.css', 'personnages.css', 'lieux.css', 'defi.css', 'hasard.css', 'audio-continu.css']) {
  const src = fs.readFileSync(path.join(root, f), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
  const hits = (src.match(COLOR) || []).filter((h) => !/^#(bat|tac|map|hatch|feed|home|start|theme|open|audio)/.test(h));
  ok(hits.length === 0, `${f} : aucune couleur codée en dur${hits.length ? ' (' + hits.join(', ') + ')' : ''}`);
}
for (const f of ['app.js', 'map.js', 'regions.js', 'batailles.js', 'frise.js', 'personnages.js', 'lieux.js', 'defi.js', 'hasard.js', 'epoques.js', 'audio.js', 'audio-continu.js', 'icons.js']) {
  const src = fs.readFileSync(path.join(root, f), 'utf8');
  const hits = (src.match(/(fill|stroke|color|background)\s*[=:]\s*["']?(#[0-9a-fA-F]{3,8}|rgba?\()/g) || []);
  ok(hits.length === 0, `${f} : aucune couleur codée en dur${hits.length ? ' (' + hits.join(', ') + ')' : ''}`);
}
const themeCss = fs.readFileSync(path.join(root, 'theme.css'), 'utf8');
const varsOf = (block) => new Set((block.match(/--color-[a-z0-9-]+(?=\s*:)/g) || []));
const lightVars = varsOf(themeCss.slice(themeCss.indexOf(':root'), themeCss.indexOf('[data-theme="dark"] {')));
const darkVars = varsOf(themeCss.slice(themeCss.indexOf('[data-theme="dark"] {')));
ok([...lightVars].every((v) => darkVars.has(v)), `theme.css : les ${lightVars.size} variables claires ont toutes une valeur sombre`);
const used = new Set();
for (const f of ['styles.css', 'batailles.css', 'frise.css', 'personnages.css', 'lieux.css', 'defi.css', 'hasard.css', 'audio-continu.css']) (fs.readFileSync(path.join(root, f), 'utf8').match(/var\(--color-[a-z0-9-]+/g) || []).forEach((v) => used.add(v.slice(4)));
ok([...used].every((v) => lightVars.has(v)), 'chaque variable --color-* utilisée est définie dans theme.css');
const sw = fs.readFileSync(path.join(root, 'sw.js'), 'utf8');
ok(['theme.js', 'theme.css', 'audio.js'].every((f) => sw.includes(`"${f}"`)) && !sw.includes('histoswip-v14"'), 'service worker : nouveaux fichiers en cache, version du cache changée');

// Contraste (WCAG 2.x)
const lum = (hex) => { const n = hex.replace('#', ''); return [0, 2, 4].map((i) => parseInt(n.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)).reduce((a, c, i) => a + c * [0.2126, 0.7152, 0.0722][i], 0); };
const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
const darkBlock = themeCss.slice(themeCss.indexOf('[data-theme="dark"] {'));
const dv = (name) => (darkBlock.match(new RegExp(`${name}:\\s*(#[0-9a-fA-F]{6})`)) || [])[1];
for (const c of ['--color-camp-blue', '--color-camp-red', '--color-accent', '--color-tac-river']) {
  ok(ratio(dv(c), dv('--color-tac-bg')) >= 3, `sombre : ${c} sur le fond des schémas tactiques ${ratio(dv(c), dv('--color-tac-bg')).toFixed(2)}:1 (≥ 3)`);
}
ok(ratio(dv('--color-camp-red'), dv('--color-land')) >= 3, `sombre : marqueurs de bataille sur les terres ${ratio(dv('--color-camp-red'), dv('--color-land')).toFixed(2)}:1 (≥ 3)`);
ok(ratio(dv('--color-map-strong'), dv('--color-map-neutral')) >= 3, `sombre : domaine royal / hors du royaume sur la carte ${ratio(dv('--color-map-strong'), dv('--color-map-neutral')).toFixed(2)}:1 (≥ 3)`);

// Audit du texte visible : couleur calculée contre le premier fond opaque des ancêtres.
const audit = (p) => p.evaluate(() => {
  const parse = (s) => { const m = s.match(/rgba?\(([^)]+)\)/); if (!m) return null; const [r, g, b, a = 1] = m[1].split(/[ ,/]+/).filter(Boolean).map(Number); return { r, g, b, a }; };
  const L = ({ r, g, b }) => [r, g, b].map((c) => c / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)).reduce((s, c, i) => s + c * [0.2126, 0.7152, 0.0722][i], 0);
  const mix = (f, b) => ({ r: f.r * f.a + b.r * (1 - f.a), g: f.g * f.a + b.g * (1 - f.a), b: f.b * f.a + b.b * (1 - f.a), a: 1 });
  const bgOf = (el) => {
    const layers = [];
    for (let e = el; e; e = e.parentElement) {
      const cs = getComputedStyle(e);
      if (cs.backgroundImage && cs.backgroundImage !== 'none') {
        // dégradé : on prend sa première couleur (cas de l'en-tête de bataille)
        const m = cs.backgroundImage.match(/rgba?\([^)]+\)/); if (m) { layers.push(parse(m[0])); if (layers[layers.length - 1].a >= 1) break; }
      }
      const c = parse(cs.backgroundColor);
      if (c && c.a > 0) { layers.push(c); if (c.a >= 1) break; }
    }
    let bg = { r: 255, g: 255, b: 255, a: 1 };
    for (let i = layers.length - 1; i >= 0; i--) bg = mix(layers[i], bg);
    return bg;
  };
  const out = [];
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  const seen = new Set();
  while (walker.nextNode()) {
    const t = walker.currentNode; const el = t.parentElement;
    if (!t.textContent.trim() || seen.has(el) || el.closest('svg')) continue;
    seen.add(el);
    const r = el.getBoundingClientRect();
    if (!r.width || !r.height || r.bottom < 0 || r.top > innerHeight * 3) continue;
    let hidden = false, faded = false;
    for (let e = el; e; e = e.parentElement) { const cs = getComputedStyle(e); if (cs.visibility === 'hidden' || cs.display === 'none') hidden = true; if (Number(cs.opacity) < 1) faded = true; }
    // Exemptés par WCAG : contrôles (le logo n'est plus exempté depuis la V4.3), désactivés ou estompés (choix écartés, boutons inactifs), éléments masqués.
    if (hidden || faded || el.closest(':disabled, .is-hidden, [aria-hidden="true"]')) continue;
    const cs = getComputedStyle(el);
    const fg = parse(cs.color); const bg = bgOf(el);
    const col = fg.a < 1 ? mix(fg, bg) : fg;
    const [hi, lo] = [L(col), L(bg)].sort((a, b) => b - a);
    const cr = (hi + 0.05) / (lo + 0.05);
    const size = parseFloat(cs.fontSize), bold = Number(cs.fontWeight) >= 700;
    const large = size >= 24 || (bold && size >= 18.66);
    if (cr < (large ? 3 : 4.5)) out.push(`${el.tagName.toLowerCase()}.${el.className || ''} « ${t.textContent.trim().slice(0, 30)} » ${cr.toFixed(2)}:1`);
  }
  return out;
});

// Synthèse vocale simulée : voix configurables, énoncés enregistrés, fin d'énoncé déclenchable.
const FAKE_TTS = (cfg) => {
  if (cfg.none) { delete window.speechSynthesis; delete window.SpeechSynthesisUtterance; window.speechSynthesis = undefined; return; }
  const log = []; window.__tts = { log, spoken: [], cancels: 0, current: null };
  class U { constructor(t) { this.text = t; this.lang = ''; this.voice = null; this.rate = 1; } }
  const voices = cfg.voices.map(([name, lang, local]) => ({ name, lang, voiceURI: name, localService: local !== false, default: false }));
  const listeners = {};
  const synth = {
    speaking: false, paused: false, pending: false,
    getVoices: () => voices,
    speak(u) { window.__tts.spoken.push({ text: u.text, lang: u.lang, voice: u.voice && u.voice.name, rate: u.rate }); window.__tts.current = u; this.speaking = true; },
    cancel() { const u = window.__tts.current; window.__tts.cancels++; window.__tts.current = null; this.speaking = false; if (u && u.onerror) u.onerror({ error: 'interrupted' }); },
    pause() {}, resume() {},
    addEventListener(n, f) { (listeners[n] = listeners[n] || []).push(f); },
  };
  window.__tts.finish = () => { const u = window.__tts.current; window.__tts.current = null; synth.speaking = false; if (u && u.onend) u.onend({}); };
  window.__tts.word = (i) => { const u = window.__tts.current; if (u && u.onboundary) u.onboundary({ name: 'word', charIndex: i }); };
  Object.defineProperty(window, 'speechSynthesis', { value: synth, configurable: true });
  window.SpeechSynthesisUtterance = U;
};

const visible = (p) => p.evaluate(() => [...document.querySelectorAll('.screen')].find((s) => !s.hidden).id);
const bodyBg = (p) => p.evaluate(() => getComputedStyle(document.body).backgroundColor);
const DARK_BG = 'rgb(26, 24, 21)', LIGHT_BG = 'rgb(246, 241, 231)';

async function newPage(b, opts = {}, tts = { voices: [['Amélie', 'fr-FR'], ['Thomas', 'fr-FR'], ['Samantha', 'en-US']] }) {
  const ctx = await b.newContext({ ...devices['Pixel 7'], deviceScaleFactor: 1, ...opts });
  await ctx.addInitScript(FAKE_TTS, tts);
  const p = await ctx.newPage(); p.errs = [];
  p.on('pageerror', (e) => p.errs.push(e.message)); p.on('console', (m) => { if (m.type() === 'error') p.errs.push(m.text()); });
  await p.goto(URL); await p.waitForTimeout(900);
  return { ctx, p };
}
// Ouvre le flux de l'accueil sur la première carte (récit) puis va jusqu'au quiz suivant.
async function openFeed(p) { await p.click('#tabbar [data-tab=home]').catch(() => {}); await p.click('#start-btn'); await p.waitForTimeout(700); }
const curCard = (p) => p.evaluate(() => { const f = document.querySelector('#feed'); return Math.round(f.scrollTop / f.clientHeight); });
async function scrollTo(p, i) { await p.evaluate((i) => { const f = document.querySelector('#feed'); f.style.scrollBehavior = 'auto'; f.scrollTop = i * f.clientHeight; }, i); await p.waitForTimeout(500); }
const spoken = (p) => p.evaluate(() => window.__tts.spoken.map((s) => s.text));
const ctlState = (p, sel) => p.$eval(sel, (el) => el.querySelector('[data-audio-ctl]').dataset.state);

(async () => {
  const b = await chromium.launch();

  /* ===== 2. Thème ===== */
  {
    const { ctx, p } = await newPage(b, { colorScheme: 'dark' });
    ok(await p.evaluate(() => document.documentElement.dataset.theme) === 'dark' && await p.evaluate(() => localStorage.getItem('theme')) === null, 'premier lancement, système sombre : thème sombre (auto), rien d\'enregistré');
    ok(await bodyBg(p) === DARK_BG, `fond sombre #1a1815 (${await bodyBg(p)})`);
    ok(await p.getAttribute('meta[name=theme-color]', 'content') === '#1a1815', 'barre d\'état Android : couleur sombre');
    await p.emulateMedia({ colorScheme: 'light' }); await p.waitForTimeout(500);
    ok(await bodyBg(p) === LIGHT_BG, 'auto : suit le passage du système en clair');
    await p.emulateMedia({ colorScheme: 'dark' }); await p.waitForTimeout(500);
    ok(await bodyBg(p) === DARK_BG, 'auto : suit le retour du système en sombre');
    const label = await p.getAttribute('#theme-toggle', 'aria-label');
    ok(/Thème : auto/.test(label), `bouton de thème sur l'accueil, avec aria-label (« ${label} »)`);
    // Cycle auto → clair → sombre → auto
    await p.click('#theme-toggle');
    ok(await p.evaluate(() => localStorage.getItem('theme')) === 'light' && await p.evaluate(() => document.documentElement.classList.contains('theme-fade')), 'toggle → clair, enregistré, fondu en cours');
    const tr = await p.evaluate(() => getComputedStyle(document.body).transitionDuration);
    ok(/0\.3s/.test(tr), `fondu de 0,3 s (${tr})`);
    await p.waitForTimeout(500);
    ok(await bodyBg(p) === LIGHT_BG && !(await p.evaluate(() => document.documentElement.classList.contains('theme-fade'))), 'clair appliqué, fondu terminé (classe retirée)');
    await p.click('#theme-toggle'); await p.waitForTimeout(450);
    ok(await p.evaluate(() => localStorage.getItem('theme')) === 'dark', 'toggle → sombre, enregistré');
    await p.emulateMedia({ colorScheme: 'light' }); await p.waitForTimeout(300);
    ok(await bodyBg(p) === DARK_BG, 'sombre forcé : ne suit pas le système');
    await p.reload(); await p.waitForTimeout(800);
    ok(await bodyBg(p) === DARK_BG && await p.evaluate(() => document.documentElement.dataset.themePref) === 'dark', 'préférence conservée après rechargement');
    // Paramètres : choix en 3 boutons
    await p.click('#open-settings'); await p.waitForTimeout(300);
    ok(await visible(p) === 'settings-screen', 'écran Paramètres');
    ok(await p.getAttribute('[data-theme-set=dark]', 'aria-pressed') === 'true', 'Paramètres : « Sombre » sélectionné');
    await p.click('[data-theme-set=auto]'); await p.waitForTimeout(450);
    ok(await p.evaluate(() => localStorage.getItem('theme')) === 'auto' && await bodyBg(p) === LIGHT_BG, 'Paramètres : Auto → suit le système (clair)');
    // Pas de flash : theme.js est chargé de façon synchrone, avant toute feuille de style.
    const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
    const head = html.slice(0, html.indexOf('</head>'));
    ok(/<script src="theme.js"><\/script>/.test(head) && head.indexOf('theme.js') < head.indexOf('rel="stylesheet"'), 'pas de flash : theme.js synchrone dans <head>, avant les styles');
    const q = await ctx.newPage(); await q.goto(URL); await q.waitForTimeout(500);
    ok(await bodyBg(q) === DARK_BG, 'nouvel onglet : thème sombre dès l\'ouverture');
    await q.close();
    await ctx.close();
  }
  {
    // prefers-reduced-motion : pas de fondu
    const { ctx, p } = await newPage(b, { colorScheme: 'light', reducedMotion: 'reduce' });
    await p.click('#theme-toggle'); await p.click('#theme-toggle'); // auto → clair → sombre
    ok(!(await p.evaluate(() => document.documentElement.classList.contains('theme-fade'))) && await bodyBg(p) === DARK_BG, 'prefers-reduced-motion : bascule immédiate, sans fondu');
    await ctx.close();
  }

  /* ===== 3. Tous les écrans en sombre, contrastes ===== */
  for (const scheme of ['dark', 'light']) {
    const { ctx, p } = await newPage(b, { colorScheme: scheme });
    const report = [];
    const check = async (name) => { const bad = await audit(p); report.push([name, bad]); };
    await check('Accueil');
    await openFeed(p); await check('Flux : récit');
    for (let i = 1; i < 6; i++) { await scrollTo(p, i); if (await p.$(`#feed .slide:nth-child(${i + 1}) .quiz`)) break; }
    await check('Flux : quiz');
    await p.click('#feed .slide:last-child .choice >> nth=0'); await p.waitForTimeout(400); await check('Flux : quiz répondu');
    await p.click('#close-feed'); await p.waitForTimeout(300);
    await p.click('#open-settings'); await p.waitForTimeout(300); await check('Paramètres');
    await p.click('#close-settings'); await p.click('#open-sources'); await p.waitForTimeout(300); await check('Sources');
    await p.click('#tabbar [data-tab=map]'); await p.waitForTimeout(900);
    await p.click('#map-svg path[data-code="33"]'); await p.waitForTimeout(300); await check('Carte + infobulle');
    ok(await p.evaluate(() => getComputedStyle(document.querySelector('#map-svg path[data-code="33"]')).fill) !== 'rgb(0, 0, 0)', `${scheme} : carte de France colorée par le thème`);
    await p.click('#tabbar [data-tab=regions]'); await p.waitForTimeout(600); await check('Régions');
    await p.click('[data-region=occ]'); await p.waitForTimeout(400); await check('Région');
    await p.click('#tabbar [data-tab=batailles]'); await p.waitForTimeout(1000); await check('Batailles : carte');
    const seaFill = await p.evaluate(() => getComputedStyle(document.querySelector('.bat-sea')).fill);
    ok(scheme === 'dark' ? seaFill === 'rgb(23, 32, 36)' : seaFill === 'rgb(233, 239, 239)', `${scheme} : mer de la carte du monde (${seaFill})`);
    await p.click('#bat-views [data-view=liste]'); await p.waitForTimeout(300);
    await p.click('#bat-filters summary'); await p.waitForTimeout(200); await check('Batailles : liste et filtres');
    await p.click('[data-open=austerlitz]'); await p.waitForTimeout(1500); await check('Fiche de bataille');
    const tacBg = await p.evaluate(() => getComputedStyle(document.querySelector('.tac-bg')).fill);
    ok(scheme === 'dark' ? tacBg === 'rgb(33, 30, 25)' : tacBg === 'rgb(247, 241, 228)', `${scheme} : fond du schéma tactique (${tacBg})`);
    const blue = await p.evaluate(() => getComputedStyle(document.querySelector('.tac-u.side-blue .tac-unit')).stroke);
    ok(scheme === 'dark' ? blue === 'rgb(127, 166, 224)' : blue === 'rgb(63, 95, 143)', `${scheme} : camp bleu du schéma (${blue})`);
    // Onglet Frise (lot 2) : liste, choix d'onglet, vue compacte, fiche ouverte depuis la frise
    await p.click('#tabbar [data-tab=frise]'); await p.waitForTimeout(700); await check('Frise : liste');
    await p.click('[data-fr-open=verdun]'); await p.waitForTimeout(200); await check('Frise : choix de l\'onglet');
    await p.click('[data-fr-f=epoques][data-val=xxe]'); await p.waitForTimeout(200); await check('Frise : filtre actif');
    await p.fill('#fr-q', 'bataille'); await p.waitForTimeout(200); await check('Frise : recherche et boutons « Aller à » désactivés');
    await p.fill('#fr-q', ''); await p.waitForTimeout(200);
    await p.click('#fr-reset'); await p.click('#fr-views [data-view=compacte]'); await p.waitForTimeout(300);
    await p.click('[data-fr-pick=austerlitz]'); await p.waitForTimeout(300); await check('Frise : vue compacte');
    await p.click('#fr-detail [data-fr-go]'); await p.waitForTimeout(1200); await check('Fiche ouverte depuis la frise (← Frise)');
    // Personnages (lot 3) : grille, filtres, fiche ; les portraits ne sont pas assombris
    await p.click('#tabbar [data-tab=home]'); await p.waitForTimeout(300);
    await p.click('#open-personnages'); await p.waitForTimeout(800); await check('Personnages : grille');
    await p.click('[data-pe-f=types][data-val=scientifique]'); await p.waitForTimeout(200); await check('Personnages : filtre actif');
    await p.click('#pe-reset'); await p.waitForTimeout(200);
    await p.click('[data-pe=napoleon]'); await p.waitForTimeout(800); await check('Fiche personnage');
    const imgFilter = await p.evaluate(() => { const i = document.querySelector('.pe-fig img'); return i ? getComputedStyle(i).filter + '|' + getComputedStyle(i).opacity : 'svg'; });
    ok(imgFilter === 'none|1' || imgFilter === 'svg', `${scheme} : portrait ni filtré ni assombri (${imgFilter})`);
    // Lieux de mémoire (lot 4) : grille, filtres, fiche ; les photos ne sont pas assombries
    await p.click('#tabbar [data-tab=home]'); await p.waitForTimeout(300);
    await p.click('#open-lieux'); await p.waitForTimeout(800); await check('Lieux : grille');
    await p.click('[data-li-f=types][data-val=chateau]'); await p.waitForTimeout(200); await check('Lieux : filtre actif');
    await p.click('#li-reset'); await p.waitForTimeout(200);
    await p.click('[data-li=versailles]'); await p.waitForTimeout(800); await check('Fiche lieu');
    const liFilter = await p.evaluate(() => { const i = document.querySelector('.li-fig img'); return i ? getComputedStyle(i).filter + '|' + getComputedStyle(i).opacity : 'svg'; });
    ok(liFilter === 'none|1' || liFilter === 'svg', `${scheme} : photo du lieu ni filtrée ni assombrie (${liFilter})`);
    // Mode « Au hasard » (V4.1) : bouton de l'Accueil, carte du flux, quiz répondu
    await p.click('#tabbar [data-tab=home]'); await p.waitForTimeout(300);
    await p.click('#open-hasard'); await p.waitForSelector('.hasard-card'); await p.waitForTimeout(300); await check('Au hasard : carte');
    await p.evaluate(() => { const f = document.querySelector('#hasard-feed'); const q = f.querySelector('.hz-quiz'); if (q) { f.style.scrollBehavior = 'auto'; f.scrollTop = q.parentElement.offsetTop; } });
    await p.waitForTimeout(400);
    if (await p.$('.hz-quiz')) { await p.click('.hz-quiz [data-hz-choice="0"]'); await p.waitForTimeout(300); await check('Au hasard : quiz répondu'); }
    await p.click('#close-hasard'); await p.waitForTimeout(300); await check('Accueil (bouton Au hasard)');
    for (const [name, bad] of report) ok(bad.length === 0, `${scheme} : contraste AA du texte, ${name}${bad.length ? ' → ' + bad.slice(0, 6).join(' | ') : ''}`);
    ok(p.errs.length === 0, `${scheme} : aucune erreur JS ${p.errs.join(' ')}`);
    await ctx.close();
  }

  /* ===== 4. Audio ===== */
  {
    const { ctx, p } = await newPage(b);
    ok(await p.evaluate(() => window.HistoAudio.status()) === 'ready', 'voix française détectée au chargement');
    await openFeed(p);
    const btn = '#feed .slide:nth-child(1) .audio-btn';
    ok(await p.getAttribute(btn, 'aria-label') === 'Écouter cette carte' && /Écouter/.test(await p.textContent(btn)), 'carte Récit : bouton « 🔊 Écouter », aria-label « Écouter cette carte »');
    ok((await spoken(p)).length === 0, 'lecture automatique désactivée par défaut : rien n\'est lu à l\'arrivée');
    await p.click(btn); await p.waitForTimeout(100);
    const s1 = await p.evaluate(() => window.__tts.spoken);
    const title = await p.textContent('#feed .slide:nth-child(1) .card-title');
    const src = await p.textContent('#feed .slide:nth-child(1) .card-source');
    ok(s1.length === 1 && s1[0].text.startsWith(title) && s1[0].lang === 'fr-FR' && s1[0].rate === 0.95 && s1[0].voice === 'Amélie', `récit : lu en fr-FR, débit 0,95, première voix fr-FR (« ${s1[0] && s1[0].text.slice(0, 50)}… »)`);
    ok(await ctlState(p, '#feed .slide:nth-child(1)') === 'playing' && (await p.textContent(btn)).includes('⏸') && /pause/.test(await p.getAttribute(btn, 'aria-label')), 'pendant la lecture : icône ⏸, aria-label « pause »');
    // Lire jusqu'au bout
    let guard = 0; while (await p.evaluate(() => !!window.__tts.current) && guard++ < 20) { await p.evaluate(() => window.__tts.finish()); await p.waitForTimeout(30); }
    const all = (await spoken(p)).join(' ');
    const text = await p.textContent('#feed .slide:nth-child(1) .card-text');
    ok(all.replace(/\s+/g, ' ').includes(text.trim().slice(0, 60)) && !all.includes('Source') && !all.includes(src.replace('Source : ', '').trim()), 'récit : titre et texte lus, source jamais lue');
    ok(await ctlState(p, '#feed .slide:nth-child(1)') === 'idle' && (await p.textContent(btn)).includes('Écouter'), 'fin de lecture : retour automatique à l\'état initial');
    // Pause / reprise / arrêt
    await p.evaluate(() => { window.__tts.spoken.length = 0; });
    await p.click(btn); await p.evaluate(() => window.__tts.word(10));
    await p.click(btn); await p.waitForTimeout(50);
    ok(await ctlState(p, '#feed .slide:nth-child(1)') === 'paused' && await p.evaluate(() => !window.__tts.current), 'pause : lecture suspendue, bouton « Reprendre »');
    await p.click(btn); await p.waitForTimeout(50);
    const sp = await spoken(p);
    ok(sp.length === 2 && sp[0].slice(10) === sp[1] && await ctlState(p, '#feed .slide:nth-child(1)') === 'playing', 'reprise : au mot où la lecture s\'était arrêtée');
    ok(await p.isVisible('#feed .slide:nth-child(1) .audio-stop') && await p.getAttribute('#feed .slide:nth-child(1) .audio-stop', 'aria-label') === 'Arrêter la lecture', 'bouton d\'arrêt visible pendant la lecture');
    await p.click('#feed .slide:nth-child(1) .audio-stop'); await p.waitForTimeout(50);
    ok(await ctlState(p, '#feed .slide:nth-child(1)') === 'idle' && await p.evaluate(() => !window.__tts.current), 'arrêt : retour à l\'état initial');
    // Changement de carte pendant la lecture
    await p.click(btn); await p.waitForTimeout(50);
    let qi = 1; for (; qi < 6; qi++) { await scrollTo(p, qi); if (await p.$(`#feed .slide:nth-child(${qi + 1}) .quiz`)) break; }
    ok(await ctlState(p, '#feed .slide:nth-child(1)') === 'idle' && await p.evaluate(() => !window.__tts.current), 'changer de carte arrête la lecture en cours');
    // Quiz : question puis choix, sans la réponse
    const quiz = `#feed .slide:nth-child(${qi + 1})`;
    await p.evaluate(() => { window.__tts.spoken.length = 0; });
    ok(await p.getAttribute(`${quiz} .audio-btn`, 'aria-label') === 'Écouter cette carte', 'carte Quiz : bouton avec aria-label');
    await p.click(`${quiz} .audio-btn`);
    guard = 0; while (await p.evaluate(() => !!window.__tts.current) && guard++ < 20) { await p.evaluate(() => window.__tts.finish()); await p.waitForTimeout(30); }
    const qtext = (await spoken(p)).join(' ');
    const question = (await p.textContent(`${quiz} .quiz-q`)).trim();
    const choices = await p.$$eval(`${quiz} .choice span:last-child`, (x) => x.map((e) => e.textContent.trim()));
    let pos = qtext.indexOf(question.slice(0, 20)); let inOrder = pos === 0;
    choices.forEach((c, i) => { const k = qtext.indexOf(`Réponse ${'ABCD'[i]}. ${c}`); inOrder = inOrder && k > pos; pos = k; });
    ok(inOrder, `quiz : question puis les ${choices.length} choix, un par un (« ${qtext.slice(0, 90)}… »)`);
    ok(!/Bonne réponse|Pas tout à fait|Source/.test(qtext) && !(await p.$(`${quiz} .feedback`)), 'quiz : la bonne réponse n\'est pas révélée');
    // Deux boutons : pas de superposition
    await p.click(`${quiz} .audio-btn`); await p.waitForTimeout(50);
    await scrollTo(p, 0); await p.click(btn); await p.waitForTimeout(50);
    ok(await ctlState(p, quiz) === 'idle' && await ctlState(p, '#feed .slide:nth-child(1)') === 'playing', 'une autre carte lancée : la première s\'arrête (pas de superposition)');
    // Quitter le flux arrête la lecture
    await p.click('#close-feed'); await p.waitForTimeout(200);
    ok(await p.evaluate(() => !window.__tts.current), 'quitter l\'écran arrête la lecture');

    // Batailles : étape courante, pas d'enchaînement
    await p.click('#tabbar [data-tab=batailles]'); await p.waitForTimeout(800);
    await p.evaluate(() => window.HistoBatailles.openBattle('alesia')); await p.waitForTimeout(800);
    await p.evaluate(() => { window.__tts.spoken.length = 0; });
    ok(await p.getAttribute('#bat-step .audio-btn', 'aria-label') === 'Écouter cette carte', 'carte Bataille : bouton avec aria-label');
    await p.click('#bat-step .audio-btn');
    guard = 0; while (await p.evaluate(() => !!window.__tts.current) && guard++ < 20) { await p.evaluate(() => window.__tts.finish()); await p.waitForTimeout(30); }
    const btext = (await spoken(p)).join(' ');
    const step1 = (await p.textContent('#bat-step .bat-text')).trim();
    ok(btext.replace(/\s+/g, ' ').includes(step1.replace(/\s+/g, ' ')) && !btext.includes('Source'), 'bataille : texte intégral de l\'étape courante lu (« av. J.-C. » compris), sans la source');
    ok(await p.$eval('#bat-dots [aria-selected=true]', (d) => d.dataset.step) === '0' && await p.evaluate(() => !window.__tts.current), 'fin de l\'étape : la lecture s\'arrête, sans passer à l\'étape suivante');
    await p.click('#bat-step .audio-btn'); await p.waitForTimeout(50);
    await p.click('#bat-next'); await p.waitForTimeout(300);
    ok(await p.evaluate(() => !window.__tts.current) && await ctlState(p, '#bat-step') === 'idle', 'étape suivante : la lecture de l\'étape précédente s\'arrête');

    // Lecture automatique et choix de la voix
    await p.click('#tabbar [data-tab=home]'); await p.click('#open-settings'); await p.waitForTimeout(200);
    ok(!(await p.isChecked('#audio-autoplay')), 'Paramètres : « Lecture automatique » désactivée par défaut');
    ok(await p.isVisible('#audio-voice') && (await p.$$eval('#audio-voice option', (o) => o.map((x) => x.textContent))).join('|') === 'Amélie (fr-FR)|Thomas (fr-FR)', 'Paramètres : choix parmi les voix françaises (anglaise exclue)');
    await p.selectOption('#audio-voice', 'Thomas');
    await p.check('#audio-autoplay');
    await p.evaluate(() => { window.__tts.spoken.length = 0; });
    await p.evaluate(() => localStorage.removeItem('histoswip:v1')); await p.reload(); await p.waitForTimeout(800);
    await p.evaluate(() => { window.__tts.spoken.length = 0; });
    await openFeed(p); await p.waitForTimeout(300);
    const auto = await p.evaluate(() => window.__tts.spoken);
    ok(auto.length >= 1 && auto[0].voice === 'Thomas', `lecture automatique : la carte est lue à l'arrivée, avec la voix choisie (${auto[0] && auto[0].voice})`);
    await p.evaluate(() => { window.__tts.spoken.length = 0; });
    await scrollTo(p, 1); await p.waitForTimeout(200);
    const auto2 = await p.evaluate(() => window.__tts.spoken);
    ok(auto2.length >= 1 && auto2[0].text.length > 0, 'lecture automatique : la carte suivante est lue à son arrivée');
    await p.reload(); await p.waitForTimeout(700);
    ok(await p.evaluate(() => window.HistoAudio.settings().autoplay === true && window.HistoAudio.currentVoice() === 'Thomas'), 'réglages audio conservés après rechargement');

    // Hors ligne : l'audio reste disponible (la synthèse est locale)
    await ctx.setOffline(true); await p.reload(); await p.waitForTimeout(900);
    await p.evaluate(() => window.HistoAudio.set({ autoplay: false }));
    await openFeed(p);
    await p.evaluate(() => { window.__tts.spoken.length = 0; });
    await p.click(btn); await p.waitForTimeout(50);
    ok((await spoken(p)).length === 1 && await bodyBg(p) !== '', 'hors ligne : la lecture se lance (synthèse locale)');
    ok(p.errs.filter((e) => !/ERR_INTERNET_DISCONNECTED/.test(e)).length === 0, `audio : aucune erreur JS ${p.errs.join(' ')}`);
    await ctx.close();
  }
  {
    // Une seule voix française : pas de choix proposé
    const { ctx, p } = await newPage(b, {}, { voices: [['Google français', 'fr-FR'], ['Samantha', 'en-US']] });
    await p.click('#open-settings'); await p.waitForTimeout(200);
    ok(!(await p.isVisible('#audio-voice')) && await p.evaluate(() => window.HistoAudio.currentVoice()) === 'Google français', 'une seule voix fr-FR : utilisée d\'office, pas de menu');
    await ctx.close();
  }
  {
    // Pas de voix française : bouton désactivé + message discret, aucune erreur
    const { ctx, p } = await newPage(b, {}, { voices: [['Samantha', 'en-US']] });
    await openFeed(p);
    const btn = '#feed .slide:nth-child(1) .audio-btn';
    ok(await p.isDisabled(btn) && await p.isVisible('#feed .slide:nth-child(1) .audio-msg') && /indisponible/.test(await p.getAttribute(btn, 'aria-label')), 'pas de voix française : bouton désactivé, message « Voix française indisponible »');
    await p.click('#close-feed'); await p.click('#open-settings'); await p.waitForTimeout(200);
    ok(/Aucune voix française/.test(await p.textContent('#audio-status')) && await p.isDisabled('#audio-autoplay'), 'Paramètres : explication et option désactivée');
    ok(p.errs.length === 0, 'pas de voix française : aucune erreur JS');
    await ctx.close();
  }
  {
    // Navigateur sans Web Speech API : rien ne plante
    const { ctx, p } = await newPage(b, {}, { none: true });
    await openFeed(p);
    ok(await p.evaluate(() => window.HistoAudio.status()) === 'unsupported' && await p.isDisabled('#feed .slide:nth-child(1) .audio-btn'), 'sans SpeechSynthesis : bouton désactivé');
    await scrollTo(p, 1);
    ok(p.errs.length === 0 && (await visible(p)) === 'feed-screen', 'sans SpeechSynthesis : aucune erreur, le flux fonctionne');
    await ctx.close();
  }
  {
    // Vraie synthèse de Chromium (sans simulation) : l'état est cohérent, rien ne plante
    const ctx = await b.newContext({ ...devices['Pixel 7'], deviceScaleFactor: 1 });
    const p = await ctx.newPage(); const errs = []; p.on('pageerror', (e) => errs.push(e.message));
    await p.goto(URL); await p.waitForTimeout(3500);
    const real = await p.evaluate(() => ({ status: window.HistoAudio.status(), voices: speechSynthesis.getVoices().map((v) => v.lang) }));
    console.log(`INFO synthèse réelle de ce Chromium : statut ${real.status}, voix : ${real.voices.length ? real.voices.join(', ') : 'aucune'}`);
    ok(['ready', 'novoice'].includes(real.status) && errs.length === 0, 'synthèse réelle : statut déterminé, aucune erreur');
    await ctx.close();
  }

  await b.close();
  console.log(fails ? `\n${fails} échec(s)` : '\nTous les tests passent.');
  process.exit(fails ? 1 : 0);
})();

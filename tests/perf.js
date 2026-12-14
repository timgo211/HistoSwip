// Tests du lot V2.1 (performance + RGPD) : polices auto-hébergées, aucune requête
// externe au chargement, stabilité de la mise en page de l'Accueil (CLS), scripts
// différés, service worker.
// Usage : python3 -m http.server 8000, puis node tests/perf.js
const { chromium, devices } = require('playwright');
const fs = require('fs');
const path = require('path');

const URL = process.env.HISTOSWIP_URL || 'http://localhost:8000/';
const ORIGIN = new globalThis.URL(URL).origin;
const root = path.join(__dirname, '..');
const read = (f) => fs.readFileSync(path.join(root, f), 'utf8');
let fails = 0;
const ok = (cond, msg) => { console.log(`${cond ? 'OK  ' : 'ÉCHEC'} ${msg}`); if (!cond) fails++; };
const W = (p, ms) => p.waitForTimeout(ms);

// Écrans ouverts pendant le test des requêtes : chaque onglet et chaque section.
const SCREENS = [
  ['Accueil', async () => {}],
  ['Flux', async (p) => { await p.click('#start-btn'); await W(p, 600); await p.click('#close-feed'); }],
  ['Carte', async (p) => { await p.click('#tabbar [data-tab=map]'); }],
  ['Régions', async (p) => { await p.click('#tabbar [data-tab=regions]'); }],
  ['Batailles', async (p) => { await p.click('#tabbar [data-tab=batailles]'); }],
  ['Frise', async (p) => { await p.click('#tabbar [data-tab=frise]'); }],
  ['Personnages', async (p) => { await p.click('#tabbar [data-tab=home]'); await W(p, 200); await p.click('#open-personnages'); await W(p, 400); await p.click('[data-pe=marie-curie]'); }],
  ['Lieux', async (p) => { await p.click('#tabbar [data-tab=home]'); await W(p, 200); await p.click('#open-lieux'); await W(p, 400); await p.click('[data-li=lascaux]'); }],
];

(async () => {
  /* ===== 1. Fichiers : plus aucune référence à Google Fonts ===== */
  const html = read('index.html');
  const css = read('styles.css');
  const sw = read('sw.js');
  const appFiles = fs.readdirSync(root).filter((f) => /\.(html|css|js|webmanifest)$/.test(f));
  const google = appFiles.filter((f) => /fonts\.(googleapis|gstatic)\.com/.test(read(f)));
  ok(!google.length, `aucun fichier de l'app ne cite fonts.googleapis.com / fonts.gstatic.com ${google.join(', ')}`);
  const faces = [...css.matchAll(/@font-face\s*{([^}]*)}/g)].map((m) => m[1]);
  const files = faces.map((f) => (f.match(/url\("([^"]+)"\)/) || [])[1]);
  ok(faces.length === 12 && faces.every((f) => /font-display:\s*swap/.test(f)), `12 @font-face locales en font-display: swap (${faces.length})`);
  ok(files.every((f) => f && f.startsWith('assets/fonts/') && f.endsWith('.woff2') && fs.existsSync(path.join(root, f))), 'chaque @font-face pointe vers un WOFF2 présent dans assets/fonts/');
  for (const [fam, ws] of [['Space Grotesk', [500, 700]], ['IBM Plex Sans', [400, 500, 600]], ['IBM Plex Mono', [500]]]) {
    ok(ws.every((w) => faces.some((f) => f.includes(`"${fam}"`) && f.includes(`font-weight: ${w};`))), `${fam} : graisses ${ws.join(', ')} déclarées`);
  }
  const preloads = [...html.matchAll(/<link rel="preload" href="([^"]+)" as="font" type="font\/woff2" crossorigin>/g)].map((m) => m[1]);
  ok(preloads.length === 2 && preloads.every((f) => files.includes(f)), `2 polices principales préchargées (${preloads.join(', ')})`);
  const scripts = [...html.matchAll(/<script src="([^"]+)"([^>]*)><\/script>/g)];
  ok(scripts.filter(([, s, a]) => s !== 'theme.js' && !/\bdefer\b/.test(a)).length === 0, `scripts en defer, sauf theme.js (thème appliqué avant le premier affichage) : ${scripts.length - 1} différés`);
  ok(fs.existsSync(path.join(root, 'assets/fonts/LICENSE-IBM-Plex.txt')) && fs.existsSync(path.join(root, 'assets/fonts/LICENSE-Space-Grotesk.txt')), 'licences OFL des polices jointes');
  ok(/const CACHE = "histoswip-v(\d+)"/.test(sw) && Number(sw.match(/histoswip-v(\d+)/)[1]) >= 21, `service worker : version de cache ≥ v21 (${sw.match(/histoswip-v\d+/)[0]})`);
  ok(files.every((f) => sw.includes(`"${f}"`)), 'service worker : les 12 polices sont précachées');
  ok(!/fonts\.(googleapis|gstatic)/.test(sw), 'service worker : plus de règle pour Google Fonts');

  const b = await chromium.launch();
  const errs = [];

  /* ===== 2. Aucune requête externe : premier chargement puis chaque écran ===== */
  {
    const ctx = await b.newContext({ ...devices['Pixel 7'], deviceScaleFactor: 1 });
    // CSP (V2.3) : toute violation est relevée, sur chaque écran.
    await ctx.addInitScript(() => { window.__csp = []; document.addEventListener('securitypolicyviolation', (e) => window.__csp.push(`${e.violatedDirective} ${e.blockedURI}`)); });
    const p = await ctx.newPage(); p.setDefaultTimeout(8000);
    p.on('pageerror', (e) => errs.push(e.message));
    const consoleErr = [];
    p.on('console', (m) => { if (m.type() === 'error') consoleErr.push(m.text()); });
    const external = [];
    const fontReqs = new Set();
    ctx.on('request', (r) => {
      const u = r.url();
      if (!u.startsWith(ORIGIN) && !u.startsWith('data:') && !u.startsWith('blob:')) external.push(u);
      if (/\.woff2$/.test(u)) fontReqs.add(u.replace(ORIGIN + '/', ''));
    });
    await p.goto(URL, { waitUntil: 'networkidle' });
    ok(external.length === 0, `premier chargement : 0 requête externe ${external.slice(0, 3).join(' ')}`);
    ok(/<meta http-equiv="Content-Security-Policy" content="default-src 'self'; script-src 'self';/.test(html), 'CSP déclarée dans index.html (script-src \'self\', sans unsafe-inline pour les scripts)');
    for (const [name, open] of SCREENS) {
      const before = external.length;
      await open(p); await W(p, 700);
      ok(external.length === before, `${name} : 0 requête externe ${external.slice(before, before + 3).join(' ')}`);
    }
    // Les 3 familles sont bien rendues (et non la police de secours).
    const loaded = await p.evaluate(async () => {
      await document.fonts.ready;
      return Promise.all(['700 20px "Space Grotesk"', '500 20px "Space Grotesk"', '400 16px "IBM Plex Sans"', '600 16px "IBM Plex Sans"', '500 13px "IBM Plex Mono"']
        .map((f) => document.fonts.load(f, 'Aa').then((r) => [f, r.length > 0 && r.every((x) => x.status === 'loaded')])));
    });
    for (const [f, ok1] of loaded) ok(ok1, `police chargée : ${f}`);
    // Écrans supplémentaires pour la CSP : fiche de bataille (styles en ligne), carte et son infobulle, paramètres.
    await p.click('#tabbar [data-tab=batailles]'); await W(p, 500); await p.click('#bat-views [data-view=liste]'); await W(p, 300);
    await p.click('#bat-list [data-open=austerlitz]'); await W(p, 1200); await p.click('#bat-next'); await W(p, 400);
    await p.click('#tabbar [data-tab=map]'); await W(p, 500); await p.dispatchEvent('#map-depts [data-code="33"]', 'click'); await W(p, 300);
    await p.click('#tabbar [data-tab=frise]'); await W(p, 400); await p.click('#fr-views [data-view=compacte]'); await W(p, 400);
    await p.click('#tabbar [data-tab=home]'); await W(p, 300); await p.click('#open-settings'); await W(p, 300);
    const csp = await p.evaluate(() => window.__csp);
    ok(csp.length === 0, `CSP : aucune violation sur les écrans parcourus ${csp.slice(0, 3).join(' | ')}`);
    ok(consoleErr.length === 0, `console : aucune erreur ${consoleErr.slice(0, 3).join(' | ')}`);
    ok([...fontReqs].every((f) => f.startsWith('assets/fonts/')), `polices servies depuis assets/fonts (${fontReqs.size} fichiers, préchargement du service worker compris)`);
    // « ł » (Skłodowska) : le sous-ensemble latin-ext se charge à la demande.
    const ext = await p.evaluate(() => [...document.fonts].some((f) => f.family.includes('IBM Plex Sans') && f.unicodeRange.includes('U+100-2BA') && f.status === 'loaded'));
    ok(ext, 'latin-ext chargé à la demande pour « Skłodowska » (fiche Marie Curie)');

    // Hors ligne après la première visite : rechargement sans réseau, polices toujours là.
    await p.reload({ waitUntil: 'networkidle' }); await W(p, 800);
    await ctx.setOffline(true);
    await p.reload({ waitUntil: 'load' }); await W(p, 800);
    const off = await p.evaluate(async () => { await document.fonts.ready; return document.fonts.check('700 20px "Space Grotesk"', 'Aa') && document.fonts.check('400 16px "IBM Plex Sans"', 'Aa') && !!document.querySelector('#chapter-list li'); });
    ok(off, 'hors ligne : Accueil et polices servis par le service worker');
    ok(external.length === 0, `total : 0 requête externe sur toute la visite (${external.length})`);
    await ctx.close();
  }

  /* ===== 3. CLS de l'Accueil, réseau lent, 3 passages, mobile ===== */
  for (const [label, dev] of [['Moto G4', devices['Moto G4']], ['320 px', { viewport: { width: 320, height: 640 } }], ['bureau', { viewport: { width: 1280, height: 800 } }]]) {
    const values = [];
    for (let i = 0; i < 3; i++) {
      const ctx = await b.newContext({ ...dev });
      const p = await ctx.newPage();
      await p.addInitScript(() => {
        window.__cls = 0;
        new PerformanceObserver((l) => { for (const e of l.getEntries()) if (!e.hadRecentInput) window.__cls += e.value; }).observe({ type: 'layout-shift', buffered: true });
      });
      const cdp = await ctx.newCDPSession(p);
      await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 150, downloadThroughput: 200000, uploadThroughput: 80000 });
      await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
      await p.goto(URL, { waitUntil: 'load' }); await W(p, 2500);
      values.push(await p.evaluate(() => window.__cls));
      await ctx.close();
    }
    ok(values.every((v) => v < 0.1), `CLS Accueil ${label} < 0,1 sur 3 passages (${values.map((v) => v.toFixed(3)).join(' / ')})`);
  }

  ok(!errs.length, `aucune erreur JS ${errs.slice(0, 3).join(' | ')}`);
  await b.close();
  console.log(fails ? `\n${fails} échec(s).` : '\nTous les tests passent.');
  process.exit(fails ? 1 : 0);
})();

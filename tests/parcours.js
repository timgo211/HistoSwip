// Tests des parcours critiques ajoutés par l'audit (lot 5).
// Usage : python3 -m http.server 8000, puis node tests/parcours.js
// Couvre ce que les autres suites ne vérifient pas : focus clavier à l'ouverture
// et à la fermeture des fiches, injection HTML dans toutes les données, absence de
// défilement horizontal de 320 à 1920 px, stabilité de la mémoire sur deux tours
// complets, correction factuelle de l'audit (Flandre).
const { chromium, devices } = require('playwright');
const fs = require('fs');
const path = require('path');

const URL = process.env.HISTOSWIP_URL || 'http://localhost:8000/';
const root = path.join(__dirname, '..');
let fails = 0;
const ok = (cond, msg) => { console.log(`${cond ? 'OK  ' : 'ÉCHEC'} ${msg}`); if (!cond) fails++; };
const W = (p, ms) => p.waitForTimeout(ms);
const visible = (p) => p.evaluate(() => [...document.querySelectorAll('.screen')].find((s) => !s.hidden).id);
const active = (p) => p.evaluate(() => { const e = document.activeElement; return e ? (e.id || e.dataset.pe || e.dataset.li || e.tagName) : null; });

// Écrans principaux des 7 sections (onglets + sections de l'Accueil)
const SECTIONS = [
  ['Accueil', async (p) => {}],
  ['Carte', async (p) => { await p.click('#tabbar [data-tab=map]'); }],
  ['Régions', async (p) => { await p.click('#tabbar [data-tab=regions]'); await W(p, 300); if (await p.isVisible('#close-region')) await p.click('#close-region'); }],
  ['Batailles', async (p) => { await p.click('#tabbar [data-tab=batailles]'); }],
  ['Frise', async (p) => { await p.click('#tabbar [data-tab=frise]'); }],
  ['Personnages', async (p) => { await p.click('#open-personnages'); }],
  ['Lieux', async (p) => { await p.click('#open-lieux'); }],
];

(async () => {
  const b = await chromium.launch();
  const errs = [];
  const page = async (opts = {}) => {
    const ctx = await b.newContext({ ...devices['Pixel 7'], deviceScaleFactor: 1, ...opts });
    const p = await ctx.newPage(); p.setDefaultTimeout(8000);
    p.on('pageerror', (e) => errs.push(e.message));
    return [ctx, p];
  };

  /* ===== 1. Clavier : focus sur le titre de la fiche, puis retour sur la vignette ===== */
  {
    const [ctx, p] = await page();
    await p.goto(URL); await W(p, 900);
    for (const [tile, card, name, close, attr] of [
      ['#open-personnages', '[data-pe=napoleon]', 'pe-name', '#close-personnage', 'napoleon'],
      ['#open-lieux', '[data-li=lascaux]', 'li-name', '#close-lieu', 'lascaux'],
    ]) {
      await p.click('#tabbar [data-tab=home]'); await W(p, 300);
      await p.focus(tile); await p.keyboard.press('Enter'); await W(p, 700);
      await p.focus(card); await p.keyboard.press('Enter'); await W(p, 800);
      ok((await active(p)) === name, `${attr} : Entrée sur la vignette → focus sur le titre de la fiche (${await active(p)})`);
      await p.focus(close); await p.keyboard.press('Enter'); await W(p, 600);
      ok((await active(p)) === attr, `${attr} : Retour → focus sur la vignette d'origine (${await active(p)})`);
    }
    await ctx.close();
  }

  /* ===== 2. Sécurité : texte HTML injecté dans toutes les données, jamais exécuté ===== */
  {
    const ctx = await b.newContext({ ...devices['Pixel 7'], deviceScaleFactor: 1 });
    const PAY = '<img src=x onerror="window.__x=(window.__x||0)+1"><svg onload="window.__x=(window.__x||0)+1">';
    let mutated = 0;
    await ctx.route(/data\/(main|regions|batailles|frise|personnages|lieux|map)\.json/, async (route) => {
      const resp = await route.fetch(); const j = await resp.json();
      const walk = (o, k) => {
        if (Array.isArray(o)) return o.map((x) => walk(x, k));
        if (o && typeof o === 'object') { for (const kk in o) o[kk] = walk(o[kk], kk); return o; }
        if (typeof o === 'string' && o.includes(' ') && !/^https?:/.test(o) && !/^(id|src|url|href|code|key)$/i.test(k || '')) { mutated++; return o + PAY; }
        return o;
      };
      await route.fulfill({ response: resp, body: JSON.stringify(walk(j)), headers: { ...resp.headers(), 'content-type': 'application/json' } });
    });
    const p = await ctx.newPage(); p.setDefaultTimeout(8000);
    await p.goto(URL); await W(p, 1200);
    const opened = [];
    for (const [n, go] of SECTIONS) { await p.goto(URL); await W(p, 700); await go(p); await W(p, 700); opened.push(n); }
    await p.goto(URL); await W(p, 700); await p.click('#open-personnages'); await W(p, 500); await p.click('[data-pe=jeanne-darc]'); await W(p, 700);
    await p.goto(URL); await W(p, 700); await p.click('#open-lieux'); await W(p, 500); await p.click('[data-li=versailles]'); await W(p, 700);
    await p.goto(URL); await W(p, 700); await p.click('#tabbar [data-tab=frise]'); await W(p, 500); await p.click('[data-fr-open=austerlitz]'); await W(p, 900);
    await p.goto(URL); await W(p, 700); await p.click('#start-btn'); await W(p, 700);
    await p.goto(URL); await W(p, 700); await p.click('#tabbar [data-tab=map]'); await W(p, 500); await p.click('#map-svg path[data-code="33"]'); await W(p, 500);
    const x = await p.evaluate(() => window.__x || 0);
    ok(mutated > 10000 && x === 0, `injection HTML dans ${mutated} textes, 7 sections et 5 fiches : ${x} exécution`);
    ok(await p.evaluate(() => document.body.innerText.includes('<img src=x')), 'le texte injecté s\'affiche tel quel (échappé)');
    await ctx.close();
  }

  /* ===== 3. Largeurs d'écran : aucun défilement horizontal de la page ===== */
  for (const w of [320, 768, 1920]) {
    const ctx = await b.newContext({ viewport: { width: w, height: w < 768 ? 740 : 900 }, isMobile: w < 768, hasTouch: w < 768 });
    const p = await ctx.newPage(); p.setDefaultTimeout(8000);
    const bad = [];
    for (const [n, go] of SECTIONS) {
      await p.goto(URL); await W(p, 600); await go(p); await W(p, 600);
      if (await p.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1)) bad.push(n);
    }
    const tab = await p.evaluate(() => [...document.querySelectorAll('#tabbar button')].every((bt) => bt.scrollWidth <= bt.clientWidth + 1));
    ok(!bad.length && tab, `${w} px : 7 sections sans défilement horizontal, 5 onglets lisibles ${bad.join(', ')}`);
    await ctx.close();
  }

  /* ===== 4. Mémoire : deux tours complets, pas de fuite ===== */
  {
    const [ctx, p] = await page();
    const cdp = await ctx.newCDPSession(p); await cdp.send('Performance.enable');
    const metric = async () => { await cdp.send('HeapProfiler.collectGarbage'); const m = (await cdp.send('Performance.getMetrics')).metrics; const g = (k) => m.find((x) => x.name === k).value; return { heap: g('JSHeapUsedSize') / 1048576, nodes: g('Nodes') }; };
    await p.goto(URL); await W(p, 1000);
    const tour = async () => {
      for (const [, go] of SECTIONS.slice(1)) { await p.click('#tabbar [data-tab=home]').catch(() => {}); await W(p, 300); await go(p); await W(p, 700); }
      await p.click('[data-li=verdun]'); await W(p, 700); await p.click('#close-lieu'); await W(p, 400); await p.click('#close-lieux'); await W(p, 400);
    };
    await tour(); const t1 = await metric();
    await tour(); const t2 = await metric();
    ok(t2.heap < 15 && t2.heap <= t1.heap * 1.15 && t2.nodes <= t1.nodes * 1.05, `mémoire stable sur 2 tours : ${t1.heap.toFixed(1)} → ${t2.heap.toFixed(1)} Mo, ${t1.nodes} → ${t2.nodes} nœuds`);
    await ctx.close();
  }

  /* ===== 5. Correction factuelle de l'audit : Flandre ===== */
  {
    const map = JSON.parse(fs.readFileSync(path.join(root, 'data/map.json'), 'utf8'));
    const t = map.fiefs.flandre.union.text;
    ok(t.startsWith('1667 : Lille conquise') && t.includes('1668 : traité d\'Aix-la-Chapelle'), `Flandre : Lille prise en 1667, cédée en 1668 (« ${t} »)`);
  }

  ok(!errs.length, `aucune erreur JS ${errs.slice(0, 3).join(' | ')}`);
  await b.close();
  console.log(fails ? `\n${fails} échec(s).` : '\nTous les tests passent.');
  process.exit(fails ? 1 : 0);
})();

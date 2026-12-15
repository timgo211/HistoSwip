// Outils de relecture humaine (V4.3) : tools/audit-contenu.mjs et tools/relecture.html.
// Usage : python3 -m http.server 8000, puis node tests/relecture.js
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const BASE = (process.env.HISTOSWIP_URL || 'http://localhost:8000/').replace(/\/$/, '');
const root = path.join(__dirname, '..');
let fails = 0;
const ok = (cond, msg) => { console.log(`${cond ? 'OK  ' : 'ÉCHEC'} ${msg}`); if (!cond) fails++; };
let AXE = null;
try { AXE = fs.readFileSync(process.env.AXE_PATH || require.resolve('axe-core/axe.min.js'), 'utf8'); } catch { /* facultatif */ }

(async () => {
  // 1. Export : tous les contenus, aucun sans source, CSV et JSON cohérents
  const out = execFileSync('node', [path.join(root, 'tools/audit-contenu.mjs')], { encoding: 'utf8' });
  const j = JSON.parse(fs.readFileSync(path.join(root, 'tools/relecture/contenus.json'), 'utf8'));
  const main = JSON.parse(fs.readFileSync(path.join(root, 'data/main.json'), 'utf8'));
  const reg = JSON.parse(fs.readFileSync(path.join(root, 'data/regions.json'), 'utf8'));
  const nMain = main.chapters.reduce((n, c) => n + c.cards.length, 0);
  const nReg = reg.regions.reduce((n, r) => n + r.cards.length + (r.depts || []).reduce((m, d) => m + (d.cards || []).length, 0), 0);
  ok(j.parOnglet.Accueil === nMain && j.parOnglet['Régions'] === nReg && j.total === j.contenus.length && j.total > 1200, `export : ${j.total} contenus (${out.split('\n')[0]})`);
  ok(j.contenus.every((r) => r.sources.length > 0 && r.sources.every((s) => /^https:\/\//.test(s.url))), 'chaque contenu a au moins une source avec URL');
  ok(new Set(j.contenus.map((r) => r.id)).size === j.total, 'identifiants uniques');
  const csv = fs.readFileSync(path.join(root, 'tools/relecture/contenus.csv'), 'utf8');
  ok(csv.charCodeAt(0) === 0xfeff && csv.split('\r\n').filter(Boolean).length >= j.total + 1, 'CSV : BOM UTF-8, une ligne par contenu (les textes multilignes restent entre guillemets)');
  ok(j.avecPassage === j.contenus.filter((r) => r.passage && r.passage.trim()).length && j.contenus.filter((r) => r.passage).every((r) => /couvert/.test(r.statut)), `passages relevés : ${j.avecPassage}, chacun avec un statut « couvert »`);

  // 2. Page de relecture
  const b = await chromium.launch();
  const ctx = await b.newContext({ acceptDownloads: true, viewport: { width: 1280, height: 900 } });
  const p = await ctx.newPage(); const errs = [];
  p.on('pageerror', (e) => errs.push(e.message));
  let external = 0;
  await ctx.route(/^https?:\/\/(?!localhost)/, (r) => { external++; r.abort(); });
  await p.goto(`${BASE}/tools/relecture.html`); await p.waitForSelector('#main:not([hidden])');
  ok(await p.evaluate(() => window.__relecture.count()) === j.total, 'relecture.html charge tous les contenus');
  await p.selectOption('#f-onglet', 'Personnages');
  ok(await p.evaluate(() => window.__relecture.list()) === j.parOnglet.Personnages, 'filtre par onglet');
  const id = (await p.textContent('#c-meta')).split(' · ').pop();
  await p.click('.verdicts [data-v=ko]');
  await p.fill('#c-com', 'test de relecture');
  ok(await p.getAttribute('.verdicts [data-v=ko]', 'aria-pressed') === 'true', 'bouton ✗ : état pressé annoncé');
  await p.evaluate(() => document.activeElement.blur());
  await p.keyboard.press('j');
  ok((await p.textContent('#pos')).startsWith('2 /'), 'raccourci j : contenu suivant');
  await p.keyboard.press('1');
  await p.reload(); await p.waitForSelector('#main:not([hidden])');
  const st = await p.evaluate(() => window.__relecture.store());
  ok(st[id] && st[id].v === 'ko' && st[id].c === 'test de relecture' && Object.values(st).filter((x) => x.v === 'ok').length === 1, 'verdicts et commentaire gardés après rechargement (localStorage)');
  const [dl] = await Promise.all([p.waitForEvent('download'), p.click('#export')]);
  const exp = JSON.parse(fs.readFileSync(await dl.path(), 'utf8'));
  ok(exp.relus === 2 && exp.verdicts.some((v) => v.id === id && v.verdict === '✗ erreur' && v.commentaire === 'test de relecture'), `export JSON : ${exp.relus} verdicts (${dl.suggestedFilename()})`);
  ok(external === 0, 'aucune requête externe sans action du relecteur');
  if (AXE) {
    await p.addScriptTag({ content: AXE });
    const v = await p.evaluate(() => window.axe.run(document, { resultTypes: ['violations'] }).then((r) => r.violations.map((x) => `${x.id}×${x.nodes.length}`)));
    ok(v.length === 0, `axe-core : 0 violation ${v.join(' ')}`);
  }
  ok(errs.length === 0, `aucune erreur JS ${errs.join(' | ')}`);
  await b.close();
  console.log(fails ? `\n${fails} échec(s).` : '\nTous les tests de la relecture passent.');
  process.exit(fails ? 1 : 0);
})();

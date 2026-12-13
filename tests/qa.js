const { chromium, devices } = require('playwright');
const URL = process.env.HISTOSWIP_URL || 'http://localhost:8000/';
const run = async (p) => { // parcourt une série jusqu'au bout
  for (let step = 0; step < 40; step++) {
    const slides = await p.$$('#feed .slide'); const last = slides[slides.length - 1];
    await p.evaluate(() => { const f = document.querySelector('#feed'); f.scrollTop = f.scrollHeight; });
    await p.waitForTimeout(350);
    const choice = await last.$('.choice:not([disabled])');
    if (choice) { await choice.click(); await p.waitForTimeout(200); continue; }
    const end = await last.$('[data-action=end]'); if (end) { await end.click(); break; }
  }
  await p.waitForTimeout(400);
  if (await p.isVisible('#home-btn')) { await p.click('#home-btn'); await p.waitForTimeout(300); }
};
const st = (p) => p.evaluate(() => JSON.parse(localStorage.getItem('histoswip:v1') || '{}'));
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ ...devices['Pixel 7'], deviceScaleFactor: 1 });
  const p = await ctx.newPage(); const errs = [];
  p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto(URL); await p.waitForTimeout(1000);
  // 1-2. Accueil : une série
  await p.click('#start-btn').catch(() => {}); await p.waitForTimeout(400);
  const vis = () => p.evaluate(() => [...document.querySelectorAll('.screen')].find(s => !s.hidden).id);
  console.log('after start', await vis());
  if ((await vis()) === 'feed-screen') await run(p);
  const s1 = await st(p); console.log('accueil -> xp', s1.xp, 'streak', s1.streak);
  // Régions : un département
  await p.click('#tabbar [data-tab=regions]'); await p.waitForTimeout(400);
  if (await p.isVisible('#close-region')) { await p.click('#close-region'); await p.waitForTimeout(200); }
  await p.click('[data-region=occ]'); await p.waitForTimeout(300);
  await p.click('[data-dept="09"]'); await p.waitForTimeout(400); await run(p);
  const s2 = await st(p); console.log('régions -> xp', s2.xp, 'streak', s2.streak, 'end-xp', await p.textContent('#end-xp'));
  // Outre-mer
  await p.click('#tabbar [data-tab=regions]'); await p.waitForTimeout(300);
  if (await p.isVisible('#close-region')) { await p.click('#close-region'); await p.waitForTimeout(200); }
  await p.click('[data-region=yt]'); await p.waitForTimeout(300); await p.click('#region-overview'); await p.waitForTimeout(300); await run(p);
  const s3 = await st(p); console.log('outre-mer -> xp', s3.xp, 'streak', s3.streak);
  // Compteur unique : accueil affiche le même XP
  await p.click('#tabbar [data-tab=home]'); await p.waitForTimeout(300);
  console.log('compteur accueil', await p.textContent('#xp-total'), 'série', await p.textContent('#streak'), '== stockage', s3.xp, s3.streak);
  // 3. Fermer / rouvrir : nouvel onglet dans le même contexte
  const pctBefore = await (async () => { await p.click('#tabbar [data-tab=regions]'); await p.waitForTimeout(300); if (await p.isVisible('#close-region')) { await p.click('#close-region'); await p.waitForTimeout(200); } return [await p.textContent('[data-region=occ] .chapter-pct'), await p.textContent('[data-region=yt] .chapter-pct')]; })();
  await p.close();
  const q = await ctx.newPage(); q.on('pageerror', e => errs.push(e.message));
  await q.goto(URL); await q.waitForTimeout(1000);
  await q.click('#tabbar [data-tab=regions]'); await q.waitForTimeout(400);
  if (await q.isVisible('#close-region')) { await q.click('#close-region'); await q.waitForTimeout(200); }
  const pctAfter = [await q.textContent('[data-region=occ] .chapter-pct'), await q.textContent('[data-region=yt] .chapter-pct')];
  await q.click('[data-region=occ]'); await q.waitForTimeout(300);
  console.log('progression avant/après réouverture', pctBefore, pctAfter, '| Ariège', await q.textContent('[data-dept="09"] .chapter-pct'), '| xp', await q.textContent('#xp-total'));
  // 5. Installabilité : manifeste, icônes, service worker
  const man = await q.evaluate(async () => { const l = document.querySelector('link[rel=manifest]'); const m = await (await fetch(l.href)).json(); const codes = await Promise.all(m.icons.map(async i => (await fetch(i.src)).status)); return { name: m.name, display: m.display, start: m.start_url, icons: m.icons.map(i => i.sizes + (i.purpose ? '/' + i.purpose : '')), codes, sw: !!navigator.serviceWorker.controller }; });
  console.log('manifeste', JSON.stringify(man));
  const cdp = await ctx.newCDPSession(q);
  try { console.log('installabilité', JSON.stringify(await cdp.send('Page.getInstallabilityErrors'))); } catch (e) { console.log('installabilité: CDP indisponible', e.message); }
  // 4. Hors ligne complet : les 3 onglets
  await ctx.setOffline(true);
  await q.reload(); await q.waitForTimeout(1200);
  await q.click('#tabbar [data-tab=home]'); await q.waitForTimeout(300);
  const homeChapters = await q.$$eval('#chapter-list [data-chapter], .chapter', x => x.length);
  await q.click('#tabbar [data-tab=map]'); await q.waitForTimeout(800);
  const mapPaths = await q.$$eval('#map-depts path', x => x.length);
  await q.click('#tabbar [data-tab=regions]'); await q.waitForTimeout(400);
  if (await q.isVisible('#close-region')) { await q.click('#close-region'); await q.waitForTimeout(200); }
  await q.click('[data-region=gp]'); await q.waitForTimeout(300); await q.click('#region-overview'); await q.waitForTimeout(400);
  console.log('hors ligne : accueil', homeChapters, 'éléments, carte', mapPaths, 'tracés, Guadeloupe', await q.$$eval('#feed .card[data-id]', c => c.length), 'carte(s)');
  console.log('errors', errs.filter(e => !/net::ERR_INTERNET_DISCONNECTED/.test(e)));
  await b.close();
})();

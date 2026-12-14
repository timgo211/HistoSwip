// Tests de l'onglet Batailles (lot 1). Usage : python3 -m http.server 8000, puis node tests/batailles.js
// Vérifie : données (sources, phases, liens Régions), 4 onglets, carte et marqueurs, fiche et
// animations A/B/C, mention « reconstitution schématique », filtres, liste, lien croisé
// Régions ↔ Batailles, XP commun, prefers-reduced-motion et mode hors ligne.
const { chromium, devices } = require('playwright');
const fs = require('fs');
const path = require('path');
const URL = process.env.HISTOSWIP_URL || 'http://localhost:8000/';
let fails = 0;
const ok = (cond, msg) => { console.log(`${cond ? 'OK  ' : 'ÉCHEC'} ${msg}`); if (!cond) fails++; };

// 1. Données
const root = path.join(__dirname, '..');
const D = JSON.parse(fs.readFileSync(path.join(root, 'data/batailles.json'), 'utf8'));
const R = JSON.parse(fs.readFileSync(path.join(root, 'data/regions.json'), 'utf8'));
for (const b of D.battles) {
  const keys = [...b.sources, ...b.summarySources, ...b.placeSources, ...b.sidesSources, ...b.strengthSources, ...b.tactical.basisSources, ...b.steps.flatMap((s) => s.sources)];
  ok(keys.every((k) => D.sources[k]), `${b.id} : toutes les sources citées existent`);
  ok(b.steps.length >= 3 && b.steps.length <= 5, `${b.id} : ${b.steps.length} étapes (3 à 5)`);
  ok(b.steps.every((s) => s.sources.length && s.phase < b.tactical.phases.length), `${b.id} : chaque étape a une source et une phase tactique`);
  ok(b.tactical.phases.every((p) => Object.keys(p.pos).every((u) => b.tactical.units.some((x) => x.id === u))), `${b.id} : positions rattachées à des unités connues`);
  ok(b.tactical.phases.every((p) => p.arrows.every((a) => a.pts.length >= 2 && a.pts.flat().every((v) => v >= 0 && v <= 100))), `${b.id} : flèches dans le cadre`);
  ok(D.epoques.some((e) => e.id === b.epoque) && D.results.some((r) => r.id === b.result) && b.types.every((t) => D.types.some((x) => x.id === t)), `${b.id} : époque, type et résultat valides`);
  if (b.place.region) {
    const reg = R.regions.find((r) => r.id === b.place.region);
    const dep = reg && reg.depts.find((d) => d.code === b.place.dept);
    ok(reg && dep && dep.name === b.place.deptName && reg.name === b.place.regionName, `${b.id} : département ${b.place.dept} bien dans ${b.place.region}`);
  }
}

const st = (p) => p.evaluate(() => JSON.parse(localStorage.getItem('histoswip:v1') || '{}'));
const visible = (p) => p.evaluate(() => [...document.querySelectorAll('.screen')].find((s) => !s.hidden).id);

(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ ...devices['Pixel 7'], deviceScaleFactor: 1 });
  const p = await ctx.newPage(); const errs = [];
  p.on('pageerror', (e) => errs.push(e.message)); p.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
  const failed = []; p.on('requestfailed', (r) => failed.push(r.url()));
  await p.goto(URL); await p.waitForTimeout(1000);

  // 2. Quatre onglets, sans régression des trois premiers
  ok((await p.$$('#tabbar [data-tab]')).length === 4, '4 onglets dans la barre du bas');
  for (const [tab, screen] of [['map', 'map-screen'], ['regions', null], ['home', 'home'], ['batailles', 'battles-screen']]) {
    await p.click(`#tabbar [data-tab=${tab}]`); await p.waitForTimeout(700);
    const v = await visible(p);
    ok(screen ? v === screen : ['regions-screen', 'region-screen'].includes(v), `onglet ${tab} → ${v}`);
  }

  // 3. Carte globale : 3 marqueurs, préréglages, zoom
  ok((await p.$$('#bat-markers .bat-mk')).length === 3, '3 marqueurs sur la carte globale');
  ok(await p.evaluate(() => getComputedStyle(document.querySelector('.bat-pulse')).animationName === 'bat-pulse'), 'niveau A : le marqueur pulse');
  const vb0 = await p.getAttribute('#bat-map', 'viewBox');
  await p.click('[data-zoom=monde]'); await p.waitForTimeout(700);
  const vb1 = await p.getAttribute('#bat-map', 'viewBox');
  ok(vb0 !== vb1 && Number(vb1.split(' ')[2]) > Number(vb0.split(' ')[2]) * 3, 'bouton Monde : la carte dézoome');
  await p.click('[data-zoom=france]'); await p.waitForTimeout(700);

  // 4. Clic sur un marqueur → zoom puis fiche
  const xp0 = (await st(p)).xp || 0;
  const box = await (await p.$('[data-battle=bouvines] .bat-dot')).boundingBox();
  await p.mouse.click(box.x + box.width / 2, box.y + box.height / 2); await p.waitForTimeout(1300);
  ok((await visible(p)) === 'battle-screen', 'clic sur le marqueur Bouvines → fiche');
  ok((await p.textContent('#bat-name')) === 'Bataille de Bouvines', 'fiche : nom affiché');
  ok((await p.textContent('#bat-head')).includes('du point de vue du camp qui incarnera la France'), 'fiche : label Résultat corrigé');
  ok(await p.isVisible('#bat-disclaimer') && (await p.textContent('#bat-disclaimer')).startsWith('Reconstitution schématique à but pédagogique'), 'mention « reconstitution schématique » visible');

  // 5. Niveaux B et C : étapes, unités qui bougent, flèches
  const pos = () => p.$$eval('#bat-tac .tac-u', (us) => us.map((u) => u.style.transform + (u.classList.contains('is-hidden') ? 'h' : '')).join('|'));
  const before = await pos();
  await p.click('#bat-next'); await p.waitForTimeout(1200);
  ok((await pos()) !== before, 'étape suivante : les troupes changent de position');
  ok((await p.$$('#tac-arrows .tac-arrow')).length > 0, 'flèches de mouvement affichées');
  ok(await p.evaluate(() => getComputedStyle(document.querySelector('.tac-arrow-line')).animationName === 'tac-draw'), 'flèches animées (tracé progressif)');
  for (let i = 0; i < 4; i++) { await p.click('#bat-next').catch(() => {}); await p.waitForTimeout(250); }
  ok((await p.textContent('#bat-step .tip-eyebrow')).includes('5/5'), 'récit : 5 étapes parcourues');
  ok(await p.$eval('#bat-next', (x) => x.disabled), 'bouton suivant désactivé à la dernière étape');
  const s1 = await st(p);
  ok(s1.xp === xp0 + 25, `XP : +25 pour 5 étapes (${xp0} → ${s1.xp})`);
  await p.click('#bat-prev'); await p.waitForTimeout(200);
  ok((await st(p)).xp === s1.xp, 'XP : une étape déjà lue ne rapporte plus');

  // 6. Lien croisé fiche → Régions (Nord, Hauts-de-France)
  await p.click('[data-goregion]'); await p.waitForTimeout(700);
  ok((await visible(p)) === 'region-screen' && (await p.textContent('#region-h')) === 'Hauts-de-France', 'fiche Bouvines → région Hauts-de-France');
  await p.waitForTimeout(300);
  ok((await p.textContent('#region-battles')).includes('⚔️ Bataille associée : Bouvines'), 'région : « ⚔️ Bataille associée : Bouvines »');
  // Régions → fiche, puis retour à la région
  await p.click('#close-region'); await p.waitForTimeout(300);
  await p.click('[data-region=bfc]'); await p.waitForTimeout(600);
  ok((await p.textContent('#region-battles')).includes('Alésia'), 'Bourgogne-Franche-Comté : bataille associée Alésia');
  await p.click('[data-battle-open=alesia]'); await p.waitForTimeout(700);
  ok((await p.textContent('#bat-name')) === "Siège d'Alésia", 'clic → fiche Alésia');
  ok((await p.textContent('#bat-head')).includes("Défaite militaire gauloise, mais événement fondateur de l'historiographie nationale française."), 'Alésia : mention « événement fondateur »');
  await p.click('#close-battle'); await p.waitForTimeout(400);
  ok((await visible(p)) === 'region-screen' && (await p.textContent('#region-h')) === 'Bourgogne-Franche-Comté', 'retour de la fiche → région d\'origine');
  await p.click('#close-region'); await p.waitForTimeout(300);
  await p.click('[data-region=ara]'); await p.waitForTimeout(600);
  ok(await p.$eval('#region-battles', (x) => x.hidden), 'région sans bataille : pas de lien');

  // 7. Filtres et liste
  await p.click('#tabbar [data-tab=batailles]'); await p.waitForTimeout(600);
  if ((await visible(p)) === 'battle-screen') { await p.click('#close-battle'); await p.waitForTimeout(400); }
  await p.click('#bat-filters summary');
  ok((await p.textContent('#bat-filter-groups')).includes('du point de vue du camp qui incarnera la France (gaulois, puis français selon les époques)'), 'filtres : label Résultat corrigé');
  const count = () => p.$$eval('#bat-markers .bat-mk', (x) => x.length);
  await p.click('[data-fkey=epoque][data-fval=antiquite]'); await p.waitForTimeout(200);
  ok((await count()) === 1, 'filtre Antiquité : 1 marqueur');
  await p.click('[data-fkey=epoque][data-fval=revolution-empire]'); await p.waitForTimeout(200);
  ok((await count()) === 2, 'Antiquité + Révolution-Empire : 2 marqueurs');
  await p.click('[data-fkey=result][data-fval=victoire]'); await p.waitForTimeout(200);
  ok((await count()) === 1, '… combiné avec Victoire : 1 (Austerlitz)');
  await p.click('#bat-filter-reset'); await p.waitForTimeout(200);
  await p.click('[data-fkey=type][data-fval=hors-europe]'); await p.waitForTimeout(200);
  ok((await count()) === 0 && await p.isVisible('#bat-empty'), 'Hors Europe : aucun résultat, message affiché');
  await p.click('[data-fkey=type][data-fval=hors-europe]');
  await p.click('[data-fkey=result][data-fval=defaite]'); await p.waitForTimeout(200);
  ok((await count()) === 1, 'Défaite : 1 (Alésia)');
  await p.click('#bat-filter-reset');
  await p.click('#bat-views [data-view=liste]'); await p.waitForTimeout(300);
  const names = await p.$$eval('#bat-list .chapter-name', (x) => x.map((n) => n.textContent));
  ok(names.join('|') === "Siège d'Alésia|Bataille de Bouvines|Bataille d'Austerlitz", 'liste chronologique avec vignettes : ' + names.join(', '));
  ok((await p.$$('#bat-list .bat-thumb svg')).length === 3, '3 vignettes');
  ok((await p.textContent('[data-open=bouvines] .chapter-pct')).trim() === '100 %', 'progression Bouvines : 100 %');

  // 8. XP commun : l'accueil affiche le même total
  await p.click('#tabbar [data-tab=home]'); await p.waitForTimeout(300);
  ok(Number((await p.textContent('#xp-total')).replace(/\s/g, '')) === (await st(p)).xp, 'accueil : XP commun');

  // 9. Hors ligne : rechargement, fiche, carte
  await p.waitForTimeout(800);
  await ctx.setOffline(true);
  await p.reload(); await p.waitForTimeout(1500);
  await p.click('#tabbar [data-tab=batailles]'); await p.waitForTimeout(800);
  await p.click('#bat-views [data-view=carte]'); await p.waitForTimeout(500);
  ok((await count()) === 3, 'hors ligne : carte et marqueurs');
  await p.evaluate(() => HistoBatailles.openBattle('austerlitz')); await p.waitForTimeout(600);
  ok((await p.$$('#bat-tac .tac-u')).length === 10, 'hors ligne : schéma tactique d\'Austerlitz');
  await ctx.setOffline(false);
  // Seules les polices Google (non mises en cache si jamais chargées) peuvent échouer hors ligne.
  const appFails = failed.filter((u) => !/fonts\.(googleapis|gstatic)\.com/.test(u));
  ok(appFails.length === 0, 'hors ligne : aucun fichier de l\'app manquant ' + JSON.stringify(appFails));
  ok(errs.filter((e) => !/ERR_INTERNET_DISCONNECTED|ERR_FAILED/.test(e)).length === 0, 'aucune erreur JS ' + JSON.stringify(errs));

  // 10. prefers-reduced-motion : états statiques
  const ctx2 = await b.newContext({ ...devices['Pixel 7'], deviceScaleFactor: 1, reducedMotion: 'reduce' });
  const q = await ctx2.newPage();
  await q.goto(URL); await q.waitForTimeout(800);
  await q.click('#tabbar [data-tab=batailles]'); await q.waitForTimeout(600);
  ok(await q.evaluate(() => getComputedStyle(document.querySelector('.bat-pulse')).animationName === 'none'), 'mouvement réduit : marqueur sans pulsation');
  await q.evaluate(() => HistoBatailles.openBattle('alesia')); await q.waitForTimeout(400);
  await q.click('#bat-next'); await q.waitForTimeout(100);
  const r = await q.evaluate(() => { const l = document.querySelector('.tac-arrow-line') || document.querySelector('.tac-line'); const cs = getComputedStyle(l); return { anim: cs.animationName, off: cs.strokeDashoffset, tr: getComputedStyle(document.querySelector('.tac-u')).transitionDuration }; });
  ok(r.anim === 'none' && r.tr === '0s', 'mouvement réduit : pas d\'animation, état final direct ' + JSON.stringify(r));
  await b.close();
  console.log(fails ? `\n${fails} échec(s)` : '\nTous les tests passent.');
  process.exit(fails ? 1 : 0);
})();

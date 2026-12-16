// Génère data/regions.json à partir des lots de tools/regions/.
// Usage : node tools/build-regions.mjs
// Vérifie : identifiants uniques, index de réponse, sources existantes.
// Applique tools/sources/regions-v31c.mjs (lot V3.1c : sources académiques ciblées) :
// chaque carte ciblée doit avoir une décision ; une carte remplacée reçoit sa propre clé.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const dir = path.join(root, "tools/regions");
const read = (p) => JSON.parse(fs.readFileSync(path.join(root, p), "utf8"));
const main = read("data/main.json");
const v31c = await import(pathToFileURL(path.join(root, "tools/sources/regions-v31c.mjs")));
const v31d = await import(pathToFileURL(path.join(root, "tools/sources/regions-v31d.mjs")));
const v33 = await import(pathToFileURL(path.join(root, "tools/sources/divergences-v33.mjs")));
const v33s = await import(pathToFileURL(path.join(root, "tools/sources/divergences-v33-suite.mjs")));
const v43 = await import(pathToFileURL(path.join(root, "tools/sources/divergences-v43.mjs")));
const v7t = await import(pathToFileURL(path.join(root, "tools/sources/corrections-v7-ter.mjs")));
const map = read("data/map.json");
const geo = read("data/map-geo.json");

// Registre des sources : URL Wikipédia vérifiées (urls.txt + lots) + sources de main.json.
const sources = {};
const wiki = (label, slug) => ({ label: `« ${label} », Wikipédia (fr)`, url: `https://fr.wikipedia.org/wiki/${slug}` });
for (const line of fs.readFileSync(path.join(dir, "urls.txt"), "utf8").split("\n")) {
  if (!line.trim() || line.startsWith("#")) continue;
  const [key, label, slug] = line.split("|");
  sources[key] = wiki(label, slug);
}

// Lot V3.3 : sources des cartes corrigées (tools/sources/divergences-v33.mjs).
for (const c of v33.corrections.filter((x) => x.ou.startsWith("regions:"))) {
  const { label, url } = v33.sources[c.source.apres];
  sources[c.source.apres] = { label, url };
}

const lots = fs.readdirSync(dir).filter((f) => /^lot.*\.mjs$/.test(f)).sort();
const regionCards = {};   // id région -> cartes
const deptCards = {};     // code -> cartes
const regionMeta = {};
const drom = [];
for (const f of lots) {
  const mod = await import(pathToFileURL(path.join(dir, f)));
  for (const [k, label, slug, url] of mod.extraUrls || []) sources[k] = url ? { label, url } : wiki(label, slug);
  for (const [id, r] of Object.entries(mod.regions || mod.regionsLot1 || {})) {
    regionMeta[id] = { name: r.name, chefLieu: r.chefLieu, icon: r.icon };
    regionCards[id] = r.cards;
  }
  for (const [code, d] of Object.entries(mod.depts || {})) deptCards[code] = d.cards;
  for (const d of mod.drom || []) drom.push(d);
}

// Lot V3.1c : remplacement de source des cartes couvertes à 100 %, texte inchangé.
const allCards = new Map();
for (const cards of [...Object.values(regionCards), ...Object.values(deptCards), ...drom.map((d) => d.cards)])
  for (const c of cards) allCards.set(c.id, c);
const v31cErr = [];
const cibles = Object.values(v31c.cibles).flat();
if (new Set(cibles).size !== cibles.length) v31cErr.push("V3.1c : carte ciblée en double");
const wpAvant = {};
for (const id of cibles) {
  const c = allCards.get(id);
  if (!c) { v31cErr.push(`V3.1c : carte ciblée inconnue ${id}`); continue; }
  const rep = v31c.remplacees[id], kept = v31c.conservees[id];
  if (!rep && !kept) v31cErr.push(`V3.1c : aucune décision pour ${id} (tools/sources/regions-v31c.mjs)`);
  if (rep && kept) v31cErr.push(`V3.1c : ${id} à la fois remplacée et conservée`);
  wpAvant[id] = c.source;
  if (rep) {
    const [key, passage] = rep;
    if (!v31c.sources[key] || !passage) v31cErr.push(`V3.1c : source ou passage manquant pour ${id}`);
    else { sources[key] = { label: v31c.sources[key].label, url: v31c.sources[key].url }; c.source = key; }
  }
}
for (const id of [...Object.keys(v31c.remplacees), ...Object.keys(v31c.conservees)])
  if (!cibles.includes(id)) v31cErr.push(`V3.1c : décision pour une carte non ciblée ${id}`);
// Lot V3.1d-pilote : toutes les cartes Wikipédia des 13 départements pilotes doivent avoir une décision.
const isWpKey = (k) => /^https:\/\/fr\.wikipedia\.org\//.test((sources[k] || main.sources[k] || {}).url || "");
const v31dCibles = v31d.departements.flatMap((d) => (deptCards[d.code] || []).filter((c) => isWpKey(c.source)).map((c) => c.id));
const v31dAvant = {};
for (const id of v31dCibles) {
  const c = allCards.get(id);
  const rep = v31d.remplacees[id], kept = v31d.conservees[id];
  if (!rep && !kept) v31cErr.push(`V3.1d : aucune décision pour ${id} (tools/sources/regions-v31d.mjs)`);
  if (rep && kept) v31cErr.push(`V3.1d : ${id} à la fois remplacée et conservée`);
  v31dAvant[id] = c.source;
  if (rep) {
    const [key, passage] = rep;
    if (!v31d.sources[key] || !passage) v31cErr.push(`V3.1d : source ou passage manquant pour ${id}`);
    else { sources[key] = { label: v31d.sources[key].label, url: v31d.sources[key].url }; c.source = key; }
  }
}
for (const id of [...Object.keys(v31d.remplacees), ...Object.keys(v31d.conservees)])
  if (!v31dCibles.includes(id)) v31cErr.push(`V3.1d : décision pour une carte non ciblée ${id}`);
for (const c of v33.corrections.filter((x) => x.ou.startsWith("regions:"))) {
  const card = allCards.get(c.ou.slice(8));
  if (!card || card[c.champ] !== c.apres || card.source !== c.source.apres) v31cErr.push(`V3.3 : carte ${c.ou} différente du texte corrigé ou de sa source`);
}
// Lot V3.3-suite : la carte porte le texte corrigé (sa source ne change pas).
for (const c of v33s.corrections.filter((x) => x.ou.startsWith("regions:") && !v43.corrections.some((y) => y.ou === x.ou && y.champ === x.champ))) {
  const card = allCards.get(c.ou.slice(8));
  if (!card || card[c.champ] !== c.apres) v31cErr.push(`V3.3-suite : carte ${c.ou} différente du texte corrigé`);
}
// Lot V4.3 (suite) : idem.
for (const c of v43.corrections.filter((x) => x.ou.startsWith("regions:"))) {
  const card = allCards.get(c.ou.slice(8));
  if (!card || card[c.champ] !== c.apres) v31cErr.push(`V4.3 : carte ${c.ou} différente du texte corrigé`);
}
// Lot V7-ter : carte corrigée sur 2 sources (tools/sources/corrections-v7-ter.mjs).
for (const c of v7t.corrections.filter((x) => x.ou.startsWith("regions:"))) {
  const card = allCards.get(c.ou.slice(8));
  const d = v7t.decisions.find((x) => x.id === c.decision);
  if (!card || card[c.champ] !== c.apres || !d || d.verdict !== "corrigée" || d.preuves.length < 2) v31cErr.push(`V7-ter : carte ${c.ou} différente du texte corrigé ou correction sans 2 sources`);
}
if (v31cErr.length) { console.error(v31cErr.join("\n")); process.exit(1); }

const usedMain = {};
const ids = new Set(main.chapters.flatMap((c) => c.cards.map((x) => x.id)));
const errors = [];
const ICONS = new Set([...fs.readFileSync(path.join(root, "icons.js"), "utf8").matchAll(/^  ([a-z]+):/gm)].map((m) => m[1]));
function check(cards, where) {
  for (const c of cards) {
    if (!ICONS.has(c.icon)) errors.push(`${c.id}: icône inconnue ${c.icon}`);
    if (ids.has(c.id)) errors.push(`${where}: id en double ${c.id}`);
    ids.add(c.id);
    if (!sources[c.source]) {
      if (main.sources[c.source]) usedMain[c.source] = main.sources[c.source];
      else errors.push(`${where}: source inconnue ${c.source} (${c.id})`);
    }
    if (c.type === "quiz") {
      if (!(c.choices.length >= 3 && c.choices.length <= 4)) errors.push(`${c.id}: ${c.choices.length} choix`);
      if (!(c.answer >= 0 && c.answer < c.choices.length)) errors.push(`${c.id}: réponse hors limites`);
      if (!c.explanation) errors.push(`${c.id}: explication manquante`);
    } else if (c.type === "recit") {
      if (!c.text || !c.title || !c.date) errors.push(`${c.id}: récit incomplet`);
    } else errors.push(`${c.id}: type ${c.type}`);
  }
}

const deptName = (code) => geo.depts[code].nom;
const regions = Object.entries(map.regionNames13).map(([id, name]) => {
  const meta = regionMeta[id] || { name, chefLieu: "", icon: "banner" };
  const cards = regionCards[id] || [];
  check(cards, id);
  const depts = Object.keys(map.deptRegion).filter((c) => map.deptRegion[c] === id && geo.depts[c])
    .sort((a, b) => a.localeCompare(b, "fr", { numeric: true }))
    .map((code) => {
      const dc = deptCards[code] || [];
      check(dc, code);
      if (dc.length && (dc.length < 6 || dc.length > 16)) errors.push(`${code}: ${dc.length} cartes (6 à 16 attendues)`);
      if (dc.length && dc.filter((c) => c.type === "quiz").length * 2 < dc.length) errors.push(`${code}: moins de 50 % de quiz`);
      return { code, name: deptName(code), cards: dc };
    });
  return { id, group: "metropole", name: meta.name, chefLieu: meta.chefLieu, icon: meta.icon, cards, depts };
});
for (const d of drom) { check(d.cards, d.id); regions.push({ group: "drom", depts: [], ...d }); }
const dromIds = new Set(drom.map((d) => d.id));
for (const [id, name, code] of [["gp", "Guadeloupe", "971"], ["mq", "Martinique", "972"], ["gf", "Guyane", "973"], ["re", "La Réunion", "974"], ["yt", "Mayotte", "976"]])
  if (!dromIds.has(id)) regions.push({ id, group: "drom", name, code, chefLieu: "", icon: "island", cards: [], depts: [] });

if (errors.length) { console.error(errors.join("\n")); process.exit(1); }

// Ne garder que les sources réellement utilisées.
const used = {};
for (const r of regions) for (const c of [...r.cards, ...r.depts.flatMap((d) => d.cards)]) used[c.source] = sources[c.source] || usedMain[c.source];

const out = {
  _comment: "Onglet Régions. Généré par tools/build-regions.mjs à partir de tools/regions/. Une carte = un fait sourcé.",
  version: 1,
  groups: [{ id: "metropole", title: "Régions métropolitaines" }, { id: "drom", title: "Outre-mer" }],
  sources: Object.fromEntries(Object.entries(used).sort()),
  regions,
};
fs.writeFileSync(path.join(root, "data/regions.json"), JSON.stringify(out, null, 1) + "\n");
const nR = regions.reduce((n, r) => n + r.cards.length, 0);
const nD = regions.reduce((n, r) => n + r.depts.reduce((m, d) => m + d.cards.length, 0), 0);
const quiz = regions.reduce((n, r) => n + [...r.cards, ...r.depts.flatMap((d) => d.cards)].filter((c) => c.type === "quiz").length, 0);
console.log(`regions.json : ${regions.length} entrées, ${nR} cartes régions, ${nD} cartes départements, ${quiz} quiz, ${Object.keys(used).length} sources`);

// Récapitulatif des sources par région et département dans SOURCES.md (entre deux marqueurs).
const md = ["<!-- regions:start -->", "## Onglet Régions", "", "Généré par `tools/build-regions.mjs`. Pour chaque région : vue d'ensemble, puis départements. Chaque source est suivie des cartes qui l'utilisent.", ""];
const list = (cards) => {
  const by = new Map();
  for (const c of cards) {
    if (!by.has(c.source)) by.set(c.source, []);
    by.get(c.source).push(c.type === "recit" ? c.title : "Quiz : " + c.question);
  }
  return [...by].map(([k, uses]) => `- [${used[k].label}](${used[k].url}) — ${uses.join(" · ")}`);
};
md.push(...bilanV31c(), "", ...bilanV31d(), "");
for (const g of out.groups) {
  for (const r of regions.filter((x) => x.group === g.id)) {
    const total = r.cards.length + r.depts.reduce((n, d) => n + d.cards.length, 0);
    md.push(`### ${r.name}${g.id === "drom" ? " (outre-mer)" : ""} — ${total} cartes`, "");
    if (!total) { md.push("_À venir._", ""); continue; }
    if (r.cards.length) md.push(`**Vue d'ensemble** (${r.cards.length} cartes)`, "", ...list(r.cards), "");
    for (const d of r.depts) {
      if (d.cards.length) md.push(`**${d.name} (${d.code})** (${d.cards.length} cartes)`, "", ...list(d.cards), "");
      else md.push(`**${d.name} (${d.code})** : à venir.`, "");
    }
  }
}
md.push("<!-- regions:end -->");
const sp = path.join(root, "SOURCES.md");
let smd = fs.readFileSync(sp, "utf8");
const block = md.join("\n");
smd = /<!-- regions:start -->[\s\S]*<!-- regions:end -->/.test(smd)
  ? smd.replace(/<!-- regions:start -->[\s\S]*<!-- regions:end -->/, block)
  : smd.trimEnd() + "\n\n" + block + "\n";
fs.writeFileSync(sp, smd);

// « Bilan du lot V3.1c » (dans le bloc Régions de SOURCES.md).
function bilanV31c() {
  const titre = (c) => (c.type === "recit" ? c.title : "Quiz : " + c.question);
  const where = new Map();
  for (const r of regions) {
    for (const c of r.cards) where.set(c.id, r.name);
    for (const d of r.depts) for (const c of d.cards) where.set(c.id, `${r.name}, ${d.name}`);
  }
  const cat = { accueil: "Première carte de chaque région", chefsLieux: "Chefs-lieux de région", evenements: "Événements de portée nationale", structurantes: "Cartes structurantes" };
  const lien = (k) => { const s = sources[k] || usedMain[k]; return `[${s.label}](${s.url})`; };
  const nRep = Object.keys(v31c.remplacees).length, nCib = cibles.length;
  const total = allCards.size;
  const nonCibles = regions.flatMap((r) => [...r.cards.map((c) => [c, r.name, r.group]), ...r.depts.flatMap((d) => d.cards.map((c) => [c, `${r.name}, ${d.name}`, r.group]))]).filter(([c]) => !cibles.includes(c.id));
  const out = [
    "### Bilan du lot V3.1c (sources académiques ciblées)", "",
    `Règle : une carte ne change de source que si la nouvelle page contient tous ses faits (récit : date, titre et texte ; quiz : question, bonne réponse et explication). Aucun texte n'a été modifié. Décisions et passages cités : \`tools/sources/regions-v31c.mjs\`. Pages lues par WebFetch les 14 et 15/12/2026 (Encyclopédie Larousse, partie en accès libre) ; le proxy de test bloque larousse.fr : liens « non testables ».`, "",
    `**${nCib} cartes ciblées sur ${total}** : ${nRep} remplacées, ${nCib - nRep} restées sur Wikipédia (Wikipédia — source secondaire, aucune source académique accessible trouvée qui couvre toute la carte). Les ${total - nCib} autres cartes n'ont pas été analysées (lot V3.1d).`, "",
    "**Cartes remplacées**", "",
    ...Object.entries(v31c.remplacees).map(([id, [k, passage]]) => `- \`${id}\` (${where.get(id)}) — ${titre(allCards.get(id))} : ${lien(k)} ; avant : ${lien(wpAvant[id])}. Passages : ${passage}`), "",
    "**Cartes restées sur Wikipédia** (ce qui manque dans la meilleure page lue)", "",
  ];
  for (const [k, ids] of Object.entries(v31c.cibles)) {
    const kept = ids.filter((id) => v31c.conservees[id]);
    out.push(`*${cat[k]}* (${ids.length} ciblées, ${kept.length} restées)`, "", ...kept.map((id) => `- \`${id}\` (${where.get(id)}) — ${titre(allCards.get(id))} : ${v31c.conservees[id]}`), "");
  }
  const byGroup = (g) => nonCibles.filter(([, , gr]) => gr === g);
  const parRegion = new Map();
  for (const [c, w] of nonCibles) { const r = w.split(",")[0]; parRegion.set(r, (parRegion.get(r) || 0) + 1); }
  out.push("**Cartes non analysées (lot V3.1d)**", "",
    `${nonCibles.length} cartes, dont ${nonCibles.filter(([c]) => /^https:\/\/fr\.wikipedia\.org\//.test((sources[c.source] || usedMain[c.source]).url)).length} sourcées par Wikipédia (les autres citent déjà une source institutionnelle, surtout en outre-mer) : ${byGroup("metropole").length} en métropole (${byGroup("metropole").filter(([c, w]) => !w.includes(",")).length} cartes de région, ${byGroup("metropole").filter(([c, w]) => w.includes(",")).length} cartes de département) et ${byGroup("drom").length} en outre-mer. Par région : ${[...parRegion].map(([r, n]) => `${r} ${n}`).join(", ")}.`);
  return out;
}

// « Bilan du lot V3.1d-pilote » (dans le bloc Régions de SOURCES.md).
function bilanV31d() {
  const titre = (c) => (c.type === "recit" ? c.title : "Quiz : " + c.question);
  const lien = (k) => { const s = sources[k] || usedMain[k]; return `[${s.label}](${s.url})`; };
  const pct = (a, b) => (b ? `${(Math.round((a / b) * 1000) / 10).toString().replace(".", ",")} %` : "—");
  const nRep = Object.keys(v31d.remplacees).length, nCib = v31dCibles.length;
  const out = [
    "### Bilan du lot V3.1d-pilote (archives, villes, monuments)", "",
    "Pilote sur 13 départements, un par région métropolitaine. Même règle qu'en V3.1c : une carte ne change de source que si la nouvelle page contient tous ses faits ; aucun texte modifié. Décisions et passages cités : `tools/sources/regions-v31d.mjs`. Pages lues par WebFetch le 16/12/2026.", "",
    `**${nCib} cartes Wikipédia analysées** (les ${v31d.departements.reduce((n, d) => n + (deptCards[d.code] || []).length, 0) - nCib} autres cartes de ces départements citaient déjà une source institutionnelle et n'ont pas été touchées) : ${nRep} remplacées, ${nCib - nRep} restées sur Wikipédia. **Taux de couverture : ${pct(nRep, nCib)}** (seuil de poursuite : 15 % ; sous 10 % : abandon, voir MANQUES.md « V3.1d (abandonné) »).`, "",
    "| Département | Cartes analysées | Cartes remplacées | Cartes restées Wikipédia | Taux |", "|---|---|---|---|---|",
  ];
  for (const d of v31d.departements) {
    const ids = (deptCards[d.code] || []).map((c) => c.id).filter((id) => v31dCibles.includes(id));
    const r = ids.filter((id) => v31d.remplacees[id]).length;
    out.push(`| ${deptName(d.code)} (${d.code}) | ${ids.length} | ${r} | ${ids.length - r} | ${pct(r, ids.length)} |`);
  }
  out.push(`| **Total** | **${nCib}** | **${nRep}** | **${nCib - nRep}** | **${pct(nRep, nCib)}** |`, "");
  const parFam = {};
  for (const [, [k]] of Object.entries(v31d.remplacees)) parFam[v31d.sources[k].famille] = (parFam[v31d.sources[k].famille] || 0) + 1;
  out.push("**Sources utilisées** : " + Object.entries(v31d.familles).map(([f, l]) => `${l} : ${parFam[f] || 0}`).join(" ; ") + ".", "");
  out.push("**Cartes remplacées**", "",
    ...Object.entries(v31d.remplacees).map(([id, [k, passage]]) => `- \`${id}\` (${deptName(id.slice(1).split("-")[0])}) — ${titre(allCards.get(id))} : ${lien(k)} ; avant : ${lien(v31dAvant[id])}. Passages : ${passage}`), "",
    "**Cartes restées sur Wikipédia** (ce qui manque dans les pages lues)", "");
  for (const d of v31d.departements) {
    const ids = (deptCards[d.code] || []).map((c) => c.id).filter((id) => v31d.conservees[id]);
    if (ids.length) out.push(`*${deptName(d.code)} (${d.code})*`, "", ...ids.map((id) => `- \`${id}\` — ${titre(allCards.get(id))} : ${v31d.conservees[id]}`), "");
  }
  out.push("**Écarts relevés** (aucun texte modifié ; voir AUDIT.md, « V3.1d-pilote »)", "",
    ...v31d.divergences.map((x) => `- \`${x.carte}\` — ${x.sujet} : carte « ${x.carte_dit} » ; ${x.source}`), "",
    "**Sources inaccessibles ou sans résultat**", "", ...v31d.inaccessibles.map((x) => `- ${x}`));
  return out;
}

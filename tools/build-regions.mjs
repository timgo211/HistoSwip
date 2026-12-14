// Génère data/regions.json à partir des lots de tools/regions/.
// Usage : node tools/build-regions.mjs
// Vérifie : identifiants uniques, index de réponse, sources existantes.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const dir = path.join(root, "tools/regions");
const read = (p) => JSON.parse(fs.readFileSync(path.join(root, p), "utf8"));
const main = read("data/main.json");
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

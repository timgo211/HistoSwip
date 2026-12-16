// Génère data/personnages.json et la section Personnages de SOURCES.md.
// Usage : node tools/build-personnages.mjs
//
// Entrées :
//  - tools/personnages/fiches-1.mjs, fiches-2.mjs, fiches-3.mjs : le contenu des fiches ;
//  - tools/personnages/portraits.mjs : l'article Wikipédia de chaque personnage ;
//  - tools/personnages/wiki.json : URL canonique des articles (node tools/fetch-portraits.mjs --wiki) ;
//  - tools/personnages/credits.json : crédits des portraits (node tools/fetch-portraits.mjs) ;
//  - tools/sources/personnages-lieux-v31b.mjs : décisions du lot V3.1b (source académique
//    qui remplace Wikipédia quand elle couvre toute la fiche, sinon raison du maintien).
//
// Le script refuse : un identifiant en double, une époque ou un type inconnus, moins de 4 ou
// plus de 6 étapes, une étape sans source, une clé de source inconnue, une bataille ou une
// fiche liée introuvable, une date de frise illisible.
// Portrait : fichier local s'il existe (assets/images/personnages/personnage-<id>.webp),
// sinon l'URL Wikimedia (signalée « à vérifier »), sinon un médaillon SVG (initiales).
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import f1 from "./personnages/fiches-1.mjs";
import f2 from "./personnages/fiches-2.mjs";
import f3 from "./personnages/fiches-3.mjs";
import f4 from "./personnages/fiches-4.mjs";
import portraits from "./personnages/portraits.mjs";
import legendes from "./personnages/legendes.mjs";
import * as v31b from "./sources/personnages-lieux-v31b.mjs";
import * as v33 from "./sources/divergences-v33.mjs";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const read = (f, dflt) => (fs.existsSync(path.join(root, f)) ? JSON.parse(fs.readFileSync(path.join(root, f), "utf8")) : dflt);
const main = read("data/main.json");
const regions = read("data/regions.json");
const bat = read("data/batailles.json");
const wiki = read("tools/personnages/wiki.json", {});
const credits = read("tools/personnages/credits.json", {});

const EPOQUES = ["prehistoire", "antiquite", "moyen-age", "ancien-regime", "revolution-empire", "xixe", "xxe"];
const TYPES = [
  { id: "roi", label: "Roi ou empereur" },
  { id: "reine", label: "Reine ou impératrice" },
  { id: "militaire", label: "Militaire" },
  { id: "politique", label: "Politique" },
  { id: "scientifique", label: "Scientifique" },
  { id: "artiste", label: "Artiste ou écrivain" },
  { id: "resistant", label: "Résistant" },
  { id: "explorateur", label: "Explorateur" },
];

const fiches = [...f1, ...f2, ...f3, ...f4];
// Volume attendu : 30 personnages + 1 figure de la Préhistoire (lot 3), + 3 au lot V5.
const VOLUME = 38; // + 4 au lot V5-suite
const errors = [];
const fail = (id, msg) => errors.push(`${id} : ${msg}`);

// Index des fiches existantes (liens croisés)
const accueil = new Set(main.chapters.flatMap((c) => c.cards.map((x) => x.id)));
const regCards = new Set();
const depts = new Map();
regions.regions.forEach((r) => {
  r.cards.forEach((c) => regCards.add(c.id));
  r.depts.forEach((d) => { depts.set(d.code, d); d.cards.forEach((c) => regCards.add(c.id)); });
});
const regionIds = new Set(regions.regions.filter((r) => r.cards.length || r.depts.length).map((r) => r.id));
function checkLien(id, lien) {
  const k = lien.slice(lien.indexOf("-") + 1);
  if (lien.startsWith("accueil-")) return accueil.has(k);
  if (lien.startsWith("regions-dept-")) return depts.has(k.slice(5)) && depts.get(k.slice(5)).cards.length > 0;
  if (lien.startsWith("regions-")) return regCards.has(k);
  if (lien.startsWith("region-")) return regionIds.has(k);
  return false;
}

// Date de frise : même syntaxe que tools/frise/selection.mjs (AAAA, AAAA-MM, AAAA-MM-JJ, ~ = environ).
const DATE_RE = /^~?-?\d+(?:-\d\d)?(?:-\d\d)?$/;

const ids = new Set();
const out = fiches.map((p, order) => {
  if (ids.has(p.id)) fail(p.id, "identifiant en double");
  ids.add(p.id);
  if (!/^[a-z][a-z0-9-]*$/.test(p.id)) fail(p.id, "identifiant invalide");
  if (!EPOQUES.includes(p.epoque)) fail(p.id, `époque inconnue ${p.epoque}`);
  p.types.forEach((t) => { if (!TYPES.some((x) => x.id === t)) fail(p.id, `type inconnu ${t}`); });
  if (!p.representant && !p.types.length) fail(p.id, "aucun type");
  if (p.etapes.length < 4 || p.etapes.length > 6) fail(p.id, `${p.etapes.length} étapes (4 à 6)`);
  if (!p.resume || p.resume.length > 260) fail(p.id, "résumé absent ou trop long (260 caractères au plus)");
  if (!DATE_RE.test(p.frise[0])) fail(p.id, `date de frise illisible ${p.frise[0]}`);

  // Sources : l'article Wikipédia + les ouvrages de référence
  const pt = portraits.find((x) => x.id === p.id);
  if (!pt) fail(p.id, "absent de tools/personnages/portraits.mjs");
  const w = wiki[p.id] && wiki[p.id].url ? wiki[p.id] : credits[p.id] && credits[p.id].wiki;
  const sources = {};
  if (w && w.url) sources.wp = { label: `« ${w.title} », Wikipédia (fr)`, url: w.url };
  else if (!p.sansWikipedia) fail(p.id, "URL Wikipédia inconnue (lancer node tools/fetch-portraits.mjs --wiki)");
  // Lots V5 : autres sources consultées, citées par clé dans les étapes.
  Object.entries(p.consultees || {}).forEach(([k, s]) => { if (!s.url) fail(p.id, `source consultée sans URL ${k}`); sources[k] = { label: s.label, url: s.url }; });
  if (p.consultees && !p.lot) fail(p.id, "champ consultees réservé aux fiches des lots V5 (champ lot)");
  p.refs.forEach((label, i) => { sources[`ref${i + 1}`] = { label }; });
  // Lot V3.3 : sources ajoutées aux étapes corrigées (tools/sources/divergences-v33.mjs) ;
  // le texte de l'étape doit être exactement le texte corrigé.
  for (const c of v33.corrections.filter((x) => x.ou === `personnages:${p.id}`)) {
    const i = Number(c.champ.match(/^etapes\[(\d+)\]\.texte$/)?.[1]);
    if (!p.etapes[i] || p.etapes[i][1] !== c.apres) fail(p.id, `V3.3 : texte corrigé attendu à l'étape ${i + 1}`);
    c.sourcesAjoutees.forEach((k) => { if (!v33.sources[k]) fail(p.id, `V3.3 : source inconnue ${k}`); sources[k] = { ...v33.sources[k] }; });
  }
  // Lot V3.1b : chaque fiche a une décision ; une fiche remplacée perd Wikipédia,
  // chaque étape cite la source académique qui la couvre (les ouvrages restent).
  const rep = v31b.remplacees[p.id];
  if (!rep && !v31b.conservees[p.id] && !p.lot) fail(p.id, "aucune décision V3.1b (tools/sources/personnages-lieux-v31b.mjs)");
  // Source principale (frise) : Wikipédia, ou la première source consultée s'il n'y a pas d'article.
  let principale = sources.wp ? "wp" : Object.keys(p.consultees || {})[0];
  if (rep) {
    if (rep.etapes.length !== p.etapes.length) fail(p.id, "V3.1b : nombre d'étapes différent de la fiche");
    const cles = [rep.resume[0], ...rep.etapes.map((e) => e[0])];
    cles.forEach((k) => { if (!v31b.sources[k]) fail(p.id, `V3.1b : source inconnue ${k}`); });
    delete sources.wp;
    const nouv = {};
    [...new Set(cles)].forEach((k) => { const { label, url } = v31b.sources[k]; nouv[k] = { label, url }; });
    Object.assign(nouv, sources);
    Object.keys(sources).forEach((k) => delete sources[k]);
    Object.assign(sources, nouv);
    principale = rep.resume[0];
    p = { ...p, etapes: p.etapes.map(([t, x, src], i) => [t, x, [rep.etapes[i][0], ...src.filter((k) => k !== "wp")]]) };
  }
  const etapes = p.etapes.map(([titre, texte, src], i) => {
    if (!titre || !texte) fail(p.id, `étape ${i + 1} incomplète`);
    if (!src || !src.length) fail(p.id, `étape ${i + 1} sans source`);
    (src || []).forEach((k) => { if (!sources[k]) fail(p.id, `étape ${i + 1} : source inconnue ${k}`); });
    return { titre, texte, sources: src };
  });
  // Décision de Tim (V3.1b-suite) : les ouvrages de `refs` n'ont pas été consultés ; ils ne
  // sont plus des sources d'étape mais une bibliographie indicative, affichée à part
  // (« Pour aller plus loin »).
  const bibliographie = p.refs.slice();
  Object.keys(sources).filter((k) => /^ref\d+$/.test(k)).forEach((k) => delete sources[k]);
  etapes.forEach((e) => { e.sources = e.sources.filter((k) => !/^ref\d+$/.test(k)); if (!e.sources.length) fail(p.id, "étape sans source consultée"); });

  const batailles = p.batailles.map(([id, role]) => {
    const b = bat.battles.find((x) => x.id === id);
    if (!b) { fail(p.id, `bataille introuvable ${id}`); return null; }
    return { id, nom: b.name, date: b.date, role };
  }).filter(Boolean);
  const liens = p.fiches.map(([lien, label]) => {
    if (!checkLien(p.id, lien)) fail(p.id, `fiche liée introuvable ${lien}`);
    return { lien, label };
  });

  // Portrait
  const c = credits[p.id];
  const local = `assets/images/personnages/personnage-${p.id}.webp`;
  let portrait;
  if (c && fs.existsSync(path.join(root, local))) {
    portrait = { src: local, largeur: c.width, hauteur: c.height, statut: "local" };
  } else if (c && c.thumb) {
    portrait = { src: c.thumb, statut: "externe" };
  } else {
    portrait = { src: null, statut: "svg" };
  }
  const lg = legendes[p.id] || {};
  if (c) Object.assign(portrait, {
    fichier: c.file, page: c.page, auteur: lg.auteur || (c.author && !/^https?:|provided to Wikimedia|Unknown author/i.test(c.author) ? c.author : "Auteur inconnu"),
    licence: c.license, licenceUrl: c.licenseUrl || null, date: lg.date || c.date || null,
  });
  portrait.alt = lg.alt || null;
  portrait.titre = lg.titre || null;

  return {
    id: p.id, nom: p.nom, nomComplet: p.nomComplet, dates: p.dates, role: p.role,
    ...(p.representant ? { representant: p.representant } : {}),
    epoque: p.epoque, types: p.types, resume: p.resume,
    frise: { date: p.frise[0], affichage: p.frise[1] },
    portrait, etapes, incertitudes: p.incertitudes, sources, bibliographie, principale, batailles, liens, ordre: order, ...(p.lot ? { lot: p.lot } : {}),
  };
});

// Légende affichée sous le portrait : titre court, auteur, date, licence.
out.forEach((p) => {
  const c = p.portrait;
  if (c.statut === "svg") c.legende = "Médaillon : aucune image sous licence libre retenue";
  else c.legende = [c.titre, c.auteur, c.date && !/QS:|\d\d:\d\d/.test(c.date) ? c.date : null].filter(Boolean).join(", ") + ` (${c.licence})`;
  if (!c.alt) errors.push(`${p.id} : texte alternatif du portrait manquant (tools/personnages/legendes.mjs)`);
  delete c.titre;
});

if (out.length !== VOLUME) errors.push(`volume : ${out.length} fiches (${VOLUME} attendues)`);
if (errors.length) {
  console.error("Erreurs :\n - " + errors.join("\n - "));
  process.exit(1);
}

const data = {
  _comment: "Généré par tools/build-personnages.mjs depuis tools/personnages/. Ne pas éditer à la main. Voir README, section Personnages.",
  version: 1,
  types: TYPES,
  personnages: out,
};
fs.writeFileSync(path.join(root, "data/personnages.json"), JSON.stringify(data, null, 1) + "\n");

// Section Personnages de SOURCES.md
const tally = (k) => out.reduce((m, p) => { m[p.portrait.statut] = (m[p.portrait.statut] || 0) + 1; return m; }, {});
const st = tally();
const esc = (s) => String(s || "").replace(/\|/g, "\\|");
const md = ["<!-- personnages:start -->", "## Personnages", "",
  "Généré par `tools/build-personnages.mjs`. Chaque fiche cite, étape par étape, l'article de Wikipédia (fr) du personnage, ou depuis le lot V3.1b la source académique qui couvre toute la fiche, Les ouvrages cités en fin de fiche sont une bibliographie indicative, non consultée (« Pour aller plus loin »), séparée des sources. Les points incertains ou débattus sont signalés sur la fiche.", "",
  `**Portraits** : ${st.local || 0} téléchargés (WEBP dans \`assets/images/personnages/\`), ${st.externe || 0} servis depuis Wikimedia Commons (⚠️ à vérifier), ${st.svg || 0} médaillons SVG. Aucune image générée par IA.`, "",
  "### Crédits photographiques / Personnages", "",
  "| Personnage | Œuvre (fichier Commons) | Auteur | Date | Licence | Fichier |",
  "|---|---|---|---|---|---|",
  ...out.map((p) => {
    const c = p.portrait;
    if (c.statut === "svg") return `| ${esc(p.nom)} | Médaillon SVG (initiales), aucune image libre retenue | — | — | — | — |`;
    return `| ${esc(p.nom)} | [${esc(c.fichier)}](${c.page}) | ${esc(c.auteur)} | ${esc(c.date || "—")} | ${c.licenceUrl ? `[${esc(c.licence)}](${c.licenceUrl})` : esc(c.licence)} | ${c.statut === "local" ? "`" + c.src + "`" : "⚠️ À VÉRIFIER : URL externe"} |`;
  }),
  "", "### Sources des fiches", "",
  ...out.map((p) => `- **${p.nom}** : ${Object.values(p.sources).map((s) => (s.url ? `[${s.label}](${s.url})` : s.label)).join(" ; ")}${p.sources.wp && !p.lot ? " — *Wikipédia : source secondaire, aucune source académique accessible trouvée*" : ""}${p.bibliographie.length ? `<br>*Pour aller plus loin (bibliographie indicative, non consultée)* : ${p.bibliographie.join(" ; ")}` : ""}`),
  ...bilanV31b(),
  ...bilanV5(),
  "<!-- personnages:end -->"];
function bilanV5() {
  const v5 = out.filter((p) => p.lot);
  if (!v5.length) return [];
  return ["", "### Lots V5 (fiches ajoutées le 15/12/2026)", "",
    "Ces fiches n'ont pas de décision V3.1b : elles sont sourcées dès leur création. Chaque étape cite les pages lues (Wikipédia par l'API MediaWiki, les autres par WebFetch, le 15/12/2026). Les divergences entre sources sont signalées sur la fiche (« Points incertains ») et dans AUDIT.md.", "",
    ...v5.map((p) => `- **${p.nom}** (${p.lot}) : ${Object.values(p.sources).map((s) => `[${s.label}](${s.url})`).join(" ; ")}`)];
}
function bilanV31b() {
  const rem = out.filter((p) => v31b.remplacees[p.id]);
  const cons = out.filter((p) => p.sources.wp && v31b.conservees[p.id]);
  const nbEt = Object.values(v31b.conservees).reduce((n, c) => n + Object.keys(c.couvertes || {}).length, 0);
  const lien = (s) => (s.url ? `[${s.label}](${s.url})` : s.label);
  return ["", "### Bilan du lot V3.1b (Personnages)", "",
    "Règle : une fiche ne change de source que si la nouvelle page contient tous ses faits (résumé et chaque étape). Aucun texte n'a été modifié. Décisions et passages cités : `tools/sources/personnages-lieux-v31b.mjs`. Les liens institutionnels et Larousse sont « non testables » depuis l'environnement de test (proxy), mais lus en entier par WebFetch le 14/12/2026.", "",
    "| Personnages | Fiches | Remplacées | Restées sur Wikipédia | Étapes couvertes dans les fiches restées |", "|---|---|---|---|---|",
    `| Personnages | ${out.filter((p) => !p.lot).length} | ${rem.length} | ${cons.length} | ${nbEt} |`, "",
    "**Fiches remplacées**", "",
    ...rem.map((p) => `- **${p.nom}** : ${Object.entries(p.sources).filter(([k]) => !/^ref\d/.test(k)).map(([, s]) => lien(s)).join(" ; ")}`), "",
    "**Fiches restées sur Wikipédia** (Wikipédia — source secondaire, aucune source académique accessible trouvée qui couvre toute la fiche)", "",
    ...cons.map((p) => {
      const c = v31b.conservees[p.id];
      const pages = (v31b.consultees[p.id] || []).map(lien).join(" ; ");
      const et = Object.keys(c.couvertes || {});
      return `- **${p.nom}** : ${c.raison}${et.length ? ` Étape${et.length > 1 ? "s" : ""} couverte${et.length > 1 ? "s" : ""} : ${et.join(", ")}.` : ""} Pages lues : ${pages}.`;
    }), "",
    "**Lieux de mémoire** : " + v31b.lieux.raison, ""];
}
const sp = path.join(root, "SOURCES.md");
let src = fs.readFileSync(sp, "utf8");
const block = md.join("\n");
if (src.includes("<!-- personnages:start -->")) src = src.replace(/<!-- personnages:start -->[\s\S]*<!-- personnages:end -->/, block);
else src = src.replace(/\s*$/, "\n\n" + block + "\n");
fs.writeFileSync(sp, src);

// Service worker : portraits locaux dans ASSETS, portraits externes dans EXTERNAL.
const swp = path.join(root, "sw.js");
let sw = fs.readFileSync(swp, "utf8");
const list = (st, ind) => out.filter((p) => p.portrait.statut === st).map((p) => `${ind}"${p.portrait.src}",`).join("\n");
sw = sw.replace(/( *)\/\/ personnages:start[^\n]*\n[\s\S]*?( *)\/\/ personnages:end/, (m, a, b2) => `${a}// personnages:start (généré par tools/build-personnages.mjs)\n${list("local", a)}${list("local", a) ? "\n" : ""}${b2}// personnages:end`);
sw = sw.replace(/( *)\/\/ externes:start\n[\s\S]*?( *)\/\/ externes:end/, (m, a, b2) => `${a}// externes:start\n${list("externe", a)}${list("externe", a) ? "\n" : ""}${b2}// externes:end`);
fs.writeFileSync(swp, sw);

// Accueil : nombre affiché sur la tuile « Explorer » (id explore-pe-sub), calculé depuis les données.
const ip = path.join(root, "index.html");
const html = fs.readFileSync(ip, "utf8");
const html2 = html.replace(/(<small id="explore-pe-sub">)\d+ fiches/, `$1${out.length} fiches`);
if (html2 === html && !html.includes(`<small id="explore-pe-sub">${out.length} fiches`)) { console.error("index.html : tuile explore-pe-sub introuvable"); process.exit(1); }
fs.writeFileSync(ip, html2);

const nEp = out.reduce((m, p) => { m[p.epoque] = (m[p.epoque] || 0) + 1; return m; }, {});
console.log(`${out.length} fiches · portraits ${JSON.stringify(st)} · époques ${JSON.stringify(nEp)}`);

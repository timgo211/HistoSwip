// Vérifie qu'aucun texte affiché n'a changé par rapport à une révision git, sauf les
// corrections tracées dans tools/sources/divergences-v33.mjs et divergences-v33-suite.mjs
// (chacune appuyée sur 2 sources).
// Usage : node tools/verif-textes.mjs [réf]   (réf par défaut : origin/main)
// Compare toutes les chaînes de data/main.json, regions.json, personnages.json, lieux.json,
// batailles.json et frise.json, hors champs de source (label, url, source, sources…).
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import * as v33 from "./sources/divergences-v33.mjs";
import * as v33s from "./sources/divergences-v33-suite.mjs";
import * as v43 from "./sources/divergences-v43.mjs";
import * as v7s from "./sources/dates-v7-suite.mjs";
import * as v7t from "./sources/corrections-v7-ter.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const ref = process.argv[2] || "origin/main";
const FILES = ["main", "regions", "personnages", "lieux", "batailles", "frise"].map((f) => `data/${f}.json`);
const SKIP = new Set(["sources", "source", "label", "url", "principale", "_comment", "bibliographie", "portrait", "src", "fiche", "cle", "datesSources"]);

// Aplatit un JSON en { chemin: texte } ; les éléments de tableau qui ont un id sont repérés par cet id.
function flat(x, p = "", out = {}) {
  if (typeof x === "string") out[p] = x;
  else if (Array.isArray(x)) x.forEach((v, i) => flat(v, `${p}[${v && typeof v === "object" && v.id ? v.id : i}]`, out));
  else if (x && typeof x === "object") for (const [k, v] of Object.entries(x)) if (!SKIP.has(k)) flat(v, p ? `${p}.${k}` : k, out);
  return out;
}

const allowed = new Map([...v33.corrections, ...v33s.corrections, ...v43.corrections].map((c) => [c.avant, c]));
const decided = new Map([...v33.decisions, ...v33s.decisions, ...v43.decisions].map((d) => [d.id, d]));
const changes = [], errors = [], ajouts = [], ajoutsV7 = [], datesV7s = [], corrV7t = [], ajoutsV7q = [];
const FRISE_EV = JSON.parse(fs.readFileSync(path.join(root, "data/frise.json"), "utf8")).evenements;
const friseOk = (k, v) => {
  const id = k.match(/^lieux\[([^\]]+)\]/)[1], ev = FRISE_EV.find((e) => e.id === `li-${id}`);
  return !!ev && (k.endsWith(".id") ? v === ev.id : v === ev.date_affichage);
};
// Lot V7-ter : textes corrigés ou complétés (tools/sources/corrections-v7-ter.mjs), repérés par
// leur chemin exact ; décision à 2 sources au moins.
const v7tOk = (k, avant, apres) => v7t.corrections.some((c) => {
  const d = v7t.decisions.find((x) => x.id === c.decision);
  return k === c.chemin && c.avant === avant && c.apres === apres && d && d.preuves.length >= 2;
});
// Lot V7-suite : lignes `dates` des fiches Lieux corrigées (2 sources) ou à deux valeurs
// (tools/sources/dates-v7-suite.mjs) ; seules ces modifications sont permises sur ce champ.
const v7sDecided = new Map(v7s.decisions.map((d) => [d.id, d]));
const v7sOk = (k, avant, apres) => v7s.corrections.some((c) => {
  const d = v7sDecided.get(c.decision);
  return k === `lieux[${c.ou.slice(6)}].dates` && c.avant === avant && c.apres === apres && d && ["corrigée", "deux valeurs"].includes(d.verdict) && d.preuves.length >= 2;
});
// Lots V5 : un contenu entièrement nouveau (élément de tableau repéré par un id absent de la
// révision de référence) n'est pas une modification : il est compté à part, comme ajout.
const itemOf = (k) => (k.match(/^[^\[]*\[[^\]]+\]/) || [null])[0];
for (const f of FILES) {
  const before = flat(JSON.parse(execFileSync("git", ["show", `${ref}:${f}`], { cwd: root, encoding: "utf8", maxBuffer: 64 << 20 })));
  const after = flat(JSON.parse(fs.readFileSync(path.join(root, f), "utf8")));
  const itemsBefore = new Set(Object.keys(before).map(itemOf).filter(Boolean));
  for (const k of new Set([...Object.keys(before), ...Object.keys(after)])) {
    if (before[k] === after[k]) continue;
    if (before[k] === undefined && itemOf(k) && !itemsBefore.has(itemOf(k))) { ajouts.push(itemOf(k)); continue; }
    // Lot V7 : champ `construction` ajouté aux fiches Lieux (tools/sources/construction-v7.mjs).
    // Seul l'ajout est permis : un texte V7 déjà présent dans la référence et modifié reste une erreur.
    if (f === "data/lieux.json" && before[k] === undefined && /^lieux\[[^\]]+\]\.construction\./.test(k)) { ajoutsV7.push(k); continue; }
    // Lot V7-quinquies : champ friseLien ajouté aux fiches Lieux, recopié de l'événement de la frise.
    if (f === "data/lieux.json" && before[k] === undefined && /^lieux\[[^\]]+\]\.friseLien\.(id|affichage)$/.test(k) && friseOk(k, after[k])) { ajoutsV7q.push(k); continue; }
    if (v7tOk(k, before[k], after[k])) { corrV7t.push(`${f} ${k}\n    avant : ${before[k]}\n    après : ${after[k]}`); continue; }
    if (f === "data/lieux.json" && v7sOk(k, before[k], after[k])) { datesV7s.push(`${k}\n    avant : ${before[k]}\n    après : ${after[k]}`); continue; }
    const c = allowed.get(before[k]);
    const d = c && decided.get(c.decision);
    const ok = c && (c.apres === after[k] || (f === "data/frise.json" && c.frise === after[k])) && d && d.verdict === "corrigée" && d.preuves.length >= 2;
    (ok ? changes : errors).push(`${f} ${k}\n    avant : ${before[k] ?? "(absent)"}\n    après : ${after[k] ?? "(absent)"}${ok ? `\n    ${c.decision} : ${d.preuves.length} sources` : ""}`);
  }
}
const nouveaux = [...new Set(ajouts)];
console.log(`Contenus ajoutés (${nouveaux.length}) : ${nouveaux.join(", ") || "aucun"}`);
console.log(`Lot V7-quinquies : liens « Voir dans la frise » ajoutés aux fiches Lieux, recopiés de la frise (${ajoutsV7q.length} champs, ${new Set(ajoutsV7q.map(itemOf)).size} fiches)`);
console.log(`Lot V7 : textes ajoutés au champ construction des Lieux (${ajoutsV7.length}), dans ${new Set(ajoutsV7.map(itemOf)).size} fiches`);
console.log(`Lot V7-suite : lignes de dates modifiées et tracées (${datesV7s.length}) :\n${datesV7s.map((x) => "  " + x).join("\n") || "  aucune"}`);
console.log(`Lot V7-ter : textes corrigés ou complétés et tracés (${corrV7t.length}) :\n${corrV7t.map((x) => "  " + x).join("\n") || "  aucun"}`);
console.log(`Textes modifiés et tracés (${changes.length}) :\n${changes.map((x) => "  " + x).join("\n") || "  aucun"}`);
if (errors.length) { console.error(`Textes modifiés SANS correction tracée (${errors.length}) :\n${errors.map((x) => "  " + x).join("\n")}`); process.exit(1); }
console.log("OK : aucun autre texte modifié.");

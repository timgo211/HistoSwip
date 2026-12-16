// Export de tous les contenus de HistoSwip pour une relecture humaine (V4.3, ex-A4).
// Usage : node tools/audit-contenu.mjs
// Écrit tools/relecture/contenus.json (lu par tools/relecture.html) et tools/relecture/contenus.csv
// (tableur : séparateur « ; », UTF-8 avec BOM pour Excel).
//
// Une ligne par contenu affiché : carte de l'Accueil, carte des Régions, étape de bataille,
// étape d'une fiche Personnage ou Lieu. Pour chacune : identifiant, onglet, titre, texte complet
// (pour un quiz : question, réponses, bonne réponse, explication), sources (libellé et URL), et,
// quand un lot de sourcing l'a relevé, le passage de la source qui couvre le contenu
// (tools/sources/*.mjs, citations relues mot pour mot) ou la raison pour laquelle le contenu est
// resté sur Wikipédia. Rien n'est inventé : sans passage relevé, la colonne est vide et le
// relecteur compare lui-même avec la page de la source.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as acc from "./sources/accueil-v31.mjs";
import * as reg from "./sources/regions-v31c.mjs";
import * as reg31d from "./sources/regions-v31d.mjs";
import * as bat from "./sources/batailles-v31.mjs";
import * as pl from "./sources/personnages-lieux-v31b.mjs";
import * as li from "./sources/lieux-v31b-suite.mjs";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const read = (f) => JSON.parse(fs.readFileSync(path.join(root, f), "utf8"));
const MAIN = read("data/main.json");
const REG = read("data/regions.json");
const BAT = read("data/batailles.json");
const PERS = read("data/personnages.json");
const LIEUX = read("data/lieux.json");
const LETTRES = ["A", "B", "C", "D"];

const rows = [];
const src = (dict, keys) => (keys || []).filter((k) => dict[k]).map((k) => ({ cle: k, label: dict[k].label, url: dict[k].url || "" }));
const isWp = (s) => s.length > 0 && s.every((x) => /wikipedia\.org/.test(x.url));
function texteCarte(c) {
  if (c.type === "quiz") {
    return `${c.question}\n${c.choices.map((x, i) => `${LETTRES[i]}. ${x}${i === c.answer ? " (bonne réponse)" : ""}`).join("\n")}\nExplication : ${c.explanation}`;
  }
  return c.text;
}
function add(r) {
  rows.push({
    id: r.id, onglet: r.onglet, fiche: r.fiche || "", titre: r.titre, date: r.date || "", texte: r.texte,
    sources: r.sources, statut: r.statut, passage: r.passage || "", note: r.note || "",
  });
}
function statutDe(sources, passage) {
  if (passage) return "couvert par une source académique (passage relevé)";
  return isWp(sources) ? "Wikipédia seule" : "source non encyclopédique ou mixte";
}

/* Accueil */
for (const ch of MAIN.chapters) for (const c of ch.cards) {
  const s = src(MAIN.sources, [c.source]);
  const rep = acc.remplacements[c.id];
  add({ id: c.id, onglet: "Accueil", fiche: ch.title, titre: c.title || c.question, date: c.date, texte: texteCarte(c), sources: s,
    passage: rep ? rep[1] : "", note: acc.conservees[c.id] ? `Restée sur Wikipédia : ${acc.conservees[c.id]}` : "", statut: statutDe(s, rep && rep[1]) });
}

/* Régions (cartes de région et de département) */
for (const r of REG.regions) {
  const lots = [[r.name, r.cards], ...(r.depts || []).map((d) => [`${d.name} (${d.code})`, d.cards || []])];
  for (const [where, cards] of lots) for (const c of cards) {
    const s = src(REG.sources, [c.source]);
    const rep = reg.remplacees[c.id] || reg31d.remplacees[c.id];
    const kept = reg.conservees[c.id] || reg31d.conservees[c.id];
    add({ id: c.id, onglet: "Régions", fiche: `${r.name} · ${where}`, titre: c.title || c.question, date: c.date, texte: texteCarte(c), sources: s,
      passage: rep ? rep[1] : "", note: kept ? `Restée sur Wikipédia : ${kept}` : "", statut: statutDe(s, rep && rep[1]) });
  }
}

/* Batailles : une ligne par étape du récit */
for (const b of BAT.battles) b.steps.forEach((st, i) => {
  const s = src(BAT.sources, st.sources);
  add({ id: `bataille:${b.id}:${i + 1}`, onglet: "Batailles", fiche: b.name, titre: st.title, date: b.date, texte: st.text, sources: s,
    note: bat.etapesConservees[b.id] ? `Étapes restées sur Wikipédia : ${bat.etapesConservees[b.id]}` : "", statut: isWp(s) ? "Wikipédia seule" : "plusieurs sources (dont académique)" });
});

/* Personnages et Lieux : une ligne par étape */
function fiches(list, onglet, rempl, cons, consultees) {
  for (const f of list) f.etapes.forEach((e, i) => {
    const s = src(f.sources, e.sources);
    const r = rempl[f.id];
    const covered = cons[f.id] && cons[f.id].couvertes && cons[f.id].couvertes[i + 1];
    const pass = (r && r.etapes && r.etapes[i] && r.etapes[i][1]) || covered || "";
    // Étape couverte dans une fiche restée sur Wikipédia : le passage vient de la première page consultée.
    const page = covered && consultees[f.id] && consultees[f.id][0];
    const note = cons[f.id] ? `Fiche restée sur Wikipédia : ${cons[f.id].raison}${page ? ` Cette étape est couverte par ${page.label} (${page.url}) : passage ci-contre ; la fiche entière ne l'est pas.` : ""}` : "";
    add({ id: `${onglet === "Lieux" ? "lieu" : "personnage"}:${f.id}:${i + 1}`, onglet, fiche: f.nom, titre: e.titre, texte: e.texte, sources: s, passage: pass, note,
      statut: page ? "Wikipédia (étape couverte par une source académique, passage relevé)" : statutDe(s, pass) });
  });
}
fiches(PERS.personnages, "Personnages", pl.remplacees, pl.conservees, pl.consultees);
fiches(LIEUX.lieux, "Lieux", li.remplacees, li.conservees, li.consultees);

/* Sorties */
const outDir = path.join(root, "tools", "relecture");
fs.mkdirSync(outDir, { recursive: true });
const meta = { genere: new Date().toISOString().slice(0, 10), total: rows.length,
  parOnglet: rows.reduce((o, r) => ((o[r.onglet] = (o[r.onglet] || 0) + 1), o), {}),
  avecPassage: rows.filter((r) => r.passage).length };
fs.writeFileSync(path.join(outDir, "contenus.json"), JSON.stringify({ _comment: "Généré par tools/audit-contenu.mjs : ne pas modifier à la main.", ...meta, contenus: rows }, null, 1) + "\n");
const cell = (v) => `"${String(v).replace(/"/g, '""')}"`;
const head = ["id", "onglet", "fiche", "titre", "date", "texte", "sources", "urls", "statut", "passage couvrant (relevé)", "note", "verdict (✓ / ✗ / ?)", "commentaire"];
const csv = [head.map(cell).join(";"), ...rows.map((r) => [r.id, r.onglet, r.fiche, r.titre, r.date, r.texte, r.sources.map((s) => s.label).join(" | "), r.sources.map((s) => s.url).join(" | "), r.statut, r.passage, r.note, "", ""].map(cell).join(";"))].join("\r\n");
fs.writeFileSync(path.join(outDir, "contenus.csv"), "﻿" + csv + "\r\n");
console.log(`${rows.length} contenus exportés (${Object.entries(meta.parOnglet).map(([k, v]) => `${k} ${v}`).join(", ")}), dont ${meta.avecPassage} avec un passage de source relevé.`);
console.log("→ tools/relecture/contenus.json et tools/relecture/contenus.csv");

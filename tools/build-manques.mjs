// Met à jour MANQUES.md : section 4 (« Fiches restées sur Wikipédia », entre <!-- wp:start -->
// et <!-- wp:end -->) recalculée depuis data/*.json, puis compteurs du résumé (total, priorités,
// statuts) recalculés sur tous les tableaux du fichier. Les autres sections sont écrites à la main.
// Usage : node tools/build-manques.mjs   (après les autres générateurs)
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const read = (f) => JSON.parse(fs.readFileSync(path.join(root, f), "utf8"));
const isWp = (u) => /^https:\/\/fr\.wikipedia\.org\//.test(u || "");
const main = read("data/main.json"), bat = read("data/batailles.json"), frise = read("data/frise.json");
const pers = read("data/personnages.json"), lieux = read("data/lieux.json"), reg = read("data/regions.json");
const v31c = await import(pathToFileURL(path.join(root, "tools/sources/regions-v31c.mjs")));
const v31d = await import(pathToFileURL(path.join(root, "tools/sources/regions-v31d.mjs")));
const v33 = await import(pathToFileURL(path.join(root, "tools/sources/divergences-v33.mjs")));
const v33s = await import(pathToFileURL(path.join(root, "tools/sources/divergences-v33-suite.mjs")));
const v43 = await import(pathToFileURL(path.join(root, "tools/sources/divergences-v43.mjs")));

const acc = main.chapters.flatMap((c) => c.cards);
const accWp = acc.filter((c) => isWp(main.sources[c.source]?.url)).length;
const steps = bat.battles.flatMap((b) => b.steps);
const stepsWp = steps.filter((s) => s.sources.every((k) => isWp(bat.sources[k].url))).length;
const ev = frise.evenements, evWp = ev.filter((e) => isWp(e.source?.url)).length;
const P = pers.personnages || pers, L = lieux.lieux || lieux;
// Les fiches des lots V5 citent d'autres sources consultées en plus de Wikipédia (ou pas de Wikipédia) : comptées à part.
const P0 = P.filter((p) => !p.lot), L0 = L.filter((l) => !l.lot);
const pWp = P0.filter((p) => p.sources.wp).length, lWp = L0.filter((l) => l.sources.wp).length;
const pLot = P.length - P0.length, lLot = L.length - L0.length;
const lotNote = (n) => !n ? "" : n === 1 ? " La fiche ajoutée par le lot V5 n'est pas comptée : elle cite au moins une source consultée autre que Wikipédia." : ` Les ${n} fiches ajoutées par les lots V5 ne sont pas comptées : elles citent au moins une source consultée autre que Wikipédia.`;
const rc = reg.regions.flatMap((r) => [...r.cards, ...r.depts.flatMap((d) => d.cards)]);
const rcWp = rc.filter((c) => isWp(reg.sources[c.source]?.url));
const cibles = new Set(Object.values(v31c.cibles).flat());
const rcCibWp = rcWp.filter((c) => cibles.has(c.id)).length;
// Lot V3.1d-pilote : cartes Wikipédia (avant le lot) des 13 départements pilotes.
const pilotes = new Set(Object.keys(v31d.remplacees).concat(Object.keys(v31d.conservees)));
const rcPilWp = rcWp.filter((c) => pilotes.has(c.id)).length;
const rcPilSeulWp = rcWp.filter((c) => pilotes.has(c.id) && !cibles.has(c.id)).length; // hors cartes déjà ciblées en V3.1c

// V4.3 : MANQUES.md ne garde que ce qui n'a pas pu être traité, avec la colonne « Traitement tenté ».
const T = "Recherche de sources carte par carte (lots V3.1, V3.1b, V3.1b-suite, V3.1c) : aucune source académique accessible ne couvre tous les faits ; liste exacte dans tools/relecture/contenus.csv.";
const rows = [
  ["W1", `Accueil : ${accWp} cartes sur ${acc.length} sourcées par Wikipédia seule (raison pour chacune : SOURCES.md, bilan V3.1).`, "Accueil", "moyenne", "hors de portée", T],
  ["W2", `Batailles : ${stepsWp} étapes sur ${steps.length} (${bat.battles.length} batailles) sourcées par Wikipédia seule (SOURCES.md, bilan V3.1).`, "Batailles", "moyenne", "hors de portée", T],
  ["W3", `Frise : ${evWp} événements sur ${ev.length} reprennent une source Wikipédia ; ils suivent automatiquement la source de leur carte ou fiche.`, "Frise", "basse", "hors de portée", "Suit W1, W2, W4 à W8 : aucun traitement propre à la Frise."],
  ["W4", `Personnages : ${pWp} fiches sur ${P0.length} restées sur Wikipédia (SOURCES.md, bilan V3.1b).${lotNote(pLot)}`, "Personnages", "moyenne", "hors de portée", T],
  ["W5", `Lieux de mémoire : ${lWp} fiches sur ${L0.length} restées sur Wikipédia (SOURCES.md, bilan V3.1b-suite).${lotNote(lLot)}`, "Lieux", "moyenne", "hors de portée", T + " V4.3 : 11 fiches comparées de nouveau pour les divergences, Lascaux comparée à la page de la DRAC (S5)."],
  ["W6", `Régions, cartes ciblées par la V3.1c : ${rcCibWp} sur ${cibles.size} restées sur Wikipédia (SOURCES.md, « Bilan du lot V3.1c »).`, "Régions", "moyenne", "hors de portée", T],
  ["W7", `Régions, cartes non analysées : ${rcWp.length - rcCibWp - rcPilSeulWp} sur ${rc.length} restées sur Wikipédia (voir A5).`, "Régions", "moyenne", "hors de portée", "Jamais analysées carte par carte : le pilote V3.1d (W8) n'a couvert que 9,7 % des cartes testées, sous le seuil de 10 % ; extension abandonnée (section 7)."],
  ["W8", `Régions, pilote V3.1d (13 départements) : ${rcPilWp} cartes sur ${pilotes.size} restées sur Wikipédia (SOURCES.md, « Bilan du lot V3.1d-pilote »).`, "Régions", "basse", "hors de portée", "V3.1d-pilote, 16/12/2026 : sites de villes, POP / Mérimée, archives, sites institutionnels et Larousse lus département par département ; ce qui manque pour chaque carte est dans tools/sources/regions-v31d.mjs."],
];
const table = ["| Id | Description | Onglet(s) | Priorité | Statut | Traitement tenté |", "|---|---|---|---|---|---|", ...rows.map((r) => `| ${r.join(" | ")} |`)];

const fp = path.join(root, "MANQUES.md");
let md = fs.readFileSync(fp, "utf8");
md = md.replace(/<!-- wp:start -->[\s\S]*<!-- wp:end -->/, ["<!-- wp:start -->", ...table, "<!-- wp:end -->"].join("\n"));

// Compteurs : chaque ligne de tableau dont la 1re cellule est un identifiant (C1, D1, S1, W1, P1, A1).
const items = md.split("\n").filter((l) => /^\| [CDSWPA]\d+ \|/.test(l)).map((l) => l.split("|").map((c) => c.trim()));
const ids = items.map((c) => c[1]);
if (new Set(ids).size !== ids.length) { console.error("MANQUES.md : identifiant en double"); process.exit(1); }
const count = (re) => items.filter((c) => re.test(c[5])).length;
const pr = { haute: items.filter((c) => c[4] === "haute").length, moyenne: items.filter((c) => c[4] === "moyenne").length, basse: items.filter((c) => c[4] === "basse").length };
const st = { tim: count(/^à faire par Tim$/), hors: count(/^hors de portée$/), accepte: count(/^accepté tel quel \(pas de consensus\)$/) };
if (pr.haute + pr.moyenne + pr.basse !== items.length || st.tim + st.hors + st.accepte !== items.length) {
  console.error("MANQUES.md : priorité ou statut manquant ou inconnu sur une ligne (statuts : à faire par Tim, hors de portée, accepté tel quel (pas de consensus))"); process.exit(1);
}
const sansTraitement = items.filter((c) => !c[6] || c[6].length < 20).map((c) => c[1]);
if (sansTraitement.length) { console.error(`MANQUES.md : « Traitement tenté » vide pour ${sansTraitement.join(", ")}`); process.exit(1); }
md = md.replace(/^- \*\*.*éléments restants\*\* :.*$/m, `- **${items.length} éléments restants** : ${pr.haute} priorité haute, ${pr.moyenne} moyenne, ${pr.basse} basse.`)
  .replace(/^- Statuts :.*$/m, `- Statuts : ${st.tim} à faire par Tim, ${st.hors} hors de portée, ${st.accepte} acceptés tels quels (pas de consensus).`);
// Divergences traitées : une divergence corrigée ou confirmée sort de MANQUES.md (trace dans
// AUDIT.md, « V4.3 — Items de MANQUES.md traités ») ; une divergence sans consensus y reste.
// La décision la plus récente l'emporte (V4.3 > V3.3-suite > V3.3).
const audit = fs.readFileSync(path.join(root, "AUDIT.md"), "utf8");
const traites = (audit.split("## V4.3 — Items de MANQUES.md traités")[1] || "").split(/\n## /)[0];
const attendus = new Map([...v33.decisions, ...v33s.decisions, ...v33s.nuances.map((n) => ({ id: n.id, statut: "accepté tel quel (divergence documentée)" })), ...v43.decisions].map((d) => [d.id, d]));
for (const d of attendus.values()) {
  const row = items.find((c) => c[1] === d.id);
  const resolu = /^résolu/.test(d.statut) || d.statut === "accepté tel quel (divergence documentée)";
  if (row && resolu) { console.error(`MANQUES.md : ${d.id} est traité (${d.statut}) et doit sortir du fichier`); process.exit(1); }
  if (!row && !new RegExp(`\\b${d.id}\\b`).test(traites)) { console.error(`AUDIT.md : ${d.id} sorti de MANQUES.md sans trace dans « V4.3 — Items de MANQUES.md traités »`); process.exit(1); }
}
// Tout identifiant de l'ancien MANQUES.md (82 éléments) doit être soit encore ici, soit tracé dans AUDIT.md.
const anciens = [..."C".repeat(8)].map((_, i) => `C${i + 1}`).concat(Array.from({ length: 27 }, (_, i) => `D${i + 1}`), Array.from({ length: 11 }, (_, i) => `S${i + 1}`),
  Array.from({ length: 7 }, (_, i) => `W${i + 1}`), Array.from({ length: 8 }, (_, i) => `P${i + 1}`), Array.from({ length: 21 }, (_, i) => `A${i + 1}`));
const perdus = anciens.filter((id) => !items.some((c) => c[1] === id) && !new RegExp(`\\b${id}\\b`).test(traites));
if (perdus.length) { console.error(`MANQUES.md : éléments sortis sans trace dans AUDIT.md : ${perdus.join(", ")}`); process.exit(1); }
md = md.replace(/: \d+ sont résolus ou contournés/, `: ${anciens.filter((id) => !items.some((c) => c[1] === id)).length} sont résolus ou contournés`);
fs.writeFileSync(fp, md);

// SOURCES.md : bilan du lot V3.3, entre <!-- v33:start --> et <!-- v33:end -->.
const lien = (k) => `[${v33.sources[k].label}](${v33.sources[k].url})`;
const V = { "corrigée": "corrigée", "maintenue": "maintenue (fiche confirmée)", "acceptée": "acceptée telle quelle (pas de consensus)" };
const sb = ["<!-- v33:start -->", "## Lot V3.3 — Divergences tranchées", "",
  "Généré par `node tools/build-manques.mjs` à partir de `tools/sources/divergences-v33.mjs`. Règle : une fiche n'est corrigée que si 2 sources indépendantes confirment la nouvelle valeur ; elle est maintenue si 2 sources indépendantes la confirment ; sinon elle reste inchangée. `node tools/verif-textes.mjs` vérifie qu'aucun autre texte n'a changé. Pages lues le 15/12/2026.", ""];
for (const d of v33.decisions) {
  const corr = v33.corrections.filter((c) => c.decision === d.id);
  sb.push(`### ${d.id} — ${d.sujet} : ${V[d.verdict]}`, "", `- Concerne : ${d.ou.map((x) => "`" + x + "`").join(", ")}. Fiche : ${d.fiche} Divergence : ${d.divergente}`,
    ...d.preuves.map(([k, passage]) => `- ${lien(k)} : ${passage}`), `- Décision : ${d.raison}`,
    ...corr.map((c) => `- Texte corrigé (\`${c.ou}\`) : « ${c.avant} » devient « ${c.apres} »${c.sourcesAjoutees ? ` Sources ajoutées à l'étape : ${c.sourcesAjoutees.map(lien).join(" ; ")}.` : ""}${c.source ? ` Nouvelle source de la carte : ${lien(c.source.apres)}.` : ""}`), "");
}
sb.push("<!-- v33:end -->");

// SOURCES.md : bilan du lot V3.3-suite et divergences non tranchées (<!-- v33s:start --> … <!-- v33s:end -->).
const S2 = { ...v33.sources, ...v33s.sources };
const lien2 = (k) => `[${S2[k].label}](${S2[k].url})`;
const sb2 = ["<!-- v33s:start -->", "## Bilan V3.3-suite — Divergences tranchées", "",
  "Généré par `node tools/build-manques.mjs` à partir de `tools/sources/divergences-v33-suite.mjs`. Même règle que la V3.3 : 2 sources indépendantes, lues, pour corriger ou confirmer. Une valeur proposée qu'aucune page lue ne confirme n'est pas appliquée. Pages lues le 15/12/2026.", ""];
for (const d of v33s.decisions) {
  const corr = v33s.corrections.filter((c) => c.decision === d.id);
  sb2.push(`### ${d.id} — ${d.sujet} : ${V[d.verdict]}`, "", `- Concerne : ${d.ou.map((x) => "`" + x + "`").join(", ")}. Fiche : ${d.fiche} Divergence : ${d.divergente}`,
    ...d.preuves.map(([k, passage]) => `- ${lien2(k)} : ${passage}`), `- Décision : ${d.raison}`,
    ...corr.map((c) => `- Texte corrigé (\`${c.ou}\`, ${c.champ}) : « ${c.avant} » devient « ${c.apres} »${c.sourcesAjoutees ? ` Sources ajoutées à l'étape : ${c.sourcesAjoutees.map(lien2).join(" ; ")}.` : " La carte garde sa source."}`), "");
}
sb2.push("## Divergences non tranchées (documentées, textes inchangés)", "",
  "Ces divergences ne sont **pas** des corrections : aucun texte n'a changé. Elles documentent les deux valeurs en présence.", "");
for (const n of v33s.nuances) sb2.push(`- **${n.id} — ${n.sujet}** (\`${n.ou}\`) : ${n.texte} Sources proposées, non lues ici : ${n.nonLues}.`);
sb2.push("", "<!-- v33s:end -->");
const blk2 = sb2.join("\n");
const sp = path.join(root, "SOURCES.md");
let smd = fs.readFileSync(sp, "utf8");
const blk = sb.join("\n");
smd = /<!-- v33:start -->[\s\S]*<!-- v33:end -->/.test(smd) ? smd.replace(/<!-- v33:start -->[\s\S]*<!-- v33:end -->/, blk) : smd.replace("<!-- accueil:start -->", blk + "\n\n<!-- accueil:start -->");
smd = /<!-- v33s:start -->[\s\S]*<!-- v33s:end -->/.test(smd) ? smd.replace(/<!-- v33s:start -->[\s\S]*<!-- v33s:end -->/, blk2) : smd.replace("<!-- v33:start -->", blk2 + "\n\n<!-- v33:start -->");
// SOURCES.md : bilan du lot V4.3 (<!-- v43:start --> … <!-- v43:end -->), avant celui de la V3.3-suite.
const S3 = { ...v33.sources, ...v33s.sources, ...v43.sources };
const lien3 = (k) => `[${S3[k].label}](${S3[k].url})`;
const V3 = { ...V, "acceptée": "acceptée telle quelle" };
const sb3 = ["<!-- v43:start -->", "## Bilan V4.3 — Divergences restantes de MANQUES.md", "",
  "Généré par `node tools/build-manques.mjs` à partir de `tools/sources/divergences-v43.mjs`. Règle de ce lot : 2 sources indépendantes confirment la fiche → maintenue ; 2 sources confirment l'autre valeur → corrigée ; sinon correction seulement si une source fiable et récente tranche (marquée ⚠️), à défaut divergence documentée. Pages lues le 15/12/2026.", ""];
for (const d of v43.decisions) {
  const corr = v43.corrections.filter((c) => c.decision === d.id);
  sb3.push(`### ${d.id} — ${d.sujet} : ${V3[d.verdict]} (${d.statut})${d.signal ? " ⚠️" : ""}`, "", `- Concerne : ${d.ou.map((x) => "`" + x + "`").join(", ")}. Fiche : ${d.fiche} Divergence : ${d.divergente}`,
    ...d.preuves.map(([k, passage]) => `- ${lien3(k)} : ${passage}`), `- Décision : ${d.raison}`, ...(d.signal ? ["- ⚠️ Correction appuyée sur la règle de repli : une seule source fiable et récente tranche (pas deux sources concordantes)."] : []),
    ...corr.map((c) => `- Texte corrigé (\`${c.ou}\`, ${c.champ}) : « ${c.avant} » devient « ${c.apres} »${c.sourcesAjoutees ? ` Sources ajoutées à l'étape : ${c.sourcesAjoutees.map(lien3).join(" ; ")}.` : ""}`), "");
}
sb3.push("<!-- v43:end -->");
const blk3 = sb3.join("\n");
smd = /<!-- v43:start -->[\s\S]*<!-- v43:end -->/.test(smd) ? smd.replace(/<!-- v43:start -->[\s\S]*<!-- v43:end -->/, blk3) : smd.replace("<!-- v33s:start -->", blk3 + "\n\n<!-- v33s:start -->");
fs.writeFileSync(sp, smd);
console.log(`MANQUES.md : ${items.length} éléments (haute ${pr.haute}, moyenne ${pr.moyenne}, basse ${pr.basse}) ; Wikipédia : Accueil ${accWp}/${acc.length}, étapes ${stepsWp}/${steps.length}, Frise ${evWp}/${ev.length}, Personnages ${pWp}/${P.length}, Lieux ${lWp}/${L.length}, Régions ${rcWp.length}/${rc.length}`);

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
const v33 = await import(pathToFileURL(path.join(root, "tools/sources/divergences-v33.mjs")));

const acc = main.chapters.flatMap((c) => c.cards);
const accWp = acc.filter((c) => isWp(main.sources[c.source]?.url)).length;
const steps = bat.battles.flatMap((b) => b.steps);
const stepsWp = steps.filter((s) => s.sources.every((k) => isWp(bat.sources[k].url))).length;
const ev = frise.evenements, evWp = ev.filter((e) => isWp(e.source?.url)).length;
const P = pers.personnages || pers, L = lieux.lieux || lieux;
const pWp = P.filter((p) => p.sources.wp).length, lWp = L.filter((l) => l.sources.wp).length;
const rc = reg.regions.flatMap((r) => [...r.cards, ...r.depts.flatMap((d) => d.cards)]);
const rcWp = rc.filter((c) => isWp(reg.sources[c.source]?.url));
const cibles = new Set(Object.values(v31c.cibles).flat());
const rcCibWp = rcWp.filter((c) => cibles.has(c.id)).length;

const rows = [
  ["W1", `Accueil : ${accWp} cartes sur ${acc.length} sourcées par Wikipédia seule (raison pour chacune : SOURCES.md, bilan V3.1).`, "Accueil", "moyenne", "à faire"],
  ["W2", `Batailles : ${stepsWp} étapes sur ${steps.length} (${bat.battles.length} batailles) sourcées par Wikipédia seule (SOURCES.md, bilan V3.1).`, "Batailles", "moyenne", "à faire"],
  ["W3", `Frise : ${evWp} événements sur ${ev.length} reprennent une source Wikipédia ; ils suivent automatiquement la source de leur carte ou fiche.`, "Frise", "basse", "accepté tel quel"],
  ["W4", `Personnages : ${pWp} fiches sur ${P.length} restées sur Wikipédia (SOURCES.md, bilan V3.1b).`, "Personnages", "moyenne", "à faire"],
  ["W5", `Lieux de mémoire : ${lWp} fiches sur ${L.length} restées sur Wikipédia (SOURCES.md, bilan V3.1b-suite).`, "Lieux", "moyenne", "à faire"],
  ["W6", `Régions, cartes ciblées par la V3.1c : ${rcCibWp} sur ${cibles.size} restées sur Wikipédia (SOURCES.md, « Bilan du lot V3.1c »).`, "Régions", "moyenne", "à faire"],
  ["W7", `Régions, cartes non analysées : ${rcWp.length - rcCibWp} sur ${rc.length} restées sur Wikipédia, à traiter en V3.1d (voir A5).`, "Régions", "moyenne", "à faire"],
];
const table = ["| Id | Description | Onglet(s) | Priorité | Statut |", "|---|---|---|---|---|", ...rows.map((r) => `| ${r.join(" | ")} |`)];

const fp = path.join(root, "MANQUES.md");
let md = fs.readFileSync(fp, "utf8");
md = md.replace(/<!-- wp:start -->[\s\S]*<!-- wp:end -->/, ["<!-- wp:start -->", ...table, "<!-- wp:end -->"].join("\n"));

// Compteurs : chaque ligne de tableau dont la 1re cellule est un identifiant (C1, D1, S1, W1, P1, A1).
const items = md.split("\n").filter((l) => /^\| [CDSWPA]\d+ \|/.test(l)).map((l) => l.split("|").map((c) => c.trim()));
const ids = items.map((c) => c[1]);
if (new Set(ids).size !== ids.length) { console.error("MANQUES.md : identifiant en double"); process.exit(1); }
const count = (re) => items.filter((c) => c.some((x) => re.test(x))).length;
const pr = { haute: count(/^haute$/), moyenne: count(/^moyenne$/), basse: count(/^basse$/) };
const st = { afaire: count(/^à faire$/), encours: count(/^en cours$/), accepte: count(/^accepté tel quel( \(pas de consensus\))?$/), resolu: count(/^résolu \((fiche confirmée|correction appliquée|livré en V[0-9.]+)\)$/) };
if (pr.haute + pr.moyenne + pr.basse !== items.length || st.afaire + st.encours + st.accepte + st.resolu !== items.length) {
  console.error("MANQUES.md : priorité ou statut manquant sur une ligne"); process.exit(1);
}
md = md.replace(/^- \*\*.*éléments suivis\*\* :.*$/m, `- **${items.length} éléments suivis** : ${pr.haute} priorité haute, ${pr.moyenne} moyenne, ${pr.basse} basse.`)
  .replace(/^- Statuts :.*$/m, `- Statuts : ${st.afaire} à faire, ${st.encours} en cours, ${st.resolu} résolus, ${st.accepte} acceptés tels quels.`);
for (const d of v33.decisions) {
  const row = items.find((c) => c[1] === d.id);
  if (!row || !row.includes(d.statut)) { console.error(`MANQUES.md : ${d.id} doit avoir le statut « ${d.statut} » (tools/sources/divergences-v33.mjs)`); process.exit(1); }
}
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
const sp = path.join(root, "SOURCES.md");
let smd = fs.readFileSync(sp, "utf8");
const blk = sb.join("\n");
smd = /<!-- v33:start -->[\s\S]*<!-- v33:end -->/.test(smd) ? smd.replace(/<!-- v33:start -->[\s\S]*<!-- v33:end -->/, blk) : smd.replace("<!-- accueil:start -->", blk + "\n\n<!-- accueil:start -->");
fs.writeFileSync(sp, smd);
console.log(`MANQUES.md : ${items.length} éléments (haute ${pr.haute}, moyenne ${pr.moyenne}, basse ${pr.basse}) ; Wikipédia : Accueil ${accWp}/${acc.length}, étapes ${stepsWp}/${steps.length}, Frise ${evWp}/${ev.length}, Personnages ${pWp}/${P.length}, Lieux ${lWp}/${L.length}, Régions ${rcWp.length}/${rc.length}`);

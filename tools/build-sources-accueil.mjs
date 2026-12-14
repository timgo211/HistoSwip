// Lot V3.1 : applique tools/sources/accueil-v31.mjs à data/main.json (sources des cartes de l'Accueil)
// et régénère la section Accueil de SOURCES.md (entre <!-- accueil:start --> et <!-- accueil:end -->),
// avec le bilan du remplacement des sources Wikipédia (Accueil, Batailles, Frise).
// Usage : node tools/build-sources-accueil.mjs   (puis node tools/build-frise.mjs)
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { sources as NEW, remplacements, conservees } from "./sources/accueil-v31.mjs";
import { etapesConservees } from "./sources/batailles-v31.mjs";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const read = (f) => JSON.parse(fs.readFileSync(path.join(root, f), "utf8"));
const main = read("data/main.json");
const bat = read("data/batailles.json");
const errors = [];
const isWp = (u) => u.startsWith("https://fr.wikipedia.org/");

// 1. Toutes les cartes doivent être décidées : remplacée, conservée (avec raison) ou déjà non-Wikipédia.
const cards = main.chapters.flatMap((ch) => ch.cards.map((c) => ({ ch, c })));
for (const { c } of cards) {
  const r = remplacements[c.id];
  if (r && conservees[c.id]) errors.push(`${c.id} : à la fois remplacée et conservée`);
  if (r) {
    if (!NEW[r[0]]) errors.push(`${c.id} : clé inconnue ${r[0]}`);
    c.source = r[0];
  } else if (!conservees[c.id]) {
    const s = main.sources[c.source];
    if (!s || isWp(s.url)) errors.push(`${c.id} : ni remplacée ni conservée avec raison`);
  }
}
for (const id of [...Object.keys(remplacements), ...Object.keys(conservees)]) if (!cards.some(({ c }) => c.id === id)) errors.push(`${id} : carte inconnue`);
// 2. Registre : anciennes sources encore utilisées + nouvelles, dans l'ordre d'apparition.
const all = { ...main.sources, ...NEW };
const order = [];
for (const { c } of cards) if (!order.includes(c.source)) order.push(c.source);
for (const k of order) if (!all[k]) errors.push(`source inconnue ${k}`);
if (errors.length) { console.error(errors.join("\n")); process.exit(1); }
main.sources = Object.fromEntries(order.map((k) => [k, all[k]]));
fs.writeFileSync(path.join(root, "data/main.json"), JSON.stringify(main, null, 2) + "\n");

// 3. SOURCES.md
const link = (s) => `[${s.label}](${s.url})`;
const out = ["<!-- accueil:start -->", "## Accueil, sources par période", ""];
out.push("Généré par `node tools/build-sources-accueil.mjs` à partir de `data/main.json` et de `tools/sources/accueil-v31.mjs`. Chaque carte de l'app affiche aussi sa source.", "");
for (const ch of main.chapters) {
  out.push(`### ${ch.title} (${ch.period})`, "");
  const by = new Map();
  ch.cards.forEach((c) => { if (!by.has(c.source)) by.set(c.source, []); by.get(c.source).push(c); });
  for (const [k, cs] of by) {
    const s = main.sources[k];
    const note = isWp(s.url) ? " — *Wikipédia : source secondaire, aucune source académique accessible trouvée*" : "";
    out.push(`- ${link(s)}${note} : ${cs.map((c) => c.id).join(", ")}`);
  }
  out.push("");
}

// Bilan V3.1
const kept = cards.filter(({ c }) => isWp(main.sources[c.source].url));
const repl = cards.filter(({ c }) => remplacements[c.id]);
const steps = bat.battles.flatMap((b) => b.steps.map((s) => ({ b, s })));
const wpSteps = steps.filter(({ s }) => s.sources.every((k) => isWp(bat.sources[k].url)));
for (const b of new Set(wpSteps.map(({ b }) => b.id))) if (!etapesConservees[b]) { console.error(`bataille ${b} : étapes Wikipédia sans raison`); process.exit(1); }
const frise = read("data/frise.json");
const friseAcc = frise.evenements.filter((e) => e.source.fiche?.startsWith("accueil:"));
const friseNew = friseAcc.filter((e) => !isWp(e.source.url));

out.push("### Bilan du lot V3.1 (sources académiques, 14/12/2026)", "");
out.push("Méthode : pour chaque carte, la notice Larousse, Universalis ou le site institutionnel correspondant a été lu (partie en accès libre). La carte ne change de source que si cette page contient **tous** ses faits (dates, lieux, acteurs, chiffres ; pour un quiz, la question, la bonne réponse et l'explication). Une source qui couvre seulement une partie de la carte n'a pas été retenue : la carte garde Wikipédia. Aucun texte de carte n'a été modifié. Le passage qui couvre chaque carte remplacée est noté dans `tools/sources/accueil-v31.mjs`.", "");
out.push("| Onglet | Analysées | Source remplacée | Restées sur Wikipédia | Déjà hors Wikipédia |", "|---|---:|---:|---:|---:|");
out.push(`| Accueil (cartes) | ${cards.length} | ${repl.length} | ${kept.length} | ${cards.length - repl.length - kept.length} |`);
out.push(`| Batailles (étapes) | ${wpSteps.length} sur ${steps.length} | 0 | ${wpSteps.length} | ${steps.length - wpSteps.length} |`);
out.push(`| Frise (événements issus de l'Accueil, suivent leur fiche) | ${friseAcc.length} | ${friseNew.length} | ${friseAcc.length - friseNew.length} | — |`);
out.push("| Personnages (V3.1b, voir section Personnages) | 31 fiches | 1 | 30 | 0 |", "| Lieux, Régions | non traités (V3.1b-suite, V3.1c) | — | — | — |", "");
out.push(`Nouvelles sources (${Object.keys(NEW).length}) :`, "");
for (const [k, s] of Object.entries(NEW)) out.push(`- ${link(s)} (${s.kind}) : ${repl.filter(({ c }) => c.source === k).map(({ c }) => c.id).join(", ")}`);
out.push("", "#### Cartes de l'Accueil restées sur Wikipédia, et pourquoi", "");
out.push("Wikipédia : source secondaire, aucune source académique accessible ne couvre la carte en entier. Ce qui manque dans la meilleure source lue :", "");
for (const { c } of kept) out.push(`- **${c.id}** (${c.type === "recit" ? c.title : "quiz : " + c.question}) : ${conservees[c.id]}.`);
out.push("", "#### Étapes de bataille restées sur Wikipédia seule", "");
out.push(`${wpSteps.length} étapes sur ${steps.length}. Les sources académiques déjà citées par chaque bataille ont été relues pour ces étapes : aucune ne les couvre en entier (horaires, noms d'unités, manœuvres).`, "");
for (const [id, why] of Object.entries(etapesConservees)) {
  const b = bat.battles.find((x) => x.id === id);
  const t = wpSteps.filter((x) => x.b.id === id).map((x) => `« ${x.s.title} »`).join(", ");
  out.push(`- **${b.name}** (${t}) : ${why}.`);
}
out.push("<!-- accueil:end -->");

const file = path.join(root, "SOURCES.md");
let md = fs.readFileSync(file, "utf8");
const block = out.join("\n");
if (md.includes("<!-- accueil:start -->")) md = md.replace(/<!-- accueil:start -->[\s\S]*?<!-- accueil:end -->/, block);
else {
  const a = md.indexOf("## Accueil, sources par période"), b = md.indexOf("## Carte interactive");
  md = md.slice(0, a) + block + "\n\n" + md.slice(b);
}
md = md.replace(/^\| Accueil \(15 périodes\) \| 128 \| 84 \| \d+ \|$/m, `| Accueil (15 périodes) | 128 | 84 | ${order.length} |`);
fs.writeFileSync(file, md);
console.log(`Accueil : ${repl.length} remplacées, ${kept.length} sur Wikipédia ; ${order.length} sources ; étapes Wikipédia : ${wpSteps.length} ; frise : ${friseNew.length}/${friseAcc.length}`);

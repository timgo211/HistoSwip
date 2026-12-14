// Régénère la section « Batailles » de SOURCES.md (entre <!-- batailles:start --> et <!-- batailles:end -->)
// et la ligne Batailles du tableau récapitulatif, à partir de data/batailles.json.
// Usage : node tools/build-batailles-sources.mjs
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const D = JSON.parse(fs.readFileSync(path.join(root, "data/batailles.json"), "utf8"));
const file = path.join(root, "SOURCES.md");
let md = fs.readFileSync(file, "utf8");

const link = (k) => `[${D.sources[k].label}](${D.sources[k].url})`;
const links = (ks) => (ks.length ? ks.map(link).join(", ") : "**aucune source : case vide**");
const steps = D.battles.reduce((n, b) => n + b.steps.length, 0);
const used = new Set(D.battles.flatMap((b) => [...b.sources, ...b.summarySources, ...b.placeSources, ...b.sidesSources, ...b.strengthSources, ...b.tactical.basisSources, ...b.steps.flatMap((s) => s.sources)]));
const lotLabel = "lots 1 à 3";

const out = [];
out.push(`## Onglet Batailles (${lotLabel})`, "");
out.push(`${D.battles.length} batailles, ${steps} étapes, ${used.size} sources distinctes. Chaque étape du récit cite ses sources ; chaque schéma tactique indique ce qui l'a inspiré. Aucun tracé n'est présenté comme exact : la mention « reconstitution schématique » est affichée sous chaque schéma.`, "");
out.push("Sites académiques (Persée, Cairn, OpenEdition) : refusent la lecture automatique. Les ouvrages universitaires cités par les articles ont donc été listés comme « non consultés directement ». Certaines notices de l'Encyclopædia Universalis (Azincourt, Rocroi) refusent aussi la lecture automatique ; elles sont signalées dans la fiche concernée. Les autres articles Universalis signés par des universitaires ont été lus dans leur partie en accès libre.", "");
for (const b of [...D.battles].sort((a, c) => a.year - c.year || (a.month ?? 13) - (c.month ?? 13))) {
  out.push(`### ${b.name} (${b.date})`, "");
  out.push(`- **Lieu** : ${b.place.label} — ${links(b.placeSources)}`);
  out.push(`- **Camps** : ${links(b.sidesSources)}`);
  out.push(`- **Résumé** : ${links(b.summarySources)}`);
  b.steps.forEach((s, i) => out.push(`- **Étape ${i + 1}, ${s.title}** : ${links(s.sources)}`));
  out.push(`- **Effectifs** : ${links(b.strengthSources)}`);
  out.push(`- **Tracé tactique** : ${b.tactical.basis}`);
  if (b.uncertain.length) { out.push("- **Non cartographié ou incertain** :"); b.uncertain.forEach((u) => out.push(`  - ${u}`)); }
  out.push(`- **Ouvrages de référence non consultés directement** : ${b.notConsulted.length ? b.notConsulted.join(" ; ") : "aucun signalé par les articles lus"}`);
  out.push("");
}
out.push(`### Cases sans source (${lotLabel})`, "");
out.push(`- **Tracés exacts** : aucune source consultée ne fournit un tracé des mouvements pour ces ${D.battles.length} batailles. Tous les schémas sont des reconstitutions libres à partir des sources textuelles, ce que chaque fiche indique.`);
out.push("- **Lignes de front de Verdun et de la Somme** : approximatives, aucune carte de référence consultée.");
out.push("- **Emplacements discutés** : camps romains de Gergovie par rapport au plateau, camp français de Castillon (deux hypothèses), direction de la sortie de Bir Hakeim : non donnés ou non tranchés par les sources lues, schémas libres.");
out.push("- **Diên Biên Phu** : seuls les points d'appui orientés par Wikipédia sont dessinés (Gabrielle, Béatrice, Dominique, Éliane, Isabelle) ; Anne-Marie, Huguette et Claudine sont omis pour la lisibilité.");
out.push("- **Noms des rivières d'Alésia, du ruisseau d'Austerlitz, butte du Santon** : absents des sources lues, donc non nommés.");
out.push("- **Effectifs** : seuls les chiffres des sources sont donnés, avec leurs incertitudes ; les unités du schéma ne sont pas à l'échelle.");
out.push("- **Fond de carte** : Natural Earth 1:50m (domaine public), via le paquet world-atlas.", "");

const a = md.indexOf("<!-- batailles:start -->"), z = md.indexOf("<!-- batailles:end -->");
if (a < 0 || z < 0) throw new Error("marqueurs batailles absents de SOURCES.md");
md = md.slice(0, a) + "<!-- batailles:start -->\n" + out.join("\n") + "\n" + md.slice(z);
md = md.replace(/^\| Batailles \([^)]*\) : .*$/m, `| Batailles (${lotLabel}) : ${D.battles.length} batailles, ${steps} étapes | — | — | ${used.size} |`);
fs.writeFileSync(file, md);
console.log(`SOURCES.md : ${D.battles.length} batailles, ${steps} étapes, ${used.size} sources`);

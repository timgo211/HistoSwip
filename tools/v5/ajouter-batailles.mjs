// Insère (ou remplace) les batailles des lots V5 dans data/batailles.json, avec leurs sources.
// Usage : node tools/v5/ajouter-batailles.mjs
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "../..");
const lots = [await import("./batailles-v5.mjs")];
if (fs.existsSync(path.join(root, "tools/v5/batailles-v5-suite.mjs"))) lots.push(await import("./batailles-v5-suite.mjs"));
const file = path.join(root, "data/batailles.json");
const D = JSON.parse(fs.readFileSync(file, "utf8"));
const errors = [];
for (const lot of lots) {
  Object.assign(D.sources, lot.sources);
  for (const b of lot.batailles) {
    const keys = [...b.sources, ...b.summarySources, ...b.placeSources, ...b.sidesSources, ...b.strengthSources, ...b.tactical.basisSources, ...b.steps.flatMap((s) => s.sources)];
    keys.forEach((k) => { if (!D.sources[k]) errors.push(`${b.id} : source inconnue ${k}`); });
    if (b.steps.length !== 5 || b.tactical.phases.length !== 5) errors.push(`${b.id} : 5 étapes et 5 phases attendues`);
    const ids = new Set(b.tactical.units.map((u) => u.id));
    b.tactical.phases.forEach((p, i) => Object.keys(p.pos).forEach((u) => { if (!ids.has(u)) errors.push(`${b.id} : unité inconnue ${u} (phase ${i})`); }));
    const i = D.battles.findIndex((x) => x.id === b.id);
    if (i >= 0) D.battles[i] = b; else D.battles.push(b);
  }
}
if (errors.length) { console.error(errors.join("\n")); process.exit(1); }
fs.writeFileSync(file, JSON.stringify(D, null, 1));
console.log(`${D.battles.length} batailles, ${Object.keys(D.sources).length} sources`);

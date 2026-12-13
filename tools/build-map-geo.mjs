// Génère data/map-geo.json à partir des contours des départements.
// Source : gregoiredavid/france-geojson (IGN Admin Express, Licence Ouverte Etalab).
// Usage :
//   npx mapshaper departements.geojson \
//     -proj +proj=lcc +lat_1=49 +lat_2=44 +lat_0=46.5 +lon_0=3 +x_0=700000 +y_0=6600000 +ellps=GRS80 +units=m \
//     -simplify 10% keep-shapes -o format=topojson quantization=4000 dep.topo.json
//   node tools/build-map-geo.mjs dep.topo.json data/map-geo.json
// Le fichier produit garde la topologie : chaque arc (morceau de frontière) est stocké une
// seule fois et chaque département liste ses arcs. L'application peut ainsi dessiner les
// frontières entre zones de n'importe quelle date sans recalculer de géométrie.
import { readFileSync, writeFileSync } from "node:fs";

const [inFile, outFile] = process.argv.slice(2);
const topo = JSON.parse(readFileSync(inFile, "utf8"));
const obj = topo.objects[Object.keys(topo.objects)[0]];
const { scale, translate } = topo.transform;

// Arcs en coordonnées absolues (mètres Lambert-93).
const arcs = topo.arcs.map((arc) => {
  let x = 0, y = 0;
  return arc.map(([dx, dy]) => {
    x += dx; y += dy;
    return [x * scale[0] + translate[0], y * scale[1] + translate[1]];
  });
});

let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
for (const a of arcs) for (const [x, y] of a) {
  minX = Math.min(minX, x); maxX = Math.max(maxX, x);
  minY = Math.min(minY, y); maxY = Math.max(maxY, y);
}
const SIZE = 1000, PAD = 10;
const k = (SIZE - 2 * PAD) / Math.max(maxX - minX, maxY - minY);
const W = Math.round((maxX - minX) * k + 2 * PAD);
const H = Math.round((maxY - minY) * k + 2 * PAD);

// Chaque arc devient une liste plate d'entiers delta-encodés : x0,y0,dx1,dy1,...
const outArcs = arcs.map((a) => {
  const flat = [];
  let px = 0, py = 0, first = true;
  for (const [x, y] of a) {
    const X = Math.round((x - minX) * k + PAD);
    const Y = Math.round((maxY - y) * k + PAD);
    if (!first && X === px && Y === py) continue;
    flat.push(first ? X : X - px, first ? Y : Y - py);
    px = X; py = Y; first = false;
  }
  return flat;
});

const depts = {};
for (const g of obj.geometries) {
  const polys = g.type === "Polygon" ? [g.arcs] : g.arcs;
  depts[g.properties.code] = { nom: g.properties.nom, rings: polys.flat() };
}

writeFileSync(outFile, JSON.stringify({
  source: "Contours des départements : france-geojson (IGN Admin Express, Licence Ouverte Etalab), simplifiés",
  viewBox: [0, 0, W, H],
  arcs: outArcs,
  depts,
}));
console.log(`OK ${Object.keys(depts).length} départements, ${outArcs.length} arcs, viewBox ${W}x${H}`);

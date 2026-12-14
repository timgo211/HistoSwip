// Génère data/batailles-geo.json : fond de carte du monde pour l'onglet Batailles.
// Source : Natural Earth 1:50m (domaine public), via le paquet npm world-atlas@2 (countries-50m.json).
// Usage :
//   npm i world-atlas@2 topojson-client@3   (dans un dossier de travail)
//   node tools/build-batailles-geo.mjs <chemin>/countries-50m.json data/batailles-geo.json
// Projection de Miller (cylindrique), latitudes coupées à [-56°, 78°] (pas d'Antarctique).
// Les tracés sont simplifiés (Douglas-Peucker) et écrits en chemins SVG relatifs, en entiers.
import { readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const topojson = require(process.env.TOPOJSON || "topojson-client");

const [inFile, outFile] = process.argv.slice(2);
const topo = JSON.parse(readFileSync(inFile, "utf8"));
const W = 4000, LAT_MAX = 78, LAT_MIN = -56, TOL = 0.7;
const R = W / (2 * Math.PI);
const miller = (lat) => 1.25 * Math.log(Math.tan(Math.PI / 4 + 0.4 * lat * Math.PI / 180));
const Y0 = miller(LAT_MAX), H = Math.round((Y0 - miller(LAT_MIN)) * R);
const proj = ([lon, lat]) => [(lon + 180) / 360 * W, (Y0 - miller(Math.max(LAT_MIN - 2, Math.min(LAT_MAX + 2, lat)))) * R];

function dp(pts, tol) {
  if (pts.length < 3) return pts;
  const [fx, fy] = pts[0], [lx, ly] = pts[pts.length - 1];
  if (fx === lx && fy === ly && pts.length > 3) {
    // anneau fermé : on coupe au point le plus éloigné du départ
    let far = 1, fd = -1;
    pts.forEach(([x, y], i) => { const d = Math.hypot(x - fx, y - fy); if (d > fd) { fd = d; far = i; } });
    return dp(pts.slice(0, far + 1), tol).concat(dp(pts.slice(far), tol).slice(1));
  }
  const keep = new Uint8Array(pts.length); keep[0] = keep[pts.length - 1] = 1;
  const stack = [[0, pts.length - 1]];
  while (stack.length) {
    const [a, b] = stack.pop(); const [ax, ay] = pts[a], [bx, by] = pts[b];
    const dx = bx - ax, dy = by - ay, L = Math.hypot(dx, dy) || 1;
    let md = -1, mi = -1;
    for (let i = a + 1; i < b; i++) { const d = Math.abs(dy * (pts[i][0] - ax) - dx * (pts[i][1] - ay)) / L; if (d > md) { md = d; mi = i; } }
    if (md > tol) { keep[mi] = 1; stack.push([a, mi], [mi, b]); }
  }
  return pts.filter((_, i) => keep[i]);
}
function pathOf(lines, closed) {
  let out = "";
  for (const line of lines) {
    let pts = dp(line.map(proj), TOL).map(([x, y]) => [Math.round(x), Math.round(y)]);
    pts = pts.filter((p, i) => i === 0 || p[0] !== pts[i - 1][0] || p[1] !== pts[i - 1][1]);
    if (pts.length < (closed ? 4 : 2)) continue;
    let [px, py] = pts[0]; out += `M${px} ${py}`;
    let s = "";
    for (let i = 1; i < pts.length; i++) { const [x, y] = pts[i]; s += (i > 1 && s ? " " : "") + `${x - px} ${y - py}`; px = x; py = y; }
    out += "l" + s.replace(/ -/g, "-") + (closed ? "z" : "");
  }
  return out;
}
const land = topojson.merge(topo, topo.objects.countries.geometries);
const landRings = (land.type === "Polygon" ? [land.coordinates] : land.coordinates).flat();
const borders = topojson.mesh(topo, topo.objects.countries, (a, b) => a !== b);
const fr = topo.objects.countries.geometries.filter((g) => g.properties.name === "France");
const france = topojson.merge(topo, fr);
// France métropolitaine seulement (le polygone qui contient Paris : lon 2.35, lat 48.85).
const frRings = (france.type === "Polygon" ? [france.coordinates] : france.coordinates)
  .filter((poly) => poly[0].some(([lon, lat]) => lon > -6 && lon < 10 && lat > 41 && lat < 52)).flat();

const out = {
  source: "Fond de carte : Natural Earth 1:50m (domaine public), via world-atlas ; projection de Miller, simplifié",
  viewBox: [0, 0, W, H],
  projection: { type: "miller", width: W, latMax: LAT_MAX },
  land: pathOf(landRings, true),
  borders: pathOf(borders.coordinates, false),
  france: pathOf(frRings, true),
};
writeFileSync(outFile, JSON.stringify(out));
console.log(`OK viewBox ${W}x${H}, ${(JSON.stringify(out).length / 1024).toFixed(0)} Ko`);

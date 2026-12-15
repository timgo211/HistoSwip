// Écrans de démarrage iOS (apple-touch-startup-image), V4.3, ex-A12.
// Usage : python3 -m http.server 8000 à la racine, puis node tools/build-splash.mjs
// Dessine le logo de l'Accueil (polices locales) sur le fond crème, en PNG, pour les tailles
// d'écran des iPhone et iPad courants (portrait), et écrit les balises <link> à coller dans index.html.
// Puis réduction à 32 couleurs (1,1 Mo → 0,2 Mo pour les 12 images), par exemple avec Pillow :
//   python3 -c "from PIL import Image; import glob; [Image.open(f).convert('RGB').quantize(colors=32).save(f) for f in glob.glob('icons/splash/*.png')]"
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const { chromium } = require("playwright");
const BASE = process.env.HISTOSWIP_URL || "http://localhost:8000/";
// [largeur CSS, hauteur CSS, ratio] : iPhone SE, 8 Plus, X/11 Pro, 11/XR, 12-14, 12-14 Pro Max, 14 Pro/15/16, 15/16 Plus, 16 Pro, 16 Pro Max, iPad 10,2", iPad Air/11"
const SIZES = [[375, 667, 2], [414, 736, 3], [375, 812, 3], [414, 896, 2], [390, 844, 3], [428, 926, 3], [393, 852, 3], [430, 932, 3], [402, 874, 3], [440, 956, 3], [810, 1080, 2], [834, 1194, 2]];
const html = (w, h) => `<!doctype html><html><head><base href="${BASE}"><link rel="stylesheet" href="styles.css"><style>
html,body{margin:0;width:${w}px;height:${h}px;background:#F6F1E7;}
body{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;font-family:"IBM Plex Sans",sans-serif;color:#1C1F28;}
.logo{font:700 ${Math.round(w * 0.14)}px/1.05 "Space Grotesk",sans-serif;letter-spacing:-0.03em;margin:0;color:#1C1F28}
.logo span{color:#8F5F0E}
p{margin:0;font-size:${Math.round(w * 0.04)}px;color:#4a4f5c}
</style></head><body><h1 class="logo">Histo<span>Swip</span></h1><p>L'Histoire de France, une carte à la fois</p></body></html>`;
const b = await chromium.launch();
const links = [];
for (const [w, h, r] of SIZES) {
  const p = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: r });
  await p.goto(BASE + "manifest.webmanifest"); // même origine que les polices
  await p.setContent(html(w, h), { waitUntil: "networkidle" });
  await p.evaluate(async () => { await document.fonts.load("700 40px \"Space Grotesk\"", "HistoSwip"); await document.fonts.load("400 16px \"IBM Plex Sans\"", "L'Histoire à"); await document.fonts.ready; });
  const file = `icons/splash/splash-${w * r}x${h * r}.png`;
  await p.screenshot({ path: file });
  links.push(`  <link rel="apple-touch-startup-image" href="${file}" media="(device-width: ${w}px) and (device-height: ${h}px) and (-webkit-device-pixel-ratio: ${r}) and (orientation: portrait)">`);
  await p.close();
}
await b.close();
console.log(links.join("\n"));

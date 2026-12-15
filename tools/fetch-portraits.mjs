// Télécharge les portraits des personnages depuis Wikimedia Commons, les compresse en WEBP
// (300 px de large au plus, 30 Ko au plus) dans assets/images/personnages/, et écrit les
// crédits (auteur, licence, URL Commons) dans tools/personnages/credits.json.
//
// Usage (machine qui accède à wikipedia.org et wikimedia.org) :
//   npm install --no-save sharp && node tools/fetch-portraits.mjs [id…]
//   node tools/fetch-portraits.mjs --lieux [id…]  : photos des lieux de mémoire (tools/lieux/photos.mjs,
//   400 px, 40 Ko, assets/images/lieux/lieu-<id>.webp, crédits dans tools/lieux/credits.json).
// Sans argument : les personnages sans portrait. Avec des id : ceux-là, même déjà faits.
// Option --wiki : seulement les URL et résumés des articles (tools/personnages/wiki.json).
// Option --verify : vérifie aussi les URL de tools/personnages/urls.txt (statut HTTP, titre
// de la page) et écrit tools/personnages/verification.json.
//
// Le script refuse une image dont la licence n'est pas libre (domaine public, CC0, CC BY,
// CC BY-SA) : il le signale et n'écrit rien pour ce personnage.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import portraitsPersonnages from "./personnages/portraits.mjs";
import photosLieux from "./lieux/photos.mjs";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const args = process.argv.slice(2);
// --lieux : photos des lieux de mémoire (400 px de large, 40 Ko au plus) au lieu des portraits.
const LIEUX = args.includes("--lieux");
const portraits = LIEUX ? photosLieux : portraitsPersonnages;
const DIR = LIEUX ? "lieux" : "personnages";          // dossier de tools/ et de assets/images/
const PREFIX = LIEUX ? "lieu" : "personnage";         // nom des fichiers WEBP
const OUT = path.join(root, "assets/images", DIR);
const CREDITS = path.join(root, "tools", DIR, "credits.json");
// En-tête User-Agent : celui de Node par défaut (Wikimedia limite davantage certains libellés génériques).
const UA = {};
const [MAX_W, MAX_H, MAX_BYTES] = LIEUX ? [400, 400, 40 * 1024] : [300, 400, 30 * 1024];
const FREE = /^(public domain|pd|cc0|cc[ -]by(-sa)?[ -]?\d|cc[ -]by(-sa)?$)/i;

const verify = args.includes("--verify");
const wikiOnly = args.includes("--wiki");
const only = args.filter((a) => !a.startsWith("--"));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const strip = (html) => String(html || "").replace(/<[^>]+>/g, " ").replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#0?39;/g, "'").replace(/&nbsp;/g, " ").replace(/\s+/g, " ").trim();

// Wikimedia limite le débit : on réessaie avec une attente croissante (429, coupure réseau).
async function get(url) {
  let last = "";
  for (let i = 0; i < 10; i++) {
    try {
      const r = await fetch(url, { headers: UA });
      if (r.ok) return r;
      last = "HTTP " + r.status;
      if (r.status === 429) {
        const ra = Number(r.headers.get("retry-after"));
        console.error(`429 (attente ${ra || 60} s) : ${url.slice(0, 90)}`);
        await sleep(((ra || 60) + 1) * 1000);
        continue;
      }
    } catch (e) { last = e.message; }
    await sleep(3000 * (i + 1));
  }
  throw new Error(`${last} : ${url}`);
}
const getJson = async (url) => (await get(url)).json();

// Requêtes groupées (20 articles, 50 fichiers par appel) : Wikimedia limite le nombre d'appels.
async function wikiBatch(titles) {
  const out = {};
  for (let i = 0; i < titles.length; i += 20) {
    const chunk = titles.slice(i, i + 20);
    const u = "https://fr.wikipedia.org/w/api.php?action=query&format=json&formatversion=2&redirects=1"
      + "&prop=pageimages|info|extracts&piprop=name&inprop=url&exintro=1&explaintext=1&exlimit=20&titles=" + encodeURIComponent(chunk.join("|"));
    const d = await getJson(u);
    const alias = new Map();
    (d.query.normalized || []).forEach((n) => alias.set(n.from, n.to));
    (d.query.redirects || []).forEach((r) => alias.set(r.from, r.to));
    const resolveTitle = (t) => { let x = t; for (let k = 0; k < 3 && alias.has(x); k++) x = alias.get(x); return x; };
    chunk.forEach((t) => {
      const p = d.query.pages.find((pg) => pg.title === resolveTitle(t));
      out[t] = !p || p.missing ? { error: "article introuvable : " + t } : { title: p.title, url: p.canonicalurl || p.fullurl, image: p.pageimage || null, extract: p.extract || "" };
    });
    await sleep(3000);
  }
  return out;
}
const wikiInfo = async (title) => { const w = (await wikiBatch([title]))[title]; if (w.error) throw new Error(w.error); return w; };

async function commonsBatch(files) {
  const out = {};
  for (let i = 0; i < files.length; i += 50) {
    const chunk = files.slice(i, i + 50);
    const u = "https://commons.wikimedia.org/w/api.php?action=query&format=json&formatversion=2"
      + "&prop=imageinfo&iiprop=url|extmetadata|size|mime&iiurlwidth=500&titles=" + encodeURIComponent(chunk.map((f) => "File:" + f).join("|"));
    const d = await getJson(u);
    const alias = new Map((d.query.normalized || []).map((n) => [n.from, n.to]));
    chunk.forEach((f) => {
      const t = alias.get("File:" + f) || "File:" + f;
      const p = d.query.pages.find((pg) => pg.title === t);
      if (!p || !p.imageinfo) { out[f] = { error: "fichier introuvable sur Commons : " + f }; return; }
      const ii = p.imageinfo[0], m = ii.extmetadata || {};
      const v = (k) => strip(m[k] && m[k].value);
      out[f] = {
        file: p.title.replace(/^File:/, ""), page: ii.descriptionurl, thumb: ii.thumburl || ii.url, original: ii.url,
        author: v("Artist") || v("Credit"), credit: v("Credit"), license: v("LicenseShortName"), licenseUrl: v("LicenseUrl"),
        usageTerms: v("UsageTerms"), date: v("DateTimeOriginal"), description: v("ImageDescription").slice(0, 400),
        objectName: v("ObjectName"), restrictions: v("Restrictions"), width: ii.width, height: ii.height,
      };
    });
    await sleep(3000);
  }
  return out;
}
const commonsInfo = async (file) => { const c = (await commonsBatch([file]))[file]; if (c.error) throw new Error(c.error); return c; };

async function compress(buf, dest) {
  const sharp = (await import("sharp")).default;
  for (const q of [70, 62, 55, 48, 42, 36]) {
    const out = await sharp(buf).rotate().resize({ width: MAX_W, height: MAX_H, fit: "inside", withoutEnlargement: true })
      .webp({ quality: q, effort: 6 }).toBuffer({ resolveWithObject: true });
    if (out.data.length <= MAX_BYTES || q === 36) {
      fs.writeFileSync(dest, out.data);
      return { bytes: out.data.length, width: out.info.width, height: out.info.height, quality: q };
    }
  }
}

// --wiki : URL canonique et résumé de l'article de chaque personnage (tools/personnages/wiki.json),
// sans télécharger d'image. Sert aux sources des fiches et à la relecture des dates.
async function wikiAll() {
  const w = await wikiBatch(portraits.filter((p) => p.wiki).map((p) => p.wiki));
  const out = Object.fromEntries(portraits.filter((p) => p.wiki).map((p) => [p.id, w[p.wiki]]));
  fs.writeFileSync(path.join(root, "tools", DIR, "wiki.json"), JSON.stringify(out, null, 1) + "\n");
  console.log(Object.entries(out).map(([k, v]) => `${k} : ${v.error || v.url} · image ${v.image}`).join("\n"));
}

async function main() {
  if (wikiOnly) return wikiAll();
  fs.mkdirSync(OUT, { recursive: true });
  const credits = fs.existsSync(CREDITS) ? JSON.parse(fs.readFileSync(CREDITS, "utf8")) : {};
  const report = [];
  const todo = portraits.filter((p) => p.wiki || p.fichier).filter((p) => (only.length ? only.includes(p.id) : !(credits[p.id] && fs.existsSync(path.join(OUT, `${PREFIX}-${p.id}.webp`)))));
  // Articles : wiki.json s'il existe (évite de redemander à Wikipédia), sinon une requête groupée.
  const wjPath = path.join(root, "tools", DIR, "wiki.json");
  const wj = fs.existsSync(wjPath) ? JSON.parse(fs.readFileSync(wjPath, "utf8")) : {};
  const missing = todo.filter((p) => !(wj[p.id] && wj[p.id].url));
  const fetched = missing.length ? await wikiBatch(missing.map((p) => p.wiki)) : {};
  const wiki = Object.fromEntries(todo.map((p) => [p.wiki, wj[p.id] && wj[p.id].url ? wj[p.id] : fetched[p.wiki]]));
  const fileOf = (p) => p.fichier || (wiki[p.wiki] && wiki[p.wiki].image);
  // Métadonnées Commons gardées dans commons.json (une seule requête groupée par fichier).
  const cjPath = path.join(root, "tools", DIR, "commons.json");
  const cj = fs.existsSync(cjPath) ? JSON.parse(fs.readFileSync(cjPath, "utf8")) : {};
  const need = [...new Set(todo.map(fileOf).filter((f) => f && !(cj[f] && !cj[f].error)))];
  if (need.length) { Object.assign(cj, await commonsBatch(need)); fs.writeFileSync(cjPath, JSON.stringify(cj, null, 1) + "\n"); }
  const files = cj;
  for (const p of todo) {
    try {
      const w = wiki[p.wiki];
      if (w.error) throw new Error(w.error);
      const file = fileOf(p);
      if (!file) throw new Error("pas d'image principale dans l'article");
      const c = files[file];
      if (c.error) throw new Error(c.error);
      if (!FREE.test(c.license || "")) throw new Error(`licence non retenue : « ${c.license} » (${c.page})`);
      const img = await get(c.thumb);
      const meta = await compress(Buffer.from(await img.arrayBuffer()), path.join(OUT, `${PREFIX}-${p.id}.webp`));
      credits[p.id] = { ...c, wiki: { title: w.title, url: w.url }, webp: `assets/images/${DIR}/${PREFIX}-${p.id}.webp`, ...meta };
      fs.writeFileSync(CREDITS, JSON.stringify(credits, null, 1) + "\n");
      report.push(`OK ${p.id} : ${c.file} · ${c.license} · ${meta.bytes} o`);
      console.log(report[report.length - 1]);
      await sleep(6000);
    } catch (e) {
      report.push(`ÉCHEC ${p.id} : ${e.message}`);
      console.log(report[report.length - 1]);
    }
  }
  fs.writeFileSync(CREDITS, JSON.stringify(credits, null, 1) + "\n");
  if (verify) await verifyUrls();
  console.log(`${report.filter((l) => l.startsWith("OK")).length} OK, ${report.filter((l) => !l.startsWith("OK")).length} échec(s)`);
}

// Vérifie les URL de sources (une par ligne, « # » = commentaire) et les intros Wikipédia.
async function verifyUrls() {
  const file = path.join(root, "tools/personnages/urls.txt");
  const out = { urls: {}, wiki: {} };
  if (fs.existsSync(file)) {
    const urls = fs.readFileSync(file, "utf8").split("\n").map((l) => l.trim()).filter((l) => l && !l.startsWith("#"));
    for (const u of urls) {
      try {
        const r = await fetch(u, { headers: UA, redirect: "follow" });
        const html = await r.text();
        const t = (html.match(/<title[^>]*>([^<]*)<\/title>/i) || [])[1] || "";
        const body = strip(html.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/gi, " "));
        const links = [...new Set([...html.matchAll(/href="([^"]*\/encyclopedie\/(?:personnage|divers)\/[^"]+)"/g)].map((m) => m[1]))].slice(0, 8);
        out.urls[u] = { status: r.status, final: r.url, title: strip(t), links, text: body.slice(0, 6000) };
      } catch (e) {
        out.urls[u] = { status: 0, error: e.message };
      }
      await sleep(400);
    }
  }
  fs.writeFileSync(path.join(root, "tools/personnages/verification.json"), JSON.stringify(out, null, 1) + "\n");
}

main().catch((e) => { console.error(e); process.exit(1); });

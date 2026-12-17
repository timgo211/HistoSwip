// Génère data/lieux.json, la section Lieux de SOURCES.md et la liste des photos de sw.js.
// Usage : node tools/build-lieux.mjs
//
// Entrées :
//  - tools/lieux/fiches-1.mjs, fiches-2.mjs : le contenu des fiches ;
//  - tools/lieux/photos.mjs : l'article Wikipédia de chaque lieu (et l'image Commons choisie) ;
//  - tools/lieux/wiki.json : URL canonique des articles (node tools/fetch-portraits.mjs --lieux --wiki) ;
//  - tools/lieux/credits.json : crédits des photos (node tools/fetch-portraits.mjs --lieux) ;
//  - tools/lieux/legendes.mjs : titre court et texte alternatif de chaque photo ;
//  - tools/sources/dates-v7-suite.mjs : lignes `dates` corrigées ou à deux valeurs (lot V7-suite) ;
//  - tools/lieux/courtes-v7s.mjs, courtes-v7t.mjs : fiches courtes (lots V7-suite et V7-ter),
//    tableau `courtes` de lieux.json ; tools/sources/corrections-v7-ter.mjs : valeurs corrigées ;
//  - tools/sources/lieux-v31b-suite.mjs : décisions du lot V3.1b-suite (source académique
//    qui couvre toute la fiche, ou raison du maintien sur Wikipédia, pages consultées).
//
// Le script refuse : un identifiant en double, une époque, un type, un département ou une
// région inconnus, moins de 4 ou plus de 6 étapes, une étape sans source, une clé de source
// inconnue, une bataille, un personnage ou une fiche liée introuvables, une photo sans texte
// alternatif. Frise : les lots V5 y placent leurs lieux (champ frise) ; depuis le lot V7-quater, les 31 lieux
// du lot 4 y entrent aussi (tools/frise/lieux-v7q.mjs, lu par build-frise). Les fiches courtes restent hors frise.
// Photo : fichier local s'il existe (assets/images/lieux/lieu-<id>.webp), sinon l'URL
// Wikimedia (signalée « à vérifier »), sinon un schéma SVG.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import f1 from "./lieux/fiches-1.mjs";
import f2 from "./lieux/fiches-2.mjs";
import f3 from "./lieux/fiches-3.mjs";
import photos from "./lieux/photos.mjs";
import legendes from "./lieux/legendes.mjs";
import * as v31bs from "./sources/lieux-v31b-suite.mjs";
import * as v33s from "./sources/divergences-v33-suite.mjs";
import * as v43 from "./sources/divergences-v43.mjs";
import construction, { LIBELLES as LIB_CONSTRUCTION } from "./sources/construction-v7.mjs";
import * as datesV7s from "./sources/dates-v7-suite.mjs";
import courtesV7s, { deja as dejaV7s, reportes as reportesV7s } from "./lieux/courtes-v7s.mjs";
import courtesV7t from "./lieux/courtes-v7t.mjs";
import * as corrV7t from "./sources/corrections-v7-ter.mjs";
import { lieuxFrise } from "./frise/lieux-v7q.mjs";
// Lot V7-quinquies : chaque fiche complète renvoie à son événement de la frise (lots V5 : champ frise ;
// lot V7-quater : tools/frise/lieux-v7q.mjs). Les fiches courtes n'en ont pas.
const friseLienOf = (l) => {
  if (l.frise) return { id: `li-${l.id}`, affichage: l.frise[1] };
  const x = lieuxFrise.find(([id]) => id === l.id);
  if (!x) throw new Error(`V7-quinquies : ${l.id} n'a pas d'événement dans la frise`);
  return { id: `li-${l.id}`, affichage: x[2] };
};

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const read = (f, dflt) => (fs.existsSync(path.join(root, f)) ? JSON.parse(fs.readFileSync(path.join(root, f), "utf8")) : dflt);
const main = read("data/main.json");
const regions = read("data/regions.json");
const bat = read("data/batailles.json");
const pers = read("data/personnages.json");
const wiki = read("tools/lieux/wiki.json", {});
const credits = read("tools/lieux/credits.json", {});

const EPOQUES = ["prehistoire", "antiquite", "moyen-age", "ancien-regime", "revolution-empire", "xixe", "xxe"];
const TYPES = [
  { id: "prehistorique", label: "Site préhistorique" },
  { id: "antique", label: "Monument antique" },
  { id: "medieval", label: "Édifice médiéval" },
  { id: "chateau", label: "Château" },
  { id: "royal", label: "Monument royal" },
  { id: "revolutionnaire", label: "Édifice révolutionnaire ou impérial" },
  { id: "xixe", label: "Monument du XIXe siècle" },
  { id: "memoire", label: "Lieu de mémoire" },
  { id: "moderne", label: "Musée ou monument moderne" },
];
const VOLUME = 34; // 30 lieux demandés + la citadelle de Bonifacio (décision de Tim, lot 4) + Montluc (V5) + Fort Delgrès et Habitation Clément (V5-suite)

const fiches = [...f1, ...f2, ...f3];
const errors = [];
const fail = (id, msg) => errors.push(`${id} : ${msg}`);

// Index des fiches existantes (liens croisés)
const accueil = new Set(main.chapters.flatMap((c) => c.cards.map((x) => x.id)));
const regCards = new Set();
const depts = new Map();     // code → { code, nom, region }
const regionById = new Map();
regions.regions.forEach((r) => {
  regionById.set(r.id, r);
  r.cards.forEach((c) => regCards.add(c.id));
  r.depts.forEach((d) => { depts.set(d.code, { ...d, region: r }); d.cards.forEach((c) => regCards.add(c.id)); });
});
// Titre de chaque carte (lien de l'app → titre), pour les liens « Cité dans » des fiches courtes.
const cardTitle = new Map();
main.chapters.forEach((c) => c.cards.forEach((x) => cardTitle.set(`accueil-${x.id}`, x.title)));
regions.regions.forEach((r) => { r.cards.forEach((x) => cardTitle.set(`regions-${x.id}`, x.title)); r.depts.forEach((d) => d.cards.forEach((x) => cardTitle.set(`regions-${x.id}`, x.title))); });
function checkLien(lien) {
  const k = lien.slice(lien.indexOf("-") + 1);
  if (lien.startsWith("accueil-")) return accueil.has(k);
  if (lien.startsWith("regions-dept-")) return depts.has(k.slice(5)) && depts.get(k.slice(5)).cards.length > 0;
  if (lien.startsWith("regions-")) return regCards.has(k);
  if (lien.startsWith("region-")) return regionById.has(k) && regionById.get(k).cards.length > 0;
  return false;
}

const ids = new Set();
const out = fiches.map((l, order) => {
  if (ids.has(l.id)) fail(l.id, "identifiant en double");
  ids.add(l.id);
  if (!/^[a-z][a-z0-9-]*$/.test(l.id)) fail(l.id, "identifiant invalide");
  if (!EPOQUES.includes(l.epoque)) fail(l.id, `époque inconnue ${l.epoque}`);
  if (!TYPES.some((t) => t.id === l.type)) fail(l.id, `type inconnu ${l.type}`);
  if (l.etapes.length < 4 || l.etapes.length > 6) fail(l.id, `${l.etapes.length} étapes (4 à 6)`);
  if (!l.resume || l.resume.length > 260) fail(l.id, "résumé absent ou trop long (260 caractères au plus)");

  // Localisation : département (métropole) ou région (outre-mer, sans département dans regions.json)
  let dept = null, region;
  if (l.dept) {
    const d = depts.get(l.dept);
    if (!d) { fail(l.id, `département inconnu ${l.dept}`); return null; }
    dept = { code: d.code, nom: d.name };
    region = d.region;
  } else {
    region = regionById.get(l.region);
    if (!region) { fail(l.id, `région inconnue ${l.region}`); return null; }
  }
  // « Voir dans Régions » : la série du département, ou l'écran de la région d'outre-mer.
  const regionsLien = dept ? `regions-dept-${dept.code}` : `region-${region.id}`;
  if (!checkLien(regionsLien)) fail(l.id, `lien Régions introuvable ${regionsLien}`);
  const deptsLies = (l.deptsLies || []).map((c) => {
    const d = depts.get(c);
    if (!d) { fail(l.id, `département lié inconnu ${c}`); return null; }
    return { code: c, nom: d.name, lien: `regions-dept-${c}` };
  }).filter(Boolean);

  // Sources : l'article Wikipédia + les références
  const ph = photos.find((x) => x.id === l.id);
  if (!ph) fail(l.id, "absent de tools/lieux/photos.mjs");
  else if (ph.fichier && !ph.raison) fail(l.id, "photo alternative sans raison (champ raison de tools/lieux/photos.mjs)");
  const w = wiki[l.id] && wiki[l.id].url ? wiki[l.id] : credits[l.id] && credits[l.id].wiki;
  const sources = {};
  if (w && w.url) sources.wp = { label: `« ${w.title} », Wikipédia (fr)`, url: w.url };
  else fail(l.id, "URL Wikipédia inconnue (lancer node tools/fetch-portraits.mjs --lieux --wiki)");
  // Lots V5 : autres sources consultées, citées par clé dans les étapes.
  Object.entries(l.consultees || {}).forEach(([k, s]) => { if (!s.url) fail(l.id, `source consultée sans URL ${k}`); sources[k] = { label: s.label, url: s.url }; });
  if ((l.consultees || l.frise) && !l.lot) fail(l.id, "champs consultees et frise réservés aux fiches des lots V5 (champ lot)");
  if (l.frise && !/^~?-?\d+(?:-\d\d)?(?:-\d\d)?$/.test(l.frise[0])) fail(l.id, `date de frise illisible ${l.frise[0]}`);
  l.refs.forEach((label, i) => { sources[`ref${i + 1}`] = { label }; });
  const etapes = l.etapes.map(([titre, texte, src], i) => {
    if (!titre || !texte) fail(l.id, `étape ${i + 1} incomplète`);
    if (!src || !src.length) fail(l.id, `étape ${i + 1} sans source`);
    (src || []).forEach((k) => { if (!sources[k]) fail(l.id, `étape ${i + 1} : source inconnue ${k}`); });
    return { titre, texte, sources: src };
  });
  // Lot V3.3-suite : étapes corrigées (tools/sources/divergences-v33-suite.mjs). Le texte doit
  // être exactement le texte corrigé ; les sources qui le confirment s'ajoutent à l'étape.
  // Lot V4.3 : même mécanisme (tools/sources/divergences-v43.mjs).
  const corrSources = { ...v33s.sources, ...v43.sources };
  for (const c of [...v33s.corrections, ...v43.corrections].filter((x) => x.ou === `lieux:${l.id}`)) {
    const m = c.champ.match(/^etapes\[(\d+)\]\.(titre|texte)$/);
    const e = m && etapes[Number(m[1])];
    if (!e || e[m[2]] !== c.apres) { fail(l.id, `${c.decision} : ${c.champ} différent du texte corrigé`); continue; }
    c.sourcesAjoutees.forEach((k) => {
      if (!corrSources[k]) fail(l.id, `${c.decision} : source inconnue ${k}`);
      sources[k] = { ...corrSources[k] };
      if (!e.sources.includes(k)) e.sources = [...e.sources, k];
    });
  }
  // Décision de Tim (V3.1b-suite) : les ouvrages de `refs` n'ont pas été consultés ; ils ne
  // sont plus des sources d'étape mais une bibliographie indicative, affichée à part
  // (« Pour aller plus loin »).
  const bibliographie = l.refs.slice();
  Object.keys(sources).filter((k) => /^ref\d+$/.test(k)).forEach((k) => delete sources[k]);
  etapes.forEach((e) => { e.sources = e.sources.filter((k) => !/^ref\d+$/.test(k)); if (!e.sources.length) fail(l.id, "étape sans source consultée"); });
  // Lot V3.1b-suite : une décision par fiche. Une fiche remplacée (couverte à 100 %)
  // quitte Wikipédia ; ses étapes citent la nouvelle source.
  const rep = v31bs.remplacees[l.id];
  if (!rep && !v31bs.conservees[l.id] && !l.lot) fail(l.id, "aucune décision V3.1b-suite (tools/sources/lieux-v31b-suite.mjs)");
  if (!v31bs.consultees[l.id] && !l.lot) fail(l.id, "aucune page consultée notée (tools/sources/lieux-v31b-suite.mjs)");
  if (rep) {
    delete sources.wp;
    rep.forEach((s, i) => { sources[`src${i + 1}`] = { label: s.label, url: s.url }; });
    etapes.forEach((e) => { e.sources = rep.map((s, i) => `src${i + 1}`); });
  }

  // Lot V7 : construction (bâtiment), période (site) ou inauguration (lieu contemporain),
  // affichée dans l'en-tête ; 2 sources au moins (tools/sources/construction-v7.mjs). Les sources
  // s'ajoutent à la fin de la liste de la fiche (les numéros des étapes ne changent pas) ;
  // une source déjà citée par la fiche (même URL) garde son numéro.
  const cv = construction[l.id];
  let constr = null;
  if (!cv) fail(l.id, "aucune date de construction, période ou inauguration (tools/sources/construction-v7.mjs)");
  else {
    if (!LIB_CONSTRUCTION[cv.categorie]) fail(l.id, `catégorie V7 inconnue ${cv.categorie}`);
    if (!cv.valeur) fail(l.id, "valeur V7 absente");
    if ((cv.sources || []).length < 2) fail(l.id, "date V7 appuyée sur moins de 2 sources");
    let n = 0;
    const cles = (cv.sources || []).map((s) => {
      const src = s.wp ? (w && w.url ? { label: `« ${w.title} », Wikipédia (fr)`, url: w.url } : null) : { label: s.label, url: s.url };
      if (!src || !src.url) { fail(l.id, "source V7 sans URL"); return null; }
      if (!s.passage) fail(l.id, `source V7 sans passage lu : ${src.label}`);
      const deja = Object.keys(sources).find((k) => sources[k].url === src.url);
      if (deja) return deja;
      const k = `c${++n}`;
      sources[k] = src;
      return k;
    }).filter(Boolean);
    if (new Set(cles).size < 2) fail(l.id, "date V7 : 2 sources distinctes exigées");
    constr = { categorie: cv.categorie, libelle: LIB_CONSTRUCTION[cv.categorie], valeur: cv.valeur, sources: cles,
      ...(cv.precision ? { precision: cv.precision } : {}), ...(cv.divergence ? { divergence: cv.divergence } : {}) };
  }

  // Lot V7-suite (partie A) : ligne `dates` corrigée (2 sources) ou à deux valeurs
  // (tools/sources/dates-v7-suite.mjs). Le texte doit être exactement le texte décidé ; les
  // sources s'ajoutent à la fin de la liste (même URL = même numéro).
  let datesSources = null;
  const dc = datesV7s.corrections.find((x) => x.ou === `lieux:${l.id}`);
  if (dc) {
    const d = datesV7s.decisions.find((x) => x.id === dc.decision);
    if (l.dates !== dc.apres) fail(l.id, `${dc.decision} : ligne dates différente du texte décidé`);
    if (!d || !["corrigée", "deux valeurs"].includes(d.verdict) || d.preuves.length < 2) fail(l.id, `${dc.decision} : décision absente ou à moins de 2 sources`);
    else {
      let n = 0;
      datesSources = d.preuves.map(([k, passage]) => {
        if (!passage) fail(l.id, `${dc.decision} : source sans passage lu`);
        const src = k === "wp" ? (w && w.url ? { label: `« ${w.title} », Wikipédia (fr)`, url: w.url } : null) : datesV7s.sources[k];
        if (!src || !src.url) { fail(l.id, `${dc.decision} : source inconnue ${k}`); return null; }
        const deja = Object.keys(sources).find((x) => sources[x].url === src.url);
        if (deja) return deja;
        const key = `d${++n}`;
        sources[key] = { label: src.label, url: src.url };
        return key;
      }).filter(Boolean);
      if (new Set(datesSources).size < 2) fail(l.id, `${dc.decision} : 2 sources distinctes exigées`);
    }
  }

  const batailles = l.batailles.map(([id, role]) => {
    const b = bat.battles.find((x) => x.id === id);
    if (!b) { fail(l.id, `bataille introuvable ${id}`); return null; }
    return { id, nom: b.name, date: b.date, role };
  }).filter(Boolean);
  const personnages = l.personnages.map(([id, role]) => {
    const p = pers.personnages.find((x) => x.id === id);
    if (!p) { fail(l.id, `personnage introuvable ${id}`); return null; }
    return { id, nom: p.nom, role };
  }).filter(Boolean);
  const liens = l.fiches.map(([lien, label]) => {
    if (!checkLien(lien)) fail(l.id, `fiche liée introuvable ${lien}`);
    return { lien, label };
  });

  // Photo
  const c = credits[l.id];
  const local = `assets/images/lieux/lieu-${l.id}.webp`;
  let photo;
  if (c && fs.existsSync(path.join(root, local))) photo = { src: local, largeur: c.width, hauteur: c.height, statut: "local" };
  else if (c && c.thumb) photo = { src: c.thumb, statut: "externe" };
  else photo = { src: null, statut: "svg" };
  const lg = legendes[l.id] || {};
  if (c) Object.assign(photo, {
    fichier: c.file, page: c.page,
    auteur: lg.auteur || (c.author && !/^https?:|provided to Wikimedia|Unknown author/i.test(c.author) ? c.author : "Auteur inconnu"),
    licence: c.license, licenceUrl: c.licenseUrl || null, date: lg.date || c.date || null,
  });
  photo.alt = lg.alt || null;
  photo.titre = lg.titre || l.nom;

  return {
    id: l.id, nom: l.nom, commune: l.commune, dept, region: { id: region.id, nom: region.name },
    ...(deptsLies.length ? { deptsLies } : {}),
    epoque: l.epoque, type: l.type, dates: l.dates, ...(datesSources ? { datesSources } : {}), ...(constr ? { construction: constr } : {}), resume: l.resume,
    photo, etapes, incertitudes: l.incertitudes, sources, bibliographie,
    regionsLien, batailles, personnages, liens, ordre: order,
    ...(l.lot ? { lot: l.lot } : {}), ...(l.frise ? { frise: { date: l.frise[0], affichage: l.frise[1] } } : {}),
    // Lot V7-quinquies : bouton « Voir dans la frise » (événement li-<id>, date affichée dans la frise).
    friseLien: friseLienOf(l),
  };
}).filter(Boolean);

// Légende sous la photo : titre court, auteur, date, licence.
out.forEach((l) => {
  const c = l.photo;
  if (c.statut === "svg") c.legende = `${c.titre} : schéma, aucune photo sous licence libre retenue`;
  else {
    const d = c.date && (String(c.date).match(/\b(1\d{3}|20\d\d)\b/) || [])[0]; // année seule dans la légende
    c.legende = [c.titre, c.auteur, d].filter(Boolean).join(", ") + ` (${c.licence})`;
  }
  if (!c.alt) errors.push(`${l.id} : texte alternatif de la photo manquant (tools/lieux/legendes.mjs)`);
  delete c.titre;
});

const cvHasWp = (l) => ((l.construction || {}).sources || []).some((x) => x.wp);
// Lot V7-suite (partie B) : fiches courtes (tools/lieux/courtes-v7s.mjs). Pas de récit : nom,
// construction (2 sources au moins), localisation, époque, photo, notice POP, cartes d'origine.
const courtes = [...courtesV7s.map((l) => ({ ...l, lot: "V7-suite" })), ...courtesV7t.map((l) => ({ ...l, lot: "V7-ter" }))].map((l) => {
  const f = (msg) => errors.push(`${l.id} (fiche courte) : ${msg}`);
  if (ids.has(l.id)) f("identifiant déjà pris par une fiche complète ou une autre fiche courte");
  ids.add(l.id);
  if (!/^[a-z][a-z0-9-]*$/.test(l.id)) f("identifiant invalide");
  if (!l.nom || !l.commune) f("nom ou commune absent");
  if (!EPOQUES.includes(l.epoque)) f(`époque inconnue ${l.epoque}`);
  if (!TYPES.some((t) => t.id === l.type)) f(`type inconnu ${l.type}`);
  // Département (métropole, Corse) ou région seule (outre-mer sans département dans regions.json).
  let dept = null, region;
  if (l.dept) {
    const d = depts.get(l.dept);
    if (!d) { f(`département inconnu ${l.dept}`); return null; }
    dept = { code: d.code, nom: d.name }; region = d.region;
  } else {
    region = regionById.get(l.region);
    if (!region) { f(`région inconnue ${l.region}`); return null; }
  }
  const regionsLien = dept ? `regions-dept-${dept.code}` : `region-${region.id}`;
  if (!checkLien(regionsLien)) f(`lien Régions introuvable ${regionsLien}`);
  if (!(l.cartes || []).length) f("aucune carte d'origine");
  const cartes = (l.cartes || []).map((lien) => {
    if (!checkLien(lien) || !cardTitle.has(lien)) f(`carte d'origine introuvable ${lien}`);
    return { lien, titre: cardTitle.get(lien) || lien, onglet: lien.startsWith("accueil-") ? "Accueil" : "Régions" };
  });
  if (l.pop && !/^PA\d{8}$/.test(l.pop)) f(`notice POP mal formée ${l.pop}`);
  const pop = l.pop ? { id: l.pop, url: `https://pop.culture.gouv.fr/notice/merimee/${l.pop}` } : null;

  // `sansWikipedia` (V7-ter, mémorial de Cayenne) : ni article ni photo Commons ; schéma SVG.
  const ph = photos.find((x) => x.id === l.id);
  if (!ph && !l.sansWikipedia) f("absent de tools/lieux/photos.mjs");
  const w = wiki[l.id] && wiki[l.id].url ? wiki[l.id] : credits[l.id] && credits[l.id].wiki;
  const sources = {};
  if (w && w.url) sources.wp = { label: `« ${w.title} », Wikipédia (fr)`, url: w.url };
  else if (!l.sansWikipedia) f("URL Wikipédia inconnue (lancer node tools/fetch-portraits.mjs --lieux --wiki)");
  if (l.sansWikipedia && (cvHasWp(l) || ph)) f("sansWikipedia : aucune source wp ni photo attendue");
  const cv = l.construction || {};
  if (!LIB_CONSTRUCTION[cv.categorie]) f(`catégorie inconnue ${cv.categorie}`);
  if (!cv.valeur) f("valeur de construction absente");
  if ((cv.sources || []).length < 2) f("construction appuyée sur moins de 2 sources");
  let n = 0;
  const cles = (cv.sources || []).map((s) => {
    const src = s.wp ? sources.wp : { label: s.label, url: s.url };
    if (!src || !src.url) { f("source sans URL"); return null; }
    if (!s.passage) f(`source sans passage lu : ${src.label}`);
    const deja = Object.keys(sources).find((k) => sources[k].url === src.url);
    if (deja) return deja;
    const k = `c${++n}`;
    sources[k] = { label: src.label, url: src.url };
    return k;
  }).filter(Boolean);
  if (new Set(cles).size < 2) f("construction : 2 sources distinctes exigées");
  // La notice POP est toujours listée dans les sources (lien demandé par Tim).
  if (pop && !Object.values(sources).some((s) => s.url === pop.url)) sources.pop = { label: `Notice Mérimée ${pop.id}, POP, ministère de la Culture`, url: pop.url };

  const c = credits[l.id];
  const local = `assets/images/lieux/lieu-${l.id}.webp`;
  let photo;
  if (c && fs.existsSync(path.join(root, local))) photo = { src: local, largeur: c.width, hauteur: c.height, statut: "local" };
  else if (c && c.thumb) photo = { src: c.thumb, statut: "externe" };
  else photo = { src: null, statut: "svg" };
  const lg = legendes[l.id] || {};
  if (c) Object.assign(photo, {
    fichier: c.file, page: c.page,
    auteur: lg.auteur || (c.author && !/^https?:|provided to Wikimedia|Unknown author/i.test(c.author) ? c.author : "Auteur inconnu"),
    licence: c.license, licenceUrl: c.licenseUrl || null, date: lg.date || c.date || null,
  });
  photo.alt = lg.alt || null;
  photo.titre = lg.titre || l.nom;
  return {
    id: l.id, nom: l.nom, commune: l.commune, ...(dept ? { dept } : {}), region: { id: region.id, nom: region.name },
    epoque: l.epoque, type: l.type, courte: true,
    construction: { categorie: cv.categorie, libelle: LIB_CONSTRUCTION[cv.categorie], valeur: cv.valeur, sources: cles,
      ...(cv.precision ? { precision: cv.precision } : {}), ...(cv.divergence ? { divergence: cv.divergence } : {}) },
    photo, sources, regionsLien, cartes, ...(pop ? { pop } : {}), lot: l.lot,
  };
}).filter(Boolean);
courtes.forEach((l) => {
  const c = l.photo;
  if (c.statut === "svg") c.legende = `${c.titre} : schéma, aucune photo sous licence libre retenue`;
  else {
    const d = c.date && (String(c.date).match(/\b(1\d{3}|20\d\d)\b/) || [])[0];
    c.legende = [c.titre, c.auteur, d].filter(Boolean).join(", ") + ` (${c.licence})`;
  }
  if (!c.alt) errors.push(`${l.id} : texte alternatif de la photo manquant (tools/lieux/legendes.mjs)`);
  delete c.titre;
});
// Lot V7-ter : valeurs des fiches courtes corrigées (tools/sources/corrections-v7-ter.mjs).
for (const c of corrV7t.corrections.filter((x) => x.ou.startsWith("courtes:"))) {
  const l = courtes.find((x) => `courtes:${x.id}` === c.ou);
  const d = corrV7t.decisions.find((x) => x.id === c.decision);
  const v = l && c.champ.split(".").reduce((o, k) => (o ? o[k] : undefined), l);
  if (v !== c.apres) errors.push(`${c.ou} : ${c.champ} différent du texte décidé (${c.decision})`);
  if (!d || d.preuves.length < 2) errors.push(`${c.ou} : décision ${c.decision} absente ou à moins de 2 sources`);
}
reportesV7s.forEach((r) => { if (!courtesV7t.some((l) => l.cartes.some((x) => r.cartes.includes(x)))) errors.push(`${r.nom} : reporté en V7-ter mais sans fiche courte (courtes-v7t.mjs)`); });
dejaV7s.filter((id) => !out.some((l) => l.id === id)).forEach((id) => errors.push(`${id} : noté comme fiche complète existante (courtes-v7s.mjs, deja) mais introuvable`));
reportesV7s.forEach((r) => r.cartes.forEach((lien) => { if (!checkLien(lien)) errors.push(`${r.nom} (V7-ter) : carte introuvable ${lien}`); }));
datesV7s.corrections.filter((c) => !out.some((l) => c.ou === `lieux:${l.id}`)).forEach((c) => errors.push(`${c.ou} : correction V7-suite sans fiche`));
const tous = [...out, ...courtes];

Object.keys(construction).filter((id) => !out.some((l) => l.id === id)).forEach((id) => errors.push(`${id} : entrée V7 sans lieu (tools/sources/construction-v7.mjs)`));
if (out.length !== VOLUME) errors.push(`volume : ${out.length} fiches (${VOLUME} attendues)`);
const regionsCouvertes = new Set(out.map((l) => l.region.id));
const metro = regions.regions.filter((r) => r.depts.length).map((r) => r.id);
const vides = metro.filter((r) => !regionsCouvertes.has(r));
if (vides.length) errors.push(`régions métropolitaines sans lieu : ${vides.join(", ")}`);
if (errors.length) {
  console.error("Erreurs :\n - " + errors.join("\n - "));
  process.exit(1);
}

const data = {
  _comment: "Généré par tools/build-lieux.mjs depuis tools/lieux/. Ne pas éditer à la main. Voir README, section Lieux de mémoire.",
  version: 1,
  types: TYPES,
  lieux: out,
  courtes,
};
fs.writeFileSync(path.join(root, "data/lieux.json"), JSON.stringify(data, null, 1) + "\n");

// Section Lieux de SOURCES.md
const st = tous.reduce((m, l) => { m[l.photo.statut] = (m[l.photo.statut] || 0) + 1; return m; }, {});
const esc = (s) => String(s || "").replace(/\|/g, "\\|");
const md = ["<!-- lieux:start -->", "## Lieux de mémoire", "",
  "Généré par `tools/build-lieux.mjs`. Chaque fiche cite, étape par étape, l'article de Wikipédia (fr) du lieu, ou depuis le lot V3.1b-suite la source institutionnelle qui couvre toute la fiche. Les références de fin de fiche (ouvrages, mentions UNESCO sans lien) sont une bibliographie indicative, non consultée (« Pour aller plus loin »), séparée des sources. Les points incertains ou débattus sont signalés sur la fiche.", "",
  "**Frise** : depuis le lot V5, les lieux ajoutés à la demande de Tim y entrent, à la date choisie dans la fiche (champ `frise`). Depuis le lot V7-quater, les 31 lieux du lot 4 y entrent aussi (début de construction, période d'occupation ou inauguration, date tirée de la fiche : voir « Bilan du lot V7-quater » dans la section Frise). Les fiches courtes restent hors de la frise.", "",
  `**Photos** : ${st.local || 0} téléchargées (WEBP dans \`assets/images/lieux/\`), ${st.externe || 0} servies depuis Wikimedia Commons (⚠️ à vérifier), ${st.svg || 0} schémas SVG. Aucune image générée par IA.`, "",
  "### Crédits photographiques / Lieux", "",
  "| Lieu | Photo (fichier Commons) | Auteur | Date | Licence | Fichier |",
  "|---|---|---|---|---|---|",
  ...tous.map((l) => {
    const c = l.photo;
    if (c.statut === "svg") return `| ${esc(l.nom)} | Schéma SVG, aucune photo libre retenue | — | — | — | — |`;
    return `| ${esc(l.nom)} | [${esc(c.fichier)}](${c.page}) | ${esc(c.auteur)} | ${esc(c.date || "—")} | ${c.licenceUrl ? `[${esc(c.licence)}](${c.licenceUrl})` : esc(c.licence)} | ${c.statut === "local" ? "`" + c.src + "`" : "⚠️ À VÉRIFIER : URL externe"} |`;
  }),
  "", "#### Photos alternatives (autre image que celle de l'article Wikipédia)", "",
  ...photos.filter((x) => x.raison).map((x) => `- **${tous.find((l) => l.id === x.id).nom}** : ${x.raison}`),
  "", "### Sources des fiches", "",
  ...out.map((l) => `- **${l.nom}** : ${Object.values(l.sources).map((s) => (s.url ? `[${s.label}](${s.url})` : s.label)).join(" ; ")}${l.sources.wp && !l.lot ? " — *Wikipédia : source secondaire, aucune source académique accessible trouvée*" : ""}${l.bibliographie.length ? `<br>*Pour aller plus loin (bibliographie indicative, non consultée)* : ${l.bibliographie.join(" ; ")}` : ""}`),
  ...bilanV31bs(),
  ...bilanV5(),
  ...bilanV7(),
  ...bilanV7s(),
  ...bilanV7t(),
  "<!-- lieux:end -->"];
function bilanV7() {
  const lien = (l, k) => { const s = l.sources[k]; return `[${s.label}](${s.url})`; };
  const nb = (c) => out.filter((l) => l.construction && l.construction.categorie === c).length;
  return ["", "### Bilan du lot V7 (dates de construction, 16/12/2026)", "",
    "Chaque fiche affiche dans son en-tête une ligne « Construction » (bâtiment ou édifice), « Période » (site naturel ou archéologique) ou « Inauguration » (lieu contemporain), appuyée sur 2 sources indépendantes au moins. La valeur affichée est ce que les sources disent toutes ; un détail donné par une seule source lui est attribué ; quand les sources divergent, les deux valeurs sont affichées avec leur source. Aucun texte existant n'a été modifié. Passages lus et décisions : `tools/sources/construction-v7.mjs` (Wikipédia par l'API MediaWiki, autres pages par WebFetch, le 16/12/2026).", "",
    `| Catégorie | Lieux |`, "|---|---|",
    `| Bâtiment / édifice (Construction) | ${nb("batiment")} |`, `| Site naturel ou archéologique (Période) | ${nb("site")} |`, `| Lieu de mémoire contemporain (Inauguration) | ${nb("contemporain")} |`, "",
    "| Lieu | Catégorie | Valeur affichée | Divergence | Sources |", "|---|---|---|---|---|",
    ...out.map((l) => { const c = l.construction; return `| ${esc(l.nom)} | ${c.libelle} | ${esc(c.valeur)}${c.precision ? ` (${esc(c.precision)})` : ""} | ${c.divergence ? esc(c.divergence) : "—"} | ${c.sources.map((k) => lien(l, k)).join(" ; ")} |`; })];
}
function bilanV7s() {
  const lien = (l, k) => { const s = l.sources[k]; return `[${s.label}](${s.url})`; };
  const ref = (l, k) => (datesV7s.sources[k] ? `[${datesV7s.sources[k].label}](${datesV7s.sources[k].url})` : lien(l, k));
  return ["", "### Bilan du lot V7-suite (dates corrigées et fiches courtes, 16/12/2026)", "",
    "**A. Lignes de dates des fiches.** Règle de Tim : une date n'est corrigée que si 2 sources indépendantes confirment la nouvelle valeur ; sinon les deux valeurs sont affichées, chacune avec sa source. Le Panthéon affiche les deux valeurs à la demande de Tim. Passages lus et décisions : `tools/sources/dates-v7-suite.mjs` ; les sources s'ajoutent à la liste de la fiche et leurs numéros s'affichent après la ligne.", "",
    "| Lieu | Avant | Après | Décision | Sources |", "|---|---|---|---|---|",
    ...datesV7s.corrections.map((c) => {
      const l = out.find((x) => c.ou === `lieux:${x.id}`);
      const d = datesV7s.decisions.find((x) => x.id === c.decision);
      return `| ${esc(l.nom)} | ${esc(c.avant)} | ${esc(c.apres)} | ${d.verdict === "corrigée" ? "corrigée (2 sources)" : "deux valeurs affichées"} | ${(l.datesSources || []).map((k) => lien(l, k)).join(" ; ")} |`;
    }), "",
    `**B. Fiches courtes (${courtes.filter((l) => l.lot === "V7-suite").length}).** Bâtiments cités dans une carte de l'Accueil ou des Régions, sans fiche complète. Chaque fiche donne le nom, la construction (2 sources au moins, valeur commune aux sources, détail d'une seule source attribué, divergence affichée avec chaque valeur), la commune, le département et la région, l'époque, la photo (Wikimedia Commons), la notice POP quand elle existe et la carte d'origine. Pas de récit en étapes ni d'écoute continue. Données : \`tools/lieux/courtes-v7s.mjs\`.`, "",
    "| Fiche courte | Commune | Construction | Divergence ou précision | Carte d'origine | Sources |", "|---|---|---|---|---|---|",
    ...courtes.filter((l) => l.lot === "V7-suite").map((l) => { const c = l.construction; return `| ${esc(l.nom)} | ${esc(l.commune)} (${l.dept.code}) | ${esc(c.valeur)} | ${esc(c.divergence ? "⚖️ " + c.divergence : c.precision || "—")} | ${l.cartes.map((x) => `${x.onglet} : « ${esc(x.titre)} »`).join(" ; ")} | ${Object.keys(l.sources).map((k) => lien(l, k)).join(" ; ")} |`; }), "",
    `**Déjà des fiches complètes** (pas de fiche courte en double) : ${dejaV7s.map((id) => out.find((l) => l.id === id).nom).join(", ")}.`, "",
    `**Reportés au lot V7-ter** (${reportesV7s.length}, limite de 20 fiches retenue pour ce lot ; ajoutés depuis, voir le bilan du lot V7-ter) : ${reportesV7s.map((r) => `${r.nom} (${r.cartes.join(", ")})`).join(" ; ")}.`];
}
function bilanV7t() {
  const lien = (l, k) => { const s = l.sources[k]; return `[${s.label}](${s.url})`; };
  const src = (k) => `[${corrV7t.sources[k].label}](${corrV7t.sources[k].url})`;
  const t = courtes.filter((l) => l.lot === "V7-ter");
  const V = { "corrigée": "corrigée (2 sources)", "documentée": "source discordante documentée" };
  return ["", "### Bilan du lot V7-ter (12 fiches courtes, carte d'Orange, Garabit et pont Valentré, 16/12/2026)", "",
    "**A et C. Textes corrigés ou complétés.** Règle de Tim : correction seulement sur 2 sources indépendantes ; sinon les deux valeurs. Passages lus et décisions : `tools/sources/corrections-v7-ter.mjs`.", "",
    "| Où | Avant | Après | Décision | Sources lues |", "|---|---|---|---|---|",
    ...corrV7t.corrections.map((c) => { const d = corrV7t.decisions.find((x) => x.id === c.decision); return `| ${c.ou === "regions:pac-3" ? "Carte Régions « Le théâtre antique d'Orange » (pac-3), date" : `Fiche courte ${esc(courtes.find((x) => `courtes:${x.id}` === c.ou).nom)}, ${c.champ.replace("construction.", "")}`} | ${esc(c.avant)} | ${esc(c.apres)} | ${V[d.verdict]} | ${d.preuves.map(([k]) => src(k)).join(" ; ")} |`; }), "",
    ...corrV7t.decisions.map((d) => `- **${d.sujet}** : ${d.raison}`), "",
    `**B. Fiches courtes ajoutées (${t.length}).** Les 12 bâtiments reportés au lot V7-suite. Même format. Cas tranchés : la Cité de la gastronomie et le mémorial de Cayenne sont des lieux contemporains (date d'inauguration) ; l'abbaye de Saint-Maur, démolie, affiche sa fondation et sa démolition (1751) ; le mémorial de Cayenne n'a ni article Wikipédia ni photo libre trouvée sur Commons (schéma SVG). Données : \`tools/lieux/courtes-v7t.mjs\`.`, "",
    "| Fiche courte | Commune | Construction | Divergence ou précision | Carte d'origine | Sources |", "|---|---|---|---|---|---|",
    ...t.map((l) => { const c = l.construction; return `| ${esc(l.nom)} | ${esc(l.commune)} (${l.dept ? l.dept.code : l.region.nom}) | ${c.libelle} : ${esc(c.valeur)} | ${esc(c.divergence ? "⚖️ " + c.divergence : c.precision || "—")} | ${l.cartes.map((x) => `${x.onglet} : « ${esc(x.titre)} »`).join(" ; ")} | ${Object.keys(l.sources).map((k) => lien(l, k)).join(" ; ")} |`; })];
}
function bilanV5() {
  const v5 = out.filter((l) => l.lot);
  if (!v5.length) return [];
  return ["", "### Lots V5 (fiches ajoutées le 15/12/2026)", "",
    "Ces fiches n'ont pas de décision V3.1b-suite : elles sont sourcées dès leur création. Chaque étape cite les pages lues (Wikipédia par l'API MediaWiki, les autres par WebFetch, le 15/12/2026). Les divergences sont signalées sur la fiche (« Points incertains ») et dans AUDIT.md.", "",
    ...v5.map((l) => `- **${l.nom}** (${l.lot}) : ${Object.values(l.sources).map((s) => `[${s.label}](${s.url})`).join(" ; ")}`)];
}
function bilanV31bs() {
  const lien = (s) => (s.url ? `[${s.label}](${s.url})` : s.label);
  const rem = out.filter((l) => v31bs.remplacees[l.id]);
  const cons = out.filter((l) => l.sources.wp && v31bs.conservees[l.id]);
  const nbEt = Object.values(v31bs.conservees).reduce((n, c) => n + Object.keys(c.couvertes || {}).length, 0);
  return ["", "### Bilan du lot V3.1b-suite (Lieux de mémoire)", "",
    "Règle : une fiche ne change de source que si la nouvelle page contient tous ses faits (résumé et chaque étape). Aucun texte n'a été modifié. Pages consultées : sites des gestionnaires (CMN, musées, châteaux), UNESCO, ministère de la Culture (POP), Larousse, Universalis. Décisions et passages cités : `tools/sources/lieux-v31b-suite.mjs` ; écarts relevés : AUDIT.md (V3.3). Liens lus par WebFetch le 14/12/2026 ; ceux que le proxy de test bloque sont « non testables ».", "",
    "| Lieux | Fiches | Remplacées | Restées sur Wikipédia | Étapes couvertes dans les fiches restées |", "|---|---|---|---|---|",
    `| Lieux de mémoire | ${out.filter((l) => !l.lot).length} | ${rem.length} | ${cons.length} | ${nbEt} |`, "",
    ...(rem.length ? ["**Fiches remplacées**", "", ...rem.map((l) => `- **${l.nom}** : ${Object.values(l.sources).map(lien).join(" ; ")}`), ""] : ["**Fiches remplacées** : aucune (aucune page consultée ne couvre une fiche entière).", ""]),
    "**Fiches restées sur Wikipédia** (Wikipédia — source secondaire, aucune source académique accessible trouvée qui couvre toute la fiche)", "",
    ...cons.map((l) => {
      const c = v31bs.conservees[l.id];
      const et = Object.keys(c.couvertes || {});
      return `- **${l.nom}** : ${c.raison}${et.length ? ` Étape${et.length > 1 ? "s" : ""} couverte${et.length > 1 ? "s" : ""} : ${et.join(", ")}.` : ""} Pages lues : ${(v31bs.consultees[l.id] || []).map(lien).join(" ; ")}.`;
    }), ""];
}
const sp = path.join(root, "SOURCES.md");
let src = fs.readFileSync(sp, "utf8");
const block = md.join("\n");
if (src.includes("<!-- lieux:start -->")) src = src.replace(/<!-- lieux:start -->[\s\S]*<!-- lieux:end -->/, block);
else src = src.replace(/\s*$/, "\n\n" + block + "\n");
fs.writeFileSync(sp, src);

// Service worker : photos locales dans ASSETS, photos externes dans EXTERNAL.
const swp = path.join(root, "sw.js");
let sw = fs.readFileSync(swp, "utf8");
const list = (s, ind) => tous.filter((l) => l.photo.statut === s).map((l) => `${ind}"${l.photo.src}",`).join("\n");
sw = sw.replace(/( *)\/\/ lieux:start[^\n]*\n[\s\S]*?( *)\/\/ lieux:end/, (m, a, b2) => `${a}// lieux:start (généré par tools/build-lieux.mjs)\n${list("local", a)}${list("local", a) ? "\n" : ""}${b2}// lieux:end`);
sw = sw.replace(/( *)\/\/ externes-lieux:start\n[\s\S]*?( *)\/\/ externes-lieux:end/, (m, a, b2) => `${a}// externes-lieux:start\n${list("externe", a)}${list("externe", a) ? "\n" : ""}${b2}// externes-lieux:end`);
fs.writeFileSync(swp, sw);

// Accueil : nombre affiché sur la tuile « Explorer » (id explore-lieux-sub), calculé depuis les données.
const ip = path.join(root, "index.html");
const html = fs.readFileSync(ip, "utf8");
const html2 = html.replace(/(<small id="explore-lieux-sub">)\d+ lieux/, `$1${tous.length} lieux`);
if (html2 === html && !html.includes(`<small id="explore-lieux-sub">${tous.length} lieux`)) { console.error("index.html : tuile explore-lieux-sub introuvable"); process.exit(1); }
fs.writeFileSync(ip, html2);

const nEp = out.reduce((m, l) => { m[l.epoque] = (m[l.epoque] || 0) + 1; return m; }, {});
console.log(`${out.length} lieux + ${courtes.length} fiches courtes · photos ${JSON.stringify(st)} · époques ${JSON.stringify(nEp)} · ${regionsCouvertes.size} régions`);

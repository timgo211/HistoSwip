// Génère data/frise.json à partir de tools/frise/selection.mjs et des données existantes.
// Usage : node tools/build-frise.mjs
//
// La frise ne crée aucun contenu historique : chaque événement est un point de navigation
// vers une fiche existante (carte de l'accueil, carte ou département de l'onglet Régions,
// bataille, tracé de l'onglet Carte). Titre, contexte, source et icône sont lus dans la
// fiche ; la sélection ne fournit que la date de tri, la date affichée (celle de la fiche)
// et, si besoin, un titre court. Le script refuse : un identifiant en double, une fiche
// introuvable, un titre de plus de 60 caractères, un contexte vide, une source absente,
// plus de 300 événements ou moins de 100 (plafond relevé de 200 à 300 au lot V6).
// Personnages (lot 3) : chaque fiche de data/personnages.json ajoute un événement « pe-<id> »
// à la date choisie dans la fiche (champ frise) ; titre = nom et dates, contexte = résumé.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import selection, { ecartes } from "./frise/selection.mjs";
import { lieuxFrise } from "./frise/lieux-v7q.mjs";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const read = (f) => JSON.parse(fs.readFileSync(path.join(root, f), "utf8"));
const main = read("data/main.json");
const regions = read("data/regions.json");
const bat = read("data/batailles.json");
const map = read("data/map.json");
const pers = read("data/personnages.json");
const lieux = read("data/lieux.json");

// Plafond (lot V6) : 300 au plus, 100 au moins. Contrainte de génération, pas un objectif à remplir.
const PLANCHER = 100, PLAFOND = 300;

const EPOQUES = [
  { id: "prehistoire", label: "Préhistoire", from: -50000, to: -801 },
  { id: "antiquite", label: "Antiquité", from: -800, to: 475 },
  { id: "moyen-age", label: "Moyen Âge", from: 476, to: 1491 },
  { id: "ancien-regime", label: "Ancien Régime", from: 1492, to: 1788 },
  { id: "revolution-empire", label: "Révolution-Empire", from: 1789, to: 1815 },
  { id: "xixe", label: "XIXe", from: 1816, to: 1913 },
  { id: "xxe", label: "XXe-XXIe", from: 1914, to: 2026 },
];
const ONGLETS = [
  { id: "accueil", label: "Accueil" },
  { id: "carte", label: "Carte" },
  { id: "regions", label: "Régions" },
  { id: "batailles", label: "Batailles" },
  { id: "personnages", label: "Personnages" },
  { id: "lieux", label: "Lieux" },
];
const RESULTAT = { victoire: "victoire", defaite: "défaite", indecise: "issue indécise" };

// Index des fiches
const cards = new Map(); // id -> { card, tab, chapter?, region?, dept? }
main.chapters.forEach((ch) => ch.cards.forEach((c) => cards.set(c.id, { card: c, tab: "accueil", src: main.sources[c.source] })));
const deptRegion = new Map();
regions.regions.forEach((r) => {
  r.cards.forEach((c) => cards.set(c.id, { card: c, tab: "regions", region: r, src: regions.sources[c.source] }));
  r.depts.forEach((d) => {
    deptRegion.set(d.code, { r, d });
    d.cards.forEach((c) => cards.set(c.id, { card: c, tab: "regions", region: r, dept: d, src: regions.sources[c.source] }));
  });
});

const errors = [];
const fail = (id, msg) => errors.push(`${id} : ${msg}`);

// 1 à 2 phrases de la fiche, 230 caractères au plus.
function context(text) {
  const parts = text.replace(/\s+/g, " ").trim().split(/(?<=[.!?…])\s+(?=[A-ZÀ-ÖØ-Ý«])/);
  let out = parts[0];
  if (parts[1] && out.length + parts[1].length < 230) out += " " + parts[1];
  return out;
}

function resolve(id, ref) {
  const [tab, key] = [ref.slice(0, ref.indexOf(":")), ref.slice(ref.indexOf(":") + 1)];
  if (tab === "accueil" || (tab === "regions" && !key.startsWith("dept-"))) {
    const e = cards.get(key);
    if (!e || e.tab !== tab) return fail(id, `fiche introuvable ${ref}`);
    if (!e.src) return fail(id, `source absente pour ${ref}`);
    return {
      tab, lien: `${tab}-${key}`, titre: e.card.title || e.card.question, contexte: context(e.card.text || e.card.explanation),
      source: { fiche: ref, cle: e.card.source, label: e.src.label, url: e.src.url }, icone: e.card.icon,
      region: e.region ? e.region.id : null,
    };
  }
  if (tab === "regions") {
    const code = key.slice(5);
    const e = deptRegion.get(code);
    if (!e || !e.d.cards.length) return fail(id, `département introuvable ${ref}`);
    return { tab, lien: `regions-dept-${code}`, region: e.r.id, dept: `${e.d.name} (${code})` };
  }
  if (tab === "batailles") {
    const b = bat.battles.find((x) => x.id === key);
    if (!b) return fail(id, `bataille introuvable ${ref}`);
    const s = bat.sources[b.sources[0]];
    if (!s) return fail(id, `source absente pour ${ref}`);
    return {
      tab, lien: `bataille-${key}`, titre: b.name, contexte: context(b.summary),
      source: { fiche: ref, cle: b.sources[0], label: s.label, url: s.url }, icone: "sword",
      region: b.place.region || null, resultat: RESULTAT[b.result], camp: b.epoque === "antiquite" ? "gaulois" : "français",
    };
  }
  if (tab === "personnages") {
    const p = pers.personnages.find((x) => x.id === key);
    if (!p) return fail(id, `personnage introuvable ${ref}`);
    const cle = p.principale || "wp"; // source principale de la fiche (lot V3.1b)
    const ps = p.sources[cle];
    if (!ps || !ps.url) return fail(id, `source absente pour ${ref}`);
    // Région : celle de la première fiche Régions liée (lieu de naissance ou lieu marquant).
    let region = null;
    for (const { lien } of p.liens) {
      const k = lien.slice(lien.indexOf("-") + 1);
      if (lien.startsWith("regions-dept-")) { const e = deptRegion.get(k.slice(5)); if (e) { region = e.r.id; break; } }
      else if (lien.startsWith("regions-")) { const e = cards.get(k); if (e && e.region) { region = e.region.id; break; } }
      else if (lien.startsWith("region-")) { region = k; break; }
    }
    return {
      tab, lien: `personnage-${key}`, titre: `${p.nom} (${p.dates})`, contexte: p.resume,
      source: { fiche: ref, cle, label: ps.label, url: ps.url }, icone: "person", region,
    };
  }
  if (tab === "lieux") {
    // Lots V5 : un lieu de mémoire qui a un champ frise ; lot V7-quater : les 31 lieux du lot 4
    // (tools/frise/lieux-v7q.mjs). Les fiches courtes (lieux.courtes) n'entrent jamais dans la frise.
    const l = lieux.lieux.find((x) => x.id === key);
    if (!l) return fail(id, `lieu introuvable ${ref}`);
    const cle = l.sources.wp ? "wp" : Object.keys(l.sources)[0];
    const ls = l.sources[cle];
    if (!ls || !ls.url) return fail(id, `source absente pour ${ref}`);
    return {
      tab, lien: `lieu-${key}`, titre: l.nom, contexte: l.resume,
      source: { fiche: ref, cle, label: ls.label, url: ls.url }, icone: "tower", region: l.region.id,
      dept: l.dept ? `${l.dept.nom} (${l.dept.code})` : undefined,
    };
  }
  if (tab === "carte") {
    const snap = map.snapshots.find((s) => String(s.from) === key);
    if (!snap) return fail(id, `tracé introuvable ${ref}`);
    const s = map.sources[snap.src];
    if (!s) return fail(id, `source absente pour ${ref}`);
    const y = snap.from < 0 ? `${-snap.from} av. J.-C.` : String(snap.from);
    return {
      tab, lien: `carte-${key}`, titre: snap.label, contexte: `Carte de France, tracé de ${y} : ${snap.label}.`,
      source: { fiche: ref, cle: snap.src, label: s.label, url: s.url }, icone: "carte", region: null,
    };
  }
  return fail(id, `onglet inconnu ${ref}`);
}

function parseDate(id, s) {
  const m = s.match(/^([~=]?)(-?\d+)(?:-(\d\d))?(?:-(\d\d))?(?:@(\d+))?$/);
  if (!m) { fail(id, `date de tri illisible « ${s} »`); return null; }
  const [, mark, y, mo, d, rank] = m;
  const date = { annee: Number(y) };
  if (mo) date.mois = Number(mo);
  if (d) date.jour = Number(d);
  date.precision = mark === "=" ? "periode" : mark === "~" ? "environ" : d ? "jour" : mo ? "mois" : "annee";
  // Clé de tri : année, puis mois (ou rang « @n »), puis jour.
  const sort = Number(y) * 10000 + Number(mo || rank || 0) * 100 + Number(d || 0);
  return { date, sort };
}

// Les personnages s'ajoutent à la sélection éditoriale.
const allSel = selection.concat(pers.personnages.map((p) => [`pe-${p.id}`, p.frise.date, p.frise.affichage, [`personnages:${p.id}`]]))
  // Lots V5 : les lieux de mémoire qui ont un champ frise ajoutent un événement « li-<id> ».
  .concat(lieux.lieux.filter((l) => l.frise).map((l) => [`li-${l.id}`, l.frise.date, l.frise.affichage, [`lieux:${l.id}`]]))
  // Lot V7-quater : les 31 autres lieux, à la date tirée de leur fiche.
  .concat(lieuxFrise.map(([id, date, affichage]) => [`li-${id}`, date, affichage, [`lieux:${id}`]]));

// Lot V7-quater : chaque fiche Lieu complète a exactement un événement, aucune fiche courte n'en a.
{
  const ids = lieuxFrise.map((x) => x[0]);
  const avecFrise = lieux.lieux.filter((l) => l.frise).map((l) => l.id);
  ids.forEach((id) => {
    if (!lieux.lieux.some((l) => l.id === id)) fail(`li-${id}`, "V7-quater : fiche Lieu complète introuvable");
    if (avecFrise.includes(id)) fail(`li-${id}`, "V7-quater : lieu déjà placé par son champ frise (doublon)");
    if ((lieux.courtes || []).some((c) => c.id === id)) fail(`li-${id}`, "V7-quater : une fiche courte n'entre pas dans la frise");
  });
  lieux.lieux.forEach((l) => { if (!avecFrise.includes(l.id) && !ids.includes(l.id)) fail(`li-${l.id}`, "V7-quater : lieu absent de la frise"); });
  lieuxFrise.forEach(([id, , , origine]) => { if (!origine) fail(`li-${id}`, "V7-quater : origine de la date absente"); });
}
const seen = new Set();
const events = [];
allSel.forEach(([id, when, affichage, refs, titreCourt], order) => {
  if (seen.has(id)) fail(id, "identifiant en double");
  if (!/^[a-z][a-z0-9-]*$/.test(id)) fail(id, "identifiant : minuscules, chiffres et tirets, commençant par une lettre");
  seen.add(id);
  const parsed = parseDate(id, when);
  const links = refs.map((r) => resolve(id, r)).filter(Boolean);
  if (!parsed || links.length !== refs.length) return;
  const tabs = links.map((l) => l.tab);
  if (new Set(tabs).size !== tabs.length) fail(id, "deux fiches du même onglet");
  const first = links[0];
  const titre = titreCourt || first.titre;
  if (!titre || titre.length > 60) fail(id, `titre absent ou trop long (${titre && titre.length} > 60) : ${titre}`);
  if (!first.contexte) fail(id, "contexte vide");
  const y = parsed.date.annee;
  const ep = EPOQUES.find((e) => y >= e.from && y <= e.to);
  if (!ep) fail(id, `année hors plage ${y}`);
  const region = (links.find((l) => l.region) || {}).region || null;
  const deptLink = links.find((l) => l.dept);
  const ev = {
    id,
    date: parsed.date,
    date_affichage: affichage,
    titre,
    epoque: ep && ep.id,
    onglet_source: tabs,
    lien_fiche: links.map((l) => l.lien),
    region,
    region_nom: region ? regions.regions.find((r) => r.id === region).name : null,
    contexte: first.contexte,
    source: first.source,
    icone: first.icone,
  };
  if (deptLink) ev.departement = deptLink.dept;
  const battle = links.find((l) => l.resultat);
  if (battle) ev.resultat = `${battle.resultat} ${battle.resultat === "issue indécise" ? "" : battle.camp === "gaulois" ? "gauloise" : "française"}`.trim();
  events.push({ ev, sort: parsed.sort, order });
});

// Les écartés doivent exister aussi (sinon la liste de SOURCES.md mentirait).
ecartes.forEach(([, list]) => list.forEach(([ref]) => {
  const k = ref.slice(ref.indexOf(":") + 1);
  const okRef = ref.startsWith("carte:") ? map.snapshots.some((x) => String(x.from) === k) : cards.has(k);
  if (!okRef) fail("écartés", `fiche introuvable ${ref}`);
}));

events.sort((a, b) => a.sort - b.sort || a.order - b.order);
const out = events.map((e) => e.ev);
if (out.length < PLANCHER || out.length > PLAFOND) errors.push(`volume hors cible : ${out.length} événements (${PLANCHER} à ${PLAFOND})`);

if (errors.length) {
  console.error("Erreurs :\n - " + errors.join("\n - "));
  process.exit(1);
}

const usedRegions = [...new Set(out.map((e) => e.region).filter(Boolean))];
const data = {
  _comment: "Généré par tools/build-frise.mjs depuis tools/frise/selection.mjs. Ne pas éditer à la main. Aucun contenu historique propre : titre, contexte et source viennent de la fiche liée.",
  version: 1,
  epoques: EPOQUES,
  onglets: ONGLETS,
  regions: regions.regions.filter((r) => usedRegions.includes(r.id)).map((r) => ({ id: r.id, nom: r.name, groupe: r.group })),
  evenements: out,
};
fs.writeFileSync(path.join(root, "data/frise.json"), JSON.stringify(data, null, 1) + "\n");

// Récapitulatif
const tally = (k) => out.reduce((m, e) => { [].concat(e[k]).forEach((v) => { m[v] = (m[v] || 0) + 1; }); return m; }, {});
const nEp = tally("epoque"), nTab = tally("onglet_source");
const multi = out.filter((e) => e.onglet_source.length > 1).length;

// Section Frise de SOURCES.md (entre deux marqueurs) : méthode, volume, liste, écartés.
const fiche = (l) => {
  const k = l.slice(l.indexOf("-") + 1);
  if (l.startsWith("bataille-")) return `Batailles › ${bat.battles.find((b) => b.id === k).name}`;
  if (l.startsWith("carte-")) return `Carte › tracé de ${Number(k) < 0 ? -k + " av. J.-C." : k}`;
  if (l.startsWith("regions-dept-")) return `Régions › ${deptRegion.get(k.slice(5)).d.name} (${k.slice(5)})`;
  if (l.startsWith("personnage-")) return `Personnages › ${pers.personnages.find((p) => p.id === k).nom}`;
  if (l.startsWith("lieu-")) return `Lieux de mémoire › ${lieux.lieux.find((x) => x.id === k).nom}`;
  return `${l.startsWith("accueil-") ? "Accueil" : "Régions"} › ${k}`;
};
const md = ["<!-- frise:start -->", "## Onglet Frise", "",
  "Généré par `tools/build-frise.mjs` à partir de `tools/frise/selection.mjs`. **La frise n'apporte aucune source nouvelle** : chaque événement est un point de navigation vers une fiche existante, dont il reprend le titre (ou un titre court), une à deux phrases de contexte et la source. Seules la date de tri et la date affichée (celle de la fiche) sont saisies dans la sélection.", "",
  "### Méthode de sélection", "",
  "1. **Inventaire** : toutes les fiches datées de l'app ont été relevées : 44 récits de l'accueil, environ 420 récits de l'onglet Régions (vues d'ensemble et départements), 20 batailles, 35 tracés clés de l'onglet Carte. Les quiz ne sont pas utilisés comme points d'entrée (ils redisent un récit).",
  "2. **Critère** : un événement est retenu s'il structure l'histoire de France à l'échelle nationale (changement de régime ou de souverain, traité ou rattachement qui modifie le territoire, bataille majeure, révolution, réforme fondatrice, invention ou fondation marquante), ou s'il est le repère principal d'une région ou d'un territoire d'outre-mer, pour que chaque région ait au moins un point sur la frise.",
  "3. **Fusion** : quand le même fait existe dans plusieurs onglets (Verdun : bataille, carte de l'accueil, département de la Meuse), un seul événement est créé, avec un lien par onglet. Les batailles livrées en France renvoient aussi au département concerné dans l'onglet Régions.",
  "4. **Date** : la date affichée est celle de la fiche. Quand la fiche ne donne qu'une période (« Néolithique », « Fin du Ve siècle »), un nombre sert uniquement à ranger l'événement (`date.precision` = `periode`) et n'est jamais affiché. Les fiches sans date exploitable sont écartées.",
  `5. **Plafond** : ${PLAFOND} au plus (relevé de 150 à 200 au lot 3 pour les personnages, puis à 300 au lot V6 pour les futurs ajouts), ${PLANCHER} au moins ; le script refuse de générer la frise hors de ces bornes. Répartition visée : 10 à 30 événements par époque, selon la densité des fiches.`,
  `6. **Personnages** (lot 3, complété aux lots V5) : chacune des ${pers.personnages.length} fiches de l'onglet Personnages ajoute un événement, placé à la date de son fait marquant (choisie dans la fiche). Titre : nom et dates de vie ; contexte : résumé de la fiche ; source : la source principale de la fiche (l'article de Wikipédia, ou à défaut la première source consultée).`,
  "7. **Lots V5** : les batailles ajoutées entrent dans la sélection (avec le département dans l'onglet Régions quand elles sont en France). Les lieux de mémoire ajoutés à la demande de Tim ajoutent un événement « li-<id> » à la date choisie dans la fiche.",
  `8. **Lot V7-quater** : les ${lieuxFrise.length} lieux du lot 4, restés hors de la frise jusque-là (option a), y entrent à leur tour (« li-<id> », \`tools/frise/lieux-v7q.mjs\`) : début de construction pour un bâtiment, période d'occupation pour un site, inauguration pour un lieu contemporain. Chaque date vient de la fiche Lieu (ligne de dates ou champ Construction), sans rien y changer ; les cas ambigus sont listés ci-dessous. Les ${(lieux.courtes || []).length} fiches courtes restent hors de la frise. Titre : nom du lieu ; contexte : résumé de la fiche ; source : l'article de Wikipédia de la fiche.`, "",
  "### Bilan du lot V7-quater (lieux dans la frise)", "",
  "| Lieu | Date affichée | Époque | D'où vient la date |", "|---|---|---|---|",
  ...lieuxFrise.map(([id, , aff, origine]) => `| ${lieux.lieux.find((l) => l.id === id).nom} | ${aff} | ${EPOQUES.find((e) => e.id === (out.find((x) => x.id === `li-${id}`) || {}).epoque).label} | ${origine} |`), "",
  "**Cas ambigus**", "",
  ...lieuxFrise.filter((x) => x[4]).map(([id, , , , amb]) => `- ${lieux.lieux.find((l) => l.id === id).nom} : ${amb}`), "",
  "### Volume", "",
  "| Époque | Événements |", "|---|---:|",
  ...EPOQUES.map((e) => `| ${e.label} (${e.from < 0 ? -e.from + " av. J.-C." : e.from} – ${e.to < 0 ? -e.to + " av. J.-C." : e.to}) | ${nEp[e.id] || 0} |`),
  `| **Total** | **${out.length}** |`, "",
  "| Onglet source | Événements qui y renvoient |", "|---|---:|",
  ...ONGLETS.map((o) => `| ${o.label} | ${nTab[o.id] || 0} |`), "",
  `${multi} événements renvoient à plusieurs onglets ; ${out.filter((e) => e.region).length} sont liés à une région (filtre Région).`, "",
  "### Événements et fiches liées", "",
  ...EPOQUES.flatMap((e) => [`**${e.label}**`, "", ...out.filter((x) => x.epoque === e.id).map((x) => `- ${x.date_affichage} : ${x.titre} → ${x.lien_fiche.map(fiche).join(" ; ")}`), ""]),
  "### Événements écartés", "",
  ...ecartes.flatMap(([why, list]) => [`**${why}**`, "", ...list.map(([ref, label]) => `- ${label} (\`${ref}\`)`), ""]),
  "<!-- frise:end -->"];
const sp = path.join(root, "SOURCES.md");
let smd = fs.readFileSync(sp, "utf8");
const block = md.join("\n");
smd = /<!-- frise:start -->[\s\S]*<!-- frise:end -->/.test(smd)
  ? smd.replace(/<!-- frise:start -->[\s\S]*<!-- frise:end -->/, block)
  : smd.trimEnd() + "\n\n" + block + "\n";
const row = `| Frise : ${out.length} événements, liens vers les fiches ci-dessus | — | — | 0 (aucune source nouvelle) |`;
smd = /^\| Frise : .*$/m.test(smd) ? smd.replace(/^\| Frise : .*$/m, row) : smd.replace(/^(\| Batailles \(.*)$/m, `$1\n${row}`);
fs.writeFileSync(sp, smd);

const by = (k) => out.reduce((m, e) => { [].concat(e[k]).forEach((v) => { m[v] = (m[v] || 0) + 1; }); return m; }, {});
console.log(`${out.length} événements`);
console.log("Par époque :", by("epoque"));
console.log("Par onglet source :", by("onglet_source"));
console.log("Multi-onglets :", out.filter((e) => e.onglet_source.length > 1).length);
console.log("Liés à une région :", out.filter((e) => e.region).length);

/* HistoSwip — les 7 époques, communes à tous les onglets (Accueil, Carte, Régions,
   Batailles, Frise, Personnages). Libellés fixés par Tim le 14/12/2026 : ne pas les
   modifier dans un seul onglet. Les bornes sont celles de la frise (années incluses). */
window.HistoEpoques = (() => {
  "use strict";

  const LIST = [
    { id: "prehistoire", label: "Préhistoire", from: -50000, to: -801 },
    { id: "antiquite", label: "Antiquité", from: -800, to: 475 },
    { id: "moyen-age", label: "Moyen Âge", from: 476, to: 1491 },
    { id: "ancien-regime", label: "Ancien Régime", from: 1492, to: 1788 },
    { id: "revolution-empire", label: "Révolution-Empire", from: 1789, to: 1815 },
    { id: "xixe", label: "XIXe", from: 1816, to: 1913 },
    { id: "xxe", label: "XXe-XXIe", from: 1914, to: 2100 },
  ];

  const label = (id) => (LIST.find((e) => e.id === id) || { label: "" }).label;
  // Avant -50 000 (Tautavel, -450 000) : Préhistoire aussi.
  const ofYear = (y) => (y == null ? null : y < LIST[0].from ? "prehistoire" : (LIST.find((e) => y >= e.from && y <= e.to) || LIST[LIST.length - 1]).id);

  // Époque d'une date écrite en toutes lettres sur une carte (« 52 av. J.-C. », « XIIe siècle »,
  // « Vers 36 000 ans », « Moyen Âge »…). Renvoie null si la date ne permet pas de trancher.
  const ROM = { I: 1, V: 5, X: 10, L: 50, C: 100 };
  const roman = (s) => [...s].reduce((n, c, i) => n + (ROM[c] < (ROM[s[i + 1]] || 0) ? -ROM[c] : ROM[c]), 0);
  const WORDS = [
    [/paléolithique|néolithique|âge du bronze|âge du fer|millénaires? av/i, "prehistoire"],
    [/antiquité|gallo-romain/i, "antiquite"],
    [/moyen âge/i, "moyen-age"],
    [/ancien régime/i, "ancien-regime"],
    [/seconde guerre mondiale|première guerre mondiale|grande guerre|aujourd'hui/i, "xxe"],
  ];
  function yearOf(date) {
    if (!date) return null;
    const s = String(date).replace(/[  ]/g, " ").replace(/−/g, "-");
    let m = s.match(/(\d[\d ]*\d|\d)\s*ans/);
    if (m && /vers|il y a/i.test(s)) return 2000 - Number(m[1].replace(/ /g, ""));
    m = s.match(/\b([IVXLC]+)(?:e|er)\b[^,]*?siècles?(\s+av\. J\.-C\.)?/);
    if (m) { const c = roman(m[1]); return m[2] ? -(c * 100 - 50) : c * 100 - 50; }
    m = s.match(/(\d[\d ]*\d|\d)\s*(?:-\s*\d+\s*)?av\. J\.-C\./);
    if (m) return -Number(m[1].replace(/ /g, ""));
    m = s.match(/(^|\s)-(\d{1,5})\b/);
    if (m) return -Number(m[2]);
    m = s.match(/\b(\d{3,4})\b/);
    if (m) return Number(m[1]);
    return null;
  }
  function ofDate(date) {
    const y = yearOf(date);
    if (y != null) return ofYear(y);
    const w = WORDS.find(([re]) => re.test(String(date || "")));
    return w ? w[1] : null;
  }

  return { list: () => LIST.slice(), label, ofYear, yearOf, ofDate };
})();

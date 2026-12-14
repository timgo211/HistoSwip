/* HistoSwip — thème clair / sombre / auto.
   Chargé de façon synchrone dans <head>, avant les feuilles de style : data-theme
   est posé sur <html> avant le premier rendu, donc pas de flash au démarrage.
   - localStorage "theme" : "light" | "dark" | "auto" (absent = auto, premier lancement).
   - auto : suit prefers-color-scheme, y compris quand le système change en cours de route.
   - Changement : fondu de 0,3 s (classe .theme-fade), sauf avec prefers-reduced-motion.
   API : window.HistoTheme.get() → préférence ; .resolved() → "light" | "dark" ;
         .set(pref) ; .cycle() (clair → sombre → auto) ; .onChange(fn). */
window.HistoTheme = (() => {
  "use strict";
  const KEY = "theme";
  const PREFS = ["light", "dark", "auto"];
  const root = document.documentElement;
  const mq = window.matchMedia ? window.matchMedia("(prefers-color-scheme: dark)") : null;
  const reduced = () => !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  const listeners = [];
  let fadeTimer = null;

  function get() {
    let v = null;
    try { v = localStorage.getItem(KEY); } catch { /* stockage indisponible */ }
    return PREFS.includes(v) ? v : "auto";
  }
  const systemDark = () => !!(mq && mq.matches);
  const resolve = (pref) => (pref === "auto" ? (systemDark() ? "dark" : "light") : pref);

  function apply(fade) {
    const pref = get();
    const theme = resolve(pref);
    if (fade && !reduced() && root.dataset.theme && root.dataset.theme !== theme) {
      root.classList.add("theme-fade");
      clearTimeout(fadeTimer);
      fadeTimer = setTimeout(() => root.classList.remove("theme-fade"), 350);
    }
    root.dataset.theme = theme;
    root.dataset.themePref = pref;
    // Barre d'état Android : même couleur que le fond.
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", theme === "dark" ? "#1a1815" : "#F6F1E7");
    listeners.forEach((fn) => fn(pref, theme));
  }

  function set(pref) {
    if (!PREFS.includes(pref)) return;
    try { localStorage.setItem(KEY, pref); } catch { /* stockage indisponible */ }
    apply(true);
  }

  if (mq) {
    const onSystem = () => { if (get() === "auto") apply(true); };
    if (mq.addEventListener) mq.addEventListener("change", onSystem); else if (mq.addListener) mq.addListener(onSystem);
  }
  // Un autre onglet de l'app a changé le thème.
  window.addEventListener("storage", (e) => { if (e.key === KEY) apply(true); });

  apply(false);

  return {
    get,
    resolved: () => resolve(get()),
    set,
    cycle: () => set(PREFS[(PREFS.indexOf(get()) + 1) % PREFS.length]),
    onChange: (fn) => { listeners.push(fn); },
  };
})();

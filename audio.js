/* HistoSwip — mode audio : lecture à voix haute avec la synthèse vocale du navigateur
   (Web Speech API, SpeechSynthesisUtterance). Aucune librairie, aucun fichier audio :
   la voix est celle du téléphone, elle fonctionne hors ligne si elle est installée
   sur l'appareil (voix « locales », choisies en priorité).

   Brancher l'audio sur un composant (voir aussi le README, « Mode audio ») :
     1. le conteneur de la carte porte  data-audio-scope  et  data-audio-key="<id unique>" ;
     2. chaque élément à lire porte  data-speak  (lu dans l'ordre du document),
        avec un préfixe facultatif :  data-speak-prefix="Réponse A." ;
     3. on insère le bouton :  HistoAudio.button()  (chaîne HTML) ;
     4. quand la carte devient la carte affichée :  HistoAudio.arrive(conteneur)
        (arrête la lecture d'une autre carte, et lit celle-ci si « Lecture automatique »
        est activée). HistoAudio.stop() arrête tout.
   Rien d'autre n'est lu : sources, identifiants et explications ne portent pas data-speak.

   Le texte est découpé en phrases, lues une à une : pause et reprise reprennent
   au mot près quand le moteur signale les mots (événement boundary), sinon au début
   de la phrase. Ce découpage évite aussi les coupures des longues lectures sous Chrome. */
window.HistoAudio = (() => {
  "use strict";

  const STORE_KEY = "histoswip:audio";
  const RATE = 0.95;
  const VOICE_TIMEOUT = 3000; // délai d'attente de la liste des voix
  const synth = window.speechSynthesis;
  const supported = !!(synth && window.SpeechSynthesisUtterance);

  // Statut : "loading" (voix en cours de chargement), "ready", "novoice", "unsupported"
  let status = supported ? "loading" : "unsupported";
  let frVoices = [];
  let settings = loadSettings();
  const BATCH = 10;   // boutons mis à jour par image (updateAllButtons)
  let batchJob = 0;
  let cur = null; // lecture en cours : { scope, key, ctl, chunks, i, offset, boundary, state }
  let gen = 0;    // invalide les rappels des énoncés annulés
  const statusListeners = [];

  function loadSettings() {
    try { return Object.assign({ autoplay: false, voice: null }, JSON.parse(localStorage.getItem(STORE_KEY)) || {}); }
    catch { return { autoplay: false, voice: null }; }
  }
  function saveSettings() {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(settings)); } catch { /* stockage indisponible */ }
  }

  /* ---------- Voix ---------- */
  const isFr = (v) => /^fr([-_]|$)/i.test(v.lang || "");
  const isFrFR = (v) => /^fr[-_]FR$/i.test(v.lang || "");
  function refreshVoices() {
    if (!supported) return;
    let all = [];
    try { all = synth.getVoices() || []; } catch { all = []; }
    const fr = all.filter(isFr);
    // fr-FR d'abord, voix locales (hors ligne) d'abord
    const rank = (v) => (isFrFR(v) ? 0 : 2) + (v.localService === false ? 1 : 0);
    frVoices = fr.map((v, i) => [v, i]).sort((a, b) => rank(a[0]) - rank(b[0]) || a[1] - b[1]).map(([v]) => v);
    if (frVoices.length) setStatus("ready");
    else if (all.length) setStatus("novoice");
  }
  function voice() {
    if (!frVoices.length) return null;
    return frVoices.find((v) => v.voiceURI === settings.voice) || frVoices[0];
  }
  function setStatus(s) {
    if (s === status) return;
    status = s;
    if (status === "novoice" || status === "unsupported") stop();
    updateAllButtons();
    statusListeners.forEach((fn) => fn(status));
  }
  if (supported) {
    refreshVoices();
    if (synth.addEventListener) synth.addEventListener("voiceschanged", refreshVoices);
    else synth.onvoiceschanged = refreshVoices;
    // Sans aucune voix après le délai : pas de voix française.
    setTimeout(() => { refreshVoices(); if (status === "loading") setStatus("novoice"); }, VOICE_TIMEOUT);
  }

  /* ---------- Texte à lire ---------- */
  function textOf(scope) {
    return [...scope.querySelectorAll("[data-speak]")]
      .map((el) => [el.dataset.speakPrefix || "", el.textContent].join(" ").replace(/\s+/g, " ").trim())
      .filter(Boolean);
  }
  // Découpe en phrases (≤ 220 caractères environ), en terminant chaque bloc par un point.
  function chunk(parts) {
    const out = [];
    parts.forEach((p) => {
      const t = /[.!?…:]$/.test(p) ? p : p + ".";
      // Coupure après une ponctuation suivie d'une espace : « av. J.-C. » reste entier.
      const sentences = t.split(/(?<=[.!?…])\s+/);
      let buf = "";
      sentences.forEach((s) => {
        if (buf && (buf + " " + s).length > 220) { out.push(buf); buf = ""; }
        buf = buf ? buf + " " + s : s;
      });
      if (buf) out.push(buf);
    });
    return out;
  }

  /* ---------- Lecture ---------- */
  function speakChunk() {
    const g = ++gen;
    const c = cur;
    const text = c.chunks[c.i].slice(c.offset);
    const u = new SpeechSynthesisUtterance(text);
    const v = voice();
    u.lang = v ? v.lang.replace("_", "-") : "fr-FR";
    if (v) u.voice = v;
    u.rate = RATE;
    c.boundary = c.offset;
    u.onboundary = (e) => { if (g === gen && e.name !== "sentence") c.boundary = c.offset + e.charIndex; };
    u.onend = () => {
      if (g !== gen || cur !== c || c.state !== "playing") return;
      c.i += 1; c.offset = 0;
      if (c.i >= c.chunks.length) { // fin : retour à l'état initial
        const fin = c.onEnd;
        c.onAbort = null;
        stop();
        if (fin) fin();
      } else speakChunk();
    };
    u.onerror = (e) => {
      if (g !== gen || cur !== c) return;
      if (e && (e.error === "interrupted" || e.error === "canceled")) return;
      fail(c, e && e.error);
    };
    try {
      if (synth.paused) synth.resume();
      synth.speak(u);
    } catch { fail(c, "speak"); }
  }
  // Erreur du moteur : arrêt, puis rappel onError (écoute continue, V4.2).
  function fail(c, why) {
    const f = c.onError;
    c.onAbort = null;
    stop();
    if (f) f(why || "error");
  }

  /* opts (facultatif, utilisé par l'écoute continue, audio-continu.js) :
       ctl: false  → le bouton 🔊 du conteneur ne change pas d'état ;
       onEnd()     → fin normale de la lecture ;
       onError(e)  → erreur du moteur (la lecture est arrêtée) ;
       onAbort()   → lecture arrêtée par un autre appel (stop, changement d'écran, autre carte…) ;
       before: []  → textes lus avant ceux du conteneur (ex. « Nom. Rôle. » avant l'étape 1).
     Renvoie true si la lecture a démarré. */
  function play(scope, opts = {}) {
    if (status === "unsupported" || status === "novoice") return false;
    stop();
    const chunks = chunk([...(opts.before || []), ...textOf(scope)]);
    if (!chunks.length) return false;
    cur = { scope, key: scope.dataset.audioKey || "", ctl: opts.ctl === false ? null : scope.querySelector("[data-audio-ctl]"), chunks, i: 0, offset: 0, boundary: 0, state: "playing",
      onEnd: opts.onEnd || null, onError: opts.onError || null, onAbort: opts.onAbort || null };
    setCtl(cur.ctl, "playing");
    speakChunk();
    return !!cur;
  }
  function pause() {
    if (!cur || cur.state !== "playing") return;
    gen++;
    cur.state = "paused";
    // Reprise au dernier mot signalé (pause() native peu fiable sur Android : on annule).
    cur.offset = cur.boundary || cur.offset;
    try { synth.cancel(); } catch { /* rien */ }
    setCtl(cur.ctl, "paused");
  }
  function resume() {
    if (!cur || cur.state !== "paused") return;
    cur.state = "playing";
    setCtl(cur.ctl, "playing");
    speakChunk();
  }
  function stop() {
    gen++;
    if (supported) { try { synth.cancel(); } catch { /* rien */ } }
    const c = cur;
    if (c) setCtl(c.ctl, "idle");
    cur = null;
    if (c && c.onAbort) c.onAbort();
  }
  const isCurrent = (scope) => !!cur && cur.scope === scope && cur.key === (scope.dataset.audioKey || "");

  // Une carte devient la carte affichée.
  function arrive(scope) {
    if (!scope) { stop(); return; }
    if (isCurrent(scope)) return;
    stop();
    if (settings.autoplay && status !== "novoice" && status !== "unsupported") play(scope);
  }

  /* ---------- Bouton ---------- */
  const UNAVAILABLE = {
    novoice: "Aucune voix française sur cet appareil",
    unsupported: "Synthèse vocale non prise en charge par ce navigateur",
  };
  const LABELS = {
    idle: ["🔊", "Écouter", "Écouter cette carte"],
    playing: ["⏸", "", "Mettre la lecture en pause"],
    paused: ["▶", "Reprendre", "Reprendre la lecture"],
  };
  function button() {
    return `<span class="audio-ctl" data-audio-ctl data-state="idle">
      <button type="button" class="audio-btn" data-audio="toggle" aria-label="${LABELS.idle[2]}"><span class="audio-ico" aria-hidden="true">${LABELS.idle[0]}</span><span class="audio-txt">${LABELS.idle[1]}</span></button>
      <button type="button" class="audio-stop" data-audio="stop" aria-label="Arrêter la lecture" hidden><span aria-hidden="true">■</span></button>
      <span class="audio-msg" hidden></span>
    </span>`;
  }
  function setCtl(ctl, state) {
    if (!ctl || !ctl.isConnected) return;
    const off = UNAVAILABLE[status];
    const s = off ? "idle" : state;
    // Clé de l'état affiché : rien n'est réécrit si le bouton est déjà à jour (V4.3).
    const key = `${s}|${status}`;
    if (ctl.dataset.drawn === key) return;
    ctl.dataset.drawn = key;
    ctl.dataset.state = s;
    const btn = ctl.querySelector(".audio-btn");
    const [ico, txt, label] = LABELS[s];
    btn.querySelector(".audio-ico").textContent = off ? "🔇" : ico;
    btn.querySelector(".audio-txt").textContent = off ? "Écouter" : txt;
    btn.disabled = !!off;
    btn.setAttribute("aria-label", off ? `Écouter cette carte (indisponible : ${off.toLowerCase()})` : label);
    btn.title = off || "";
    ctl.querySelector(".audio-stop").hidden = s === "idle";
    const msg = ctl.querySelector(".audio-msg");
    msg.hidden = !off;
    msg.textContent = off ? "Voix française indisponible" : "";
  }
  // Mise à jour de tous les boutons (changement de statut de la voix). Une longue liste (les
  // 178 événements de la Frise) est traitée par lots de 10 par image, ceux à l'écran d'abord :
  // une seule mise à jour de 178 boutons faisait une image de 60 à 100 ms avec le CPU bridé ×6
  // pendant le défilement (V4.3, ex-A11).
  function updateAllButtons() {
    const one = (ctl) => {
      const scope = ctl.closest("[data-audio-scope]");
      setCtl(ctl, cur && cur.ctl === ctl && scope && isCurrent(scope) ? cur.state : "idle");
    };
    const all = [...document.querySelectorAll("[data-audio-ctl]")];
    cancelAnimationFrame(batchJob);
    if (all.length <= BATCH) { all.forEach(one); return; }
    const onScreen = (ctl) => {
      if (ctl.closest("[hidden]")) return false;
      // Rectangle de l'élément de liste (taille réservée), sans forcer la mise en page de son contenu.
      const r = (ctl.closest("li") || ctl).getBoundingClientRect();
      return r.bottom > 0 && r.top < innerHeight;
    };
    const first = all.filter(onScreen);
    const rest = all.filter((c) => !first.includes(c));
    first.forEach(one);
    const run = () => {
      rest.splice(0, BATCH).forEach(one);
      if (rest.length) batchJob = requestAnimationFrame(run);
    };
    if (rest.length) batchJob = requestAnimationFrame(run);
  }
  // Les boutons insérés après le chargement des voix prennent l'état courant. Un bouton qui
  // vient d'être inséré est forcément au repos : seuls les nouveaux sont mis à jour (V6 : la
  // Frise insère ses boutons au fil du défilement ; tout reprendre coûtait des images).
  const mo = new MutationObserver((records) => {
    if (!UNAVAILABLE[status]) return;
    records.forEach((r) => r.addedNodes.forEach((n) => {
      if (n.nodeType !== 1) return;
      if (n.matches("[data-audio-ctl]")) setCtl(n, "idle");
      else n.querySelectorAll("[data-audio-ctl]").forEach((c) => setCtl(c, "idle"));
    }));
  });
  mo.observe(document.documentElement, { childList: true, subtree: true });

  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-audio]");
    if (!b) return;
    const scope = b.closest("[data-audio-scope]");
    if (!scope) return;
    if (b.dataset.audio === "stop") { if (isCurrent(scope)) stop(); return; }
    if (isCurrent(scope)) { if (cur.state === "playing") pause(); else resume(); return; }
    play(scope); // une autre carte : la lecture précédente s'arrête (pas de superposition)
  });
  window.addEventListener("pagehide", stop);

  return {
    button,
    arrive,
    play,
    pause,
    resume,
    stop,
    status: () => status,
    state: () => (cur ? cur.state : "idle"),
    voices: () => frVoices.map((v) => ({ uri: v.voiceURI, name: v.name, lang: v.lang, local: v.localService !== false })),
    currentVoice: () => { const v = voice(); return v ? v.voiceURI : null; },
    settings: () => Object.assign({}, settings),
    set: (patch) => { Object.assign(settings, patch); saveSettings(); },
    onStatus: (fn) => { statusListeners.push(fn); },
  };
})();

/* HistoSwip — écoute continue des fiches à étapes (V4.2) : Batailles, Personnages, Lieux.
   Le bouton « ▶️ Écouter tout » lit toute la fiche, étape par étape, et l'affichage suit
   la lecture. Aucun nouveau moteur audio : la voix passe par audio.js (HistoAudio.play,
   pause, resume, stop), avec la même voix fr-FR et le même débit (0,95).

   Machine à états :
     idle ──Écouter tout──▶ playing (étape N) ──fin audio ET fin animation──▶ pause 300 ms
          ──▶ playing (étape N+1) … ──dernière étape terminée──▶ idle (fiche inchangée)
     playing ⇄ paused (bouton ⏸ Pause / ▶️ Reprendre)
     playing | paused ──changement manuel d'étape, Échap, 🔊, fermeture, autre écran, erreur──▶ idle
   Une étape dure max(durée de la voix, durée de l'animation) : rien n'est coupé.
   L'animation d'une étape = toutes les animations Web (transitions et animations CSS)
   des éléments que la section déclare (document.getAnimations, via el.getAnimations).
   En pause, ces animations sont mises en pause (Animation.pause) puis reprises (play).
   La voix reprend au dernier mot prononcé (méthode d'audio.js : annulation puis relecture
   depuis l'événement « boundary », sinon depuis le début de la phrase), car
   speechSynthesis.pause() n'est pas fiable sur Chrome Android.
   Avec prefers-reduced-motion : aucune animation, la voix enchaîne les étapes.

   Brancher une section (voir README, « Écoute continue ») :
     HistoEcoute.attach({
       kind: "bataille" | "personnage" | "lieu",  // libellés et aria-label
       count: nombre d'étapes,
       title: (i) => titre de l'étape i (annonce « Étape 2 sur 5 : … »),
       current: () => étape courante (point de départ),
       go: (i, animate) => affiche l'étape i,
       scope: (i) => élément dont les [data-speak] sont lus pour l'étape i,
       animRoots: () => éléments dont on attend la fin des animations,
       intro: () => ["Nom. Rôle."]  // facultatif : lu avant l'étape 1,
       onStart: () => {}  // facultatif (ex. couper la « Lecture automatique » des batailles)
     });
     HistoEcoute.stop()     arrête la lecture (changement manuel d'étape, fermeture) ;
     HistoEcoute.detach()   à la fermeture de la fiche. */
window.HistoEcoute = (() => {
  "use strict";

  const GAP = 300; // respiration entre deux étapes (ms)
  const A = () => window.HistoAudio;
  const reduced = () => !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  const LABELS = {
    bataille: "Écouter tout le récit de la bataille",
    personnage: "Écouter tout le récit du personnage",
    lieu: "Écouter tout le récit du lieu",
  };
  const UNAVAILABLE = {
    novoice: "aucune voix française sur cet appareil",
    unsupported: "synthèse vocale non prise en charge par ce navigateur",
  };

  let ad = null;      // section branchée (adaptateur)
  let state = "idle"; // idle | playing | paused
  let step = 0;
  let phase = "";     // run (voix et/ou animation en cours) | gap (respiration)
  let audioDone = false, animDone = false;
  let gen = 0;        // invalide les rappels d'une lecture arrêtée
  let gapTimer = null;
  let fromStart = false; // après une lecture terminée : la suivante repart de l'étape 1
  let msgTimer = null;

  /* ---------- Bouton ---------- */
  // Le bouton est dans le HTML statique des trois fiches (aucun décalage de mise en page) :
  // <span class="ecoute-ctl" data-ecoute="bataille"> bouton + message + région live </span>
  const ctlOf = () => (ad ? document.querySelector(`[data-ecoute="${ad.kind}"]`) : null);
  function render() {
    document.querySelectorAll("[data-ecoute]").forEach((ctl) => {
      const mine = ad && ctl.dataset.ecoute === ad.kind;
      const s = mine ? state : "idle";
      const st = A() ? A().status() : "unsupported";
      const off = UNAVAILABLE[st];
      const btn = ctl.querySelector(".ecoute-btn");
      ctl.dataset.state = s;
      const [ico, txt, label] = off ? ["🔇", "Écouter tout", `Écouter tout (indisponible : ${off})`]
        : s === "playing" ? ["⏸", "Pause", "Pause de l'écoute continue"]
        : s === "paused" ? ["▶️", "Reprendre", "Reprendre l'écoute continue"]
        : ["▶️", "Écouter tout", LABELS[ctl.dataset.ecoute]];
      btn.querySelector(".ecoute-ico").textContent = ico;
      btn.querySelector(".ecoute-txt").textContent = txt;
      btn.setAttribute("aria-label", label);
      btn.disabled = !!off;
      btn.title = off ? `Écoute indisponible : ${off}` : "";
    });
  }
  function announce(text) {
    const ctl = ctlOf();
    const live = ctl && ctl.querySelector(".ecoute-live");
    if (live) live.textContent = text;
  }
  // Signalement discret (erreur de la voix) : petit texte à côté du bouton, 6 s.
  function signal(text) {
    const ctl = ctlOf();
    if (!ctl) return;
    const m = ctl.querySelector(".ecoute-msg");
    m.textContent = text;
    m.hidden = false;
    announce(text);
    clearTimeout(msgTimer);
    msgTimer = setTimeout(() => { m.hidden = true; m.textContent = ""; }, 6000);
  }
  function clearSignal() {
    clearTimeout(msgTimer);
    document.querySelectorAll("[data-ecoute] .ecoute-msg").forEach((m) => { m.hidden = true; m.textContent = ""; });
  }

  /* ---------- Animations ---------- */
  function animations() {
    if (!ad || reduced()) return [];
    const list = [];
    (ad.animRoots() || []).forEach((el) => {
      if (!el || !el.getAnimations) return;
      el.getAnimations({ subtree: true }).forEach((a) => {
        const t = a.effect && a.effect.getComputedTiming ? a.effect.getComputedTiming() : null;
        if (t && !isFinite(t.endTime)) return; // animations infinies (pulsations) : ignorées
        if (a.playState === "finished" || a.playState === "idle") return;
        list.push(a);
      });
    });
    return list;
  }

  /* ---------- Machine à états ---------- */
  function runStep(i) {
    const g = ++gen;
    step = i;
    phase = "run";
    audioDone = false;
    animDone = false;
    const animate = !reduced();
    ad.go(i, animate);
    announce(`Étape ${i + 1} sur ${ad.count} : ${ad.title(i)}`);
    // Animation : attendre la fin de toutes les animations finies lancées par l'étape.
    const anims = animations();
    if (!anims.length) animDone = true;
    else Promise.all(anims.map((a) => a.finished.catch(() => null))).then(() => {
      if (g !== gen) return;
      animDone = true;
      next(g);
    });
    // Voix : l'étape seule, sans toucher au bouton 🔊 de l'étape.
    // Étape 1 : la phrase d'introduction de la fiche (« Nom. Rôle. ») est lue d'abord.
    const before = i === 0 && ad.intro ? ad.intro() : [];
    const started = A() && A().play(ad.scope(i), {
      ctl: false,
      before,
      onEnd: () => { if (g !== gen) return; audioDone = true; next(g); },
      onError: () => { if (g !== gen) return; failed(); },
      onAbort: () => { if (g !== gen) return; aborted(); },
    });
    if (!started) {
      // Rien à lire (étape vide) : on passe ; voix indisponible : arrêt signalé.
      if (A() && UNAVAILABLE[A().status()]) { failed(); return; }
      audioDone = true;
    }
    next(g);
  }
  function next(g) {
    if (g !== gen || state !== "playing" || phase !== "run" || !audioDone || !animDone) return;
    if (step >= ad.count - 1) { finish(); return; }
    phase = "gap";
    gapTimer = setTimeout(() => { gapTimer = null; if (g === gen && state === "playing") runStep(step + 1); }, GAP);
  }
  function finish() {
    gen++;
    state = "idle";
    phase = "";
    fromStart = true;
    announce("Fin de l'écoute.");
    if (ad.onFinish) ad.onFinish();
    render();
  }
  function failed() {
    halt();
    signal("Lecture interrompue : voix indisponible.");
  }
  // Lecture coupée par un autre appel d'audio.js (changement d'écran, 🔊, autre carte…).
  function aborted() {
    const st = A() ? A().status() : "unsupported";
    halt();
    if (UNAVAILABLE[st]) signal("Lecture interrompue : voix indisponible.");
  }

  function start() {
    if (!ad || state !== "idle") return;
    if (A() && UNAVAILABLE[A().status()]) { render(); return; }
    clearSignal();
    if (ad.onStart) ad.onStart();
    const from = fromStart ? 0 : Math.max(0, Math.min(ad.count - 1, ad.current()));
    fromStart = false;
    state = "playing";
    render();
    runStep(from);
  }
  function pauseNow() {
    animations().forEach((a) => { try { a.pause(); } catch { /* rien */ } });
    if (A() && A().state() === "playing") A().pause();
    if (gapTimer) { clearTimeout(gapTimer); gapTimer = null; }
  }
  function pause() {
    if (state !== "playing") return;
    state = "paused";
    pauseNow();
    render();
  }
  function resume() {
    if (state !== "paused") return;
    state = "playing";
    render();
    const g = gen;
    if (ad && !reduced()) (ad.animRoots() || []).forEach((el) => el && el.getAnimations && el.getAnimations({ subtree: true })
      .forEach((a) => { if (a.playState === "paused") { try { a.play(); } catch { /* rien */ } } }));
    if (A() && A().state() === "paused") A().resume();
    if (phase === "gap") { phase = "run"; next(g); } // la respiration repart de zéro
    else next(g);
  }
  // Arrêt sans message : voix et animation s'arrêtent, le bouton revient à « Écouter tout ».
  function halt() {
    const was = state;
    gen++;
    if (gapTimer) { clearTimeout(gapTimer); gapTimer = null; }
    state = "idle";
    phase = "";
    if (was !== "idle") {
      // L'animation en pause reprend jusqu'à son état final (pas d'image figée à mi-chemin).
      if (ad) (ad.animRoots() || []).forEach((el) => el && el.getAnimations && el.getAnimations({ subtree: true })
        .forEach((a) => { if (a.playState === "paused") { try { a.finish(); } catch { /* rien */ } } }));
      if (A() && A().state() !== "idle") A().stop();
      announce("Écoute arrêtée.");
    }
    render();
  }
  function stop() {
    fromStart = false;
    halt();
  }

  function attach(adapter) {
    if (ad) halt();
    ad = adapter;
    fromStart = false;
    clearSignal();
    announce("");
    render();
  }
  function detach() {
    halt();
    ad = null;
    render();
  }

  /* ---------- Récits en liste (Personnages, Lieux) ---------- */
  // Toutes les étapes sont affichées : l'étape lue est mise en valeur (fondu de .is-reading)
  // et amenée à l'écran. Toucher une autre étape (ou la choisir au clavier : Tab puis
  // Entrée ou Espace) l'arrête et fait de cette étape l'étape courante (point de départ
  // du prochain « Écouter tout »). La phrase cachée « Nom. Rôle. » qui précède la liste
  // est lue avant l'étape 1.
  function story(kind, storyEl) {
    const items = () => [...storyEl.querySelectorAll(".pe-step")];
    // Étapes atteignables au clavier (V4.3) : tabindex=0 (le contenu de l'étape reste son
    // nom lu par les lecteurs d'écran ; pas de rôle bouton, pour garder la liste ordonnée).
    items().forEach((li) => { li.tabIndex = 0; });
    let sel = 0;
    const mark = (i, animate) => items().forEach((li, k) => {
      li.classList.toggle("no-fade", !animate);
      li.classList.toggle("is-reading", k === i);
      if (k === i) li.setAttribute("aria-current", "step"); else li.removeAttribute("aria-current");
    });
    const adapter = {
      kind,
      storyEl,
      count: items().length,
      title: (i) => { const h = items()[i] && items()[i].querySelector("h3"); return h ? h.textContent : ""; },
      current: () => sel,
      go: (i, animate) => {
        sel = i;
        mark(i, animate);
        const li = items()[i];
        if (li && li.scrollIntoView) li.scrollIntoView({ block: "nearest", behavior: animate ? "smooth" : "auto" });
      },
      scope: (i) => items()[i],
      animRoots: () => [storyEl.querySelector(".pe-steps")],
      intro: () => [...storyEl.querySelectorAll(":scope > [data-speak]")]
        .map((el) => el.textContent.replace(/\s+/g, " ").trim()).filter(Boolean),
      onFinish: () => { sel = 0; mark(-1, false); },
      select: (i) => { sel = i; mark(i, false); },
    };
    return adapter;
  }

  /* ---------- Événements ---------- */
  document.addEventListener("click", (e) => {
    if (!ad || !ad.storyEl || state === "idle" || e.target.closest("a, button")) return;
    const li = e.target.closest(".pe-step");
    if (!li || !ad.storyEl.contains(li)) return;
    const i = [...ad.storyEl.querySelectorAll(".pe-step")].indexOf(li);
    if (i < 0 || i === step) return;
    stop();
    ad.select(i);
  });
  // Clavier : Entrée ou Espace sur une étape la choisit comme point de départ, pendant
  // l'écoute (qui s'arrête) comme à l'arrêt.
  document.addEventListener("keydown", (e) => {
    if (e.key !== "Enter" && e.key !== " ") return;
    if (!ad || !ad.storyEl || e.defaultPrevented || e.isComposing) return;
    const li = e.target.closest && e.target.closest(".pe-step");
    if (!li || li !== e.target || !ad.storyEl.contains(li)) return;
    e.preventDefault();
    const i = [...ad.storyEl.querySelectorAll(".pe-step")].indexOf(li);
    if (i < 0) return;
    if (state !== "idle") stop();
    fromStart = false;
    ad.select(i);
    announce(`Départ de l'écoute : étape ${i + 1} sur ${ad.count}.`);
  });
  document.addEventListener("click", (e) => {
    const b = e.target.closest(".ecoute-btn");
    if (b) {
      if (!ad || b.closest("[data-ecoute]").dataset.ecoute !== ad.kind) return;
      if (state === "idle") start(); else if (state === "playing") pause(); else resume();
      return;
    }
    // Le bouton 🔊 (ou ■) d'une étape pendant l'écoute continue : l'écoute s'arrête, puis
    // audio.js lit l'étape seule, comme avant (phase de capture : avant audio.js).
  }, false);
  document.addEventListener("click", (e) => {
    if (state !== "idle" && e.target.closest("[data-audio]")) stop();
  }, true);
  // Échap : arrête l'écoute (avant la fermeture de la fiche, gérée par app.js).
  document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape" || e.defaultPrevented || e.isComposing || state === "idle") return;
    e.preventDefault();
    stop();
  }, true);
  window.addEventListener("pagehide", () => stop());
  if (A()) A().onStatus(() => render());

  return {
    attach,
    detach,
    story,
    start,
    pause,
    resume,
    stop,
    state: () => state,
    step: () => step,
    kind: () => (ad ? ad.kind : null),
    count: () => (ad ? ad.count : 0),
  };
})();

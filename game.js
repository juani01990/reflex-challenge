(() => {
  "use strict";
  const ROUNDS = 5;
  const MIN_DELAY = 1500;
  const MAX_DELAY = 4500;
  const $ = (id) => document.getElementById(id);
  const arena = $("arena");
  const arenaTitle = $("arenaTitle");
  const arenaSubtitle = $("arenaSubtitle");
  const arenaHint = $("arenaHint");
  const signal = $("signal");
  const roundLabel = $("roundLabel");
  const roundCounter = $("roundCounter");
  const averageEl = $("average");
  const roundStat = $("roundStat");
  const bestEl = $("best");
  const resultPanel = $("resultPanel");
  const gameCard = $("gameCard");
  const results = [];
  let state = "ready";
  let round = 0;
  let goAt = 0;
  let timer = null;
  let countdownTimer = null;
  let countdown = 0;
  let best = readBest();

  function readBest() {
    try {
      const value = Number(localStorage.getItem("reflexlab-best"));
      return Number.isFinite(value) && value > 0 ? value : null;
    } catch { return null; }
  }
  function saveBest(value) {
    try { localStorage.setItem("reflexlab-best", String(value)); } catch { /* storage may be disabled */ }
  }
  function format(value) { return Math.round(value).toString(); }
  function updateStats() {
    const avg = results.length ? results.reduce((a,b) => a+b,0) / results.length : null;
    averageEl.innerHTML = avg === null ? '— <small>ms</small>' : format(avg) + ' <small>ms</small>';
    roundStat.innerHTML = round + '<span class="muted">/5</span>';
    bestEl.innerHTML = best === null ? '— <small>ms</small>' : format(best) + ' <small>ms</small>';
    roundCounter.textContent = String(ROUNDS - round).padStart(2,"0") + " RONDAS";
  }
  function setArena(mode, title, subtitle, hint) {
    arena.className = "arena " + mode;
    arenaTitle.textContent = title;
    arenaSubtitle.textContent = subtitle;
    arenaHint.textContent = hint;
  }
  function startGame() {
    clearTimeout(timer); clearInterval(countdownTimer);
    results.length = 0; round = 0;
    resultPanel.classList.add("hidden"); gameCard.classList.remove("hidden");
    updateStats(); startRound();
  }
  function startRound() {
    state = "countdown"; round += 1;
    roundLabel.textContent = "RONDA " + String(round).padStart(2,"0");
    updateStats();
    countdown = 3;
    setArena("ready", String(countdown), "Prepará tu dedo...", "ESPERÁ LA SEÑAL VERDE");
    countdownTimer = setInterval(() => {
      countdown -= 1;
      if (countdown > 0) {
        arenaTitle.textContent = String(countdown);
      } else {
        clearInterval(countdownTimer);
        state = "waiting";
        setArena("waiting", "ESPERÁ...", "No hagas click todavía", "TOCÁ SOLO CUANDO ESTÉ VERDE");
        const delay = MIN_DELAY + Math.random() * (MAX_DELAY - MIN_DELAY);
        timer = setTimeout(() => {
          if (state !== "waiting") return;
          state = "go"; goAt = performance.now();
          setArena("go", "¡AHORA!", "Tocá lo más rápido que puedas", "CLICK O ESPACIO");
        }, delay);
      }
    }, 700);
  }
  function falseStart() {
    clearTimeout(timer);
    state = "false";
    setArena("false", "¡DEMASIADO PRONTO!", "La señal todavía no estaba verde.", "TOCÁ PARA REPETIR ESTA RONDA");
    round -= 1;
    roundLabel.textContent = "FALSA SALIDA";
    updateStats();
  }
  function handleAction() {
    if (state === "ready") { startGame(); return; }
    if (state === "waiting") { falseStart(); return; }
    if (state === "false") { startRound(); return; }
    if (state === "go") {
      const elapsed = performance.now() - goAt;
      results.push(elapsed);
      state = "result";
      if (round < ROUNDS) {
        setArena("ready", format(elapsed) + " ms", "¡Buen reflejo! Preparando la siguiente...", "TOCÁ PARA CONTINUAR");
      } else {
        setArena("ready", format(elapsed) + " ms", "Completaste las cinco rondas.", "RESULTADO FINAL");
      }
      updateStats();
      if (round === ROUNDS) finishGame();
      return;
    }
    if (state === "result") { startRound(); }
  }
  function finishGame() {
    const avg = results.reduce((a,b) => a+b,0) / results.length;
    const rounded = Math.round(avg);
    const previous = best;
    if (best === null || rounded < best) { best = rounded; saveBest(best); }
    updateStats();
    const rank = rounded < 180 ? ["REFLEJOS ELITE","Una velocidad extraordinaria."] :
      rounded < 220 ? ["REACCIÓN EXCELENTE","Estás entre los más rápidos."] :
      rounded < 270 ? ["MUY BUENOS REFLEJOS","Tenés una reacción muy ágil."] :
      rounded < 330 ? ["BUEN TRABAJO","Hay margen para bajar esos milisegundos."] :
      ["¡SEGUÍ PRACTICANDO!","La práctica hace al maestro."];
    $("resultTime").innerHTML = rounded + '<small>ms</small>';
    $("resultRank").textContent = rank[0];
    $("resultCopy").textContent = (previous === null || rounded < previous)
      ? "¡Nuevo récord personal! ¿Quién puede superarte?"
      : rank[1];
    $("resultBreakdown").innerHTML = results.map((value,index) =>
      '<span class="result-chip">R' + (index+1) + ' <b>' + format(value) + ' ms</b></span>'
    ).join("");
    gameCard.classList.add("hidden");
    resultPanel.classList.remove("hidden");
    state = "finished";
  }
  arena.addEventListener("click", handleAction);
  document.addEventListener("keydown", (event) => {
    if (event.code === "Space" || event.code === "Enter") {
      if (event.target === $("againBtn") || event.target === $("shareBtn")) return;
      event.preventDefault(); handleAction();
    }
  });
  $("againBtn").addEventListener("click", startGame);
  $("shareBtn").addEventListener("click", async () => {
    const avg = Math.round(results.reduce((a,b) => a+b,0) / results.length);
    const text = 'Mi tiempo de reacción promedio es ' + avg + ' ms en Reflex Challenge. ¿Podés superarme?';
    const data = { title: "Mi resultado en Reflex Challenge", text, url: location.href };
    try {
      if (navigator.share) await navigator.share(data);
      else if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text + " " + location.href);
        $("shareFeedback").textContent = "¡Resultado copiado! Compartilo con tus amigos.";
      } else {
        $("shareFeedback").textContent = "Copiá el resultado: " + text;
      }
    } catch (error) {
      if (error && error.name !== "AbortError") $("shareFeedback").textContent = "No se pudo compartir. Probá nuevamente.";
    }
  });
  updateStats();
})();
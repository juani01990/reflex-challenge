(() => {
  "use strict";

  const $ = (id) => document.getElementById(id);
  const scene = $("scene");
  const imageStage = $("imageStage");
  const beachImage = $("beachImage");
  const targetHotspot = $("targetHotspot");
  const instruction = $("instruction");
  const startButton = $("startButton");
  const waitCover = $("waitCover");
  const searchPrompt = $("searchPrompt");
  const feedback = $("feedback");
  const hudTime = $("hudTime");
  const statusText = $("statusText");
  const introNote = $("introNote");
  let phase = "intro";
  let waitTimer = 0;
  let feedbackTimer = 0;
  let startedAt = 0;
  let penaltyMs = 0;
  let timerFrame = 0;

  function placeTarget() {
    if (!beachImage.naturalWidth) return;
    const bounds = imageStage.getBoundingClientRect();
    const imageRatio = beachImage.naturalWidth / beachImage.naturalHeight;
    const renderWidth = Math.max(bounds.width, bounds.height * imageRatio);
    const renderHeight = Math.max(bounds.height, bounds.width / imageRatio);
    const offsetX = (bounds.width - renderWidth) / 2;
    const offsetY = (bounds.height - renderHeight) / 2;

    // Niño de remera azul y short naranja, ubicado bajo la sombrilla azul.
    targetHotspot.style.left = (offsetX + renderWidth * 0.712) + "px";
    targetHotspot.style.top = (offsetY + renderHeight * 0.445) + "px";
    targetHotspot.style.width = (renderWidth * 0.032) + "px";
    targetHotspot.style.height = (renderHeight * 0.095) + "px";
  }

  function showTime(milliseconds) {
    hudTime.innerHTML = (milliseconds / 1000).toFixed(1).padStart(4, "0") + "<span>s</span>";
  }

  function tick() {
    if (phase !== "searching") return;
    showTime(performance.now() - startedAt + penaltyMs);
    timerFrame = requestAnimationFrame(tick);
  }

  function beginSearch() {
    if (phase !== "intro" && phase !== "done") return;
    clearTimeout(waitTimer);
    clearTimeout(feedbackTimer);
    cancelAnimationFrame(timerFrame);
    phase = "waiting";
    penaltyMs = 0;
    showTime(0);
    placeTarget();
    targetHotspot.inert = true;
    scene.classList.remove("is-searching", "is-done");
    instruction.classList.add("hidden");
    introNote.classList.add("hidden");
    searchPrompt.classList.add("hidden");
    feedback.classList.add("hidden");
    waitCover.classList.remove("hidden");
    statusText.textContent = "PREPARANDO LA BÚSQUEDA...";
    waitTimer = window.setTimeout(() => {
      phase = "searching";
      startedAt = performance.now();
      waitCover.classList.add("hidden");
      searchPrompt.classList.remove("hidden");
      scene.classList.add("is-searching");
      targetHotspot.inert = false;
      statusText.textContent = "ENCONTRÁ AL NIÑO DE REMERA AZUL";
      timerFrame = requestAnimationFrame(tick);
    }, 850 + Math.random() * 650);
  }

  function wrongClick() {
    if (phase !== "searching") return;
    penaltyMs += 650;
    feedback.textContent = "¡NO ES ÉL! SEGUÍ BUSCANDO";
    feedback.classList.remove("hidden", "correct");
    clearTimeout(feedbackTimer);
    feedbackTimer = window.setTimeout(() => feedback.classList.add("hidden"), 600);
  }

  function finishSearch() {
    if (phase !== "searching") return;
    phase = "done";
    const total = performance.now() - startedAt + penaltyMs;
    cancelAnimationFrame(timerFrame);
    showTime(total);
    scene.classList.remove("is-searching");
    scene.classList.add("is-done");
    searchPrompt.classList.add("hidden");
    targetHotspot.inert = true;
    feedback.innerHTML = '<span class="instruction-kicker">¡LO ENCONTRASTE!</span><strong>' + (total / 1000).toFixed(2) + ' <small>SEGUNDOS</small></strong><span>' + (penaltyMs ? "Los clics equivocados sumaron " + (penaltyMs / 1000).toFixed(2) + " s." : "A la primera. ¡Buen ojo!") + '</span><button class="start-button" id="retryButton" type="button">OTRA VEZ <span>↻</span></button>';
    feedback.classList.remove("hidden");
    feedback.classList.add("correct");
    $("retryButton").addEventListener("click", beginSearch);
    statusText.textContent = "NIVEL 01 COMPLETADO";
  }

  function reset() {
    clearTimeout(waitTimer);
    clearTimeout(feedbackTimer);
    cancelAnimationFrame(timerFrame);
    phase = "intro";
    penaltyMs = 0;
    targetHotspot.inert = true;
    scene.classList.remove("is-searching", "is-done");
    waitCover.classList.add("hidden");
    searchPrompt.classList.add("hidden");
    feedback.classList.add("hidden");
    instruction.classList.remove("hidden");
    introNote.classList.remove("hidden");
    statusText.textContent = "ENCONTRÁ AL NIÑO DE REMERA AZUL";
    showTime(0);
  }

  startButton.addEventListener("click", beginSearch);
  targetHotspot.addEventListener("click", (event) => {
    event.stopPropagation();
    finishSearch();
  });
  scene.addEventListener("click", (event) => {
    if (phase === "searching" && !event.target.closest(".target-hotspot")) wrongClick();
  });
  beachImage.addEventListener("load", placeTarget);
  window.addEventListener("resize", placeTarget);
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && phase !== "intro") reset();
  });
  targetHotspot.inert = true;
  if (beachImage.complete) placeTarget();
})();

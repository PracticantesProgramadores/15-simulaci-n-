let enhStart = 0;
let enhTimerId = null;

function enhFormat(sec) {
  const m = Math.floor(sec / 60).toString().padStart(2, "0");
  const s = (sec % 60).toString().padStart(2, "0");
  return `${m}:${s}`;
}

function enhSetCellSize() {
  const twoCols = window.matchMedia("(min-width: 981px)").matches;
  const vw = window.innerWidth;
  const available = twoCols ? Math.max(320, vw - 520) : vw - 64;
  const sz = typeof size !== "undefined" ? size : 15;
  const px = Math.max(22, Math.min(40, Math.floor(available / sz)));
  document.documentElement.style.setProperty("--cell", `${px}px`);
  const board = document.getElementById("board");
  if (board) {
    board.style.setProperty("--size", sz);
    board.style.gridTemplateColumns = `repeat(${sz}, var(--cell))`;
  }
}

function enhStartTimer() {
  enhStart = Date.now();
  clearInterval(enhTimerId);
  enhUpdateTimer();
  enhTimerId = setInterval(enhUpdateTimer, 250);
}

function enhStopTimer() {
  clearInterval(enhTimerId);
  return Math.round((Date.now() - enhStart) / 1000);
}

function enhUpdateTimer() {
  const el = document.getElementById("timer");
  if (!el) return;
  const s = Math.floor((Date.now() - enhStart) / 1000);
  el.textContent = enhFormat(s);
}

function enhComputeDifficulty() {
  const cells = document.querySelectorAll(".board .cell").length;
  const total = cells || ((typeof size !== "undefined" ? size : 15) ** 2);
  const wordList = (typeof words !== "undefined" && Array.isArray(words))
    ? words.map(x => x.w)
    : Array.from(document.querySelectorAll(".clue .word")).map(el => el.textContent.trim());
  const sumLen = wordList.reduce((a, w) => a + w.length, 0);
  const density = sumLen / total;
  if (density > 0.5) return { lvl: "Fácil", target: 180 };
  if (density > 0.35) return { lvl: "Media", target: 300 };
  if (density > 0.25) return { lvl: "Difícil", target: 480 };
  return { lvl: "Experta", target: 600 };
}

function enhFinish() {
  const elapsed = enhStopTimer();
  const modal = document.getElementById("result-modal");
  const title = document.getElementById("result-title");
  const details = document.getElementById("result-details");
  const { lvl, target } = enhComputeDifficulty();
  const verdict = elapsed <= target * 0.7 ? "Excelente" : elapsed <= target ? "Está bien" : "Puede mejorar";
  if (title) title.textContent = "¡Sopa completada!";
  if (details) details.textContent = `Tiempo: ${enhFormat(elapsed)} · Dificultad: ${lvl} · Resultado: ${verdict}`;
  if (modal) modal.classList.remove("hidden");
}

function enhObserveCompletion() {
  const clues = document.getElementById("clues");
  if (!clues) return;
  const update = () => {
    const total = document.querySelectorAll(".clue").length;
    const foundCount = document.querySelectorAll(".clue.found").length;
    const statusEl = document.getElementById("status");
    if (statusEl && total) statusEl.textContent = `Completado: ${foundCount}/${total}`;
    if (total && foundCount === total) enhFinish();
  };
  const observer = new MutationObserver(update);
  observer.observe(clues, { attributes: true, subtree: true, attributeFilter: ["class"] });
}

window.addEventListener("load", () => {
  enhSetCellSize();
  enhStartTimer();
  enhObserveCompletion();
  window.addEventListener("resize", enhSetCellSize);
  const resetBtn = document.getElementById("reset");
  const playAgainBtn = document.getElementById("play-again");
  if (resetBtn) resetBtn.addEventListener("click", () => { enhStartTimer(); enhSetCellSize(); });
  if (playAgainBtn) playAgainBtn.addEventListener("click", () => {
    const modal = document.getElementById("result-modal");
    if (modal) modal.classList.add("hidden");
    if (typeof window.init === "function") window.init(); else if (resetBtn) resetBtn.click();
  });
});

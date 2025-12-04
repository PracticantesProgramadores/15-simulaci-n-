const words = [
  { w: "LIBERTAD", d: "Lo que Dios creó para el hombre, libre de toda opresión" },
  { w: "DESIERTO", d: "Lugar del encuentro por excelencia con Dios" },
  { w: "ALIANZA", d: "Pacto entre Dios y su pueblo: \"Ustedes serán mi pueblo\"" },
  { w: "EGIPTO", d: "Lugar de esclavitud del pueblo de Israel" },
  { w: "MOISES", d: "Profeta que asumió la misión liberadora de Dios" },
  { w: "ABRAHAM", d: "Patriarca que acogió el llamado de Dios" },
  { w: "PEREGRINO", d: "Somos caminantes hacia nuestra morada celestial" },
  { w: "BENDICION", d: "Una de las opciones que el pueblo debe elegir" },
  { w: "FIDELIDAD", d: "Virtud necesaria para cumplir el pacto con Dios" },
  { w: "PUEBLO", d: "\"Ustedes serán mi...\" en la promesa de Dios" },
  { w: "VIDA", d: "Opción que debemos elegir entre ella y la muerte" },
  { w: "ISRAEL", d: "Pueblo antiguo que descubrió en Dios el sentido de la vida" },
  { w: "MISION", d: "Lo que Dios nos entrega para encontrar la verdadera libertad" },
  { w: "AMOR", d: "Motivación verdadera, no el miedo, para nuestros sacrificios" },
  { w: "CIELO", d: "Nuestra morada final junto a Dios Padre" },
  { w: "LLAMADO", d: "Lo que debemos acoger de Dios para ser libres" },
  { w: "TENTACION", d: "Pruebas que enfrentamos en nuestro camino de fe" },
  { w: "FELICIDAD", d: "Una de las opciones a elegir frente a la desgracia" },
  { w: "OPRESION", d: "Aquello de lo que Dios nos quiere liberar" },
  { w: "SACRIFICIO", d: "Renuncias necesarias para pasar por la puerta angosta" }
];

const colorNames = ["green","blue","red","yellow","purple","teal","orange","pink"];
const assignedColors = words.map((_, i) => colorNames[i % colorNames.length]);

const boardEl = document.getElementById("board");
const cluesEl = document.getElementById("clues");
const statusEl = document.getElementById("status");
const resetBtn = document.getElementById("reset");

let size = Math.max(15, Math.max(...words.map(x => x.w.length)) + 2);
let grid = [];
let placed = {};
let found = new Set();
let selecting = false;
let startCell = null;
let currentPath = [];

function rand(n) { return Math.floor(Math.random() * n); }

function directions() {
  return [
    { r: 0, c: 1 }, { r: 0, c: -1 }, { r: 1, c: 0 }, { r: -1, c: 0 },
    { r: 1, c: 1 }, { r: 1, c: -1 }, { r: -1, c: 1 }, { r: -1, c: -1 }
  ];
}

function createGrid() {
  grid = Array.from({ length: size }, () => Array.from({ length: size }, () => ""));
  placed = {};
}

function canPlace(word, r, c, dr, dc) {
  for (let i = 0; i < word.length; i++) {
    const rr = r + dr * i;
    const cc = c + dc * i;
    if (rr < 0 || cc < 0 || rr >= size || cc >= size) return false;
    const ch = grid[rr][cc];
    if (ch && ch !== word[i]) return false;
  }
  return true;
}

function placeWord(word) {
  const dirs = directions();
  for (let t = 0; t < 400; t++) {
    const dir = dirs[rand(dirs.length)];
    const r = rand(size);
    const c = rand(size);
    if (!canPlace(word, r, c, dir.r, dir.c)) continue;
    const cells = [];
    for (let i = 0; i < word.length; i++) {
      const rr = r + dir.r * i;
      const cc = c + dir.c * i;
      grid[rr][cc] = word[i];
      cells.push({ r: rr, c: cc });
    }
    placed[word] = { cells };
    return true;
  }
  return false;
}

function fillRandom() {
  const letters = "ABCDEFGHIJKLMNÑOPQRSTUVWXYZ";
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (!grid[r][c]) grid[r][c] = letters[rand(letters.length)];
    }
  }
}

function renderBoard() {
  boardEl.innerHTML = "";
  boardEl.style.gridTemplateColumns = `repeat(${size}, 40px)`;
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      const d = document.createElement("div");
      d.className = "cell";
      d.textContent = grid[r][c];
      d.dataset.r = r;
      d.dataset.c = c;
      boardEl.appendChild(d);
    }
  }
}

function renderClues() {
  cluesEl.innerHTML = "";
  words.forEach((item, i) => {
    const li = document.createElement("li");
    li.className = "clue";
    li.dataset.word = item.w;
    const w = document.createElement("div");
    w.className = `word color-${assignedColors[i]}`;
    w.textContent = item.w;
    const d = document.createElement("div");
    d.textContent = item.d;
    li.appendChild(w);
    li.appendChild(d);
    cluesEl.appendChild(li);
  });
}

function clearSelection() {
  const cells = boardEl.querySelectorAll(".cell.selected");
  cells.forEach(x => x.classList.remove("selected"));
  currentPath = [];
}

function getCell(el) {
  if (!el || !el.classList.contains("cell")) return null;
  return { r: parseInt(el.dataset.r, 10), c: parseInt(el.dataset.c, 10), el };
}

function linePath(a, b) {
  const dr = Math.sign(b.r - a.r);
  const dc = Math.sign(b.c - a.c);
  if (!(dr === 0 || dc === 0 || Math.abs(dr) === Math.abs(dc))) return [];
  if (dr !== 0 && dc !== 0 && Math.abs(b.r - a.r) !== Math.abs(b.c - a.c)) return [];
  const len = Math.max(Math.abs(b.r - a.r), Math.abs(b.c - a.c)) + 1;
  const path = [];
  for (let i = 0; i < len; i++) {
    const rr = a.r + dr * i;
    const cc = a.c + dc * i;
    if (rr < 0 || cc < 0 || rr >= size || cc >= size) return [];
    path.push({ r: rr, c: cc });
  }
  return path;
}

function pathString(path) {
  return path.map(p => grid[p.r][p.c]).join("");
}

function matchWord(path) {
  const s = pathString(path);
  for (let i = 0; i < words.length; i++) {
    const w = words[i].w;
    if (found.has(w)) continue;
    if (s === w || s.split("").reverse().join("") === w) return { w, color: assignedColors[i] };
  }
  return null;
}

function applyFound(path, info) {
  path.forEach(p => {
    const el = boardEl.querySelector(`.cell[data-r='${p.r}'][data-c='${p.c}']`);
    el.classList.add(`stroke-${info.color}`);
  });
  found.add(info.w);
  const li = cluesEl.querySelector(`.clue[data-word='${info.w}']`);
  if (li) li.classList.add("found");
  statusEl.textContent = `Completado: ${found.size}/${words.length}`;
  if (found.size === words.length) statusEl.textContent = "¡Todas encontradas!";
}

function bindEvents() {
  boardEl.addEventListener("mousedown", e => {
    const cell = getCell(e.target);
    if (!cell) return;
    selecting = true;
    startCell = cell;
    clearSelection();
    cell.el.classList.add("selected");
    currentPath = [{ r: cell.r, c: cell.c }];
  });

  boardEl.addEventListener("mousemove", e => {
    if (!selecting || !startCell) return;
    const cell = getCell(e.target);
    if (!cell) return;
    const path = linePath(startCell, cell);
    if (path.length === 0) return;
    clearSelection();
    path.forEach(p => {
      const el = boardEl.querySelector(`.cell[data-r='${p.r}'][data-c='${p.c}']`);
      if (el) el.classList.add("selected");
    });
    currentPath = path;
  });

  window.addEventListener("mouseup", () => {
    if (!selecting) return;
    selecting = false;
    const info = matchWord(currentPath);
    if (info) applyFound(currentPath, info);
    clearSelection();
  });

  resetBtn.addEventListener("click", () => init());
}

function init() {
  found = new Set();
  size = Math.max(15, Math.max(...words.map(x => x.w.length)) + 2);
  createGrid();
  const shuffled = [...words].sort(() => Math.random() - 0.5);
  for (const item of shuffled) placeWord(item.w);
  fillRandom();
  renderBoard();
  renderClues();
  statusEl.textContent = `Completado: 0/${words.length}`;
}

bindEvents();
init();

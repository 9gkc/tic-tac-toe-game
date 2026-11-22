const board = document.querySelector(".board");
const statusElement = document.querySelector("#game-status");
const resetButton = document.querySelector("#reset-game");
const winningCombos = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
];

const scoreKey = "tictactoe.score.v1";
let currentPlayer = "X";
let cells = Array(9).fill(null);
let gameOver = false;
let score = readScore();

function readScore() {
  try {
    const raw = JSON.parse(localStorage.getItem(scoreKey) || "{}");
    return {
      X: Number.isInteger(raw.X) && raw.X >= 0 ? raw.X : 0,
      O: Number.isInteger(raw.O) && raw.O >= 0 ? raw.O : 0,
      draws: Number.isInteger(raw.draws) && raw.draws >= 0 ? raw.draws : 0,
    };
  } catch {
    return { X: 0, O: 0, draws: 0 };
  }
}

function saveScore() {
  try {
    localStorage.setItem(scoreKey, JSON.stringify(score));
  } catch (error) {
    console.error("Unable to save score", error);
  }
}

function setStatus(message, tone = "info") {
  if (!statusElement) return;
  const scoreText = `Score — X: ${score.X} · O: ${score.O} · Draws: ${score.draws}`;
  statusElement.textContent = `${message} (${scoreText})`;
  statusElement.dataset.tone = tone;
}

function checkWinner() {
  for (const combo of winningCombos) {
    const [a, b, c] = combo;
    if (cells[a] && cells[a] === cells[b] && cells[a] === cells[c]) {
      return { player: cells[a], combo };
    }
  }
  return null;
}

function renderCell(index) {
  const cell = board?.querySelector(`[data-index="${index}"]`);
  if (!cell) return;
  const value = cells[index];
  cell.textContent = value || "";
  cell.classList.toggle("player-x", value === "X");
  cell.classList.toggle("player-o", value === "O");
  cell.disabled = Boolean(value) || gameOver;
  cell.setAttribute("aria-label", value ? `Cell ${index + 1}: ${value}` : `Cell ${index + 1}: empty`);
}

function renderBoard() {
  cells.forEach((_, index) => renderCell(index));
}

function finishGame(winner) {
  gameOver = true;
  if (winner) {
    winner.combo.forEach((index) => board?.querySelector(`[data-index="${index}"]`)?.classList.add("winning-cell"));
    score[winner.player] += 1;
    saveScore();
    setStatus(`Player ${winner.player} wins! Press Reset game to play again.`, "success");
  } else {
    score.draws += 1;
    saveScore();
    setStatus("It is a draw. Press Reset game to play again.", "info");
  }
  renderBoard();
}

function handleClick(event) {
  const cell = event.currentTarget;
  const index = Number(cell.dataset.index);
  if (gameOver || cells[index]) return;
  cells[index] = currentPlayer;
  renderCell(index);
  const winner = checkWinner();
  if (winner || cells.every(Boolean)) {
    finishGame(winner);
    return;
  }
  currentPlayer = currentPlayer === "X" ? "O" : "X";
  setStatus(`Player ${currentPlayer}'s turn.`);
}

function resetGame() {
  cells = Array(9).fill(null);
  currentPlayer = "X";
  gameOver = false;
  board?.querySelectorAll(".cell").forEach((cell) => cell.classList.remove("winning-cell"));
  renderBoard();
  setStatus("Player X's turn.", "success");
}

if (board) {
  cells.forEach((_, index) => {
    const cell = document.createElement("button");
    cell.type = "button";
    cell.className = "cell";
    cell.dataset.index = String(index);
    cell.setAttribute("aria-label", `Cell ${index + 1}: empty`);
    cell.addEventListener("click", handleClick);
    board.appendChild(cell);
  });
}

resetButton?.addEventListener("click", resetGame);
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") resetGame();
});
resetGame();

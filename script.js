const homePage = document.getElementById('homePage');
const gamePage = document.getElementById('gamePage');
const nameModal = document.getElementById('nameModal');
const friendInput = document.getElementById('friendName');
const resultOverlay = document.getElementById('resultOverlay');
const cells = [...document.querySelectorAll('.cell')];

const wins = [
  [0,1,2],[3,4,5],[6,7,8],
  [0,3,6],[1,4,7],[2,5,8],
  [0,4,8],[2,4,6]
];

let board = Array(9).fill('');
let mode = 'friend';
let friendName = 'YOUR FRIEND';
let currentPlayer = 'X';
let gameOver = false;
let aiThinking = false;
let scores = { X: 0, O: 0 };
let round = 1;

function showPage(page) {
  homePage.classList.toggle('active', page === 'home');
  gamePage.classList.toggle('active', page === 'game');
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function openFriendSetup() {
  friendInput.value = '';
  nameModal.classList.add('show');
  nameModal.setAttribute('aria-hidden', 'false');
  setTimeout(() => friendInput.focus(), 100);
}

function closeFriendSetup() {
  nameModal.classList.remove('show');
  nameModal.setAttribute('aria-hidden', 'true');
}

function startGame(selectedMode, name = 'YOUR FRIEND') {
  mode = selectedMode;
  friendName = name.trim() || 'YOUR FRIEND';
  document.getElementById('gameModeTag').textContent = mode === 'friend' ? 'LOCAL FRIEND MATCH' : 'JARVIS AI CHALLENGE';
  document.getElementById('xName').textContent = 'NIKE AIR';
  document.getElementById('oName').textContent = mode === 'friend' ? friendName.toUpperCase() : 'JARVIS';
  document.getElementById('xRole').textContent = mode === 'friend' ? 'PLAYER ONE' : 'YOU / PLAYER';
  document.getElementById('oRole').textContent = mode === 'friend' ? 'PLAYER TWO' : 'ARTIFICIAL INTELLIGENCE';
  document.getElementById('oKind').textContent = mode === 'friend' ? 'CIRCLE PLAYER' : 'AI OPPONENT';
  scores = { X: 0, O: 0 };
  document.getElementById('xScore').textContent = '0';
  document.getElementById('oScore').textContent = '0';
  round = 1;
  document.getElementById('roundNumber').textContent = '01';
  resetBoard();
  closeFriendSetup();
  showPage('game');
}

function winningLine(state, player) {
  return wins.find(line => line.every(index => state[index] === player));
}

function setTurn(player) {
  currentPlayer = player;
  document.getElementById('playerXCard').classList.toggle('active', player === 'X');
  document.getElementById('playerOCard').classList.toggle('active', player === 'O');
  const isX = player === 'X';
  const who = isX ? 'NIKE AIR' : (mode === 'friend' ? friendName.toUpperCase() : 'JARVIS');
  const label = mode === 'ai' && !isX ? 'JARVIS IS THINKING' : `${who}'S TURN`;
  const status = document.getElementById('status');
  status.innerHTML = `<i style="background:${isX ? '#7dbaff' : '#ff9568'};box-shadow:0 0 9px ${isX ? '#7dbaff' : '#ff9568'}"></i> ${label} <b style="color:${isX ? '#8bc2ff' : '#ffa17b'}">— ${player}</b>`;
}

function renderScores() {
  document.getElementById('xScore').textContent = scores.X;
  document.getElementById('oScore').textContent = scores.O;
}

function placeMark(index, player) {
  board[index] = player;
  cells[index].textContent = player;
  cells[index].classList.add(player.toLowerCase());
  cells[index].disabled = true;
}

function endRound(winner) {
  gameOver = true;
  cells.forEach(cell => cell.disabled = true);
  if (winner === 'X' || winner === 'O') {
    scores[winner]++;
    const line = winningLine(board, winner);
    if (line) line.forEach(index => cells[index].classList.add('winner'));
  }
  renderScores();

  const title = document.getElementById('resultTitle');
  const message = document.getElementById('resultText');
  if (winner === 'X') {
    title.textContent = 'NIKE AIR WINS.';
    message.textContent = mode === 'ai' ? 'You outplayed Jarvis. That was clean.' : 'Nike Air takes the round. Great game.';
  } else if (winner === 'O') {
    title.textContent = mode === 'ai' ? 'JARVIS WINS.' : `${friendName.toUpperCase()} WINS.`;
    message.textContent = mode === 'ai' ? 'Jarvis got the better of you this round.' : 'Your friend found the winning line.';
  } else {
    title.textContent = 'IT’S A DRAW.';
    message.textContent = 'No winner this time. Run it back.';
  }

  resultOverlay.classList.add('show');
  resultOverlay.setAttribute('aria-hidden', 'false');
}

function checkEnd(player) {
  if (winningLine(board, player)) {
    endRound(player);
    return true;
  }
  if (board.every(Boolean)) {
    endRound('draw');
    return true;
  }
  return false;
}

// Minimax gives Jarvis a strong strategy: win when possible, block the player, and avoid losing.
function minimax(state, isO, depth = 0) {
  if (winningLine(state, 'O')) return 10 - depth;
  if (winningLine(state, 'X')) return depth - 10;
  if (state.every(Boolean)) return 0;

  if (isO) {
    let best = -Infinity;
    for (let i = 0; i < 9; i++) {
      if (!state[i]) {
        state[i] = 'O';
        best = Math.max(best, minimax(state, false, depth + 1));
        state[i] = '';
      }
    }
    return best;
  }

  let best = Infinity;
  for (let i = 0; i < 9; i++) {
    if (!state[i]) {
      state[i] = 'X';
      best = Math.min(best, minimax(state, true, depth + 1));
      state[i] = '';
    }
  }
  return best;
}

function jarvisMove() {
  if (gameOver) return;
  let bestScore = -Infinity;
  let options = [];
  for (let i = 0; i < 9; i++) {
    if (!board[i]) {
      board[i] = 'O';
      const score = minimax(board, false);
      board[i] = '';
      if (score > bestScore) {
        bestScore = score;
        options = [i];
      } else if (score === bestScore) {
        options.push(i);
      }
    }
  }
  const chosen = options[Math.floor(Math.random() * options.length)];
  if (chosen !== undefined) placeMark(chosen, 'O');
  aiThinking = false;
  if (!checkEnd('O')) {
    cells.forEach((cell, index) => cell.disabled = Boolean(board[index]));
    setTurn('X');
  }
}

function handleMove(index) {
  if (gameOver || aiThinking || board[index]) return;
  placeMark(index, currentPlayer);
  if (checkEnd(currentPlayer)) return;

  if (mode === 'ai') {
    aiThinking = true;
    cells.forEach((cell, i) => cell.disabled = Boolean(board[i]));
    setTurn('O');
    window.setTimeout(jarvisMove, 550);
  } else {
    setTurn(currentPlayer === 'X' ? 'O' : 'X');
  }
}

function resetBoard() {
  board = Array(9).fill('');
  gameOver = false;
  aiThinking = false;
  cells.forEach(cell => {
    cell.textContent = '';
    cell.disabled = false;
    cell.classList.remove('x', 'o', 'winner');
  });
  resultOverlay.classList.remove('show');
  resultOverlay.setAttribute('aria-hidden', 'true');
  setTurn('X');
}

document.getElementById('friendMode').addEventListener('click', openFriendSetup);
document.getElementById('aiMode').addEventListener('click', () => startGame('ai', 'JARVIS'));
document.getElementById('startFriend').addEventListener('click', () => startGame('friend', friendInput.value));
document.getElementById('closeModal').addEventListener('click', closeFriendSetup);
nameModal.addEventListener('click', event => { if (event.target === nameModal) closeFriendSetup(); });
friendInput.addEventListener('keydown', event => { if (event.key === 'Enter') startGame('friend', friendInput.value); });
document.getElementById('backButton').addEventListener('click', () => {
  resultOverlay.classList.remove('show');
  showPage('home');
});
document.getElementById('brandHome').addEventListener('click', event => {
  event.preventDefault();
  resultOverlay.classList.remove('show');
  showPage('home');
});
document.getElementById('playAgain').addEventListener('click', () => {
  round++;
  document.getElementById('roundNumber').textContent = String(round).padStart(2, '0');
  resetBoard();
});
document.getElementById('resultAgain').addEventListener('click', () => {
  round++;
  document.getElementById('roundNumber').textContent = String(round).padStart(2, '0');
  resetBoard();
});
document.getElementById('resetScores').addEventListener('click', () => {
  scores = { X: 0, O: 0 };
  renderScores();
  round = 1;
  document.getElementById('roundNumber').textContent = '01';
  resetBoard();
});
cells.forEach((cell, index) => cell.addEventListener('click', () => handleMove(index)));

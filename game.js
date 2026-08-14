(() => {
  'use strict';

  // Rows, columns, then both diagonals.
  const LINES = [
    [0, 1, 2], [3, 4, 5], [6, 7, 8],
    [0, 3, 6], [1, 4, 7], [2, 5, 8],
    [0, 4, 8], [2, 4, 6],
  ];

  const ARROW_DELTAS = {
    ArrowUp: [-1, 0],
    ArrowDown: [1, 0],
    ArrowLeft: [0, -1],
    ArrowRight: [0, 1],
  };

  const boardEl = document.getElementById('board');
  const statusEl = document.getElementById('status');
  const restartEl = document.getElementById('restart');
  const scoreEls = {
    X: document.getElementById('score-x'),
    O: document.getElementById('score-o'),
    draw: document.getElementById('score-draw'),
  };

  // Score survives restarts; it only resets when the page reloads.
  const score = { X: 0, O: 0, draw: 0 };

  const cells = [];
  let board = new Array(9).fill(null);
  let current = 'X';
  let over = false;

  function positionLabel(index) {
    return `Row ${Math.floor(index / 3) + 1}, column ${(index % 3) + 1}`;
  }

  function buildBoard() {
    for (let i = 0; i < 9; i += 1) {
      const cell = document.createElement('button');
      cell.type = 'button';
      cell.className = 'cell';
      cell.dataset.index = String(i);
      cell.addEventListener('click', () => play(i));
      cell.addEventListener('keydown', onCellKeydown);
      boardEl.appendChild(cell);
      cells.push(cell);
    }
  }

  // Arrow keys move focus around the grid; Tab order still works as a fallback.
  function onCellKeydown(event) {
    const delta = ARROW_DELTAS[event.key];
    if (!delta) return;

    const index = Number(event.currentTarget.dataset.index);
    const row = Math.floor(index / 3) + delta[0];
    const column = (index % 3) + delta[1];
    if (row < 0 || row > 2 || column < 0 || column > 2) return;

    event.preventDefault();
    cells[row * 3 + column].focus();
  }

  function findWin() {
    for (const line of LINES) {
      const [a, b, c] = line;
      if (board[a] && board[a] === board[b] && board[a] === board[c]) {
        return { winner: board[a], line };
      }
    }
    return null;
  }

  function play(index) {
    if (over || board[index]) return;

    board[index] = current;

    const win = findWin();
    if (win) {
      over = true;
      score[win.winner] += 1;
      win.line.forEach((i) => cells[i].classList.add('win'));
      setStatus(`${win.winner} wins!`);
    } else if (board.every(Boolean)) {
      over = true;
      score.draw += 1;
      setStatus("It's a draw.");
    } else {
      current = current === 'X' ? 'O' : 'X';
      setStatus(`${current} to move`);
    }

    render();

    // Keep focus somewhere useful once the board stops accepting moves.
    if (over) restartEl.focus();
  }

  function setStatus(text) {
    statusEl.textContent = text;
    statusEl.classList.toggle('is-over', over);
  }

  function render() {
    cells.forEach((cell, i) => {
      const mark = board[i];
      cell.textContent = mark || '';
      // Cells stay focusable so the board can still be reviewed by keyboard;
      // play() is what actually refuses the move.
      cell.setAttribute('aria-disabled', String(over || Boolean(mark)));
      cell.setAttribute('aria-label', mark
        ? `${positionLabel(i)}, ${mark}`
        : `${positionLabel(i)}, empty`);
      cell.classList.toggle('mark-x', mark === 'X');
      cell.classList.toggle('mark-o', mark === 'O');
    });

    scoreEls.X.textContent = String(score.X);
    scoreEls.O.textContent = String(score.O);
    scoreEls.draw.textContent = String(score.draw);
  }

  function reset() {
    board = new Array(9).fill(null);
    current = 'X';
    over = false;
    cells.forEach((cell) => cell.classList.remove('win'));
    setStatus('X to move');
    render();
  }

  restartEl.addEventListener('click', () => {
    reset();
    cells[0].focus();
  });

  buildBoard();
  reset();
})();

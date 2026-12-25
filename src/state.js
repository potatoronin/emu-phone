// Pure, testable state machine for the N-Gage QD prototype (Phase 1 & Phase 2).

export const MENU_COLS = 3;

export const MENU_ITEMS = [
  { id: 'arena', label: 'Ngage Arena', available: false },
  { id: 'contacts', label: 'Contacts', available: false },
  { id: 'calendar', label: 'Calendar', available: true },
  { id: 'telephone', label: 'Telephone', available: false },
  { id: 'messaging', label: 'Messaging', available: false },
  { id: 'web', label: 'Web', available: false },
  { id: 'files', label: 'Files', available: false },
  { id: 'game', label: 'Game', available: true },
];

export const SNAKE_COLS = 16;
export const SNAKE_ROWS = 11;
export const SNAKE_STEP_MS = 160;

const OPPOSITES = {
  up: 'down',
  down: 'up',
  left: 'right',
  right: 'left',
};

const DIR_DELTAS = {
  up: { x: 0, y: -1 },
  down: { x: 0, y: 1 },
  left: { x: -1, y: 0 },
  right: { x: 1, y: 0 },
};

export function createInitialSnake(rng = Math.random) {
  const snake = [
    { x: 5, y: 5 },
    { x: 4, y: 5 },
    { x: 3, y: 5 },
  ];
  const token = spawnToken(snake, rng);
  return {
    phase: 'start', // 'start' | 'playing' | 'paused' | 'won' | 'gameover'
    cols: SNAKE_COLS,
    rows: SNAKE_ROWS,
    snake,
    dir: 'right',
    queuedDir: null,
    token,
    score: 0,
    bestScore: 0,
  };
}

export function spawnToken(snake, rng = Math.random) {
  const occupied = new Set(snake.map((s) => `${s.x},${s.y}`));
  const empty = [];
  for (let y = 0; y < SNAKE_ROWS; y++) {
    for (let x = 0; x < SNAKE_COLS; x++) {
      if (!occupied.has(`${x},${y}`)) {
        empty.push({ x, y });
      }
    }
  }
  if (empty.length === 0) return null;
  const idx = Math.floor(rng() * empty.length) % empty.length;
  return empty[idx];
}

export function createState(now = new Date()) {
  return {
    screen: 'home', // 'home' | 'menu' | 'calendar' | 'game'
    now: new Date(now.getTime()),
    menuIndex: 0,
    calendarYear: now.getFullYear(),
    calendarMonth: now.getMonth(), // 0-11
    game: createInitialSnake(),
    lastNotice: null,
    lastNoticeUntil: 0,
  };
}

export function syncClock(state, now = new Date()) {
  state.now = new Date(now.getTime());
}

export function openMenu(state) {
  state.screen = 'menu';
  return { sound: 'menu' };
}

export function openHome(state) {
  state.screen = 'home';
  return { sound: 'back' };
}

export function openCalendar(state, now = state.now) {
  state.now = new Date(now.getTime());
  state.calendarYear = state.now.getFullYear();
  state.calendarMonth = state.now.getMonth();
  state.screen = 'calendar';
  return { sound: 'confirm' };
}

export function openGame(state, rng = Math.random) {
  const best = state.game ? state.game.bestScore : 0;
  state.game = createInitialSnake(rng);
  state.game.bestScore = best;
  state.screen = 'game';
  return { sound: 'confirm' };
}

export function moveMenuSelection(state, direction) {
  const count = MENU_ITEMS.length;
  const idx = state.menuIndex;
  const row = Math.floor(idx / MENU_COLS);
  const col = idx % MENU_COLS;
  let next = idx;

  if (direction === 'left') {
    if (col > 0) next = idx - 1;
  } else if (direction === 'right') {
    if (col < MENU_COLS - 1 && idx + 1 < count) next = idx + 1;
  } else if (direction === 'up') {
    if (row > 0) next = idx - MENU_COLS;
  } else if (direction === 'down') {
    if (idx + MENU_COLS < count) next = idx + MENU_COLS;
  }

  if (next !== idx) {
    state.menuIndex = next;
    return { moved: true, sound: 'dpad' };
  }
  return { moved: false, sound: 'dpad' };
}

export function activateMenuItem(state, index = state.menuIndex, now = state.now, rng = Math.random) {
  if (index < 0 || index >= MENU_ITEMS.length) return { sound: 'disabled' };
  state.menuIndex = index;
  const item = MENU_ITEMS[index];
  if (item.id === 'calendar') {
    return openCalendar(state, now);
  }
  if (item.id === 'game') {
    return openGame(state, rng);
  }
  // Other items keep the menu open in Phase 1 / Phase 2
  return { sound: 'disabled', stayedInMenu: true };
}

export function stepCalendarMonth(state, delta) {
  let month = state.calendarMonth + delta;
  let year = state.calendarYear;
  while (month < 0) {
    month += 12;
    year -= 1;
  }
  while (month > 11) {
    month -= 12;
    year += 1;
  }
  state.calendarMonth = month;
  state.calendarYear = year;
  return { sound: 'dpad' };
}

export function queueSnakeDirection(state, dir) {
  const g = state.game;
  if (!g || g.phase !== 'playing') return false;
  if (!DIR_DELTAS[dir]) return false;
  // Accept at most one direction change per movement step
  if (g.queuedDir !== null) return false;
  // Reject immediate reversal into the snake's own body
  if (OPPOSITES[g.dir] === dir) return false;
  // Ignore redundant same-direction press so player can queue a real turn cleanly
  if (g.dir === dir) return false;
  g.queuedDir = dir;
  return true;
}

export function startOrResumeGame(state, rng = Math.random) {
  const g = state.game;
  if (!g) return { sound: 'disabled' };
  if (g.phase === 'start' || g.phase === 'paused') {
    g.phase = 'playing';
    g.queuedDir = null;
    return { sound: 'confirm' };
  }
  if (g.phase === 'won' || g.phase === 'gameover') {
    const best = g.bestScore;
    state.game = createInitialSnake(rng);
    state.game.bestScore = best;
    state.game.phase = 'playing';
    return { sound: 'confirm' };
  }
  return { sound: null };
}

export function restartGame(state, rng = Math.random) {
  const best = state.game ? state.game.bestScore : 0;
  state.game = createInitialSnake(rng);
  state.game.bestScore = best;
  state.game.phase = 'playing';
  return { sound: 'confirm' };
}

export function pauseGame(state) {
  if (state.screen === 'game' && state.game && state.game.phase === 'playing') {
    state.game.phase = 'paused';
    return true;
  }
  return false;
}

export function stepSnake(state, rng = Math.random) {
  const g = state.game;
  if (!g || g.phase !== 'playing') return { event: null };

  if (g.queuedDir) {
    g.dir = g.queuedDir;
    g.queuedDir = null;
  }

  const delta = DIR_DELTAS[g.dir];
  const head = g.snake[0];
  const next = { x: head.x + delta.x, y: head.y + delta.y };

  // Wall collision
  if (next.x < 0 || next.x >= g.cols || next.y < 0 || next.y >= g.rows) {
    g.phase = 'gameover';
    return { event: 'gameover', sound: 'gameover' };
  }

  const eating = g.token && next.x === g.token.x && next.y === g.token.y;
  const bodyToCheck = eating ? g.snake : g.snake.slice(0, -1);

  // Self collision
  if (bodyToCheck.some((seg) => seg.x === next.x && seg.y === next.y)) {
    g.phase = 'gameover';
    return { event: 'gameover', sound: 'gameover' };
  }

  g.snake.unshift(next);
  if (eating) {
    g.score += 1;
    if (g.score > g.bestScore) g.bestScore = g.score;
    const totalCells = g.cols * g.rows;
    if (g.snake.length >= totalCells) {
      g.token = null;
      g.phase = 'won';
      return { event: 'won', sound: 'win' };
    }
    g.token = spawnToken(g.snake, rng);
    return { event: 'eat', sound: 'eat' };
  }

  g.snake.pop();
  return { event: 'move' };
}

export function handleAction(state, action, rng = Math.random) {
  if (state.screen === 'home') {
    if (action === 'menu' || action === 'leftSoft') {
      return openMenu(state);
    }
    if (action === 'ok') {
      return openGame(state, rng);
    }
    return { sound: null };
  }

  if (state.screen === 'menu') {
    if (action === 'up' || action === 'down' || action === 'left' || action === 'right') {
      return moveMenuSelection(state, action);
    }
    if (action === 'ok' || action === 'leftSoft') {
      return activateMenuItem(state, state.menuIndex, state.now, rng);
    }
    if (action === 'back' || action === 'rightSoft' || action === 'end') {
      return openHome(state);
    }
    return { sound: null };
  }

  if (state.screen === 'calendar') {
    if (action === 'left') return stepCalendarMonth(state, -1);
    if (action === 'right') return stepCalendarMonth(state, 1);
    if (action === 'leftSoft' || action === 'ok') {
      state.calendarYear = state.now.getFullYear();
      state.calendarMonth = state.now.getMonth();
      return { sound: 'confirm' };
    }
    if (action === 'back' || action === 'rightSoft' || action === 'end') {
      const calIdx = MENU_ITEMS.findIndex((i) => i.id === 'calendar');
      if (calIdx >= 0) state.menuIndex = calIdx;
      state.screen = 'menu';
      return { sound: 'back' };
    }
    return { sound: null };
  }

  if (state.screen === 'game') {
    if (action === 'up' || action === 'down' || action === 'left' || action === 'right') {
      const accepted = queueSnakeDirection(state, action);
      return { sound: accepted ? 'dpad' : null };
    }
    if (action === 'ok' || action === 'leftSoft') {
      if (state.game.phase === 'playing') {
        pauseGame(state);
        return { sound: 'soft' };
      }
      return startOrResumeGame(state, rng);
    }
    if (action === 'back' || action === 'rightSoft' || action === 'end') {
      const gameIdx = MENU_ITEMS.findIndex((i) => i.id === 'game');
      if (gameIdx >= 0) state.menuIndex = gameIdx;
      state.screen = 'menu';
      return { sound: 'back' };
    }
    return { sound: null };
  }

  return { sound: null };
}

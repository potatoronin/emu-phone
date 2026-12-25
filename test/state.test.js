import test from 'node:test';
import assert from 'node:assert/strict';

import {
  MENU_ITEMS,
  SNAKE_COLS,
  SNAKE_ROWS,
  createState,
  handleAction,
  moveMenuSelection,
  activateMenuItem,
  stepCalendarMonth,
  queueSnakeDirection,
  startOrResumeGame,
  restartGame,
  pauseGame,
  stepSnake,
  spawnToken,
} from '../src/state.js';

test('menu contains all Phase 1 items in order with Game appended last', () => {
  assert.deepEqual(
    MENU_ITEMS.map((i) => i.label),
    ['Ngage Arena', 'Contacts', 'Calendar', 'Telephone', 'Messaging', 'Web', 'Files', 'Game']
  );
});

test('home opens menu and back returns to home', () => {
  const state = createState(new Date(2026, 11, 25, 21, 45));
  assert.equal(state.screen, 'home');
  handleAction(state, 'menu');
  assert.equal(state.screen, 'menu');
  handleAction(state, 'back');
  assert.equal(state.screen, 'home');
});

test('menu directional navigation skips empty bottom-right cell', () => {
  const state = createState();
  handleAction(state, 'menu');
  assert.equal(state.menuIndex, 0);

  moveMenuSelection(state, 'right'); // 1
  moveMenuSelection(state, 'right'); // 2 (Calendar)
  assert.equal(MENU_ITEMS[state.menuIndex].id, 'calendar');

  moveMenuSelection(state, 'down'); // 5 (Web)
  assert.equal(MENU_ITEMS[state.menuIndex].id, 'web');

  // Row 3 has only indices 6 (Files) and 7 (Game); down from 5 must stay at 5
  moveMenuSelection(state, 'down');
  assert.equal(MENU_ITEMS[state.menuIndex].id, 'web');

  moveMenuSelection(state, 'left'); // 4
  moveMenuSelection(state, 'down'); // 7 (Game)
  assert.equal(MENU_ITEMS[state.menuIndex].id, 'game');

  moveMenuSelection(state, 'right'); // empty cell -> stay on 7
  assert.equal(MENU_ITEMS[state.menuIndex].id, 'game');
});

test('unavailable menu items keep menu open when activated', () => {
  const state = createState();
  handleAction(state, 'menu');
  for (let i = 0; i < MENU_ITEMS.length; i++) {
    const item = MENU_ITEMS[i];
    if (item.id === 'calendar' || item.id === 'game') continue;
    const res = activateMenuItem(state, i);
    assert.equal(state.screen, 'menu', `${item.label} should leave menu open`);
    assert.equal(res.stayedInMenu, true);
  }
});

test('calendar opens on today, wraps Dec/Jan cleanly, and back keeps Calendar highlighted', () => {
  const now = new Date(2026, 11, 25, 10, 0); // Dec 25, 2026
  const state = createState(now);
  handleAction(state, 'menu');
  activateMenuItem(state, 2); // Calendar
  assert.equal(state.screen, 'calendar');
  assert.equal(state.calendarYear, 2026);
  assert.equal(state.calendarMonth, 11);

  stepCalendarMonth(state, 1); // -> Jan 2027
  assert.equal(state.calendarYear, 2027);
  assert.equal(state.calendarMonth, 0);

  stepCalendarMonth(state, -1); // -> Dec 2026
  assert.equal(state.calendarYear, 2026);
  assert.equal(state.calendarMonth, 11);

  handleAction(state, 'back');
  assert.equal(state.screen, 'menu');
  assert.equal(MENU_ITEMS[state.menuIndex].id, 'calendar');
});

test('snake enforces reversal rejection, one turn per step, growth, collision, pause, restart, and exit', () => {
  const state = createState();
  handleAction(state, 'menu');
  activateMenuItem(state, 7, state.now, () => 0);
  assert.equal(state.screen, 'game');
  assert.equal(state.game.phase, 'start');

  startOrResumeGame(state, () => 0);
  assert.equal(state.game.phase, 'playing');

  // Reversal into body must be rejected
  assert.equal(queueSnakeDirection(state, 'left'), false);
  // First valid turn accepted; second turn in same step rejected
  assert.equal(queueSnakeDirection(state, 'up'), true);
  assert.equal(queueSnakeDirection(state, 'down'), false);

  // Place token directly above head (5,5) -> (5,4)
  state.game.token = { x: 5, y: 4 };
  const eatRes = stepSnake(state, () => 0);
  assert.equal(eatRes.event, 'eat');
  assert.equal(state.game.score, 1);
  assert.equal(state.game.snake.length, 4);

  // Pause and resume
  assert.equal(pauseGame(state), true);
  assert.equal(state.game.phase, 'paused');
  const pausedStep = stepSnake(state);
  assert.equal(pausedStep.event, null);
  startOrResumeGame(state);
  assert.equal(state.game.phase, 'playing');

  // Walk into top wall
  state.game.snake = [{ x: 5, y: 0 }, { x: 5, y: 1 }, { x: 5, y: 2 }];
  state.game.dir = 'up';
  const wallRes = stepSnake(state);
  assert.equal(wallRes.event, 'gameover');
  assert.equal(state.game.phase, 'gameover');

  // Restart clears board and score while preserving bestScore
  restartGame(state, () => 0);
  assert.equal(state.game.phase, 'playing');
  assert.equal(state.game.score, 0);
  assert.equal(state.game.bestScore, 1);
  assert.equal(state.game.snake.length, 3);

  // Exit returns to menu with Game highlighted
  handleAction(state, 'back');
  assert.equal(state.screen, 'menu');
  assert.equal(MENU_ITEMS[state.menuIndex].id, 'game');
});

test('spawnToken never overlaps snake and returns null when board is full', () => {
  const fullSnake = [];
  for (let y = 0; y < SNAKE_ROWS; y++) {
    for (let x = 0; x < SNAKE_COLS; x++) {
      fullSnake.push({ x, y });
    }
  }
  assert.equal(spawnToken(fullSnake), null);

  const partial = fullSnake.slice(0, fullSnake.length - 1);
  const lastEmpty = fullSnake[fullSnake.length - 1];
  assert.deepEqual(spawnToken(partial), lastEmpty);
});

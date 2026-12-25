import { SCREEN_WIDTH, SCREEN_HEIGHT } from './palette.js';
import {
  MENU_ITEMS,
  SNAKE_STEP_MS,
  createState,
  syncClock,
  handleAction,
  activateMenuItem,
  stepCalendarMonth,
  pauseGame,
  stepSnake,
} from './state.js';
import { renderScreen, getMenuCellRect, getCalendarNavRects } from './render.js';
import { SoundEngine } from './audio.js';

const canvas = document.getElementById('lcd');
const ctx = canvas.getContext('2d', { willReadFrequently: true });
const muteBtn = document.getElementById('mute-btn');
const sound = new SoundEngine();

const state = createState(new Date());
let lastDateKey = getDateKey(state.now);
let lastMinuteKey = getMinuteKey(state.now);
let snakeTimer = null;

function getDateKey(d) {
  return `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
}

function getMinuteKey(d) {
  return `${getDateKey(d)}-${d.getHours()}-${d.getMinutes()}`;
}

function playFeedback(name) {
  if (!name) return;
  if (name === 'dpad' || name === 'ok' || name === 'menu' || name === 'soft' || name === 'num') {
    sound.playKey(name);
  } else if (name === 'confirm') {
    sound.playConfirm();
  } else if (name === 'back') {
    sound.playBack();
  } else if (name === 'disabled') {
    sound.playDisabled();
  } else if (name === 'eat') {
    sound.playEat();
  } else if (name === 'gameover') {
    sound.playGameOver();
  } else if (name === 'win') {
    sound.playWin();
  }
}

function render() {
  renderScreen(ctx, state);
}

function updateSnakeLoop() {
  const shouldRun = state.screen === 'game' && state.game.phase === 'playing';
  if (shouldRun && !snakeTimer) {
    snakeTimer = window.setInterval(() => {
      const res = stepSnake(state);
      if (res.sound) playFeedback(res.sound);
      render();
      if (state.game.phase !== 'playing') {
        updateSnakeLoop();
      }
    }, SNAKE_STEP_MS);
  } else if (!shouldRun && snakeTimer) {
    window.clearInterval(snakeTimer);
    snakeTimer = null;
  }
}

function dispatch(action, keyFamily = null) {
  if (keyFamily) sound.playKey(keyFamily);
  const res = handleAction(state, action);
  if (res && res.sound && res.sound !== keyFamily) {
    playFeedback(res.sound);
  }
  updateSnakeLoop();
  render();
}

function flashHardwareKey(action) {
  const el = document.querySelector(`.hw-key[data-action="${action}"]`);
  if (!el) return;
  el.classList.add('is-pressed');
  window.setTimeout(() => el.classList.remove('is-pressed'), 120);
}

// Wire physical SVG shell buttons
document.querySelectorAll('.hw-key').forEach((el) => {
  const action = el.dataset.action;
  const family = el.dataset.family || 'soft';

  el.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    el.classList.add('is-pressed');
    dispatch(action, family);
  });

  const release = () => el.classList.remove('is-pressed');
  el.addEventListener('pointerup', release);
  el.addEventListener('pointerleave', release);
  el.addEventListener('pointercancel', release);
});

// Wire direct clicks on the 176x208 LCD canvas (softkeys, menu items, calendar arrows, game start/restart)
canvas.addEventListener('click', (e) => {
  const rect = canvas.getBoundingClientRect();
  const px = ((e.clientX - rect.left) / rect.width) * SCREEN_WIDTH;
  const py = ((e.clientY - rect.top) / rect.height) * SCREEN_HEIGHT;

  // Bottom softkey strip (y >= 188)
  if (py >= SCREEN_HEIGHT - 20) {
    if (px < SCREEN_WIDTH / 2) {
      flashHardwareKey('leftSoft');
      dispatch('leftSoft', 'soft');
    } else {
      flashHardwareKey('rightSoft');
      dispatch('rightSoft', 'soft');
    }
    return;
  }

  if (state.screen === 'menu') {
    for (let i = 0; i < MENU_ITEMS.length; i++) {
      const cell = getMenuCellRect(i);
      if (px >= cell.x && px <= cell.x + cell.w && py >= cell.y && py <= cell.y + cell.h) {
        sound.playKey('ok');
        const res = activateMenuItem(state, i, state.now);
        playFeedback(res.sound);
        updateSnakeLoop();
        render();
        return;
      }
    }
    return;
  }

  if (state.screen === 'calendar') {
    const nav = getCalendarNavRects();
    if (px >= nav.prev.x && px <= nav.prev.x + nav.prev.w && py >= nav.prev.y && py <= nav.prev.y + nav.prev.h) {
      flashHardwareKey('left');
      sound.playKey('dpad');
      stepCalendarMonth(state, -1);
      render();
      return;
    }
    if (px >= nav.next.x && px <= nav.next.x + nav.next.w && py >= nav.next.y && py <= nav.next.y + nav.next.h) {
      flashHardwareKey('right');
      sound.playKey('dpad');
      stepCalendarMonth(state, 1);
      render();
      return;
    }
    return;
  }

  if (state.screen === 'game') {
    if (state.game.phase !== 'playing') {
      flashHardwareKey('ok');
      dispatch('ok', 'ok');
    }
  }
});

// Keyboard mapping
const KEY_MAP = {
  ArrowUp: { action: 'up', family: 'dpad' },
  ArrowDown: { action: 'down', family: 'dpad' },
  ArrowLeft: { action: 'left', family: 'dpad' },
  ArrowRight: { action: 'right', family: 'dpad' },
  Enter: { action: 'ok', family: 'ok' },
  ' ': { action: 'ok', family: 'ok' },
  Escape: { action: 'back', family: 'soft' },
  Backspace: { action: 'back', family: 'soft' },
  m: { action: 'menu', family: 'menu' },
  M: { action: 'menu', family: 'menu' },
};

window.addEventListener('keydown', (e) => {
  const mapped = KEY_MAP[e.key];
  if (!mapped) return;
  e.preventDefault();
  flashHardwareKey(mapped.action);
  dispatch(mapped.action, mapped.family);
});

// Pause Snake when window loses focus or tab is hidden (Phase 2 requirement)
function handleFocusLoss() {
  if (pauseGame(state)) {
    updateSnakeLoop();
    render();
  }
}

window.addEventListener('blur', handleFocusLoss);
document.addEventListener('visibilitychange', () => {
  if (document.hidden) handleFocusLoss();
});

// Mute toggle outside the shell
muteBtn.addEventListener('click', () => {
  const nextMuted = !sound.muted;
  sound.setMuted(nextMuted);
  muteBtn.textContent = nextMuted ? 'Sound: Off' : 'Sound: On';
  muteBtn.setAttribute('aria-pressed', String(nextMuted));
});

// Keep clock and local midnight date rollover accurate
window.setInterval(() => {
  const now = new Date();
  const minKey = getMinuteKey(now);
  const dateKey = getDateKey(now);
  if (minKey !== lastMinuteKey || dateKey !== lastDateKey) {
    lastMinuteKey = minKey;
    lastDateKey = dateKey;
    syncClock(state, now);
    render();
  }
}, 1000);

// Initial render
render();

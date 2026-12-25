// 176x208 pixel-accurate Series 60 1.x LCD renderer with 12-bit colour quantization.

import { SCREEN_WIDTH, SCREEN_HEIGHT, PALETTE, quantize12Bit } from './palette.js';
import { drawText, drawClock } from './bitmap-font.js';
import { drawMenuIcon } from './icons.js';
import { MENU_ITEMS, MENU_COLS } from './state.js';

const WEEKDAYS_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const WEEKDAY_HEADERS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

function pad2(n) {
  return n < 10 ? `0${n}` : String(n);
}

function formatDateBanner(d) {
  return `${WEEKDAYS_SHORT[d.getDay()]} ${pad2(d.getDate())}.${pad2(d.getMonth() + 1)}.${d.getFullYear()}`;
}

function formatClock(d) {
  return `${pad2(d.getHours())}:${pad2(d.getMinutes())}`;
}

function drawStatusBars(ctx, x, y, level, maxLevel, alignRight = false) {
  const barH = 3;
  const gap = 1;
  for (let i = 0; i < maxLevel; i++) {
    const barIdx = maxLevel - 1 - i; // top is largest
    const width = 4 + Math.round((barIdx / (maxLevel - 1)) * 6);
    const active = i >= maxLevel - level;
    const by = y + i * (barH + gap);
    const bx = alignRight ? x - width : x;
    ctx.fillStyle = active ? '#1b201d' : '#b2b8b6';
    ctx.fillRect(bx, by, width, barH);
  }
}

function drawSoftkeyBar(ctx, leftLabel, rightLabel, middleHint = null) {
  const y = SCREEN_HEIGHT - 20;
  ctx.fillStyle = PALETTE.paneBorder;
  ctx.fillRect(0, y, SCREEN_WIDTH, 1);

  // Subtle vertical gradient (2 hard stepped bands for S60 authenticity)
  ctx.fillStyle = PALETTE.paneTop;
  ctx.fillRect(0, y + 1, SCREEN_WIDTH, 9);
  ctx.fillStyle = PALETTE.paneBottom;
  ctx.fillRect(0, y + 10, SCREEN_WIDTH, 10);

  if (leftLabel) {
    drawText(ctx, leftLabel, 5, y + 7, PALETTE.textDark, { scale: 1, align: 'left' });
  }
  if (rightLabel) {
    drawText(ctx, rightLabel, SCREEN_WIDTH - 5, y + 7, PALETTE.textDark, { scale: 1, align: 'right' });
  }
  if (middleHint) {
    drawText(ctx, middleHint, SCREEN_WIDTH / 2, y + 7, PALETTE.textMuted, { scale: 1, align: 'center' });
  }
}

function drawHomeScreen(ctx, state) {
  // Status pane (matches sketch-front-realistic.jpg)
  ctx.fillStyle = PALETTE.paneTop;
  ctx.fillRect(0, 0, SCREEN_WIDTH, 28);
  ctx.fillStyle = '#cdd3d2';
  ctx.fillRect(0, 26, SCREEN_WIDTH, 2);

  // Signal (left) and battery (right)
  drawStatusBars(ctx, 4, 4, 5, 6, false);
  drawStatusBars(ctx, SCREEN_WIDTH - 4, 4, 6, 6, true);

  // Operator title
  drawText(ctx, 'NETWORK', SCREEN_WIDTH / 2, 10, PALETTE.textDark, { scale: 1, spacing: 2, align: 'center' });

  // Orange date banner strip
  ctx.fillStyle = PALETTE.orange;
  ctx.fillRect(0, 28, SCREEN_WIDTH, 15);
  ctx.fillStyle = PALETTE.orangeLight;
  ctx.fillRect(0, 28, SCREEN_WIDTH, 1);
  ctx.fillStyle = PALETTE.orangeDark;
  ctx.fillRect(0, 42, SCREEN_WIDTH, 1);
  drawText(ctx, formatDateBanner(state.now), SCREEN_WIDTH / 2, 32, PALETTE.tftWhite, { scale: 1, align: 'center' });

  // Dithered slate-grey / warm-brown wallpaper + burnt-orange curved hill
  for (let y = 43; y < 188; y++) {
    const t = (y - 43) / 145;
    const baseR = Math.round(80 + t * 44);
    const baseG = Math.round(80 + t * 22);
    const baseB = Math.round(78 + t * 6);
    for (let x = 0; x < SCREEN_WIDTH; x++) {
      // Bayer-style 2x2 ordered dither hint for authentic 4096-colour feel
      const d = ((x + y) & 1) ? 4 : -4;
      ctx.fillStyle = `rgb(${baseR + d},${baseG + d},${baseB + d})`;
      ctx.fillRect(x, y, 1, 1);
    }
  }

  // Curved burnt-orange hill at bottom of main pane
  for (let x = 0; x < SCREEN_WIDTH; x++) {
    const nx = (x - SCREEN_WIDTH / 2) / (SCREEN_WIDTH * 0.62);
    const hillTop = Math.round(145 + nx * nx * 28);
    if (hillTop < 188) {
      ctx.fillStyle = PALETTE.hillBase;
      ctx.fillRect(x, hillTop, 1, 188 - hillTop);
      ctx.fillStyle = PALETTE.orangeLight;
      ctx.fillRect(x, hillTop, 1, 1);
    }
  }

  // Large Nokia digital pixel clock with 1px subtle drop shadow
  const clockStr = formatClock(state.now);
  drawClock(ctx, clockStr, SCREEN_WIDTH / 2 + 1, 88, '#2c2926', 2, 2);
  drawClock(ctx, clockStr, SCREEN_WIDTH / 2, 87, PALETTE.tftWhite, 2, 2);

  // Softkeys (left = Menu per functional spec)
  drawSoftkeyBar(ctx, 'Menu', 'Contacts');
}

export function getMenuCellRect(index) {
  const col = index % MENU_COLS;
  const row = Math.floor(index / MENU_COLS);
  const startX = 7;
  const startY = 30;
  const cellW = 54;
  const cellH = 51;
  return {
    x: startX + col * cellW,
    y: startY + row * cellH,
    w: 52,
    h: 49,
  };
}

function drawMenuScreen(ctx, state) {
  // Title status pane
  ctx.fillStyle = PALETTE.paneTop;
  ctx.fillRect(0, 0, SCREEN_WIDTH, 22);
  ctx.fillStyle = PALETTE.orange;
  ctx.fillRect(0, 0, SCREEN_WIDTH, 22);
  ctx.fillStyle = PALETTE.orangeLight;
  ctx.fillRect(0, 0, SCREEN_WIDTH, 1);
  ctx.fillStyle = PALETTE.orangeDark;
  ctx.fillRect(0, 21, SCREEN_WIDTH, 1);
  drawText(ctx, 'Menu', 8, 8, PALETTE.tftWhite, { scale: 1, spacing: 1 });
  drawStatusBars(ctx, SCREEN_WIDTH - 5, 3, 6, 4, true);

  // Main background
  ctx.fillStyle = PALETTE.bgLight;
  ctx.fillRect(0, 22, SCREEN_WIDTH, 166);

  // 3x3 icon grid (8 items: 7 Phase 1 + Game appended last)
  for (let i = 0; i < MENU_ITEMS.length; i++) {
    const item = MENU_ITEMS[i];
    const rect = getMenuCellRect(i);
    const focused = i === state.menuIndex;

    if (focused) {
      ctx.fillStyle = PALETTE.orange;
      ctx.fillRect(rect.x, rect.y, rect.w, rect.h);
      ctx.fillStyle = PALETTE.orangeLight;
      ctx.fillRect(rect.x, rect.y, rect.w, 1);
      ctx.fillRect(rect.x, rect.y, 1, rect.h);
      ctx.fillStyle = PALETTE.orangeDark;
      ctx.fillRect(rect.x, rect.y + rect.h - 1, rect.w, 1);
      ctx.fillRect(rect.x + rect.w - 1, rect.y, 1, rect.h);
    }

    drawMenuIcon(ctx, item.id, rect.x + Math.floor((rect.w - 24) / 2), rect.y + 5);

    // Compact label (shorten "Ngage Arena" slightly only if needed to fit nicely)
    const label = item.id === 'arena' ? 'Arena' : item.label;
    drawText(
      ctx,
      label,
      rect.x + rect.w / 2,
      rect.y + 34,
      focused ? PALETTE.tftWhite : (item.available ? PALETTE.textDark : '#5b6360'),
      { scale: 1, align: 'center' }
    );
  }

  // Show full highlighted item name subtly at bottom if it's Ngage Arena
  const selected = MENU_ITEMS[state.menuIndex];
  const midLabel = selected && !selected.available ? selected.label : '';
  drawSoftkeyBar(ctx, 'Select', 'Back', midLabel === 'Ngage Arena' ? '' : null);
}

export function getCalendarNavRects() {
  return {
    prev: { x: 4, y: 26, w: 22, h: 18 },
    next: { x: SCREEN_WIDTH - 26, y: 26, w: 22, h: 18 },
  };
}

function drawCalendarScreen(ctx, state) {
  // Title bar
  ctx.fillStyle = PALETTE.orange;
  ctx.fillRect(0, 0, SCREEN_WIDTH, 22);
  ctx.fillStyle = PALETTE.orangeLight;
  ctx.fillRect(0, 0, SCREEN_WIDTH, 1);
  ctx.fillStyle = PALETTE.orangeDark;
  ctx.fillRect(0, 21, SCREEN_WIDTH, 1);
  drawText(ctx, 'Calendar', 8, 8, PALETTE.tftWhite, { scale: 1 });
  drawText(ctx, formatDateBanner(state.now), SCREEN_WIDTH - 6, 8, '#ffe2cc', { scale: 1, align: 'right' });

  // Main surface
  ctx.fillStyle = PALETTE.bgLight;
  ctx.fillRect(0, 22, SCREEN_WIDTH, 166);

  // Month & Year header with prev/next buttons
  const nav = getCalendarNavRects();
  ctx.fillStyle = '#cdd3d2';
  ctx.fillRect(0, 22, SCREEN_WIDTH, 24);
  ctx.fillStyle = PALETTE.paneBorder;
  ctx.fillRect(0, 45, SCREEN_WIDTH, 1);

  // Prev button
  ctx.fillStyle = '#b4bcbc';
  ctx.fillRect(nav.prev.x, nav.prev.y, nav.prev.w, nav.prev.h);
  ctx.fillStyle = '#eef2ee';
  ctx.fillRect(nav.prev.x, nav.prev.y, nav.prev.w, 1);
  drawText(ctx, '<', nav.prev.x + nav.prev.w / 2, nav.prev.y + 6, PALETTE.textDark, { align: 'center' });

  // Next button
  ctx.fillStyle = '#b4bcbc';
  ctx.fillRect(nav.next.x, nav.next.y, nav.next.w, nav.next.h);
  ctx.fillStyle = '#eef2ee';
  ctx.fillRect(nav.next.x, nav.next.y, nav.next.w, 1);
  drawText(ctx, '>', nav.next.x + nav.next.w / 2, nav.next.y + 6, PALETTE.textDark, { align: 'center' });

  const monthTitle = `${MONTH_NAMES[state.calendarMonth]} ${state.calendarYear}`;
  drawText(ctx, monthTitle, SCREEN_WIDTH / 2, 31, PALETTE.textDark, { align: 'center' });

  // Weekday headers (Monday first)
  const cellW = 24;
  const startX = 4;
  const headerY = 50;
  ctx.fillStyle = '#dfe3e2';
  ctx.fillRect(startX, headerY - 2, cellW * 7, 13);
  for (let c = 0; c < 7; c++) {
    const colColor = c >= 5 ? PALETTE.orangeDark : PALETTE.textDark;
    drawText(ctx, WEEKDAY_HEADERS[c], startX + c * cellW + cellW / 2, headerY + 1, colColor, { align: 'center' });
  }

  // Month days grid
  const firstDay = new Date(state.calendarYear, state.calendarMonth, 1);
  const startOffset = (firstDay.getDay() + 6) % 7; // Mon = 0 .. Sun = 6
  const daysInMonth = new Date(state.calendarYear, state.calendarMonth + 1, 0).getDate();

  const todayY = state.now.getFullYear();
  const todayM = state.now.getMonth();
  const todayD = state.now.getDate();

  const gridStartY = 66;
  const rowH = 19;

  for (let day = 1; day <= daysInMonth; day++) {
    const slot = startOffset + (day - 1);
    const col = slot % 7;
    const row = Math.floor(slot / 7);
    const cx = startX + col * cellW;
    const cy = gridStartY + row * rowH;

    const isToday =
      state.calendarYear === todayY &&
      state.calendarMonth === todayM &&
      day === todayD;

    if (isToday) {
      ctx.fillStyle = PALETTE.orange;
      ctx.fillRect(cx + 1, cy + 1, cellW - 2, rowH - 2);
      ctx.fillStyle = PALETTE.orangeLight;
      ctx.fillRect(cx + 1, cy + 1, cellW - 2, 1);
      ctx.fillStyle = PALETTE.orangeDark;
      ctx.fillRect(cx + 1, cy + rowH - 2, cellW - 2, 1);
    } else {
      ctx.fillStyle = (row + col) % 2 === 0 ? '#eef2ee' : '#e2e6e5';
      ctx.fillRect(cx + 1, cy + 1, cellW - 2, rowH - 2);
    }

    const txtColor = isToday ? PALETTE.tftWhite : (col >= 5 ? PALETTE.orangeDark : PALETTE.textDark);
    drawText(ctx, String(day), cx + cellW / 2, cy + 6, txtColor, { align: 'center' });
  }

  drawSoftkeyBar(ctx, 'Today', 'Back');
}

function drawGameScreen(ctx, state) {
  const g = state.game;

  // Authentic N-Gage letterbox top & bottom TFT black bars
  ctx.fillStyle = PALETTE.letterbox;
  ctx.fillRect(0, 0, SCREEN_WIDTH, SCREEN_HEIGHT);

  const cellSize = 10;
  const boardW = g.cols * cellSize; // 160
  const boardH = g.rows * cellSize; // 110
  const boardX = Math.floor((SCREEN_WIDTH - boardW) / 2); // 8
  const boardY = 48;

  // Compact arcade HUD strip directly inside the active game band
  ctx.fillStyle = '#1b221d';
  ctx.fillRect(boardX, 30, boardW, 16);
  ctx.fillStyle = PALETTE.orange;
  ctx.fillRect(boardX, 45, boardW, 1);
  drawText(ctx, 'SNAKE', boardX + 4, 35, PALETTE.orangeLight);
  drawText(ctx, `SC ${pad2(g.score)}`, boardX + boardW - 4, 35, PALETTE.tftWhite, { align: 'right' });

  // Playfield background + subtle pixel grid
  ctx.fillStyle = PALETTE.gameBg;
  ctx.fillRect(boardX, boardY, boardW, boardH);
  ctx.fillStyle = PALETTE.gameGrid;
  for (let y = 0; y < g.rows; y++) {
    for (let x = 0; x < g.cols; x++) {
      if ((x + y) % 2 === 0) {
        ctx.fillRect(boardX + x * cellSize, boardY + y * cellSize, cellSize, cellSize);
      }
    }
  }

  // Border around playfield
  ctx.fillStyle = '#48524a';
  ctx.fillRect(boardX - 1, boardY - 1, boardW + 2, 1);
  ctx.fillRect(boardX - 1, boardY + boardH, boardW + 2, 1);
  ctx.fillRect(boardX - 1, boardY, 1, boardH);
  ctx.fillRect(boardX + boardW, boardY, 1, boardH);

  // Token
  if (g.token) {
    const tx = boardX + g.token.x * cellSize;
    const ty = boardY + g.token.y * cellSize;
    ctx.fillStyle = '#336622';
    ctx.fillRect(tx + 1, ty + 1, 8, 8);
    ctx.fillStyle = PALETTE.token;
    ctx.fillRect(tx + 2, ty + 2, 6, 6);
    ctx.fillStyle = PALETTE.tokenCore;
    ctx.fillRect(tx + 3, ty + 3, 2, 2);
  }

  // Snake segments
  for (let i = g.snake.length - 1; i >= 0; i--) {
    const seg = g.snake[i];
    const sx = boardX + seg.x * cellSize;
    const sy = boardY + seg.y * cellSize;
    const isHead = i === 0;
    ctx.fillStyle = PALETTE.snakeOutline;
    ctx.fillRect(sx, sy, cellSize, cellSize);
    ctx.fillStyle = isHead ? PALETTE.snakeHead : PALETTE.snakeBody;
    ctx.fillRect(sx + 1, sy + 1, cellSize - 2, cellSize - 2);
    ctx.fillStyle = isHead ? '#ffcc77' : '#ff9944';
    ctx.fillRect(sx + 1, sy + 1, cellSize - 2, 1);
    if (isHead) {
      // Tiny eyes pointing in current direction
      ctx.fillStyle = '#181410';
      if (g.dir === 'right') {
        ctx.fillRect(sx + 7, sy + 2, 1, 2);
        ctx.fillRect(sx + 7, sy + 6, 1, 2);
      } else if (g.dir === 'left') {
        ctx.fillRect(sx + 2, sy + 2, 1, 2);
        ctx.fillRect(sx + 2, sy + 6, 1, 2);
      } else if (g.dir === 'up') {
        ctx.fillRect(sx + 2, sy + 2, 2, 1);
        ctx.fillRect(sx + 6, sy + 2, 2, 1);
      } else {
        ctx.fillRect(sx + 2, sy + 7, 2, 1);
        ctx.fillRect(sx + 6, sy + 7, 2, 1);
      }
    }
  }

  // Sub-strip below playfield for controls / best score
  drawText(ctx, `BEST ${pad2(g.bestScore)}`, boardX + boardW / 2, 165, '#8c998e', { align: 'center' });

  // Overlays for start / paused / gameover / won
  if (g.phase !== 'playing') {
    ctx.fillStyle = 'rgba(16, 21, 18, 0.88)';
    ctx.fillRect(boardX + 12, boardY + 18, boardW - 24, boardH - 36);
    ctx.fillStyle = PALETTE.orange;
    ctx.fillRect(boardX + 12, boardY + 18, boardW - 24, 2);
    ctx.fillRect(boardX + 12, boardY + boardH - 20, boardW - 24, 2);

    const cx = boardX + boardW / 2;
    if (g.phase === 'start') {
      drawText(ctx, 'SNAKE', cx, boardY + 30, PALETTE.orangeLight, { align: 'center' });
      drawText(ctx, 'Arrows or D-pad', cx, boardY + 46, PALETTE.tftWhite, { align: 'center' });
      drawText(ctx, 'OK/Enter: Start', cx, boardY + 60, '#c0cbc0', { align: 'center' });
      drawText(ctx, 'Esc: Exit', cx, boardY + 72, '#8c998e', { align: 'center' });
    } else if (g.phase === 'paused') {
      drawText(ctx, 'PAUSED', cx, boardY + 36, PALETTE.orangeLight, { align: 'center' });
      drawText(ctx, 'OK/Enter: Resume', cx, boardY + 54, PALETTE.tftWhite, { align: 'center' });
    } else if (g.phase === 'gameover') {
      drawText(ctx, 'GAME OVER', cx, boardY + 32, '#ff7755', { align: 'center' });
      drawText(ctx, `SCORE ${g.score}`, cx, boardY + 48, PALETTE.tftWhite, { align: 'center' });
      drawText(ctx, 'OK: Restart', cx, boardY + 64, '#c0cbc0', { align: 'center' });
    } else if (g.phase === 'won') {
      drawText(ctx, 'YOU WIN!', cx, boardY + 32, PALETTE.token, { align: 'center' });
      drawText(ctx, `SCORE ${g.score}`, cx, boardY + 48, PALETTE.tftWhite, { align: 'center' });
      drawText(ctx, 'OK: Restart', cx, boardY + 64, '#c0cbc0', { align: 'center' });
    }
  }

  // Bottom softkey strip (in dark arcade colours matching the letterbox)
  const leftLabel =
    g.phase === 'playing' ? 'Pause' :
    g.phase === 'gameover' || g.phase === 'won' ? 'Restart' :
    'Start';
  drawText(ctx, leftLabel, 8, SCREEN_HEIGHT - 14, PALETTE.orangeLight, { align: 'left' });
  drawText(ctx, 'Back', SCREEN_WIDTH - 8, SCREEN_HEIGHT - 14, '#aeb8af', { align: 'right' });
}

export function renderScreen(ctx, state) {
  ctx.imageSmoothingEnabled = false;

  if (state.screen === 'home') drawHomeScreen(ctx, state);
  else if (state.screen === 'menu') drawMenuScreen(ctx, state);
  else if (state.screen === 'calendar') drawCalendarScreen(ctx, state);
  else if (state.screen === 'game') drawGameScreen(ctx, state);

  // Quantize the entire 176x208 LCD frame to 12-bit (4096 colours)
  const img = ctx.getImageData(0, 0, SCREEN_WIDTH, SCREEN_HEIGHT);
  quantize12Bit(img);
  ctx.putImageData(img, 0, 0);

  // Single subtle hot-pixel speck (optional authentic TFT detail, §3)
  ctx.fillStyle = 'rgba(220, 255, 220, 0.22)';
  ctx.fillRect(142, 61, 1, 1);
}

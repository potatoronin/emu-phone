// Series 60 1.x (N-Gage QD orange-and-silver launch colourway) palette.
// Quantized to 12-bit colour (16 levels per channel = 4096 colours).

export const SCREEN_WIDTH = 176;
export const SCREEN_HEIGHT = 208;

export const PALETTE = {
  // Backlit TFT black (slightly green-grey, never #000000)
  tftBlack: '#111612',
  // Cool TFT white (never pure #FFFFFF)
  tftWhite: '#eef2ee',
  // Signature N-Gage QD launch orange
  orange: '#d8661e',
  orangeLight: '#ee8833',
  orangeDark: '#a04411',
  // Status & control pane greys
  paneTop: '#dfe3e2',
  paneBottom: '#c9cfcf',
  paneBorder: '#889295',
  // Main surfaces
  bgLight: '#e6e9e8',
  bgPanel: '#d2d7d6',
  textDark: '#171c19',
  textMuted: '#555d59',
  // Idle wallpaper slate-brown
  wallTop: '#54534f',
  wallMid: '#68594c',
  hillBase: '#c86826',
  hillShade: '#9f4a18',
  // Game letterbox / board
  letterbox: '#101512',
  gameBg: '#1c241d',
  gameGrid: '#242f25',
  snakeHead: '#ee8822',
  snakeBody: '#d0661e',
  snakeOutline: '#55250b',
  token: '#77ee44',
  tokenCore: '#ddffaa',
};

/**
 * Quantize an ImageData buffer to 12-bit RGB (16 discrete levels per channel, 4096 colours).
 * Uses bit-replication (v & 0xF0) | (v >> 4) so 0x00 stays 0x00 and 0xFF maps cleanly to 0xFF.
 */
export function quantize12Bit(imageData) {
  const d = imageData.data;
  for (let i = 0; i < d.length; i += 4) {
    const r = d[i] & 0xf0;
    const g = d[i + 1] & 0xf0;
    const b = d[i + 2] & 0xf0;
    d[i] = r | (r >> 4);
    d[i + 1] = g | (g >> 4);
    d[i + 2] = b | (b >> 4);
  }
}

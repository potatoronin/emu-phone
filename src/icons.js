// Early-2000s Nokia Series 60 style beveled 24x24 pixel-art menu icons.
// Drawn directly with crisp fillRect primitives — no SVG smoothing.

export function drawMenuIcon(ctx, id, x, y) {
  const ox = Math.round(x);
  const oy = Math.round(y);
  const r = (dx, dy, w, h, c) => {
    ctx.fillStyle = c;
    ctx.fillRect(ox + dx, oy + dy, w, h);
  };

  switch (id) {
    case 'arena': {
      // N-Gage orange-and-black stylized emblem
      r(2, 2, 20, 20, '#222624');
      r(3, 3, 18, 18, '#383d3a');
      r(4, 4, 16, 16, '#1c201e');
      // Orange angled N
      r(5, 6, 4, 12, '#ee7722');
      r(9, 8, 2, 4, '#ee7722');
      r(11, 10, 2, 4, '#dd6611');
      r(13, 12, 2, 4, '#cc5511');
      r(15, 6, 4, 12, '#ff9944');
      // Bevel highlight
      r(3, 3, 18, 1, '#686e6a');
      r(3, 3, 1, 18, '#686e6a');
      break;
    }

    case 'contacts': {
      // Blue/grey address book with tabs
      r(4, 2, 16, 20, '#314458');
      r(5, 3, 14, 18, '#dce5ec');
      r(3, 5, 2, 3, '#314458');
      r(3, 10, 2, 3, '#314458');
      r(3, 15, 2, 3, '#314458');
      // Person silhouette
      r(10, 6, 4, 4, '#e07a32');
      r(8, 11, 8, 4, '#3a6ea5');
      // Lines
      r(7, 17, 10, 1, '#7a8a99');
      r(7, 19, 7, 1, '#7a8a99');
      // Top bevel
      r(5, 3, 14, 1, '#f4f7f9');
      break;
    }

    case 'calendar': {
      // Desk calendar with signature orange header bar
      r(3, 4, 18, 18, '#3f4542');
      r(4, 5, 16, 16, '#eef2ee');
      r(4, 5, 16, 5, '#d8661e');
      r(4, 5, 16, 1, '#ff9955');
      // Ring binder pegs
      r(7, 2, 2, 4, '#889295');
      r(15, 2, 2, 4, '#889295');
      r(7, 2, 1, 3, '#c8d0d4');
      r(15, 2, 1, 3, '#c8d0d4');
      // Day grid dots
      for (let gy = 0; gy < 3; gy++) {
        for (let gx = 0; gx < 4; gx++) {
          const isToday = gx === 2 && gy === 1;
          r(6 + gx * 3, 12 + gy * 3, 2, 2, isToday ? '#d8661e' : '#808884');
        }
      }
      break;
    }

    case 'telephone': {
      // Green Nokia handset on subtle dark badge
      r(3, 3, 18, 18, '#284a33');
      r(4, 4, 16, 16, '#488855');
      r(4, 4, 16, 1, '#88cc99');
      // Handset shape
      r(6, 7, 4, 5, '#eef2ee');
      r(8, 11, 3, 3, '#eef2ee');
      r(10, 13, 3, 3, '#eef2ee');
      r(12, 14, 5, 4, '#eef2ee');
      r(6, 7, 4, 1, '#c8e0cc');
      break;
    }

    case 'messaging': {
      // Crisp beveled envelope
      r(2, 5, 20, 14, '#5a6368');
      r(3, 6, 18, 12, '#eef2ee');
      r(3, 6, 18, 1, '#ffffff');
      // Envelope flap V
      r(3, 7, 2, 1, '#7a8890');
      r(19, 7, 2, 1, '#7a8890');
      r(5, 8, 2, 1, '#7a8890');
      r(17, 8, 2, 1, '#7a8890');
      r(7, 9, 2, 1, '#7a8890');
      r(15, 9, 2, 1, '#7a8890');
      r(9, 10, 2, 1, '#7a8890');
      r(13, 10, 2, 1, '#7a8890');
      r(11, 11, 2, 1, '#d8661e');
      // Bottom fold shadow
      r(3, 17, 18, 1, '#c4ccd0');
      break;
    }

    case 'web': {
      // Classic early-2000s cyan/blue globe
      r(6, 3, 12, 18, '#285588');
      r(3, 6, 18, 12, '#285588');
      r(5, 4, 14, 16, '#3b7fc4');
      r(4, 6, 16, 12, '#3b7fc4');
      // Continents
      r(7, 6, 4, 4, '#55bb66');
      r(6, 10, 3, 3, '#55bb66');
      r(13, 8, 4, 5, '#55bb66');
      r(11, 13, 3, 3, '#449955');
      // Meridian lines
      r(11, 4, 1, 16, '#88ccff');
      r(4, 11, 16, 1, '#88ccff');
      // Specular glint
      r(6, 6, 2, 2, '#ccf0ff');
      break;
    }

    case 'files': {
      // Classic warm yellow beveled folder
      r(3, 5, 7, 3, '#9a7a22');
      r(4, 6, 5, 2, '#e6be44');
      r(3, 7, 18, 13, '#8a6c1c');
      r(4, 8, 16, 11, '#f0c850');
      r(4, 8, 16, 1, '#ffea99');
      r(4, 10, 16, 1, '#d6a832');
      r(4, 18, 16, 1, '#c89a28');
      break;
    }

    case 'game': {
      // N-Gage MMC game card with orange Snake badge
      r(4, 2, 16, 20, '#3a3f3c');
      r(5, 3, 14, 18, '#c8cfcf');
      r(5, 3, 14, 1, '#eef2ee');
      // Notched top-right corner
      r(18, 2, 2, 3, '#e6e9e8');
      // Orange game sticker
      r(6, 5, 12, 11, '#1d241e');
      r(7, 6, 10, 9, '#243025');
      // Coiled snake pixel sprite
      r(8, 7, 6, 2, '#ee8822');
      r(12, 9, 2, 3, '#d0661e');
      r(8, 11, 6, 2, '#d0661e');
      r(15, 7, 1, 1, '#77ee44');
      // Contact pins at bottom
      r(7, 18, 2, 2, '#cc9933');
      r(10, 18, 2, 2, '#cc9933');
      r(13, 18, 2, 2, '#cc9933');
      break;
    }

    default:
      r(4, 4, 16, 16, '#889295');
  }
}
